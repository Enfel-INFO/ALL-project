"use client";
// src/components/layout/Navbar.tsx
import Link from "next/link";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function Navbar() {
  return (
    <header
      className="glass-x sticky top-0 z-50 w-full px-8 py-4 flex items-center justify-between"
      style={{ borderRadius: 0, borderLeft: "none", borderRight: "none", borderTop: "none" }}
    >
      {/* Logo */}
      <div className="text-2xl font-black tracking-tight" style={{ fontFamily: "'Outfit', sans-serif" }}>
        <span className="text-grad-primary">Engi</span>
        <span style={{ color: "var(--txt)" }}>Dev</span>
      </div>

      {/* Desktop nav */}
      <nav className="hidden md:flex gap-8 text-sm font-medium" style={{ color: "var(--txt-2)" }}>
        {["Home", "Courses", "Features", "About"].map((item) => (
          <a
            key={item}
            href={item === "Home" ? "#" : `#${item.toLowerCase()}`}
            className="transition-colors hover:text-white"
            style={{ color: "inherit" }}
          >
            {item}
          </a>
        ))}
      </nav>

      {/* Actions */}
      <div className="hidden md:flex items-center gap-3">
        <ThemeToggle />
        <Link href="/login">
          <button className="btn-glass" style={{ padding: "8px 20px", fontSize: "0.85rem" }}>
            Log In
          </button>
        </Link>
        <Link href="/signup">
          <button className="btn-primary" style={{ padding: "8px 20px", fontSize: "0.85rem" }}>
            Sign Up →
          </button>
        </Link>
      </div>

      {/* Mobile hamburger */}
      <MobileMenu />
    </header>
  );
}