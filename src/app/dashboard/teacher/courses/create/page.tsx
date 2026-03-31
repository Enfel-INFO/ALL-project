"use client";

// src/app/dashboard/teacher/courses/create/page.tsx
// Full multi-step course creation flow for teachers.
// Step 1 → Course Info  →  Step 2 → Modules  →  Step 3 → Lessons  →  Step 4 → Cards  →  Done

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Layers,
  FileText,
  Headphones,
  Mic,
  Plus,
  ChevronRight,
  Check,
  Trash2,
  ArrowLeft,
  Upload,
  Palette,
  Image as ImageIcon,
  X,
  Loader2,
} from "lucide-react";

import { useUser } from "@/context/UserContext";
import {
  useTeacherCourses,
  useModuleBuilder,
  useLessonBuilder,
} from "@/hooks/useCourseBuilder";

import {
  CourseFormData,
  ModuleFormData,
  LessonFormData,
  CourseLevel,
} from "@/types/course";

import { ListeningCardForm } from "@/components/listening/ListeningCardForm";

//////////////////////////////////////////////////////////////////////////////////////
// Step config
//////////////////////////////////////////////////////////////////////////////////////

const STEPS = [
  { id: 1, label: "Course Info", icon: BookOpen },
  { id: 2, label: "Modules", icon: Layers },
  { id: 3, label: "Lessons", icon: FileText },
  { id: 4, label: "Cards", icon: Headphones },
];

const LEVEL_INFO: Record<CourseLevel, { color: string; desc: string }> = {
  Beginner: {
    color: "#34d399",
    desc: "Stages 1–2 · Basic words and simple explanations",
  },
  Intermediate: {
    color: "#60a5fa",
    desc: "Stages 2–3 · Explanations and conversations",
  },
  Advanced: {
    color: "#f472b6",
    desc: "Stages 3–4 · Conversations and full lectures",
  },
};

const STAGE_PAIRS: Record<
  CourseLevel,
  { listening: number[]; speaking: number[] }
> = {
  Beginner: { listening: [1, 2], speaking: [1, 2] },
  Intermediate: { listening: [2, 3], speaking: [2, 3] },
  Advanced: { listening: [3, 4], speaking: [3, 4] },
};

//////////////////////////////////////////////////////////////////////////////////////
// Step bar
//////////////////////////////////////////////////////////////////////////////////////

function StepBar({ current }: { current: number }) {
  return (
    <div className="flex items-center mb-10">
      {STEPS.map((s, i) => {
        const done = current > s.id;
        const active = current === s.id;
        const Icon = s.icon;

        return (
          <div key={s.id} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1.5">

              <motion.div
                animate={{ scale: active ? 1.1 : 1 }}
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{
                  background: done
                    ? "#34d399"
                    : active
                    ? "var(--grad-primary)"
                    : "var(--gl-fill-md)",
                }}
              >
                {done ? (
                  <Check className="w-4 h-4 text-white" />
                ) : (
                  <Icon
                    className="w-4 h-4"
                    style={{ color: active ? "#fff" : "var(--txt-3)" }}
                  />
                )}
              </motion.div>

              <span className="text-xs">{s.label}</span>

            </div>

            {i < STEPS.length - 1 && (
              <div className="flex-1 h-px mx-3"
                style={{
                  background:
                    current > s.id ? "#34d399" : "var(--gl-stroke)",
                }}
              />
            )}

          </div>
        );
      })}
    </div>
  );
}

//////////////////////////////////////////////////////////////////////////////////////
// COURSE VISUAL PICKER (upload + color)
//////////////////////////////////////////////////////////////////////////////////////

const COURSE_PALETTE = [
  { hex: "#312e81", preview: "linear-gradient(135deg,#1e1b4b,#312e81)" },
  { hex: "#4c1d95", preview: "linear-gradient(135deg,#2e1065,#4c1d95)" },
  { hex: "#065f46", preview: "linear-gradient(135deg,#064e3b,#065f46)" },
  { hex: "#1e3a8a", preview: "linear-gradient(135deg,#0c1445,#1e3a8a)" },
  { hex: "#881337", preview: "linear-gradient(135deg,#4c0519,#881337)" },
];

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

  const [mode, setMode] = useState(thumbnailUrl ? "upload" : "color");
  const [preview, setPreview] = useState(thumbnailUrl || "");
  const [uploading, setUploading] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {

    setUploading(true);

    const fd = new FormData();
    fd.append("image", file);

    if (courseId)
      fd.append("courseId", courseId);

    const res = await fetch("/api/courses/upload-image", {
      method: "POST",
      body: fd,
    });

    const data = await res.json();

    setUploading(false);

    if (data.success) {
      setPreview(data.imageUrl);
      onUploadComplete(data.imageUrl);
    }
  };

  return (
    <div className="space-y-4">

      {/* tabs */}

      <div className="flex gap-2">

        <button
          onClick={() => setMode("color")}
          className="btn-glass"
        >
          <Palette className="w-4 h-4"/> Color
        </button>

        <button
          onClick={() => setMode("upload")}
          className="btn-glass"
        >
          <Upload className="w-4 h-4"/> Upload
        </button>

      </div>

      {mode === "color" && (

        <div className="flex gap-2 flex-wrap">

          {COURSE_PALETTE.map(c => (

            <button
              key={c.hex}
              onClick={() => {
                onColorChange(c.hex);
                onClearImage();
              }}
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: c.preview,
              }}
            />

          ))}

        </div>

      )}

      {mode === "upload" && (

        <div>

          {preview ? (

            <div>

              <img
                src={preview}
                className="w-full h-36 object-cover rounded-lg"
              />

              <button onClick={() => fileRef.current?.click()}>
                change
              </button>

            </div>

          ) : (

            <label className="glass p-8 text-center cursor-pointer block">

              <ImageIcon className="w-8 h-8 mx-auto mb-2"/>

              Upload image

              <input
                type="file"
                hidden
                ref={fileRef}
                onChange={e =>
                  e.target.files?.[0] &&
                  handleUpload(e.target.files[0])
                }
              />

            </label>

          )}

        </div>

      )}

    </div>
  );
}

//////////////////////////////////////////////////////////////////////////////////////
// STEP 1
//////////////////////////////////////////////////////////////////////////////////////

function Step1CourseInfo({
  form,
  setForm,
  onNext,
  saving,
  courseId,
}: any) {

  const set = (k: any, v: any) =>
    setForm({ ...form, [k]: v });

  return (

    <div className="space-y-6">

      <Field label="Course title">

        <input
          value={form.title}
          onChange={e => set("title", e.target.value)}
        />

      </Field>

      <Field label="Description">

        <textarea
          value={form.description}
          onChange={e => set("description", e.target.value)}
        />

      </Field>

      <Field label="Course Visual">

        <CourseVisualPicker
          colorHex={form.color_hex}
          thumbnailUrl={form.thumbnail_url}
          onColorChange={hex => {
            set("color_hex", hex);
            set("thumbnail_url", "");
          }}
          onUploadComplete={url => {
            set("thumbnail_url", url);
            set("color_hex", "");
          }}
          onClearImage={() => set("thumbnail_url", "")}
          courseId={courseId}
        />

      </Field>

      <NextButton
        onClick={onNext}
        loading={saving}
        label="Continue"
      />

    </div>

  );
}

//////////////////////////////////////////////////////////////////////////////////////
// MAIN PAGE
//////////////////////////////////////////////////////////////////////////////////////

export default function CreateCoursePage() {

  const router = useRouter();
  const { user } = useUser();

  const [step, setStep] = useState(1);
  const [courseId, setCourseId] = useState<string | null>(null);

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

  const { createCourse, publishCourse } =
    useTeacherCourses(user?.id ?? "");

  const handleNext = async () => {

    const id = await createCourse(courseForm);

    if (id) {

      setCourseId(id);
      setStep(2);

    }

  };

  return (

    <div className="p-8 max-w-xl mx-auto">

      <StepBar current={step}/>

      {step === 1 && (

        <Step1CourseInfo
          form={courseForm}
          setForm={setCourseForm}
          onNext={handleNext}
          courseId={courseId}
        />

      )}

    </div>

  );
}

//////////////////////////////////////////////////////////////////////////////////////
// small components
//////////////////////////////////////////////////////////////////////////////////////

function Field({ label, children }: any) {

  return (

    <div>

      <label className="text-sm">{label}</label>

      {children}

    </div>

  );

}

function NextButton({ onClick, label }: any) {

  return (

    <button
      onClick={onClick}
      className="btn-primary"
    >

      {label}

    </button>

  );

}