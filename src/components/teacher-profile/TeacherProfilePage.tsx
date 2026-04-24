'use client';
import { useState } from "react";
import { TeacherDark } from "./TeacherDarkProfile";
import { TeacherLight } from "./TeacherLightProfile";

export default function TeacherProfilePage() {
  const [isDark, setIsDark] = useState(true);
  return isDark
    ? <TeacherDark onToggle={() => setIsDark(false)} />
    : <TeacherLight onToggle={() => setIsDark(true)} />;
}