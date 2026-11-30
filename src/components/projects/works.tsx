"use client";

import { useEffect, useState } from "react";
import { ObjectLabel } from "./object-label";
import type { Px, SizeVars } from "./project-stage";

// The five device photos are exported at the same scale as each other. One
// factor maps them onto the stage: Tempo stands at 85% of Arena Frame's height
// (1178px), so every device's native size is multiplied by K.
const ARENA_FRAME_PX_H = 1178;
const TEMPO_NATIVE_H = 1482;
const K = (0.85 * ARENA_FRAME_PX_H) / TEMPO_NATIVE_H;

const scaled = (w: number, h: number): Px => ({ w: w * K, h: h * K });

const DEVICES = [
  { key: "tempo", name: "Tempo", px: scaled(1286, 1482) },
  { key: "oracle", name: "Oracle", px: scaled(1365, 1924) },
  { key: "pioneer", name: "Pioneer", px: scaled(2602, 1131) },
  { key: "candle", name: "Candle", px: scaled(2969, 1355) },
  { key: "session", name: "Session", px: scaled(1361, 1507) },
];

export const WORKS_DEFAULT_PX = DEVICES[0].px;

const LAST_KEY = "works:last";

// Random device, never the same one as the previous page load.
function pickDevice(): number {
  let last = -1;
  try {
    last = Number(localStorage.getItem(LAST_KEY) ?? -1);
  } catch {
    // storage unavailable — any pick is fine
  }
  const options = DEVICES.map((_, i) => i).filter((i) => i !== last);
  const next = options[Math.floor(Math.random() * options.length)];
  try {
    localStorage.setItem(LAST_KEY, String(next));
  } catch {
    // ignore
  }
  return next;
}

/**
 * Works — one of the inanimate devices (Tempo, Oracle, Pioneer, Candle,
 * Session), picked at random on load. Links out to inanimate.tech (via
 * ProjectStage). The pick happens after mount so server and client render
 * agree; until then the slot is sized to the default device and empty.
 */
export function Works({
  name,
  year,
  sizeVars,
}: {
  name: string;
  year: string;
  sizeVars?: SizeVars;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    setIndex(pickDevice());
  }, []);

  const device = index === null ? null : DEVICES[index];
  const px = device?.px ?? WORKS_DEFAULT_PX;

  return (
    <div
      className="relative w-[var(--obj-mobile-w)] h-auto select-none md:h-[var(--obj-desktop-h)] md:w-auto"
      style={{ ...sizeVars?.(px), aspectRatio: `${px.w} / ${px.h}` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {device && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/images/works/${device.key}.webp`}
          alt={device.name}
          draggable={false}
          className="absolute inset-0 h-full w-full object-contain"
        />
      )}
      <ObjectLabel name={name} year={year} show={hovered} className="bottom-[110%]" />
    </div>
  );
}
