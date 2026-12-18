"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Lock, CheckCircle2, AlertCircle } from "lucide-react";
import { PALETTE, FONT_SERIF, FONT_AR, FONT_LATIN } from "./palette";
import type { ConciergeLabels } from "./labels";
import { useBodyScrollLock, useEscapeKey } from "./hooks";

export function PinModal({
  isAr,
  labels,
  pin,
  onPinChange,
  error,
  loading,
  onSubmit,
  onClose,
}: {
  isAr: boolean;
  labels: ConciergeLabels;
  pin: string;
  onPinChange: (value: string) => void;
  error: string;
  loading: boolean;
  onSubmit: () => void;
  onClose: () => void;
}) {
  const uiFont = isAr ? FONT_AR : FONT_LATIN;
  const inputRef = useRef<HTMLInputElement>(null);

  useBodyScrollLock();
  useEscapeKey(() => {
    if (!loading) onClose();
  }, !loading);

  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-[95] flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label={labels.close}
        onClick={() => {
          if (!loading) onClose();
        }}
        className="absolute inset-0 cursor-default bg-black/55 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[340px] rounded-[28px] border p-6 text-center shadow-2xl"
        style={{
          borderColor: PALETTE.border,
          backgroundColor: PALETTE.card,
          color: PALETTE.ink,
        }}
        role="dialog"
        aria-modal="true"
        aria-label={labels.pinTitle}
      >
        <div
          className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full border"
          style={{
            borderColor: "rgba(181,139,58,0.35)",
            backgroundColor: PALETTE.ivory,
            color: PALETTE.goldDark,
          }}
        >
          <Lock className="h-5 w-5" />
        </div>

        <h2
          className="text-xl"
          style={{
            color: PALETTE.ink,
            fontFamily: isAr ? FONT_AR : FONT_SERIF,
            fontWeight: isAr ? 700 : 600,
          }}
        >
          {labels.pinTitle}
        </h2>
        <p className="mt-1 text-xs" style={{ color: PALETTE.muted, fontFamily: uiFont }}>
          {labels.pinDescription}
        </p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <input
            ref={inputRef}
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={pin}
            onChange={(e) => onPinChange(e.target.value)}
            placeholder={labels.pinPlaceholder}
            autoComplete="off"
            className="mt-5 w-full rounded-xl border px-4 py-3 text-center text-lg tracking-[0.35em] outline-none transition-colors focus:border-[#B58B3A]"
            style={{
              borderColor: error ? "rgba(180,68,47,0.55)" : PALETTE.border,
              backgroundColor: PALETTE.ivory,
              color: PALETTE.ink,
              fontFamily: FONT_LATIN,
            }}
          />

          <div className="mt-2 min-h-[20px]">
            {error && (
              <p
                role="alert"
                className="text-xs font-medium"
                style={{ color: PALETTE.danger, fontFamily: uiFont }}
              >
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !pin.trim()}
            className="mt-2 w-full rounded-full px-5 py-3 text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{
              backgroundColor: PALETTE.espresso,
              color: PALETTE.ivory,
              fontFamily: uiFont,
            }}
          >
            {loading ? labels.pinChecking : labels.pinSubmit}
          </button>
        </form>

        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="mt-3 text-xs font-medium transition-opacity hover:opacity-70 disabled:opacity-40"
          style={{ color: PALETTE.muted, fontFamily: uiFont }}
        >
          {labels.cancel}
        </button>
      </motion.div>
    </motion.div>
  );
}

export function ConciergeToast({
  notice,
}: {
  notice: { type: "success" | "error"; message: string } | null;
}) {
  if (!notice) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.22 }}
      className="fixed bottom-6 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold shadow-2xl"
      style={
        notice.type === "success"
          ? {
              backgroundColor: PALETTE.espresso,
              borderColor: "rgba(217,180,91,0.35)",
              color: PALETTE.ivory,
            }
          : {
              backgroundColor: PALETTE.danger,
              borderColor: "rgba(255,255,255,0.2)",
              color: "#fff",
            }
      }
      role="status"
    >
      {notice.type === "success" ? (
        <CheckCircle2 className="h-4 w-4" style={{ color: PALETTE.gold }} />
      ) : (
        <AlertCircle className="h-4 w-4" />
      )}
      {notice.message}
    </motion.div>
  );
}
