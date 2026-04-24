'use client';

import { useState } from "react";
import { Dark } from "./DarkProfile";
import { Light } from "./LightProfile";
export default function ProfilePage() {
  const [isDark, setIsDark] = useState(true);

  const toggleTheme = () => {
    setIsDark((current) => !current);
  };

  if (isDark) {
    return <Dark onToggle={toggleTheme} />;
  }

  return <Light onToggle={toggleTheme} />;
}