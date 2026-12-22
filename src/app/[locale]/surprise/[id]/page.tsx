"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  normalizeSurpriseTheme,
  type SurpriseTheme,
  type SurpriseViewData,
} from "@/lib/surprise-schema";
import ClassicLockScreen from "@/components/surprise/ClassicLockScreen";
import ClassicSurprise from "@/components/surprise/ClassicSurprise";
import BirthdayLockScreen from "@/components/surprise/BirthdayLockScreen";
import BirthdaySurprise from "@/components/surprise/BirthdaySurprise";

export default function SurprisePage() {
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);
  const [title, setTitle] = useState("");
  const [theme, setTheme] = useState<SurpriseTheme>("classic");
  const [data, setData] = useState<SurpriseViewData | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    const load = async () => {
      try {
        const r = await fetch(`/api/surprises/${id}`);
        if (!r.ok) throw new Error();
        const d = await r.json();
        if (cancelled) return;

        const metaTheme = normalizeSurpriseTheme(d.theme);
        setTitle(d.title || "");
        setTheme(metaTheme);

        if (d.requiresPassword === false) {
          const unlockRes = await fetch(`/api/surprises/${id}/unlock`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password: "" }),
          });
          if (!unlockRes.ok) throw new Error();
          const raw = await unlockRes.json();
          if (cancelled) return;
          const unlockedTheme = normalizeSurpriseTheme(raw.theme ?? metaTheme);
          setData({ ...raw, theme: unlockedTheme });
          setTheme(unlockedTheme);
          setUnlocked(true);
        }
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handlePasswordSubmit = useCallback(async () => {
    try {
      const res = await fetch(`/api/surprises/${id}/unlock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        const raw = await res.json();
        const unlockedTheme = normalizeSurpriseTheme(raw.theme ?? theme);
        const fullData: SurpriseViewData = { ...raw, theme: unlockedTheme };
        setData(fullData);
        setTheme(unlockedTheme);
        setError("");
        setUnlocked(true);
      } else {
        let message: string;
        if (res.status === 404) {
          message = theme === "birthday" ? "surprise not found" : "المفاجأة مش موجودة";
        } else if (res.status === 429) {
          message = theme === "birthday" ? "too many attempts, try again later" : "محاولات كتير، جرب تاني بعد شوية";
        } else {
          message = theme === "birthday" ? "wrong password, try again" : "كلمة السر خاطئة! 💔";
        }
        setError(message);
        setShake(true);
        setTimeout(() => setShake(false), 600);
      }
    } catch {
      setError(theme === "birthday" ? "something went wrong, try again" : "حصلت مشكلة، حاول تاني");
    }
  }, [password, id, theme]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1a0a1e] via-[#2d0a2e] to-[#1a0a1e] flex items-center justify-center">
        <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }} className="text-5xl drop-shadow-[0_0_30px_rgba(244,63,94,0.5)]">💖</motion.div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1a0a1e] via-[#2d0a2e] to-[#1a0a1e] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-6xl mb-4">💔</div>
          <h1 className="text-2xl font-bold text-white mb-2">المفاجأة مش موجودة</h1>
          <p className="text-white/50">ممكن اللينك يكون غلط، أو المفاجأة لسه مش متفعلة، أو اتمسحت</p>
        </div>
      </div>
    );
  }

  if (!unlocked || !data) {
    const lockProps = {
      password,
      onPasswordChange: (value: string) => {
        setPassword(value);
        setError("");
      },
      error,
      shake,
      onSubmit: () => {
        void handlePasswordSubmit();
      },
    };

    if (theme === "birthday") {
      return <BirthdayLockScreen {...lockProps} />;
    }
    return <ClassicLockScreen title={title} {...lockProps} />;
  }

  if (normalizeSurpriseTheme(data.theme) === "birthday") {
    return <BirthdaySurprise data={data} />;
  }
  return <ClassicSurprise data={data} />;
}
