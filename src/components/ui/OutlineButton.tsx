// src/components/ui/OutlineButton.tsx
"use client";
import { motion } from "framer-motion";
import { ButtonHTMLAttributes } from "react";

interface OutlineButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'default' | 'lg';
}

export function OutlineButton({ className = "", size, children, style, ...props }: OutlineButtonProps) {
  const padding = size === 'sm' ? '6px 16px' : size === 'lg' ? '14px 32px' : '10px 24px';

  return (
    <motion.div
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      style={{ display: 'inline-block' }}
    >
      <button
        className={`btn-glass ${className}`}
        style={{ padding, ...style }}
        {...props}
      >
        {children}
      </button>
    </motion.div>
  );
}