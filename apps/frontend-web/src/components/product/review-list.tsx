"use client";

import { useState } from "react";
import { Review } from "@shared/products";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ReviewListProps {
  reviews: Review[];
}

const REVIEWS_PER_PAGE = 5;

export function ReviewList({ reviews }: ReviewListProps) {
  // Helper to safely convert to number
  const toNumber = (value: number | string | null | undefined): number => {
    if (value === null || value === undefined) return 0;
    return typeof value === 'number' ? value : parseFloat(String(value)) || 0;
  };

  // Helper to blur email addresses
  const blurEmail = (email: string): string => {
    const [localPart, domain] = email.split('@');
    if (localPart.length <= 2) return `${localPart[0]}***@${domain}`;
    return `${localPart.substring(0, 2)}***@${domain}`;
  };

  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [displayCount, setDisplayCount] = useState(REVIEWS_PER_PAGE);

  // Filter reviews by rating if filter is set
  const filteredReviews = filterRating
    ? reviews.filter((review) => toNumber(review.rating) === filterRating)
    : reviews;

  // Get paginated reviews
  const displayedReviews = filteredReviews.slice(0, displayCount);
  const hasMore = filteredReviews.length > displayCount;

  const handleLoadMore = () => {
    setDisplayCount((prev) => prev + REVIEWS_PER_PAGE);
  };

  // Count reviews by rating
  const ratingCounts = {
    5: reviews.filter((r) => toNumber(r.rating) === 5).length,
    4: reviews.filter((r) => toNumber(r.rating) === 4).length,
    3: reviews.filter((r) => toNumber(r.rating) === 3).length,
    2: reviews.filter((r) => toNumber(r.rating) === 2).length,
    1: reviews.filter((r) => toNumber(r.rating) === 1).length,
  };
  
  const renderStars = (rating: number | string) => {
    const numRating = toNumber(rating);
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < numRating
            ? "fill-yellow-400 text-yellow-400"
            : "fill-gray-200 text-gray-200 dark:fill-gray-700 dark:text-gray-700"
        }`}
      />
    ));
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (reviews.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        <p>No reviews yet. Be the first to review this product!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Rating Filter */}
      <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-gray-200 dark:border-gray-700">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Filter by rating:
        </span>
        <Button
          onClick={() => setFilterRating(null)}
          variant={filterRating === null ? "default" : "outline"}
          size="sm"
          className="text-xs"
        >
          All ({reviews.length})
        </Button>
        {[5, 4, 3, 2, 1].map((rating) => (
          <Button
            key={rating}
            onClick={() => {
              setFilterRating(rating);
              setDisplayCount(REVIEWS_PER_PAGE);
            }}
            variant={filterRating === rating ? "default" : "outline"}
            size="sm"
            className="text-xs"
          >
            {rating} Star{rating > 1 ? "s" : ""} ({ratingCounts[rating as keyof typeof ratingCounts]})
          </Button>
        ))}
      </div>

      {/* Filtered Results Message */}
      {filterRating && filteredReviews.length === 0 && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <p>No {filterRating}-star reviews found.</p>
          <Button
            onClick={() => setFilterRating(null)}
            variant="link"
            className="mt-2"
          >
            Show all reviews
          </Button>
        </div>
      )}

      {/* Review List */}
      {displayedReviews.length === 0 && filteredReviews.length > 0 ? null : (
        <>
          {displayedReviews.map((review) => (
        <div
          key={review.id}
          className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
        >
          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="font-medium text-gray-900 dark:text-gray-100">
                {blurEmail(review.user.email)}
              </div>
              <div className="flex items-center gap-2 mt-1">
                {renderStars(review.rating)}
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {formatDate(review.createdAt)}
                </span>
              </div>
            </div>
          </div>
          {review.comment && (
            <p className="mt-3 text-gray-700 dark:text-gray-300">
              {review.comment}
            </p>
          )}
        </div>
      ))}
      </>)}

      {/* Load More Button */}
      {hasMore && (
        <div className="flex justify-center pt-4">
          <Button
            onClick={handleLoadMore}
            variant="outline"
            className="w-full sm:w-auto"
          >
            Load More Reviews ({filteredReviews.length - displayCount} remaining)
          </Button>
        </div>
      )}

      {/* Show message when all reviews are loaded */}
      {!hasMore && displayedReviews.length > 0 && (
        <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">
          Showing all {filteredReviews.length} review{filteredReviews.length !== 1 ? "s" : ""}
        </p>
      )}
    </div>
  );
}

