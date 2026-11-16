const Property = require("../models/Property");
const User = require("../models/User");
const cloudinary = require("../config/cloudinary");

const escapeRegex = (string) =>
  String(string).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const sanitizeString = (str) =>
  typeof str === "string" ? str.replace(/[<>]/g, "").trim() : str;

const normalizePhone = (value) => {
  if (!value) return "";
  const digits = String(value).replace(/\D/g, "");
  if (digits.startsWith("251") && digits.length === 12) {
    return `+${digits}`;
  }
  if (digits.length === 9) {
    return `+251${digits}`;
  }
  return null;
};

const isValidPhone = (phone) => /^\+251\d{9}$/.test(phone || "");

// @desc    Add new property
// @route   POST /api/properties
// @access  Private
const createProperty = async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      location,
      locationDetails,
      category,
      images,
      coordinates,
      phone,
    } = req.body;

    if (!title || !description || !location) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }
    if (price === undefined || price === null || price === "") {
      return res.status(400).json({ message: "Please add a price" });
    }
    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      return res.status(400).json({ message: "Please add a valid price" });
    }
    if (
      coordinates &&
      (typeof coordinates.lat !== "number" || typeof coordinates.lng !== "number")
    ) {
      return res.status(400).json({ message: "Invalid map coordinates" });
    }

    let ownerPhone = req.user.phone;
    if (phone) {
      const normalized = normalizePhone(phone);
      if (!normalized) {
        return res.status(400).json({
          message: "Please enter a valid 9-digit Ethiopian phone number",
        });
      }
      ownerPhone = normalized;
      const user = await User.findById(req.user._id);
      if (user && user.phone !== normalized) {
        user.phone = normalized;
        await user.save();
      }
    }

    if (!isValidPhone(ownerPhone)) {
      return res.status(400).json({
        message: "Please provide a valid 9-digit phone number for this listing",
      });
    }

    let sanitizedImages = [];
    if (Array.isArray(images)) {
      sanitizedImages = images
        .map((img) => (typeof img === "string" ? img.trim() : ""))
        .filter(Boolean)
        .slice(0, 5);
    } else if (typeof images === "string" && images.trim()) {
      sanitizedImages = [images.trim()];
    }

    const property = await Property.create({
      title: sanitizeString(title),
      description: sanitizeString(description),
      price: parsedPrice,
      location: sanitizeString(location),
      locationDetails: locationDetails || undefined,
      category: sanitizeString(category) || "Homes",
      coordinates: coordinates || undefined,
      images: sanitizedImages,
      owner: req.user._id, // owner is logged-in user
    });

    // Automatically elevate user to landlord everywhere upon listing any property
    if (!req.user.role.includes("landlord")) {
      req.user.role.push("landlord");
      await User.findByIdAndUpdate(req.user._id, {
        $addToSet: { role: "landlord" },
      });
    }

    res.status(201).json(property);
  } catch (error) {
    console.error("Create property error:", error);
    res.status(500).json({ message: "Failed to create property. Please try again." });
  }
};

// @desc    Upload single property image (Cloudinary)
// @route   POST /api/properties/upload
// @access  Private
const uploadPropertyImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image uploaded" });
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "home-renting-app/properties" },
        (error, uploaded) => {
          if (error) {
            reject(error);
            return;
          }
          resolve(uploaded);
        }
      );

      stream.end(req.file.buffer);
    });

    res.json({ url: result.secure_url, publicId: result.public_id });
  } catch (error) {
    console.error("Upload property image error:", error);
    res.status(500).json({ message: "Failed to upload image. Please try again." });
  }
};

// @desc    Upload multiple property images (Cloudinary, max 5)
// @route   POST /api/properties/upload-multiple
// @access  Private
const uploadPropertyImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No images uploaded" });
    }

    const filesToUpload = req.files.slice(0, 5);
    const uploadPromises = filesToUpload.map((file) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "home-renting-app/properties" },
          (error, uploaded) => {
            if (error) return reject(error);
            resolve({ url: uploaded.secure_url, publicId: uploaded.public_id });
          }
        );
        stream.end(file.buffer);
      });
    });

    const results = await Promise.all(uploadPromises);
    res.json({ urls: results.map((r) => r.url) });
  } catch (error) {
    console.error("Upload multiple images error:", error);
    res.status(500).json({ message: "Failed to upload images. Please try again." });
  }
};

// @desc    Get all properties
// @route   GET /api/properties
// @access  Public
const getProperties = async (req, res) => {
  try {
    const properties = await Property.find()
      .sort({ createdAt: -1 })
      .populate("owner", "name email phone avatar isIdentityVerified bio role");

    // Filter out any orphaned listings whose owner no longer exists
    const validProperties = properties.filter((p) => p && p.owner);

    // Auto-clean any orphaned listings from the database in background
    const orphanedIds = properties
      .filter((p) => !p.owner)
      .map((p) => p._id);
    if (orphanedIds.length > 0) {
      Property.deleteMany({ _id: { $in: orphanedIds } }).catch((err) =>
        console.error("Purged orphaned properties:", err)
      );
    }

    res.json(validProperties);
  } catch (error) {
    console.error("Get properties error:", error);
    res.status(500).json({ message: "Failed to load properties. Please try again." });
  }
};

// @desc    Get logged-in user's properties
// @route   GET /api/properties/my
// @access  Private
const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .populate("owner", "name email phone avatar isIdentityVerified bio role");

    // Automatically elevate to landlord if user has at least one listed property
    if (properties.length > 0 && !req.user.role.includes("landlord")) {
      req.user.role.push("landlord");
      User.findByIdAndUpdate(req.user._id, { $addToSet: { role: "landlord" } }).catch(() => {});
    }

    res.json(properties);
  } catch (error) {
    console.error("Get my properties error:", error);
    res.status(500).json({ message: "Failed to load your properties. Please try again." });
  }
};

// @desc    Get property by id
// @route   GET /api/properties/:id
// @access  Public
const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate(
      "owner",
      "name email phone avatar isIdentityVerified bio role"
    );
    if (!property || !property.owner) {
      if (property && !property.owner) {
        Property.findByIdAndDelete(req.params.id).catch(() => {});
      }
      return res.status(404).json({ message: "Property not found" });
    }

    // Ensure the property owner has the landlord role
    if (property.owner && !property.owner.role?.includes("landlord")) {
      property.owner.role = property.owner.role ? [...property.owner.role, "landlord"] : ["landlord"];
      User.findByIdAndUpdate(property.owner._id, { $addToSet: { role: "landlord" } }).catch(() => {});
    }

    res.json(property);
  } catch (error) {
    console.error("Get property by ID error:", error);
    res.status(500).json({ message: "Failed to load property details. Please try again." });
  }
};

// @desc    Update property
// @route   PUT /api/properties/:id
// @access  Private (Owner only)
const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    // Only owner can update (403 Forbidden)
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to modify this property" });
    }

    const {
      title,
      description,
      price,
      location,
      locationDetails,
      category,
      images,
      isAvailable,
      coordinates,
    } = req.body;

    if (title !== undefined) property.title = sanitizeString(title);
    if (description !== undefined) property.description = sanitizeString(description);
    if (category !== undefined) property.category = sanitizeString(category) || "Homes";
    if (price !== undefined) {
      const parsedPrice = Number(price);
      if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
        return res.status(400).json({ message: "Please add a valid price" });
      }
      property.price = parsedPrice;
    }
    if (location !== undefined) property.location = sanitizeString(location);
    if (locationDetails !== undefined) property.locationDetails = locationDetails;
    if (images !== undefined) {
      if (Array.isArray(images)) {
        property.images = images
          .map((img) => (typeof img === "string" ? img.trim() : ""))
          .filter(Boolean)
          .slice(0, 5);
      } else if (typeof images === "string" && images.trim()) {
        property.images = [images.trim()];
      } else {
        property.images = [];
      }
    }
    if (coordinates) {
      if (
        typeof coordinates.lat !== "number" ||
        typeof coordinates.lng !== "number"
      ) {
        return res.status(400).json({ message: "Invalid map coordinates" });
      }
      property.coordinates = coordinates;
    }
    if (isAvailable !== undefined) property.isAvailable = isAvailable;

    const updatedProperty = await property.save();

    res.json(updatedProperty);
  } catch (error) {
    console.error("Update property error:", error);
    res.status(500).json({ message: "Failed to update property. Please try again." });
  }
};

// @desc    Delete property
// @route   DELETE /api/properties/:id
// @access  Private (Owner only)
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: "Property not found" });
    }

    // Only owner can delete (403 Forbidden)
    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this property" });
    }

    // Best-effort cleanup of Cloudinary images
    if (Array.isArray(property.images)) {
      for (const imgUrl of property.images) {
        try {
          const match = String(imgUrl).match(/home-renting-app\/properties\/[^.]+/);
          if (match) {
            await cloudinary.uploader.destroy(match[0]);
          }
        } catch (cleanupErr) {
          console.warn("Cloudinary asset cleanup error:", cleanupErr.message);
        }
      }
    }

    await property.deleteOne();

    res.json({ message: "Property removed" });
  } catch (error) {
    console.error("Delete property error:", error);
    res.status(500).json({ message: "Failed to delete property. Please try again." });
  }
};


// @desc    Search/filter properties
// @route   GET /api/properties/search
// @access  Public
const searchProperties = async (req, res) => {
  try {
    const { location, minPrice, maxPrice, isAvailable, q, category } = req.query;

    const query = {};

    let locationTranslations = {};
    try {
      locationTranslations = require("../constants/locationTranslations.json");
    } catch {
      // fallback
    }

    const REGION_MAP = [
      {
        keys: ["orom", "oromia", "oromiya", "ኦሮሚያ"],
        names: ["orom", "oromia", "ኦሮሚያ", "adama", "አዳማ", "bishoftu", "ቢሾፍቱ", "jimma", "ጅማ", "shashemene", "ሻሸመኔ", "ambo", "አምቦ", "batu", "ባቱ", "nekemte", "ነቀምት", "asella", "አሰላ", "burayu", "ቡራዩ", "sebeta", "ሰበታ"],
      },
      {
        keys: ["tigr", "tigray", "ትግራይ"],
        names: ["tigr", "tigray", "ትግራይ", "mekelle", "መቐለ", "shire", "ሽሬ", "shiraro", "ሽራሮ", "axum", "ኣኽሱም", "አክሱም", "adwa", "ኣድዋ", "adigrat", "ዓዲግራት", "wukro", "ውቕሮ", "maychew", "ማይጨው"],
      },
      {
        keys: ["amhar", "amhara", "አማራ"],
        names: ["amhar", "amhara", "አማራ", "bahir dar", "ባሕር ዳር", "ባህር ዳር", "gondar", "ጎንደር", "dessie", "ደሴ", "debre birhan", "ደብረ ብርሃን", "debre markos", "ደብረ ማርቆስ", "kombolcha", "ኮምቦልቻ", "lalibela", "ላሊበላ"],
      },
      {
        keys: ["addis", "አዲስ", "bole", "ቦሌ"],
        names: ["addis", "አዲስ", "bole", "ቦሌ", "yeka", "የካ", "kirkos", "ቂርቆስ", "arada", "አራዳ", "sarbet", "cmc", "summit", "piassa", "gerji", "ayat", "kazanchis"],
      },
      {
        keys: ["sidam", "sidama", "ሲዳማ", "hawassa", "ሐዋሳ", "ሀዋሳ"],
        names: ["sidama", "ሲዳማ", "hawassa", "ሐዋሳ", "ሀዋሳ", "yirgalem"],
      },
      {
        keys: ["dire", "ድሬዳዋ"],
        names: ["dire", "dire dawa", "ድሬዳዋ", "ድሬ ዳዋ"],
      },
    ];

    let hasQ = false;
    let isQLocation = false;

    if (q && typeof q === "string" && q.trim()) {
      hasQ = true;
      const qClean = q.trim();
      const qLower = qClean.toLowerCase();
      const qPatterns = [escapeRegex(qClean)];

      // Check regional keywords
      for (const r of REGION_MAP) {
        if (r.keys.some((k) => qLower.includes(k) || k.includes(qLower))) {
          isQLocation = true;
          r.names.forEach((n) => qPatterns.push(escapeRegex(n)));
        }
      }

      // Check translations
      for (const [am, en] of Object.entries(locationTranslations)) {
        if (en.toLowerCase().includes(qLower) || qLower.includes(en.toLowerCase())) {
          qPatterns.push(escapeRegex(am), escapeRegex(en));
        } else if (am.includes(qClean)) {
          qPatterns.push(escapeRegex(am), escapeRegex(en));
        }
      }

      const uniquePatterns = [...new Set(qPatterns)];
      const combinedRegex = new RegExp(uniquePatterns.join("|"), "i");

      query.$or = [
        { title: combinedRegex },
        { description: combinedRegex },
        { location: combinedRegex },
        { category: combinedRegex },
        { "locationDetails.region": combinedRegex },
        { "locationDetails.city": combinedRegex },
        { "locationDetails.neighborhood": combinedRegex },
        { "locationDetails.village": combinedRegex },
      ];
    }

    if (category && typeof category === "string" && category.trim() && category.toLowerCase() !== "all") {
      query.category = new RegExp(`^${escapeRegex(category.trim())}$`, "i");
    }

    // Only apply location filter if q was not provided, or if q is not a conflicting location query
    if (location && typeof location === "string" && location.trim() && (!hasQ || !isQLocation)) {
      const loc = location.trim();
      const locClean = loc.toLowerCase();
      const tokens = loc.split(/[,–-]/).map((t) => t.trim()).filter(Boolean);
      const variants = new Set([loc, locClean, ...tokens, ...tokens.map((t) => t.toLowerCase())]);

      for (const [am, en] of Object.entries(locationTranslations)) {
        const enLower = en.toLowerCase();
        const amClean = am.trim();
        if (
          am === loc ||
          enLower === locClean ||
          enLower.includes(locClean) ||
          locClean.includes(enLower) ||
          tokens.some(
            (tok) =>
              tok.toLowerCase() === enLower ||
              tok === amClean ||
              enLower.includes(tok.toLowerCase())
          )
        ) {
          variants.add(am);
          variants.add(en);
        }
      }

      for (const r of REGION_MAP) {
        if (r.keys.some((k) => locClean.includes(k) || k.includes(locClean) || tokens.some((t) => t.toLowerCase().includes(k)))) {
          r.names.forEach((n) => variants.add(n));
        }
      }

      const locPatterns = Array.from(variants).map((v) => escapeRegex(v));
      const locRegex = new RegExp(locPatterns.join("|"), "i");

      const locConditions = [
        { location: locRegex },
        { "locationDetails.neighborhood": locRegex },
        { "locationDetails.city": locRegex },
        { "locationDetails.village": locRegex },
        { "locationDetails.region": locRegex },
        { "locationDetails.formatted": locRegex },
        { title: locRegex },
        { description: locRegex },
      ];

      if (query.$or) {
        query.$and = [
          { $or: query.$or },
          { $or: locConditions },
        ];
        delete query.$or;
      } else {
        query.$or = locConditions;
      }
    }
    if (isAvailable !== undefined && isAvailable !== "any") {
      query.isAvailable = isAvailable === "true";
    }
    if (minPrice && !isNaN(Number(minPrice))) {
      query.price = { ...query.price, $gte: Number(minPrice) };
    }
    if (maxPrice && !isNaN(Number(maxPrice))) {
      query.price = { ...query.price, $lte: Number(maxPrice) };
    }

    const properties = await Property.find(query)
      .sort({ createdAt: -1 })
      .populate("owner", "name email phone avatar isIdentityVerified bio role");

    // Filter out any orphaned listings whose owner no longer exists
    const validProperties = properties.filter((p) => p && p.owner);

    // Auto-clean any orphaned listings from the database in background
    const orphanedIds = properties
      .filter((p) => !p.owner)
      .map((p) => p._id);
    if (orphanedIds.length > 0) {
      Property.deleteMany({ _id: { $in: orphanedIds } }).catch((err) =>
        console.error("Purged orphaned properties:", err)
      );
    }

    res.json(validProperties);
  } catch (error) {
    console.error("Search properties error:", error);
    res.status(500).json({ message: "Failed to search properties. Please try again." });
  }
};


module.exports = {
  createProperty,
  uploadPropertyImage,
  uploadPropertyImages,
  getProperties,
  getMyProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
  searchProperties,
};
