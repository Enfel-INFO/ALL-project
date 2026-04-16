// src/components/hero/HeroSearch.tsx
"use client";
import { useState } from "react";
import { Search } from "lucide-react";

export function HeroSearch() {
  const [query, setQuery] = useState("");

  return (
    <div
      className="glass flex items-center gap-3 px-4 py-3 w-full max-w-xl"
      style={{ borderRadius: '16px' }}
    >
      <Search className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--txt-3)' }} />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search lessons, topics, or keywords..."
        className="flex-1 outline-none bg-transparent text-sm"
        style={{ color: 'var(--txt)', fontFamily: "'Outfit', sans-serif" }}
      />
      <button
        className="btn-primary"
        style={{ padding: '6px 18px', fontSize: '0.82rem' }}
      >
        Search
      </button>
    </div>
  );
}