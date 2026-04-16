"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Layers,
  FileText,
  Headphones,
  Plus,
  ChevronRight,
  Check,
  ArrowLeft,
  Upload,
  Palette,
  Image as ImageIcon,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { useUser } from "@/context/UserContext";
import {
  useTeacherCourses,
  useModuleBuilder,
  useLessonBuilder,
} from "@/hooks/useCourseBuilder";

import { CourseFormData, CourseLevel } from "@/types/course";
import { ListeningCardForm } from "@/components/listening/ListeningCardForm";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: "Course Info", icon: BookOpen },
  { id: 2, label: "Modules", icon: Layers },
  { id: 3, label: "Lessons", icon: FileText },
  { id: 4, label: "Cards", icon: Headphones },
];

const LEVEL_INFO: Record<
  CourseLevel,
  { color: string; bg: string; desc: string }
> = {
  Beginner: {
    color: "#34d399",
    bg: "rgba(52,211,153,0.12)",
    desc: "Stages 1-2 - Basic words & simple explanations",
  },
  Intermediate: {
    color: "#60a5fa",
    bg: "rgba(96,165,250,0.12)",
    desc: "Stages 2-3 - Explanations & conversations",
  },
  Advanced: {
    color: "#f472b6",
    bg: "rgba(244,114,182,0.12)",
    desc: "Stages 3-4 - Full conversations & lectures",
  },
};

const COURSE_PALETTE = [
  { hex: "#312e81", label: "Indigo", gradient: "linear-gradient(135deg,#1e1b4b,#312e81)" },
  { hex: "#4c1d95", label: "Violet", gradient: "linear-gradient(135deg,#2e1065,#4c1d95)" },
  { hex: "#065f46", label: "Emerald", gradient: "linear-gradient(135deg,#064e3b,#065f46)" },
  { hex: "#1e3a8a", label: "Blue", gradient: "linear-gradient(135deg,#0c1445,#1e3a8a)" },
  { hex: "#881337", label: "Rose", gradient: "linear-gradient(135deg,#4c0519,#881337)" },
  { hex: "#713f12", label: "Amber", gradient: "linear-gradient(135deg,#451a03,#713f12)" },
  { hex: "#164e63", label: "Cyan", gradient: "linear-gradient(135deg,#083344,#164e63)" },
  { hex: "#3f3f46", label: "Zinc", gradient: "linear-gradient(135deg,#18181b,#3f3f46)" },
];

// ─────────────────────────────────────────────────────────────────────────────
// StepBar
// ─────────────────────────────────────────────────────────────────────────────

function StepBar({ current }: { current: number }) {
  return (
    <div className="flex items-center mb-10">
      {STEPS.map((s, i) => {
        const done = current > s.id;
        const active = current === s.id;
        const Icon = s.icon;
        return (
          <div key={s.id} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1.5 min-w-[56px]">
              <motion.div
                animate={{ scale: active ? 1.15 : 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="w-10 h-10 rounded-full flex items-center justify-center shadow-sm"
                style={{
                  background: done
                    ? "#34d399"
                    : active
                      ? "var(--grad-primary, linear-gradient(135deg,#6366f1,#8b5cf6))"
                      : "var(--gl-fill-md, rgba(255,255,255,0.06))",
                  border: active
                    ? "none"
                    : "1px solid var(--gl-stroke, rgba(255,255,255,0.08))",
                  boxShadow: active ? "0 0 16px rgba(99,102,241,0.4)" : "none",
                }}
              >
                {done ? (
                  <Check className="w-4 h-4 text-white" />
                ) : (
                  <Icon
                    className="w-4 h-4"
                    style={{
                      color: active
                        ? "#fff"
                        : "var(--txt-3, rgba(255,255,255,0.4)",
                    }}
                  />
                )}
              </motion.div>
              <span
                className="text-xs font-medium whitespace-nowrap"
                style={{
                  color: active
                    ? "var(--txt-1, #fff)"
                    : "var(--txt-3, rgba(255,255,255,0.4)",
                }}
              >
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <motion.div
                className="flex-1 h-0.5 mx-2 rounded-full"
                animate={{
                  background:
                    current > s.id ? "#34d399" : "rgba(255,255,255,0.08)",
                }}
                transition={{ duration: 0.4 }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CourseVisualPicker
// ─────────────────────────────────────────────────────────────────────────────

function CourseVisualPicker({
  colorHex,
  thumbnailUrl,
  onColorChange,
  onUploadComplete,
  onClearImage,
  courseId,
}: {
  colorHex: string;
  thumbnailUrl: string;
  onColorChange: (hex: string) => void;
  onUploadComplete: (url: string) => void;
  onClearImage: () => void;
  courseId?: string | null;
}) {
  const [mode, setMode] = useState<"color" | "upload">(
    thumbnailUrl ? "upload" : "color",
  );
  const [preview, setPreview] = useState(thumbnailUrl || "");
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPreview(thumbnailUrl || "");
    setMode(thumbnailUrl ? "upload" : "color");
  }, [thumbnailUrl]);

  const handleUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setUploadError("Please upload an image file (JPG, PNG, WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("File too large. Maximum size is 5 MB.");
      return;
    }
    setUploadError("");
    setUploading(true);
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    const fd = new FormData();
    fd.append("image", file);
    if (courseId) fd.append("courseId", courseId);
    try {
      const res = await fetch("/api/courses/upload-image", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (data.url || data.imageUrl) {
        const url = data.url || data.imageUrl;
        setPreview(url);
        onUploadComplete(url);
      } else {
        setUploadError(data.error || data.message || "Upload failed. Please try again.");
        setPreview("");
      }
    } catch {
      setUploadError("Upload failed. Please check your connection.");
      setPreview("");
    } finally {
      setUploading(false);
    }
  };

  const clearImage = () => {
    setPreview("");
    onClearImage();
    if (fileRef.current) fileRef.current.value = "";
  };

  const previewGradient =
    COURSE_PALETTE.find((c) => c.hex === colorHex)?.gradient ||
    (colorHex
      ? `linear-gradient(135deg, ${colorHex}aa, ${colorHex})`
      : "linear-gradient(135deg,#1e1b4b,#312e81)");

  return (
    <div className="space-y-4">
      <div
        className="w-full h-28 rounded-xl overflow-hidden relative flex items-center justify-center"
        style={{
          background: thumbnailUrl ? "transparent" : previewGradient,
          border: "1px solid var(--gl-stroke, rgba(255,255,255,0.08))",
        }}
      >
        {thumbnailUrl ? (
          <>
            <img
              src={thumbnailUrl}
              alt="Course thumbnail"
              className="w-full h-full object-cover"
            />
            <button
              onClick={clearImage}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 flex items-center justify-center hover:bg-black/80 transition-colors"
            >
              <X className="w-3.5 h-3.5 text-white" />
            </button>
          </>
        ) : (
          <span className="text-white/30 text-xs">Course cover preview</span>
        )}
      </div>

      <div
        className="flex gap-2 p-1 rounded-xl"
        style={{ background: "var(--gl-fill-sm, rgba(255,255,255,0.04))" }}
      >
        {(["color", "upload"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              background:
                mode === m
                  ? "var(--gl-fill-md, rgba(255,255,255,0.1))"
                  : "transparent",
              color:
                mode === m
                  ? "var(--txt-1, #fff)"
                  : "var(--txt-3, rgba(255,255,255,0.4)",
            }}
          >
            {m === "color" ? (
              <Palette className="w-3.5 h-3.5" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            {m === "color" ? "Color" : "Image"}
          </button>
        ))}
      </div>

      {mode === "color" && (
        <div className="space-y-3">
          <div className="grid grid-cols-8 gap-2">
            {COURSE_PALETTE.map((c) => {
              const selected = colorHex === c.hex;
              return (
                <button
                  key={c.hex}
                  title={c.label}
                  onClick={() => {
                    onColorChange(c.hex);
                    onClearImage();
                    setPreview("");
                  }}
                  className="relative transition-transform hover:scale-110"
                  style={{
                    width: "100%",
                    aspectRatio: "1",
                    borderRadius: 8,
                    background: c.gradient,
                    outline: selected
                      ? "2px solid white"
                      : "2px solid transparent",
                    outlineOffset: selected ? 2 : 0,
                    boxShadow: selected ? `0 0 12px ${c.hex}88` : "none",
                  }}
                >
                  {selected && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <Check className="w-3 h-3 text-white drop-shadow" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex-shrink-0 border border-white/10"
              style={{ background: colorHex || "#000" }}
            />
            <input
              type="text"
              className="input-glass flex-1 text-sm font-mono"
              value={colorHex}
              onChange={(e) => {
                const val = e.target.value;
                if (/^#[0-9a-fA-F]{0,6}$/.test(val)) {
                  onColorChange(val);
                  onClearImage();
                  setPreview("");
                }
              }}
              placeholder="#312e81"
              maxLength={7}
            />
          </div>
        </div>
      )}

      {mode === "upload" && (
        <div className="space-y-2">
          {preview && !uploading ? (
            <div className="flex items-center gap-2">
              <img
                src={preview}
                alt=""
                className="w-12 h-12 object-cover rounded-lg"
              />
              <div className="flex-1 text-sm opacity-60 truncate">
                Image ready
              </div>
              <button
                onClick={() => fileRef.current?.click()}
                className="btn-glass text-xs px-3 py-1.5"
              >
                Change
              </button>
              <button
                onClick={clearImage}
                className="btn-glass text-xs px-3 py-1.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const file = e.dataTransfer.files[0];
                if (file) handleUpload(file);
              }}
              className="block cursor-pointer rounded-xl p-6 text-center transition-all"
              style={{
                border: `2px dashed ${dragOver ? "#6366f1" : "var(--gl-stroke, rgba(255,255,255,0.12))"}`,
                background: dragOver ? "rgba(99,102,241,0.08)" : "transparent",
              }}
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="w-7 h-7 animate-spin opacity-60" />
                  <span className="text-sm opacity-60">Uploading...</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <ImageIcon className="w-7 h-7 opacity-40" />
                  <div>
                    <span className="text-sm font-medium">
                      Drop an image or{" "}
                    </span>
                    <span className="text-sm font-medium text-indigo-400 underline underline-offset-2">
                      browse
                    </span>
                  </div>
                  <span className="text-xs opacity-40">
                    JPG, PNG, WebP - max 5 MB
                  </span>
                </div>
              )}
              <input
                type="file"
                hidden
                ref={fileRef}
                accept="image/*"
                onChange={(e) =>
                  e.target.files?.[0] && handleUpload(e.target.files[0])
                }
              />
            </label>
          )}
          {uploadError && (
            <div className="flex items-center gap-2 text-rose-400 text-xs">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              {uploadError}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared components
// ─────────────────────────────────────────────────────────────────────────────

function Field({
  label,
  children,
  required,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <div>
      <label
        className="text-sm font-medium mb-1.5 block"
        style={{ color: "var(--txt-2, rgba(255,255,255,0.7))" }}
      >
        {label}
        {required && <span className="text-rose-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

function StepFooter({
  onBack,
  onNext,
  nextLabel,
  nextLoading,
  nextDisabled,
  onSkip,
  skipLabel,
}: {
  onBack?: () => void;
  onNext: () => void;
  nextLabel: string;
  nextLoading?: boolean;
  nextDisabled?: boolean;
  onSkip?: () => void;
  skipLabel?: string;
}) {
  return (
    <div
      className="flex items-center gap-3 pt-6 mt-6"
      style={{
        borderTop: "1px solid var(--gl-stroke, rgba(255,255,255,0.08))",
      }}
    >
      {onBack && (
        <button
          onClick={onBack}
          className="btn-glass flex items-center gap-1.5 px-4 py-2.5"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      )}
      <div className="flex-1" />
      {onSkip && (
        <button
          onClick={onSkip}
          className="btn-glass px-4 py-2.5 text-sm opacity-60 hover:opacity-100 transition-opacity"
        >
          {skipLabel || "Skip"}
        </button>
      )}
      <button
        onClick={onNext}
        disabled={nextLoading || nextDisabled}
        className="btn-primary flex items-center gap-2 px-5 py-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {nextLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        {nextLabel}
        {!nextLoading && <ChevronRight className="w-4 h-4" />}
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 1
// ─────────────────────────────────────────────────────────────────────────────

function Step1CourseInfo({
  form,
  onFieldChange,
  onColorChange,
  onUploadComplete,
  onClearImage,
  onNext,
  saving,
  courseId,
  error,
}: {
  form: CourseFormData;
  onFieldChange: (k: keyof CourseFormData, v: any) => void;
  onColorChange: (hex: string) => void;
  onUploadComplete: (url: string) => void;
  onClearImage: () => void;
  onNext: () => void;
  saving: boolean;
  courseId: string | null;
  error?: string;
}) {
  return (
    <div className="space-y-5">
      {error && (
        <div
          className="flex items-center gap-2 text-rose-400 text-sm p-3 rounded-xl"
          style={{
            background: "rgba(244,63,94,0.1)",
            border: "1px solid rgba(244,63,94,0.25)",
          }}
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <Field label="Course title" required>
        <input
          className="input-glass w-full"
          value={form.title}
          onChange={(e) => onFieldChange("title", e.target.value)}
          placeholder="e.g. English for Engineers"
          autoFocus
        />
      </Field>

      <Field label="Description">
        <textarea
          className="input-glass w-full min-h-[88px] resize-none"
          value={form.description}
          onChange={(e) => onFieldChange("description", e.target.value)}
          placeholder="What will students learn in this course?"
        />
      </Field>

      <Field label="Level" required>
        <div className="flex gap-2 flex-wrap">
          {(["Beginner", "Intermediate", "Advanced"] as CourseLevel[]).map(
            (lvl) => {
              const info = LEVEL_INFO[lvl];
              const active = form.level === lvl;
              return (
                <button
                  key={lvl}
                  onClick={() => onFieldChange("level", lvl)}
                  className="flex-1 min-w-[120px] glass px-3 py-2.5 rounded-xl text-left transition-all"
                  style={{
                    border: active
                      ? `2px solid ${info.color}`
                      : "2px solid transparent",
                    background: active ? info.bg : undefined,
                  }}
                >
                  <div
                    className="font-semibold text-sm"
                    style={{ color: active ? info.color : undefined }}
                  >
                    {lvl}
                  </div>
                  <div className="text-xs opacity-50 mt-0.5 leading-snug">
                    {info.desc}
                  </div>
                </button>
              );
            },
          )}
        </div>
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Duration (hours)">
          <input
            className="input-glass w-full"
            type="number"
            min="0"
            step="0.5"
            value={form.duration_hours}
            onChange={(e) => onFieldChange("duration_hours", e.target.value)}
            placeholder="e.g. 4.5"
          />
        </Field>
        <Field label="Tags (comma-separated)">
          <input
            className="input-glass w-full"
            value={Array.isArray(form.tags) ? form.tags.join(", ") : form.tags || ""}
            onChange={(e) => onFieldChange("tags", e.target.value)}
            placeholder="grammar, speaking..."
          />
        </Field>
      </div>

      <Field label="Course visual">
        <CourseVisualPicker
          colorHex={form.color_hex}
          thumbnailUrl={form.thumbnail_url}
          onColorChange={onColorChange}
          onUploadComplete={onUploadComplete}
          onClearImage={onClearImage}
          courseId={courseId}
        />
      </Field>

      <StepFooter
        onNext={onNext}
        nextLabel="Continue"
        nextLoading={saving}
        nextDisabled={!form.title.trim()}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 2
// ─────────────────────────────────────────────────────────────────────────────

function Step2Modules({
  courseId,
  onNext,
  onBack,
}: {
  courseId: string;
  onNext: () => void;
  onBack: () => void;
}) {
  const { modules, loading, addModule } = useModuleBuilder(courseId);
  const [title, setTitle] = useState("");
  const [description, setDesc] = useState("");
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    if (!title.trim()) return;
    setAdding(true);
    await addModule({ title, description, listening_stages: [], speaking_stages: [] });
    setTitle("");
    setDesc("");
    setAdding(false);
  };

  return (
    <div className="space-y-5">
      <p className="text-sm opacity-50">
        Organise your course into modules. Add at least one to continue.
      </p>

      <div className="space-y-2">
        {loading && (
          <div className="flex items-center gap-2 opacity-40 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading...
          </div>
        )}
        {!loading && modules.length === 0 && (
          <div
            className="rounded-xl p-4 text-sm text-center opacity-40"
            style={{
              border: "1px dashed var(--gl-stroke, rgba(255,255,255,0.12))",
            }}
          >
            No modules yet - add one below
          </div>
        )}
        <AnimatePresence>
          {modules.map((m, i) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass px-4 py-3 rounded-xl flex items-center gap-3"
            >
              <span
                className="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0"
                style={{
                  background: "rgba(99,102,241,0.25)",
                  color: "#a5b4fc",
                }}
              >
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{m.title}</div>
                {m.description && (
                  <div className="text-xs opacity-40 truncate">
                    {m.description}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div
        className="rounded-xl p-4 space-y-3"
        style={{
          background: "var(--gl-fill-sm, rgba(255,255,255,0.04))",
          border: "1px solid var(--gl-stroke, rgba(255,255,255,0.08))",
        }}
      >
        <p className="text-sm font-semibold">Add a module</p>
        <input
          className="input-glass w-full"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="Module title *"
          autoFocus
        />
        <input
          className="input-glass w-full"
          value={description}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Short description (optional)"
        />
        <button
          onClick={handleAdd}
          disabled={adding || !title.trim()}
          className="btn-glass flex items-center gap-2 disabled:opacity-40"
        >
          {adding ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          Add Module
        </button>
      </div>

      <StepFooter
        onBack={onBack}
        onNext={onNext}
        nextLabel="Continue to Lessons"
        nextDisabled={modules.length === 0}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 3 — fetches its OWN modules so they're always fresh
// ─────────────────────────────────────────────────────────────────────────────

function Step3Lessons({
  courseId,
  onNext,
  onBack,
}: {
  courseId: string;
  onNext: (moduleId: string, lessonId: string) => void;
  onBack: () => void;
}) {
  const { modules } = useModuleBuilder(courseId);
  const [selectedModuleId, setSelectedModuleId] = useState<string>("");
  const effectiveModuleId = selectedModuleId || modules[0]?.id?.toString() || "";

  useEffect(() => {
    if (!selectedModuleId && modules.length > 0) {
      setSelectedModuleId(modules[0].id.toString());
    }
  }, [modules, selectedModuleId]);

  const { lessons, addLesson } = useLessonBuilder(courseId, effectiveModuleId);
  const [title, setTitle] = useState("");
  const [description, setDesc] = useState("");
  const [durationMinutes, setDuration] = useState("");
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    if (!title.trim()) return;
    if (!effectiveModuleId) return;
    setAdding(true);
    await addLesson({ title, description, duration_minutes: durationMinutes, topic: "" });
    setTitle("");
    setDesc("");
    setDuration("");
    setAdding(false);
  };

  const handleContinue = () => {
    const firstLesson = lessons[0];
    onNext(effectiveModuleId, firstLesson?.id?.toString() ?? "");
  };

  return (
    <div className="space-y-5">
      <p className="text-sm opacity-50">
        Add lessons inside your modules. You can add more after publishing.
      </p>

      {modules.length > 1 && (
        <Field label="Module">
          <div className="flex gap-2 flex-wrap">
            {modules.map((m) => {
              const active = selectedModuleId === m.id.toString();
              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedModuleId(m.id.toString())}
                  className="btn-glass text-sm"
                  style={{
                    border: active
                      ? "2px solid #60a5fa"
                      : "2px solid transparent",
                    background: active ? "rgba(96,165,250,0.1)" : undefined,
                    color: active ? "#60a5fa" : undefined,
                  }}
                >
                  {m.title}
                </button>
              );
            })}
          </div>
        </Field>
      )}

      <div className="space-y-2">
        {!effectiveModuleId && (
          <div className="flex items-center gap-2 opacity-40 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading modules...
          </div>
        )}
        {effectiveModuleId && lessons.length === 0 && (
          <div
            className="rounded-xl p-4 text-sm text-center opacity-40"
            style={{
              border: "1px dashed var(--gl-stroke, rgba(255,255,255,0.12))",
            }}
          >
            No lessons in this module yet - add one below
          </div>
        )}
        <AnimatePresence>
          {lessons.map((l, i) => (
            <motion.div
              key={l.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass px-4 py-3 rounded-xl flex items-center gap-3"
            >
              <span
                className="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(96,165,250,0.2)", color: "#93c5fd" }}
              >
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{l.title}</div>
                {l.duration_minutes && (
                  <div className="text-xs opacity-40">
                    {l.duration_minutes} min
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div
        className="rounded-xl p-4 space-y-3"
        style={{
          background: "var(--gl-fill-sm, rgba(255,255,255,0.04))",
          border: "1px solid var(--gl-stroke, rgba(255,255,255,0.08))",
        }}
      >
        <p className="text-sm font-semibold">Add a lesson</p>
        <input
          className="input-glass w-full"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="Lesson title *"
          autoFocus
        />
        <input
          className="input-glass w-full"
          value={description}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Description (optional)"
        />
        <input
          className="input-glass w-full"
          type="number"
          min="1"
          value={durationMinutes}
          onChange={(e) => setDuration(e.target.value)}
          placeholder="Duration in minutes (optional)"
        />
        <button
          onClick={handleAdd}
          disabled={adding || !title.trim() || !effectiveModuleId}
          className="btn-glass flex items-center gap-2 disabled:opacity-40"
        >
          {adding ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          Add Lesson
        </button>
      </div>

      <StepFooter
        onBack={onBack}
        onNext={handleContinue}
        nextLabel="Continue to Cards"
        nextDisabled={lessons.length === 0}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 4
// ─────────────────────────────────────────────────────────────────────────────

function Step4Cards({
  courseId,
  moduleId,
  lessonId,
  teacherId,
  onFinish,
  onBack,
}: {
  courseId: string;
  moduleId: string;
  lessonId: string;
  teacherId: string;
  onFinish: () => void;
  onBack: () => void;
}) {
  const [publishing, setPublishing] = useState(false);

  const handleFinish = async () => {
    setPublishing(true);
    await onFinish();
  };

  return (
    <div className="space-y-5">
      <p className="text-sm opacity-50">
        Add listening cards to your first lesson. You can always add more later.
      </p>

      {lessonId ? (
        <ListeningCardForm
          courseId={courseId}
          moduleId={moduleId}
          teacherId={teacherId}
          lessonId={lessonId}
        />
      ) : (
        <div
          className="rounded-xl p-4 text-sm opacity-40 text-center"
          style={{
            border: "1px dashed var(--gl-stroke, rgba(255,255,255,0.12))",
          }}
        >
          No lesson selected - go back and add a lesson first.
        </div>
      )}

      <StepFooter
        onBack={onBack}
        onNext={handleFinish}
        nextLabel={publishing ? "Publishing..." : "Publish Course"}
        nextLoading={publishing}
        onSkip={handleFinish}
        skipLabel="Skip & Publish"
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Page
//
// FIX: The disappearing content bug was caused by conditional rendering
// unmounting the DOM tree. Now we use CSS visibility instead of destroying
// the DOM, so inputs stay permanently mounted and never disappear.
// ─────────────────────────────────────────────────────────────────────────────

export default function CreateCoursePage() {
  const router = useRouter();
  const { user, loading } = useUser();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [courseId, setCourseId] = useState<string | null>(null);
  const [lessonId, setLessonId] = useState<string>("");
  const [selectedModuleId, setSelectedModuleId] = useState<string>("");
  const [step1Error, setStep1Error] = useState<string>("");

  const [courseForm, setCourseForm] = useState<CourseFormData>({
    title: "",
    description: "",
    level: "Beginner",
    thumbnail_url: "",
    color_hex: "#312e81",
    duration_hours: "",
    tags: [],
    status: "draft",
  });

  const teacherId = user?.id?.toString() ?? "";
  const { createCourse, publishCourse } = useTeacherCourses(teacherId);

  const handleFieldChange = useCallback((k: keyof CourseFormData, v: any) => {
    setCourseForm(prev => ({ ...prev, [k]: v }));
  }, []);

  const handleColorChange = useCallback((hex: string) => {
    setCourseForm(prev => ({ ...prev, color_hex: hex, thumbnail_url: "" }));
  }, []);

  const handleUploadComplete = useCallback((url: string) => {
    setCourseForm(prev => ({ ...prev, thumbnail_url: url, color_hex: "" }));
  }, []);

  const handleClearImage = useCallback(() => {
    setCourseForm(prev => ({ ...prev, thumbnail_url: "" }));
  }, []);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  const handleStep1Next = async () => {
    setStep1Error("");
    if (!user?.id) {
      setStep1Error("You must be logged in to create a course. Please log in and try again.");
      return;
    }
    setSaving(true);
    const id = await createCourse(courseForm);
    setSaving(false);
    if (id) {
      setCourseId(id);
      setStep(2);
    } else {
      setStep1Error(
        "Failed to create course. Please check your connection and try again.",
      );
    }
  };

  const handleStep2Next = () => setStep(3);

  const handleStep3Next = (moduleId: string, firstLessonId: string) => {
    setSelectedModuleId(moduleId);
    setLessonId(firstLessonId);
    setStep(4);
  };

  const handleFinish = async () => {
    if (courseId) {
      await publishCourse(courseId);
      router.push("/dashboard/teacher");
    }
  };

  const isReady = !loading && !!user;

  return (
    <div className="p-6 md:p-10 max-w-2xl mx-auto" style={{ position: "relative" }}>
      {!isReady && (
        <div className="animate-pulse">
          <div className="mb-8 space-y-2">
            <div className="h-7 bg-white/10 rounded w-1/2" />
            <div className="h-4 bg-white/10 rounded w-1/3" />
          </div>
          <div className="flex gap-2 mb-10">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-2 flex-1 bg-white/10 rounded-full" />
            ))}
          </div>
          <div className="space-y-4">
            <div className="h-12 bg-white/10 rounded-xl" />
            <div className="h-28 bg-white/10 rounded-xl" />
            <div className="h-12 bg-white/10 rounded-xl w-2/3" />
          </div>
        </div>
      )}

      <div style={{ visibility: isReady ? "visible" : "hidden" }}>
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Create a new course</h1>
          <p className="text-sm opacity-40 mt-1">
            Step {step} of {STEPS.length} - {STEPS[step - 1].label}
          </p>
        </div>

        <StepBar current={step} />

        <div>
          {step === 1 && (
            <Step1CourseInfo
              form={courseForm}
              onFieldChange={handleFieldChange}
              onColorChange={handleColorChange}
              onUploadComplete={handleUploadComplete}
              onClearImage={handleClearImage}
              onNext={handleStep1Next}
              saving={saving}
              courseId={courseId}
              error={step1Error}
            />
          )}
          {step === 2 && courseId && (
            <Step2Modules
              courseId={courseId}
              onNext={handleStep2Next}
              onBack={() => setStep(1)}
            />
          )}
          {step === 3 && courseId && (
            <Step3Lessons
              courseId={courseId}
              onNext={handleStep3Next}
              onBack={() => setStep(2)}
            />
          )}
          {step === 4 && courseId && user && (
            <Step4Cards
              courseId={courseId}
              moduleId={selectedModuleId}
              lessonId={lessonId}
              teacherId={user.id}
              onFinish={handleFinish}
              onBack={() => setStep(3)}
            />
          )}
        </div>
      </div>
    </div>
  );
}