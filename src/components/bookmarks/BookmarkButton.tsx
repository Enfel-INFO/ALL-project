"use client";
// src/components/bookmarks/BookmarkButton.tsx

import { useState } from "react";
import { Bookmark } from "lucide-react";
import { useUser } from "@/context/UserContext";

interface BookmarkButtonProps {
  targetType: "course" | "lesson" | "assessment";
  targetId: number;
  initialBookmarked?: boolean;
  size?: number;
  style?: React.CSSProperties;
}

export default function BookmarkButton({ targetType, targetId, initialBookmarked = false, size = 18, style }: BookmarkButtonProps) {
  const { user } = useUser();
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (!user?.id || loading) return;
    setLoading(true);
    try {
      if (bookmarked) {
        await fetch("/api/bookmarks", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ target_type: targetType, target_id: targetId }),
        });
        setBookmarked(false);
      } else {
        await fetch("/api/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ target_type: targetType, target_id: targetId }),
        });
        setBookmarked(true);
      }
    } catch (err) {
      console.error("Error toggling bookmark:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={loading}
      title={bookmarked ? "Remove bookmark" : "Bookmark this"}
      style={{
        width: 36, height: 36, borderRadius: 10, border: "1px solid",
        borderColor: bookmarked ? "rgba(249,115,22,0.3)" : "var(--gl-stroke)",
        background: bookmarked ? "rgba(249,115,22,0.12)" : "var(--gl-fill-md)",
        cursor: loading ? "default" : "pointer",
        display: "flex", alignItems: "center", justifyContent: "center",
        transition: "all 0.15s",
        opacity: loading ? 0.5 : 1,
        ...style,
      }}>
      <Bookmark
        style={{
          width: size, height: size,
          color: bookmarked ? "#f97316" : "var(--txt-3)",
          fill: bookmarked ? "#f97316" : "none",
          transition: "all 0.15s",
        }}
      />
    </button>
  );
}