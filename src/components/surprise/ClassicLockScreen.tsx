"use client";

import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { seededRandom } from "@/lib/seeded-random";

interface ClassicLockScreenProps {
  title: string;
  password: string;
  onPasswordChange: (value: string) => void;
  error: string;
  shake: boolean;
  onSubmit: () => void;
}

export default function ClassicLockScreen({
  title,
  password,
  onPasswordChange,
  error,
  shake,
  onSubmit,
}: ClassicLockScreenProps) {
  const [runawayPos, setRunawayPos] = useState({ x: 0, y: 0 });
  const [runawayCount, setRunawayCount] = useState(0);

  const handleRunaway = useCallback(() => {
    const maxX = 120;
    const maxY = 80;
    const newX = (Math.random() - 0.5) * 2 * maxX;
    const newY = (Math.random() - 0.5) * 2 * maxY;
    setRunawayPos({ x: newX, y: newY });
    setRunawayCount((c) => c + 1);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a0a1e] via-[#2d0a2e] to-[#1a0a1e] flex items-center justify-center p-5 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(244,63,94,0.08)_0%,transparent_70%)]" />
      {[...Array(18)].map((_, i) => (
        <motion.div key={i} className="absolute pointer-events-none select-none" style={{ fontSize: `${10 + seededRandom(i, 1) * 16}px` }}
          initial={{ x: seededRandom(i, 2) * (typeof window !== "undefined" ? window.innerWidth : 1000), y: (typeof window !== "undefined" ? window.innerHeight : 900) + 50, opacity: 0.08 + seededRandom(i, 3) * 0.12 }}
          animate={{ y: -100 }} transition={{ duration: 10 + seededRandom(i, 4) * 8, repeat: Infinity, delay: seededRandom(i, 5) * 6, ease: "linear" }}>❤️</motion.div>
      ))}
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: "easeOut" }} className="w-full max-w-sm relative z-10">
        <div className="backdrop-blur-2xl bg-white/[0.06] border border-white/[0.08] rounded-[2rem] p-8 sm:p-10 shadow-[0_0_60px_rgba(244,63,94,0.1)] text-center">
          <motion.div animate={{ rotateY: [0, 15, -15, 0], scale: [1, 1.1, 1] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            className="text-6xl mb-6 drop-shadow-[0_0_20px_rgba(251,191,36,0.3)]">✉️</motion.div>
          <h1 className="text-2xl sm:text-3xl font-black text-white mb-2 tracking-tight">{title}</h1>
          <p className="text-white/40 text-sm mb-8 font-light">هناك مفاجأة خاصة بانتظارك</p>
          <div className="space-y-4">
            <motion.div animate={shake ? { x: [-12, 12, -12, 12, 0] } : {}} transition={{ duration: 0.4 }}>
              <input type="password" value={password} onChange={(e) => onPasswordChange(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onSubmit()}
                placeholder="أدخل كلمة السر 🔑"
                className="w-full px-5 py-4 rounded-2xl bg-white/[0.06] border border-white/[0.1] text-white text-center text-lg tracking-[0.3em] placeholder:text-white/20 placeholder:tracking-widest focus:outline-none focus:border-pink-400/40 focus:bg-white/[0.08] focus:shadow-[0_0_30px_rgba(244,63,94,0.15)] transition-all duration-500" autoFocus />
            </motion.div>
            {error && <motion.p initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-rose-300/90 text-sm font-medium">{error}</motion.p>}
            <button onClick={onSubmit}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 text-white font-bold text-lg shadow-[0_0_40px_rgba(244,63,94,0.3)] hover:shadow-[0_0_50px_rgba(244,63,94,0.4)] active:scale-[0.97] transition-all duration-300">
              افتح المفاجأة ✨
            </button>
          </div>

          {/* Runaway button */}
          <div className="mt-6 relative h-12 overflow-visible">
            <motion.button
              animate={runawayPos}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
              onMouseEnter={handleRunaway}
              onTouchStart={handleRunaway}
              onClick={handleRunaway}
              className="absolute left-1/2 top-0 -translate-x-1/2 px-6 py-2.5 rounded-full backdrop-blur-xl bg-gradient-to-r from-white/[0.08] via-pink-400/[0.08] to-white/[0.08] border border-white/[0.12] text-white/60 text-sm font-semibold tracking-wide shadow-[0_4px_30px_rgba(244,63,94,0.08)] hover:from-white/[0.14] hover:via-pink-400/[0.14] hover:to-white/[0.14] hover:text-white/80 hover:border-pink-400/30 hover:shadow-[0_4px_40px_rgba(244,63,94,0.2)] active:scale-95 transition-all duration-300 whitespace-nowrap select-none cursor-pointer"
            >
              {runawayCount === 0 && "موافق/ة تشوفي المفاجأة؟ ✨"}
              {runawayCount === 1 && "ممكن تكتبين كلمة السر بقى 😂"}
              {runawayCount === 2 && "كل مرة بجري... عيب عليك 😭"}
              {runawayCount === 3 && "خلاص كده؟ بجد؟ 💀"}
              {runawayCount >= 4 && "مش هسيبك تضغطين أبداً 😈"}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
