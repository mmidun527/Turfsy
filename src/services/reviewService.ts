import type { Review, ReviewStats } from '../types/review.types';

export const getReviewsByTurf = (turfId: string): Review[] => {
  const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
  return reviews.filter((review: Review) => review.turfId === turfId);
};

export const addReview = (reviewData: Omit<Review, 'id' | 'createdAt'>): Review => {
  const review: Review = {
    ...reviewData,
    id: Date.now().toString() + Math.random().toString(36).substring(2),
    createdAt: new Date().toISOString(),
    helpful: 0
  };

  const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
  reviews.push(review);
  localStorage.setItem('reviews', JSON.stringify(reviews));

  return review;
};

export const getReviewStats = (turfId: string): ReviewStats => {
  const reviews = getReviewsByTurf(turfId);
  
  if (reviews.length === 0) {
    return {
      totalReviews: 0,
      averageRating: 0,
      ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    };
  }

  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
  const averageRating = totalRating / reviews.length;
  
  const ratingDistribution = reviews.reduce((acc, review) => {
    acc[review.rating as keyof typeof acc]++;
    return acc;
  }, { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });

  return {
    totalReviews: reviews.length,
    averageRating,
    ratingDistribution
  };
};

export const canUserReview = (customerId: string, turfId: string): boolean => {
  // Check if user has completed bookings for this turf
  const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
  const userBookings = bookings.filter((booking: any) => 
    booking.customerId === customerId && 
    booking.turfId === turfId && 
    booking.status === 'completed'
  );

  if (userBookings.length === 0) return false;

  // Check if user already reviewed this turf
  const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
  const existingReview = reviews.find((review: Review) => 
    review.customerId === customerId && review.turfId === turfId
  );

  return !existingReview;
};

export const markReviewHelpful = (reviewId: string): boolean => {
  try {
    const reviews = JSON.parse(localStorage.getItem('reviews') || '[]');
    const reviewIndex = reviews.findIndex((r: Review) => r.id === reviewId);
    
    if (reviewIndex === -1) return false;
    
    reviews[reviewIndex].helpful = (reviews[reviewIndex].helpful || 0) + 1;
    localStorage.setItem('reviews', JSON.stringify(reviews));
    return true;
  } catch (error) {
    return false;
  }
};
