"use client";

import { useState } from "react";
import { Star, ThumbsUp } from "lucide-react";
import { useCourseRatings } from "@/hooks/useAssessments";
import { useUser } from "@/context/UserContext";
import { motion } from "framer-motion";

interface CourseRatingWidgetProps {
  courseId: number;
}

export default function CourseRatingWidget({
  courseId,
}: CourseRatingWidgetProps) {
  const { user } = useUser();
  const { ratings, stats, userRating, loading, submitRating, toggleVote } =
    useCourseRatings(courseId);
  const [showReview, setShowReview] = useState(false);
  const [newRating, setNewRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!newRating) return;
    setSubmitting(true);
    await submitRating(newRating, reviewText || undefined);
    setShowReview(false);
    setNewRating(0);
    setReviewText("");
    setSubmitting(false);
  };

  const avgRating = stats?.average_rating ? Number(stats.average_rating) : 0;
  const totalRatings = stats?.total_ratings || 0;

  if (loading)
    return <div className="glass-card p-6 rounded-xl animate-pulse h-48" />;

  return (
    <div className="glass-card p-6 rounded-xl">
      <h3 className="text-lg font-semibold text-white mb-4">Student Reviews</h3>

      <div className="flex items-center gap-6 mb-6">
        <div className="text-center">
          <p className="text-4xl font-bold text-white">
            {avgRating.toFixed(1)}
          </p>
          <div className="flex items-center gap-0.5 mt-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-4 h-4 ${s <= Math.round(avgRating) ? "text-yellow-400 fill-yellow-400" : "text-white/20"}`}
              />
            ))}
          </div>
          <p className="text-xs text-white/40 mt-1">
            {totalRatings} review{totalRatings !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex-1 space-y-1">
          {[5, 4, 3, 2, 1].map((s) => {
            const count =
              stats?.[
                `${s === 5 ? "five" : s === 4 ? "four" : s === 3 ? "three" : s === 2 ? "two" : "one"}_star`
              ] || 0;
            const pct = totalRatings > 0 ? (count / totalRatings) * 100 : 0;
            return (
              <div key={s} className="flex items-center gap-2 text-xs">
                <span className="text-white/40 w-3">{s}</span>
                <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-yellow-400/60 rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-white/30 w-6 text-right">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {!userRating && (
        <div className="mb-6">
          {!showReview ? (
            <button
              onClick={() => setShowReview(true)}
              className="btn-primary w-full py-2.5 rounded-lg text-sm"
            >
              Write a Review
            </button>
          ) : (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="space-y-3"
            >
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    onMouseEnter={() => setHoverRating(s)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setNewRating(s)}
                    className="transition"
                  >
                    <Star
                      className={`w-7 h-7 transition ${(hoverRating || newRating) >= s ? "text-yellow-400 fill-yellow-400" : "text-white/20"}`}
                    />
                  </button>
                ))}
                {newRating > 0 && (
                  <span className="text-white/40 text-sm ml-2">
                    {newRating}/5
                  </span>
                )}
              </div>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="input-glass w-full px-4 py-2 rounded-lg text-white h-20 resize-none text-sm"
                placeholder="Share your experience (optional)..."
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setShowReview(false)}
                  className="flex-1 glass px-3 py-2 rounded-lg text-white/60 text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!newRating || submitting}
                  className="flex-1 btn-primary px-3 py-2 rounded-lg text-sm disabled:opacity-50"
                >
                  {submitting ? "..." : "Submit"}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {userRating && (
        <div className="mb-4 bg-blue-400/5 border border-blue-400/10 rounded-lg p-3">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-white/60">Your rating:</span>
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-3.5 h-3.5 ${s <= userRating.rating ? "text-yellow-400 fill-yellow-400" : "text-white/20"}`}
              />
            ))}
          </div>
          {userRating.review_text && (
            <p className="text-white/40 text-sm mt-1">
              {userRating.review_text}
            </p>
          )}
        </div>
      )}

      <div className="space-y-3 max-h-64 overflow-y-auto">
        {ratings
          .filter((r: any) => r.review_text)
          .map((r: any) => (
            <div key={r.id} className="border-t border-white/5 pt-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-white text-sm font-medium">
                  {r.student_name}
                </span>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3 h-3 ${s <= r.rating ? "text-yellow-400 fill-yellow-400" : "text-white/20"}`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-white/50 text-sm">{r.review_text}</p>
              <button
                onClick={() => toggleVote(r.id)}
                className={`flex items-center gap-1 mt-1.5 text-xs transition ${r.user_voted ? "text-blue-400" : "text-white/30 hover:text-white/50"}`}
              >
                <ThumbsUp className="w-3 h-3" /> Helpful ({r.helpful_count || 0}
                )
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}
