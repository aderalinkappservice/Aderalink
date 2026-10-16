const mongoose = require("mongoose");
const Review = require("../models/Review");
const Property = require("../models/Property");
const User = require("../models/User");

const sanitizeString = (str) =>
  typeof str === "string" ? str.replace(/[<>]/g, "").trim() : str;

// Helper to recalculate property and landlord average ratings
const updateRatingsSummary = async (propertyId, targetUserId) => {
  if (propertyId) {
    const propObjectId = new mongoose.Types.ObjectId(propertyId);
    const propStats = await Review.aggregate([
      { $match: { property: propObjectId } },
      {
        $group: {
          _id: "$property",
          avgRating: { $avg: "$rating" },
          total: { $sum: 1 },
        },
      },
    ]);

    if (propStats.length > 0) {
      await Property.findByIdAndUpdate(propertyId, {
        averageRating: Math.round(propStats[0].avgRating * 10) / 10,
        totalReviews: propStats[0].total,
      });
    } else {
      await Property.findByIdAndUpdate(propertyId, {
        averageRating: 0,
        totalReviews: 0,
      });
    }
  }

  if (targetUserId) {
    const userObjectId = new mongoose.Types.ObjectId(targetUserId);
    const userStats = await Review.aggregate([
      { $match: { targetUser: userObjectId } },
      {
        $group: {
          _id: "$targetUser",
          avgRating: { $avg: "$rating" },
          total: { $sum: 1 },
        },
      },
    ]);

    if (userStats.length > 0) {
      await User.findByIdAndUpdate(targetUserId, {
        averageRating: Math.round(userStats[0].avgRating * 10) / 10,
        totalReviews: userStats[0].total,
      });
    } else {
      await User.findByIdAndUpdate(targetUserId, {
        averageRating: 0,
        totalReviews: 0,
      });
    }
  }
};

// @desc    Create or update a review
// @route   POST /api/reviews
// @access  Private
const createOrUpdateReview = async (req, res) => {
  try {
    const { propertyId, targetUserId, rating, comment } = req.body;

    const parsedRating = Number(rating);
    if (!parsedRating || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    if (!comment || !sanitizeString(comment)) {
      return res.status(400).json({ message: "Please provide a review comment" });
    }

    let resolvedTargetUserId = targetUserId;

    if (propertyId) {
      const property = await Property.findById(propertyId);
      if (!property) {
        return res.status(404).json({ message: "Property not found" });
      }

      // Check self-review
      if (property.owner.toString() === req.user._id.toString()) {
        return res.status(400).json({ message: "You cannot review your own property" });
      }

      if (!resolvedTargetUserId) {
        resolvedTargetUserId = property.owner;
      }
    } else if (targetUserId && targetUserId.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot review yourself" });
    }

    // Check if user already reviewed this property or user
    const filter = { reviewer: req.user._id };
    if (propertyId) {
      filter.property = propertyId;
    } else if (resolvedTargetUserId) {
      filter.targetUser = resolvedTargetUserId;
    }

    let review = await Review.findOne(filter);

    if (review) {
      // Update existing review
      review.rating = parsedRating;
      review.comment = sanitizeString(comment);
      await review.save();
    } else {
      // Create new review
      review = await Review.create({
        property: propertyId || undefined,
        targetUser: resolvedTargetUserId || undefined,
        reviewer: req.user._id,
        rating: parsedRating,
        comment: sanitizeString(comment),
      });
    }

    // Recalculate averages
    await updateRatingsSummary(propertyId, resolvedTargetUserId);

    const populatedReview = await Review.findById(review._id).populate(
      "reviewer",
      "name avatar isIdentityVerified"
    );

    res.status(201).json(populatedReview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get reviews for a property
// @route   GET /api/reviews/property/:propertyId
// @access  Public
const getPropertyReviews = async (req, res) => {
  try {
    const { propertyId } = req.params;

    const reviews = await Review.find({ property: propertyId })
      .sort({ createdAt: -1 })
      .populate("reviewer", "name avatar isIdentityVerified");

    // Compute breakdown
    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;

    reviews.forEach((r) => {
      if (breakdown[r.rating] !== undefined) {
        breakdown[r.rating] += 1;
      }
      sum += r.rating;
    });

    const averageRating =
      reviews.length > 0 ? Math.round((sum / reviews.length) * 10) / 10 : 0;

    res.json({
      reviews,
      total: reviews.length,
      averageRating,
      breakdown,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get reviews for a user/landlord
// @route   GET /api/reviews/user/:userId
// @access  Public
const getUserReviews = async (req, res) => {
  try {
    const { userId } = req.params;

    const reviews = await Review.find({ targetUser: userId })
      .sort({ createdAt: -1 })
      .populate("reviewer", "name avatar isIdentityVerified")
      .populate("property", "title images location");

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private (Author or Admin)
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found" });
    }

    const isAdmin = Array.isArray(req.user.role)
      ? req.user.role.includes("admin")
      : req.user.role === "admin";

    if (review.reviewer.toString() !== req.user._id.toString() && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to delete this review" });
    }

    const propertyId = review.property;
    const targetUserId = review.targetUser;

    await review.deleteOne();

    await updateRatingsSummary(propertyId, targetUserId);

    res.json({ message: "Review removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createOrUpdateReview,
  getPropertyReviews,
  getUserReviews,
  deleteReview,
};

