"use client";
// src/components/layout/MobileMenu.tsx
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        className="md:hidden btn-glass"
        style={{ padding: "8px 10px" }}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle menu"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
              onClick={() => setIsOpen(false)}
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="glass-xx fixed inset-y-0 right-0 w-72 z-50 p-8 flex flex-col"
              style={{ borderRadius: "28px 0 0 28px" }}
            >
              <div className="flex items-center justify-between mb-10">
                <span className="text-xl font-black">
                  <span className="text-grad-primary">Engi</span>
                  <span style={{ color: "var(--txt)" }}>Dev</span>
                </span>
                <button className="btn-glass" style={{ padding: "6px 8px" }} onClick={() => setIsOpen(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex flex-col gap-4 flex-1">
                {["Home", "Courses", "Features", "About"].map((item) => (
                  <a
                    key={item}
                    href={item === "Home" ? "#" : `#${item.toLowerCase()}`}
                    className="text-lg font-medium transition-colors"
                    style={{ color: "var(--txt-2)" }}
                    onClick={() => setIsOpen(false)}
                  >
                    {item}
                  </a>
                ))}
              </nav>

              <div className="flex flex-col gap-3 mt-8">
                <Link href="/login" onClick={() => setIsOpen(false)}>
                  <button className="btn-glass w-full">Log In</button>
                </Link>
                <Link href="/signup" onClick={() => setIsOpen(false)}>
                  <button className="btn-primary w-full">Sign Up →</button>
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}