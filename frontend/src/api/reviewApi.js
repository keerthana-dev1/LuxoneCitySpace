import axiosInstance from './axios';

const AUTH_STORAGE_KEY = 'cityspace_user';

export const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
};

export const getStoredUserId = (user = getStoredUser()) => {
  if (!user) return '3';
  return String(
    user.userId ||
    user.user?.userId ||
    user.id ||
    user.user?.id ||
    (user.authId != null ? user.authId : '') ||
    (user.user?.authId != null ? user.user.authId : '') ||
    '3'
  );
};

export const getStoredUserName = (user = getStoredUser()) => {
  if (!user) return 'Customer';
  return (
    user.userName ||
    user.user?.userName ||
    user.name ||
    user.user?.name ||
    user.fullName ||
    'Customer'
  );
};

/**
 * Fetch reviews for any target entity (Stores, Dining, Activities, Play, Events)
 */
export const fetchReviews = async (id) => {
  if (!id) return [];
  try {
    const response = await axiosInstance.get(`/user/store/${encodeURIComponent(id)}/reviews`);
    return Array.isArray(response.data) ? response.data : [];
  } catch {
    try {
      const fallback = await axiosInstance.get(`/user/reviews/${encodeURIComponent(id)}`);
      return Array.isArray(fallback.data) ? fallback.data : [];
    } catch {
      return [];
    }
  }
};

/**
 * Submit a review and rating for any entity
 */
export const submitReview = async ({
  id,
  userId,
  userName,
  categoryName = 'General',
  rating,
  reviewComment,
}) => {
  const targetId = String(id || '').trim();
  const safeUserId = String(userId || '3').trim();
  const safeUserName = (userName && String(userName).trim()) || 'Customer';

  const payload = {
    id: targetId,
    Id: targetId,
    storeId: targetId,
    userId: safeUserId,
    userName: safeUserName,
    categoryName: categoryName || 'General',
    rating: Number(rating),
    reviewComment: reviewComment?.trim() || '',
  };

  try {
    const response = await axiosInstance.post('/user/store/review', payload);
    return response.data;
  } catch (err) {
    try {
      const fallback = await axiosInstance.post('/user/review', payload);
      return fallback.data;
    } catch {
      throw err;
    }
  }
};

/**
 * Update a review by reviewId
 */
export const updateReview = async (reviewId, { rating, reviewComment }) => {
  if (!reviewId) throw new Error('reviewId is required');
  const payload = {
    rating: Number(rating),
    reviewComment: reviewComment?.trim() || '',
  };
  try {
    const response = await axiosInstance.put(`/user/store/review/${encodeURIComponent(reviewId)}`, payload);
    return response.data;
  } catch (err) {
    try {
      const fallback = await axiosInstance.put(`/user/review/${encodeURIComponent(reviewId)}`, payload);
      return fallback.data;
    } catch {
      throw err;
    }
  }
};

/**
 * Delete a review by reviewId
 */
export const deleteReview = async (reviewId) => {
  if (!reviewId) return;
  try {
    await axiosInstance.delete(`/user/store/review/${encodeURIComponent(reviewId)}`);
  } catch (err) {
    try {
      await axiosInstance.delete(`/user/review/${encodeURIComponent(reviewId)}`);
    } catch {
      throw err;
    }
  }
};

/**
 * Compute rating summary & star breakdown from a reviews array
 */
export const computeRatingSummary = (reviews = []) => {
  const list = Array.isArray(reviews) ? reviews : [];
  const totalReviews = list.length;

  if (totalReviews === 0) {
    return {
      averageRating: 0.0,
      totalReviews: 0,
      fiveStarCount: 0,
      fourStarCount: 0,
      threeStarCount: 0,
      twoStarCount: 0,
      oneStarCount: 0,
      ratingBars: [
        { label: '5 ★', star: 5, stars: 5, count: 0, pct: 0 },
        { label: '4 ★', star: 4, stars: 4, count: 0, pct: 0 },
        { label: '3 ★', star: 3, stars: 3, count: 0, pct: 0 },
        { label: '2 ★', star: 2, stars: 2, count: 0, pct: 0 },
        { label: '1 ★', star: 1, stars: 1, count: 0, pct: 0 },
      ],
    };
  }

  let totalScore = 0;
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  for (const r of list) {
    const score = Number(r.rating || 0);
    totalScore += score;
    const rounded = Math.min(5, Math.max(1, Math.round(score)));
    counts[rounded] = (counts[rounded] || 0) + 1;
  }

  const averageRating = Math.round((totalScore / totalReviews) * 10) / 10;

  const ratingBars = [5, 4, 3, 2, 1].map((star) => {
    const count = counts[star] || 0;
    const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
    return {
      label: `${star} ★`,
      star,
      stars: star,
      count,
      pct,
    };
  });

  return {
    averageRating,
    totalReviews,
    fiveStarCount: counts[5],
    fourStarCount: counts[4],
    threeStarCount: counts[3],
    twoStarCount: counts[2],
    oneStarCount: counts[1],
    ratingBars,
  };
};
