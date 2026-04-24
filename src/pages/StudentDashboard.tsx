"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import {
  Flame, Star, Zap, BookOpen, Clock, ArrowRight,
  ChevronRight, Trophy, Target, Play, User, X, Mail, Award
} from "lucide-react";

import { useUser } from "@/context/UserContext";
import { UserRole } from "../types/dashboard";
import { MOCK_COURSES } from "../dashboard/constants";

// 1. نقلنا fadeUp للخارج باش يعمل في كل مكان
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay },
});

export default function StudentDashboard() {
  const { user } = useUser();
  const [showProfile, setShowProfile] = useState(false);

  // 2. نتحقق لو user فارغ ونرجعو Loading
  if (!user) return null;
  
  const inProgress = MOCK_COURSES.filter((c) => (c.progress ?? 0) > 0);
  const allCourses = MOCK_COURSES;

  return (
    <div className="relative pb-12">
      {/* ... باقي الكود تاعك */}
      
      {/* مثال على الاستعمال الصحيح */}
      <motion.div {...fadeUp(0)} className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4">
        <div>
          <p className="text-xs uppercase tracking-widest mb-1" style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--txt-3)' }}>
            Welcome back
          </p>
          <h1 className="text-3xl font-black" style={{ fontFamily: "'Outfit', sans-serif", color: 'var(--txt)', letterSpacing: '-0.03em' }}>
            Hey, <span className="text-grad-primary">{user.name?.split(" ")[0]}</span> 👋
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--txt-2)" }}>
            You're on a {user.streak}-day streak. Keep it up!
          </p>
        </div>
        <Link href="/dashboard/courses">
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} className="btn-primary flex items-center gap-2" style={{ padding: "10px 22px" }}>
            Browse Courses <ArrowRight className="w-4 h-4" />
          </motion.button>
        </Link>
      </motion.div>

      {/* ... باقي الكود */}
    </div>
  );
}