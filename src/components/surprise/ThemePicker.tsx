"use client";

import type { SurpriseTheme } from "@/lib/surprise-schema";

interface ThemePickerProps {
  value: SurpriseTheme;
  onChange: (theme: SurpriseTheme) => void;
}

const OPTIONS: Array<{ id: SurpriseTheme; title: string; desc: string }> = [
  { id: "classic", title: "كلاسيك 💖", desc: "التصميم الوردي الدافئ" },
  { id: "birthday", title: "عيد ميلاد 💙", desc: "سكرابوك ورقي أزرق" },
];

export default function ThemePicker({ value, onChange }: ThemePickerProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
      <p className="mb-2 text-xs font-medium text-slate-muted">اختر تصميم المفاجأة</p>
      <div className="grid grid-cols-2 gap-3">
        {OPTIONS.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              aria-pressed={active}
              className={`group relative overflow-hidden rounded-xl border text-left transition-all duration-200 ${
                active
                  ? "border-pink-400 shadow-[0_0_0_2px_rgba(236,72,153,0.25)]"
                  : "border-white/10 hover:border-white/25"
              }`}
            >
              {opt.id === "classic" ? (
                <div className="flex h-20 flex-col justify-center bg-gradient-to-br from-[#1a0a1e] via-[#3a123d] to-[#1a0a1e] p-3">
                  <span className="text-lg leading-none">💖</span>
                  <span className="mt-1.5 text-[10px] font-semibold tracking-wide text-pink-200">مفاجأة خاصة</span>
                </div>
              ) : (
                <div className="flex h-20 flex-col justify-center overflow-hidden bg-[#f2efe8] p-3 text-[#2c3f72]">
                  <span
                    className="text-base leading-none"
                    style={{ fontFamily: "var(--font-script), var(--font-arabic-script), cursive" }}
                  >
                    just for you
                  </span>
                  <span className="mt-1.5 text-[10px] tracking-[0.2em] text-[#2c3f72]/70">BIRTHDAY</span>
                </div>
              )}
              <div className="flex items-center justify-between gap-2 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-light">{opt.title}</p>
                  <p className="truncate text-[10px] text-slate-muted">{opt.desc}</p>
                </div>
                {active && <span className="text-xs text-pink-400">✓</span>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
