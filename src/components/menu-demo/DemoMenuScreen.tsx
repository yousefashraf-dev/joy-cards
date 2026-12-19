"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { FoodArt } from "@/components/menu/concierge/FoodIllustration";
import type { DemoMenu } from "@/lib/demo-menus";

const HEADING_FONT = 'var(--font-heading), "Playfair Display", Georgia, serif';
const SIGNATURE_FONT = 'var(--font-signature), "Dancing Script", cursive';
const SANS_FONT = 'var(--font-outfit), "Outfit", system-ui, sans-serif';

function StatusBar({ light = false }: { light?: boolean }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-between px-6 pb-1 pt-4 text-[10px] font-bold ${
        light ? "text-white/90" : "text-[#1D1713]"
      }`}
      style={{ fontFamily: SANS_FONT }}
    >
      <span>9:41</span>
      <span className="tracking-[0.08em]">5G ▮</span>
    </div>
  );
}

function MiniBranch() {
  return (
    <svg
      viewBox="0 0 240 300"
      fill="none"
      className="pointer-events-none absolute -left-8 -top-4 h-[220px] w-[190px] opacity-80"
      aria-hidden="true"
    >
      <path d="M18 288 C54 214 116 134 222 54" stroke="rgba(217,180,91,0.30)" strokeWidth="2" strokeLinecap="round" />
      {[
        [52, 244, 52],
        [80, 204, 20],
        [100, 174, 62],
        [124, 142, 24],
        [150, 116, 68],
        [178, 88, 30],
      ].map(([x, y, rot], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <path
            d="M0 0 C10 -16 34 -18 46 -2 C34 14 10 14 0 0Z"
            fill={i % 2 === 0 ? "rgba(26,72,54,0.9)" : "rgba(38,88,64,0.78)"}
          />
        </g>
      ))}
    </svg>
  );
}

function ClassicScreen({ menu }: { menu: DemoMenu }) {
  const [activeId, setActiveId] = useState(menu.categories[0].id);
  const category = menu.categories.find((c) => c.id === activeId) ?? menu.categories[0];

  return (
    <div className="flex h-full flex-col bg-[#FBF5EC] text-[#1D1713]">
      <StatusBar />
      <div className="shrink-0 px-5 pb-3 pt-2 text-center">
        <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#A23A26]">
          Est. 2026 · Modern European
        </p>
        <h3
          className="mt-1 text-[34px] font-bold leading-[0.95] tracking-[-0.04em] text-[#1D1713]"
          style={{ fontFamily: HEADING_FONT }}
        >
          {menu.name}
        </h3>
        <p className="mt-1 text-[11px] italic text-[#7A6A58]" style={{ fontFamily: HEADING_FONT }}>
          {menu.tagline}
        </p>
        <div className="mx-auto mt-2 flex items-center justify-center gap-2">
          <span className="h-px w-8 bg-[#D9C8B3]" />
          <span className="h-1.5 w-1.5 rotate-45 bg-[#D9533A]" />
          <span className="h-px w-8 bg-[#D9C8B3]" />
        </div>
      </div>

      <div className="flex shrink-0 gap-5 border-b border-[#EADCC9] px-5">
        {menu.categories.map((cat) => {
          const active = cat.id === activeId;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveId(cat.id)}
              className={`relative pb-2.5 text-[10px] font-bold uppercase tracking-[0.13em] transition-colors ${
                active ? "text-[#A23A26]" : "text-[#8C7A66] hover:text-[#1D1713]"
              }`}
            >
              {cat.name}
              {active ? (
                <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#D9533A]" />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-center px-5 pb-3 pt-1">
        <div className="divide-y divide-[#EADCC9]">
          {category.items.map((dish) => (
            <div key={dish.name} className="flex items-center gap-3 py-[10px]">
              <div className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full border border-[#EADCC9] bg-[#FFFDF8] p-1 shadow-[0_5px_12px_rgba(36,27,20,0.05)]">
                <FoodArt visual={dish.visual} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h4
                    className="text-[15px] font-bold leading-[1.12] text-[#1D1713]"
                    style={{ fontFamily: HEADING_FONT }}
                  >
                    {dish.name}
                  </h4>
                  <span
                    className="shrink-0 text-[12px] font-bold text-[#A23A26]"
                    style={{ fontFamily: SANS_FONT }}
                  >
                    {dish.price}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-[9.5px] leading-[1.3] text-[#7A6A58]">
                  {dish.desc}
                </p>
                {dish.tag ? (
                  <span className="mt-1 inline-block rounded-full bg-[#F7E3DA] px-2 py-[2px] text-[8px] font-bold text-[#A23A26]">
                    {dish.tag}
                  </span>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="shrink-0 border-t border-[#EADCC9] px-6 py-3 text-center text-[8px] font-semibold uppercase tracking-[0.2em] text-[#9C8C78]">
        Powered by GoTap
      </div>
    </div>
  );
}

function BotanicalScreen({ menu }: { menu: DemoMenu }) {
  const [activeId, setActiveId] = useState(menu.categories[0].id);
  const category = menu.categories.find((c) => c.id === activeId) ?? menu.categories[0];

  return (
    <div className="flex h-full flex-col bg-[#F8F4EC] text-[#241B14]">
      <div
        className="relative shrink-0 overflow-hidden px-5 pb-10"
        style={{
          background:
            "radial-gradient(ellipse 85% 65% at 50% 30%, rgba(217,180,91,0.22), transparent 62%), linear-gradient(160deg, #1B130D 0%, #111712 52%, #090705 100%)",
        }}
      >
        <MiniBranch />
        <div className="relative z-10">
          <StatusBar light />
          <div className="mt-1 flex flex-col items-center text-center">
            <div className="grid h-9 w-9 place-items-center rounded-full border border-[#D9B45B]/60 bg-white/5 text-[14px] font-bold text-[#EAD196]">
              M
            </div>
            <h3
              className="mt-1 text-[36px] leading-[0.95] text-[#EAD196]"
              style={{
                fontFamily: SIGNATURE_FONT,
                textShadow: "0 8px 22px rgba(0,0,0,0.35)",
              }}
            >
              {menu.name}
            </h3>
            <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#F8F4EC]/60">
              {menu.tagline}
            </p>
          </div>
        </div>
      </div>

      <div className="-mt-5 flex min-h-0 flex-1 flex-col rounded-t-[26px] bg-[#F8F4EC] px-4 pb-3 pt-4">
        <div className="flex shrink-0 gap-2 overflow-hidden">
          {menu.categories.map((cat) => {
            const active = cat.id === activeId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveId(cat.id)}
                className={`flex-1 rounded-full border px-2 py-1.5 text-[10px] font-bold transition-colors ${
                  active
                    ? "border-[#D9B45B] bg-[#D9B45B] text-[#241B14]"
                    : "border-[#E8DFCE] bg-[#FFFDF8] text-[#7A6A58]"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        <div className="flex min-h-0 flex-1 flex-col justify-center gap-2.5 pt-3">
          {category.items.map((dish) => (
            <div
              key={dish.name}
              className="flex items-center gap-3 rounded-[20px] border border-[#E8DFCE] bg-[#FFFDF8] p-2.5 shadow-[0_8px_18px_rgba(36,27,20,0.05)]"
            >
              <div className="grid h-[56px] w-[56px] shrink-0 place-items-center rounded-full border border-[#E8DFCE] bg-[#F8F4EC] p-1.5">
                <FoodArt visual={dish.visual} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h4
                    className="text-[14px] font-bold leading-[1.1] text-[#241B14]"
                    style={{ fontFamily: SANS_FONT }}
                  >
                    {dish.name}
                  </h4>
                  {dish.tag ? (
                    <span className="shrink-0 rounded-full bg-[#F3ECDD] px-1.5 py-[2px] text-[7.5px] font-bold text-[#8A6420]">
                      {dish.tag}
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 line-clamp-1 text-[9px] leading-[1.25] text-[#7A6A58]">
                  {dish.desc}
                </p>
                <p
                  className="mt-1 text-[11.5px] font-bold text-[#8A6420]"
                  style={{ fontFamily: SANS_FONT }}
                >
                  {dish.price}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="shrink-0 bg-[#F8F4EC] pb-3 text-center text-[8px] font-semibold uppercase tracking-[0.2em] text-[#9C8C78]">
        Powered by GoTap
      </div>
    </div>
  );
}

function IndigoScreen({ menu }: { menu: DemoMenu }) {
  const [activeId, setActiveId] = useState(menu.categories[0].id);
  const category = menu.categories.find((c) => c.id === activeId) ?? menu.categories[0];

  return (
    <div className="flex h-full flex-col bg-white text-[#171C2F]">
      <div
        className="relative shrink-0 overflow-hidden px-5 pb-11"
        style={{
          background:
            "radial-gradient(circle at 88% 12%, rgba(159,178,238,0.35), transparent 38%), linear-gradient(145deg, #2D47A8 0%, #1B2553 100%)",
        }}
      >
        <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full border border-white/15" />
        <div className="pointer-events-none absolute -right-2 -top-4 h-20 w-20 rounded-full bg-white/[0.07]" />
        <div className="relative z-10">
          <StatusBar light />
          <div className="mt-2">
            <span className="inline-block rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.16em] text-white/80">
              Signature Menu
            </span>
            <h3
              className="mt-2 text-[34px] font-extrabold uppercase leading-[0.9] tracking-[-0.05em] text-white"
              style={{ fontFamily: SANS_FONT }}
            >
              Azure
              <br />
              Sushi
            </h3>
            <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#C8D4FA]">
              {menu.tagline}
            </p>
          </div>
        </div>
      </div>

      <div className="-mt-5 flex min-h-0 flex-1 flex-col rounded-t-[26px] bg-white px-4 pb-3 pt-4">
        <div className="grid shrink-0 grid-cols-3 gap-1 rounded-2xl bg-[#F2F4FA] p-1">
          {menu.categories.map((cat) => {
            const active = cat.id === activeId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveId(cat.id)}
                className={`rounded-xl px-1 py-2 text-[9.5px] font-bold leading-tight transition-colors ${
                  active ? "bg-[#3D5CC9] text-white shadow-sm" : "text-[#667085] hover:text-[#171C2F]"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        <div className="flex min-h-0 flex-1 flex-col justify-center gap-2.5 pt-3">
          {category.items.map((dish) => (
            <div
              key={dish.name}
              className="flex items-center gap-3 rounded-2xl border border-[#E4E9F5] bg-white p-2.5"
            >
              <div className="min-w-0 flex-1">
                <h4
                  className="text-[14px] font-bold leading-[1.1] text-[#171C2F]"
                  style={{ fontFamily: SANS_FONT }}
                >
                  {dish.name}
                </h4>
                <p className="mt-0.5 line-clamp-2 text-[9px] leading-[1.25] text-[#667085]">
                  {dish.desc}
                </p>
                <div className="mt-1.5 flex items-center gap-1.5">
                  <span
                    className="rounded-lg bg-[#E1E7F8] px-2 py-[3px] text-[10.5px] font-extrabold text-[#2A429B]"
                    style={{ fontFamily: SANS_FONT }}
                  >
                    {dish.price}
                  </span>
                  {dish.tag ? (
                    <span className="text-[8px] font-bold uppercase tracking-[0.08em] text-[#3D5CC9]">
                      {dish.tag}
                    </span>
                  ) : null}
                </div>
              </div>
              <div className="relative h-[64px] w-[64px] shrink-0 overflow-hidden rounded-2xl border border-[#E4E9F5] bg-[#F2F4FA] p-2">
                <FoodArt visual={dish.visual} />
                <ChevronRight className="absolute bottom-1 right-1 h-2.5 w-2.5 text-[#3D5CC9]" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="shrink-0 bg-white pb-3 text-center text-[8px] font-semibold uppercase tracking-[0.2em] text-[#98A2B3]">
        Powered by GoTap
      </div>
    </div>
  );
}

export default function DemoMenuScreen({ menu }: { menu: DemoMenu }) {
  if (menu.id === "classic") return <ClassicScreen menu={menu} />;
  if (menu.id === "botanical") return <BotanicalScreen menu={menu} />;
  return <IndigoScreen menu={menu} />;
}
