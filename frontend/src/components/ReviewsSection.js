import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { LuStar, LuMessageSquare, LuTrash2, LuShieldCheck } from 'react-icons/lu';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import StarRating from './StarRating';
import './ReviewsSection.css';

export default function ReviewsSection({
  propertyId,
  targetUserId,
  isOwner = false,
}) {
  const { user, token } = useAuth();
  const { t } = useI18n();

  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    averageRating: 0,
    breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form state
  const [userRating, setUserRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState('');
  const [formError, setFormError] = useState('');

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      if (propertyId) {
        const data = await apiFetch(`/reviews/property/${propertyId}`);
        setReviews(data.reviews || []);
        setSummary({
          total: data.total || 0,
          averageRating: data.averageRating || 0,
          breakdown: data.breakdown || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        });

        // If user already wrote a review, populate their form
        if (user) {
          const myReview = data.reviews?.find(
            (r) => String(r.reviewer?._id || r.reviewer) === String(user._id)
          );
          if (myReview) {
            setUserRating(myReview.rating);
            setComment(myReview.comment);
          }
        }
      } else if (targetUserId) {
        const data = await apiFetch(`/reviews/user/${targetUserId}`);
        const revs = Array.isArray(data) ? data : data.reviews || [];
        setReviews(revs);
        let sum = 0;
        const b = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        revs.forEach((r) => {
          sum += r.rating;
          if (b[r.rating] !== undefined) b[r.rating]++;
        });
        setSummary({
          total: revs.length,
          averageRating: revs.length > 0 ? Math.round((sum / revs.length) * 10) / 10 : 0,
          breakdown: b,
        });
      }
    } catch (err) {
      console.error('Failed to load reviews:', err);
      setError(err.message || 'Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, [propertyId, targetUserId, user]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!token || !user) return;
    if (!comment.trim()) {
      setFormError(t('Please write a comment for your review.'));
      return;
    }

    setIsSubmitting(true);
    setFormError('');
    setFormSuccess('');

    try {
      await apiFetch('/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          propertyId,
          targetUserId,
          rating: userRating,
          comment: comment.trim(),
        }),
      });

      setFormSuccess(t('Thank you! Your review has been published.'));
      fetchReviews();
    } catch (err) {
      setFormError(err.message || t('Failed to submit review'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm(t('Are you sure you want to delete this review?'))) return;

    try {
      await apiFetch(`/reviews/${reviewId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      fetchReviews();
    } catch (err) {
      alert(err.message || 'Failed to delete review');
    }
  };

  const hasReviewed = user && reviews.some(
    (r) => String(r.reviewer?._id || r.reviewer) === String(user._id)
  );

  return (
    <div className="reviews-section">
      <div className="reviews-header">
        <div className="reviews-title-wrap">
          <LuMessageSquare size={22} className="reviews-title-icon" />
          <h3>{t('Ratings & Reviews')}</h3>
          <span className="reviews-count-pill">
            {summary.total} {summary.total === 1 ? t('Review') : t('Reviews')}
          </span>
        </div>
      </div>

      {/* Summary Score Card */}
      <div className="reviews-summary-card">
        <div className="summary-score-box">
          <div className="summary-big-number">
            {summary.averageRating > 0 ? summary.averageRating.toFixed(1) : '—'}
          </div>
          <StarRating value={summary.averageRating} size={20} />
          <div className="summary-score-subtext">
            {summary.total > 0
              ? `${summary.total} ${t('verified reviews')}`
              : t('No reviews yet')}
          </div>
        </div>

        <div className="summary-breakdown-bars">
          {[5, 4, 3, 2, 1].map((stars) => {
            const count = summary.breakdown[stars] || 0;
            const pct = summary.total > 0 ? Math.round((count / summary.total) * 100) : 0;
            return (
              <div key={stars} className="breakdown-row">
                <span className="breakdown-star-label">
                  {stars} <LuStar size={13} className="star-icon star-filled" />
                </span>
                <div className="breakdown-bar-track">
                  <div
                    className="breakdown-bar-fill"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="breakdown-count-text">
                  {count} ({pct}%)
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Review Form (if logged in and not owner) */}
      {!isOwner && (
        <div className="write-review-card">
          <h4>
            {hasReviewed ? t('Update Your Review') : t('Leave a Rating & Review')}
          </h4>
          {!user ? (
            <p className="login-to-review-hint">
              <Link to="/login" className="login-review-link">
                {t('Log in')}
              </Link>{' '}
              {t('to share your experience with this property and host.')}
            </p>
          ) : (
            <form onSubmit={handleSubmitReview} className="review-form">
              <div className="form-rating-selector">
                <label>{t('Your Rating')}:</label>
                <StarRating
                  value={userRating}
                  onChange={setUserRating}
                  interactive
                  size={26}
                />
              </div>

              <div className="form-comment-box">
                <label>{t('Your Review')}:</label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={t(
                    'What did you like or dislike? How was the neighborhood, amenities, and communication with the host?'
                  )}
                  required
                />
              </div>

              {formSuccess && <p className="review-success">{formSuccess}</p>}
              {formError && <p className="review-error">{formError}</p>}

              <button
                type="submit"
                className="primary-btn submit-review-btn"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? t('Submitting...')
                  : hasReviewed
                  ? t('Update Review')
                  : t('Post Review')}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Reviews List */}
      <div className="reviews-list">
        {loading ? (
          <p className="reviews-loading-text">{t('Loading reviews...')}</p>
        ) : error ? (
          <p className="reviews-error-text">{error}</p>
        ) : reviews.length === 0 ? (
          <div className="reviews-empty-box">
            <p>{t('No reviews yet. Be the first to leave a review!')}</p>
          </div>
        ) : (
          reviews.map((rev) => {
            const isAuthor = user && String(user._id) === String(rev.reviewer?._id || rev.reviewer);
            const reviewerName = rev.reviewer?.name || t('Anonymous Renter');
            const reviewerAvatar = rev.reviewer?.avatar;
            const isVerifiedHost = rev.reviewer?.isIdentityVerified;

            return (
              <div key={rev._id} className="review-item">
                <div className="review-item-header">
                  <div className="reviewer-info">
                    <div className="reviewer-avatar">
                      {reviewerAvatar ? (
                        <img src={reviewerAvatar} alt={reviewerName} loading="lazy" decoding="async" />
                      ) : (
                        <span>{reviewerName.charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <div>
                      <div className="reviewer-name-row">
                        <strong className="reviewer-name">{reviewerName}</strong>
                        {isVerifiedHost && (
                          <span className="reviewer-verified-pill" title={t('Verified Host')}>
                            <LuShieldCheck size={12} /> {t('Verified')}
                          </span>
                        )}
                      </div>
                      <span className="review-date">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="review-item-actions">
                    <StarRating value={rev.rating} size={15} />
                    {isAuthor && (
                      <button
                        type="button"
                        className="delete-review-btn"
                        onClick={() => handleDeleteReview(rev._id)}
                        title={t('Delete your review')}
                      >
                        <LuTrash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <p className="review-comment-body">{rev.comment}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

