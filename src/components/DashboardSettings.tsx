// src/pages/DashboardSettings.tsx
import { motion } from "framer-motion";
import {
  Bell,
  Shield,
  Palette,
  Smartphone,
  CreditCard,
  ChevronRight,
  Camera,
} from "lucide-react";

import { useUser } from "../context/UserContext";
import { UserRole } from "../types/dashboard";

export default function DashboardSettings() {
  const { user } = useUser();

if (!user) return null;
  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-12">
      {/* ───────────────── Header ───────────────── */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <p
          className="text-xs uppercase tracking-widest mb-1"
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            color: "var(--txt-3)",
          }}
        >
          Account
        </p>

        <h1
          className="text-3xl font-black"
          style={{
            fontFamily: "'Outfit', sans-serif",
            color: "var(--txt)",
            letterSpacing: "-0.03em",
          }}
        >
          Settings
        </h1>
      </motion.div>

      {/* ───────────────── Profile Card ───────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="glass-xx overflow-hidden"
      >
        {/* Top Section */}
        <div
          className="p-8 flex flex-col md:flex-row items-center gap-6"
          style={{
            borderBottom: "1px solid var(--gl-stroke)",
            background:
              "linear-gradient(135deg,rgba(79,70,229,0.08),transparent)",
          }}
        >
          {/* Avatar */}
          <div className="relative group">
            <img
              src={user.avatar}
              alt="Avatar"
              className="w-24 h-24 rounded-full object-cover"
              style={{ border: "3px solid rgba(79,70,229,0.4)" }}
            />
            <button
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full flex items-center justify-center"
              style={{
                background: "var(--grad-primary)",
                border: "2px solid var(--bg-base)",
              }}
            >
              <Camera className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* User Info */}
          <div className="flex-1 text-center md:text-left">
            <h2
              className="text-xl font-black"
              style={{
                color: "var(--txt)",
                fontFamily: "'Outfit', sans-serif",
              }}
            >
              {user.name}
            </h2>

            <p className="text-sm" style={{ color: "var(--txt-3)" }}>
              {user.email}
            </p>

            <div className="mt-3 flex flex-wrap justify-center md:justify-start gap-2">
              <span
                className="text-xs font-bold px-3 py-1 rounded-full"
                style={{
                  background: "rgba(79,70,229,0.15)",
                  color: "#818cf8",
                  border: "1px solid rgba(79,70,229,0.3)",
                }}
              >
                {user.role === UserRole.TEACHER ? "TEACHER" : "STUDENT"}
              </span>

              <span
                className="text-xs font-bold px-3 py-1 rounded-full"
                style={{
                  background: "var(--gl-fill)",
                  color: "var(--txt-2)",
                  border: "1px solid var(--gl-stroke)",
                }}
              >
                LEVEL {user.level}
              </span>
            </div>
          </div>

          <button
            className="btn-primary"
            style={{ padding: "10px 20px", fontSize: "0.85rem" }}
          >
            Edit Profile
          </button>
        </div>

        {/* Settings List */}
        <div>
          {[
            {
              icon: Bell,
              label: "Notifications",
              desc: "Manage alerts, reminders, and news.",
              color: "#818cf8",
            },
            {
              icon: Shield,
              label: "Security",
              desc: "Password, 2FA, and login history.",
              color: "#10b981",
            },
            {
              icon: Palette,
              label: "Appearance",
              desc: "Themes, accessibility, and visual density.",
              color: "#a855f7",
            },
            {
              icon: Smartphone,
              label: "Devices",
              desc: "Authorized devices and active sessions.",
              color: "#f97316",
            },
            {
              icon: CreditCard,
              label: "Billing",
              desc: "Your plan, receipts, and payment methods.",
              color: "#06b6d4",
            },
          ].map(({ icon: Icon, label, desc, color }, i) => (
            <motion.button
              key={i}
              whileHover={{ x: 4 }}
              className="w-full p-6 flex items-center justify-between text-left group transition-colors"
              style={{ borderTop: "1px solid var(--gl-stroke)" }}
            >
              <div className="flex items-center gap-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    background: "var(--gl-fill)",
                    border: "1px solid var(--gl-stroke)",
                  }}
                >
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>

                <div>
                  <p
                    className="font-bold text-sm"
                    style={{ color: "var(--txt)" }}
                  >
                    {label}
                  </p>
                  <p className="text-xs" style={{ color: "var(--txt-3)" }}>
                    {desc}
                  </p>
                </div>
              </div>

              <ChevronRight
                className="w-4 h-4 transition-transform group-hover:translate-x-1"
                style={{ color: "var(--txt-3)" }}
              />
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* ───────────────── Danger Zone ───────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="p-7 rounded-3xl"
        style={{
          background: "rgba(244,63,94,0.05)",
          border: "1px solid rgba(244,63,94,0.2)",
        }}
      >
        <h3
          className="text-lg font-black mb-1"
          style={{
            color: "#f43f5e",
            fontFamily: "'Outfit', sans-serif",
          }}
        >
          Danger Zone
        </h3>

        <p className="text-sm mb-5" style={{ color: "var(--txt-2)" }}>
          Once you delete your account, there is no going back.
        </p>

        <button
          className="btn-glass text-sm"
          style={{
            padding: "8px 20px",
            border: "1px solid rgba(244,63,94,0.4)",
            color: "#f43f5e",
          }}
        >
          Delete Account
        </button>
      </motion.div>
    </div>
  );
}