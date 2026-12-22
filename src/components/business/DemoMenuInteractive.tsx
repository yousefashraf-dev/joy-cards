"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { ChevronRight, ExternalLink, Hand } from "lucide-react";
import { Link } from "@/i18n/routing";
import DemoPhoneFrame from "@/components/menu-demo/DemoPhoneFrame";
import { TREE_MENU_PATH } from "@/lib/constants";
import { DEMO_MENUS, type DemoMenuId } from "@/lib/demo-menus";

const SWATCHES: Record<DemoMenuId, string> = {
  classic: "#D9533A",
  botanical: "#D9B45B",
  indigo: "#3D5CC9",
};

export default function DemoMenuInteractive() {
  const t = useTranslations("digitalMenuPage");
  const [activeId, setActiveId] = useState<DemoMenuId>("classic");
  const activeMenu = DEMO_MENUS.find((m) => m.id === activeId) ?? DEMO_MENUS[0];

  return (
    <div className="rounded-[36px] border border-[#E5E5EA] bg-[#F5F5F7] p-5 sm:p-8 lg:p-10">
      <div className="grid items-center gap-8 lg:grid-cols-[0.88fr_1.12fr] lg:gap-10">
      <div>
        <div className="space-y-2.5">
          {DEMO_MENUS.map((menu) => {
            const active = menu.id === activeId;
            return (
              <button
                key={menu.id}
                type="button"
                onClick={() => setActiveId(menu.id)}
                aria-pressed={active}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ltr:text-left rtl:text-right sm:p-4 ${
                  active
                    ? "border-[#1D1D1F] bg-white shadow-[0_12px_30px_rgba(0,0,0,0.07)]"
                    : "border-[#E5E5EA] bg-white/60 hover:border-[#D2D2D7] hover:bg-white"
                }`}
              >
                <span
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-sm font-bold text-white"
                  style={{ backgroundColor: SWATCHES[menu.id] }}
                >
                  {menu.themeLabel.charAt(0)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-brand text-sm font-semibold tracking-tight text-[#1D1D1F] sm:text-base">
                      {menu.name}
                    </span>
                    <span className="rounded-full border border-[#E5E5EA] bg-[#F5F5F7] px-2 py-0.5 text-[10px] font-semibold text-[#6E6E73]">
                      {menu.themeLabel}
                    </span>
                  </span>
                </span>
                <ChevronRight
                  className={`h-4 w-4 shrink-0 text-[#86868B] transition-transform rtl:rotate-180 ${
                    active ? "translate-x-0.5 text-[#1D1D1F]" : ""
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#E5E5EA] bg-white p-4">
          <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#F5F5F7]">
            <Hand className="h-3.5 w-3.5 text-[#1D1D1F]" />
          </span>
          <div>
            <p className="text-xs font-semibold text-[#1D1D1F]">{t("demoHintTitle")}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#6E6E73]">{t("demoHint")}</p>
          </div>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-[#86868B]">
          {t("showcaseSampleNote")}
        </p>

        <Link
          href={TREE_MENU_PATH}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1D1D1F] px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-black active:scale-95 sm:w-auto"
        >
          {t("liveMenuCta")}
          <ExternalLink className="h-4 w-4" />
        </Link>
      </div>

      <div className="relative">
        <div
          className="pointer-events-none absolute inset-x-6 top-6 bottom-6 rounded-[40px]"
          aria-hidden="true"
          style={{
            background:
              activeId === "classic"
                ? "radial-gradient(circle at 50% 42%, rgba(217,83,58,0.12), transparent 68%)"
                : activeId === "botanical"
                  ? "radial-gradient(circle at 50% 42%, rgba(27,78,58,0.16), transparent 68%)"
                  : "radial-gradient(circle at 50% 42%, rgba(61,92,201,0.14), transparent 68%)",
          }}
        />
        <motion.div
          key={activeId}
          initial={{ opacity: 0, y: 16, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="relative"
        >
          <DemoPhoneFrame menu={activeMenu} className="max-w-[350px]" />
        </motion.div>
      </div>
      </div>
    </div>
  );
}
