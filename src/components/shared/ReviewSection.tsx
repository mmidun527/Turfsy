import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useNotifications } from "../../contexts/NotificationContext";
import StarRating from "./StarRating";
import {
  getReviewsByTurf,
  getReviewStats,
  addReview,
  canUserReview,
  markReviewHelpful,
} from "../../services/reviewService";
import type { Review, ReviewFormData } from "../../types/review.types";
import "./ReviewSection.css";

interface ReviewSectionProps {
  turfId: string;
  turfName: string;
}

const ReviewSection: React.FC<ReviewSectionProps> = ({ turfId, turfName }) => {
  const { user } = useAuth();
  const { showSuccess, showError } = useNotifications();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewStats, setReviewStats] = useState({
    totalReviews: 0,
    averageRating: 0,
    ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [reviewForm, setReviewForm] = useState<ReviewFormData>({
    rating: 5,
    comment: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadReviews();
    if (user?.id && user.role === "customer") {
      setCanReview(canUserReview(user.id, turfId));
    }
  }, [turfId, user?.id]);

  const loadReviews = () => {
    const turfReviews = getReviewsByTurf(turfId);
    const stats = getReviewStats(turfId);
    setReviews(turfReviews);
    setReviewStats(stats);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !user?.id ||
      reviewForm.rating === 0 ||
      reviewForm.comment.trim().length < 10
    ) {
      showError(
        "Invalid Review",
        "Please provide a rating and comment (minimum 10 characters)"
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const newReview = addReview({
        turfId,
        customerId: user.id,
        customerName: `${user.firstName} ${user.lastName}`,
        rating: reviewForm.rating,
        comment: reviewForm.comment.trim(),
      });

      setReviews((prev) => [newReview, ...prev]);
      loadReviews();
      setShowReviewForm(false);
      setReviewForm({ rating: 5, comment: "" });
      setCanReview(false);
      showSuccess("Review Submitted", "Thank you for your feedback!");
    } catch (error) {
      showError(
        "Submission Failed",
        "Unable to submit review. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkHelpful = (reviewId: string) => {
    if (markReviewHelpful(reviewId)) {
      loadReviews();
      showSuccess("Thank you!", "Your feedback helps others");
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "Yesterday";
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} months ago`;
    return `${Math.floor(diffInDays / 365)} years ago`;
  };

  return (
    <div className="review-section">
      {/* Review Stats */}
      <div className="review-stats">
        <div className="stats-header">
          <h3>Reviews & Ratings</h3>
          {canReview && (
            <button
              onClick={() => setShowReviewForm(true)}
              className="write-review-btn"
            >
              ✍️ Write Review
            </button>
          )}
        </div>

        {reviewStats.totalReviews > 0 ? (
          <div className="stats-content">
            <div className="average-rating">
              <div className="rating-number">
                {reviewStats.averageRating.toFixed(1)}
              </div>
              <div className="rating-stars">
                <StarRating
                  rating={reviewStats.averageRating}
                  readonly
                  size="large"
                />
              </div>
              <div className="total-reviews">
                {reviewStats.totalReviews} review
                {reviewStats.totalReviews !== 1 ? "s" : ""}
              </div>
            </div>

            <div className="rating-distribution">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count =
                  reviewStats.ratingDistribution[
                    rating as keyof typeof reviewStats.ratingDistribution
                  ];
                const percentage = (count / reviewStats.totalReviews) * 100;
                return (
                  <div key={rating} className="rating-bar">
                    <span className="rating-label">{rating} ★</span>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <span className="rating-count">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="no-reviews">
            <div className="no-reviews-icon">📝</div>
            <h4>No reviews yet</h4>
            <p>Be the first to share your experience!</p>
          </div>
        )}
      </div>

      {/* Review Form */}
      {showReviewForm && (
        <div className="review-form-container">
          <form onSubmit={handleSubmitReview} className="review-form">
            <div className="form-header">
              <h4>Write a Review for {turfName}</h4>
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="close-form-btn"
              >
                ✕
              </button>
            </div>

            <div className="form-group">
              <label>Your Rating</label>
              <StarRating
                rating={reviewForm.rating}
                onRatingChange={(rating) =>
                  setReviewForm((prev) => ({ ...prev, rating }))
                }
                size="large"
              />
            </div>

            <div className="form-group">
              <label>Your Comment</label>
              <textarea
                value={reviewForm.comment}
                onChange={(e) =>
                  setReviewForm((prev) => ({
                    ...prev,
                    comment: e.target.value,
                  }))
                }
                placeholder="Share your experience, what did you like or dislike..."
                rows={4}
                minLength={10}
                maxLength={500}
                required
              />
              <div className="char-count">
                {reviewForm.comment.length}/500 characters
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={() => setShowReviewForm(false)}
                className="cancel-btn"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || reviewForm.comment.trim().length < 10}
                className="submit-btn"
              >
                {isSubmitting ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reviews List */}
      {reviews.length > 0 && (
        <div className="reviews-list">
          <h4>Customer Reviews ({reviews.length})</h4>
          {reviews.map((review) => (
            <div key={review.id} className="review-item">
              <div className="review-header">
                <div className="reviewer-info">
                  <div className="reviewer-avatar">
                    {review.customerName.charAt(0).toUpperCase()}
                  </div>
                  <div className="reviewer-details">
                    <div className="reviewer-name">{review.customerName}</div>
                    <div className="review-date">
                      {formatTimeAgo(review.createdAt)}
                    </div>
                  </div>
                </div>
                <StarRating rating={review.rating} readonly size="small" />
              </div>

              <div className="review-content">
                <p>{review.comment}</p>
              </div>

              <div className="review-actions">
                <button
                  onClick={() => handleMarkHelpful(review.id)}
                  className="helpful-btn"
                >
                  👍 Helpful {review.helpful ? `(${review.helpful})` : ""}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewSection;
