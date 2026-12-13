"use client";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(
    (document.documentElement.dataset.theme || "dark") === "dark"),
    []
  );
  return (
    <button className="tt" type="button" aria-pressed={dark} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => {
        const n = dark ? "light" : "dark";
        document.documentElement.dataset.theme = n;
        try {
          localStorage.setItem("admin-theme", n);
        } catch {

        }
        setDark(!dark);
      }}>
      <span aria-hidden="true">
        {dark ? "☼" : "◐"}
      </span>
      {dark ? "Light" : "Dark"}
    </button>
  );
}
