"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { ObjectLabel } from "./object-label";
import type { Px, SizeVars } from "./project-stage";

// The five device photos are exported at the same scale as each other, each
// with a drop shadow below. One factor maps them onto the stage: Tempo's body
// (772px tall in its image, excluding the shadow) stands at 85% of Arena
// Frame's height (1178px), so every image's size is multiplied by K.
const ARENA_FRAME_PX_H = 1178;
const TEMPO_BODY_H = 772;
const K = (0.85 * ARENA_FRAME_PX_H) / TEMPO_BODY_H;

// The stage bottom-aligns footprints. Arena Frame and Journey bodies sit ~155
// stage-px above their footprint bottom (the rest is shadow); these photos carry
// more shadow, so each footprint is trimmed until its body sits at the same
// height. The trimmed shadow just overhangs the footprint.
const BODY_GAP = 155;

type Device = { key: string; name: string; full: Px; px: Px };

// w × h: image size; pad: px between the body's base and the image bottom.
const device = (key: string, name: string, w: number, h: number, pad: number): Device => {
  const full = { w: w * K, h: h * K };
  return { key, name, full, px: { w: full.w, h: full.h - (pad * K - BODY_GAP) } };
};

const DEVICES = [
  device("tempo", "Tempo", 719, 943, 155),
  device("oracle", "Oracle", 779, 1169, 148),
  device("pioneer", "Pioneer", 1407, 762, 155),
  device("candle", "Candle", 1622, 891, 153),
  device("session", "Session", 719, 902, 155),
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

  const dev = index === null ? null : DEVICES[index];
  const px = dev?.px ?? WORKS_DEFAULT_PX;

  return (
    <div
      className="relative w-[var(--obj-mobile-w)] h-auto select-none md:h-[var(--obj-desktop-h)] md:w-auto"
      style={{ ...sizeVars?.(px), aspectRatio: `${px.w} / ${px.h}` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {dev && (
        // Full image box: taller than the footprint, so the extra shadow
        // overhangs the bottom.
        <div
          className="absolute left-0 top-0 w-full"
          style={{ height: `${(dev.full.h / dev.px.h) * 100}%` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/images/works/${dev.key}.webp`}
            alt={dev.name}
            draggable={false}
            className="absolute inset-0 h-full w-full"
          />
          {dev.key === "tempo" && <TempoHands />}
        </div>
      )}
      <ObjectLabel name={name} year={year} show={hovered} className="bottom-[110%]" />
    </div>
  );
}

// --- Tempo: live hands ------------------------------------------------------
// tempo.webp has its hands removed. The hands are cut out pointing at 12, with
// the shaft position inside each cutout recorded, and are rotated about the
// shaft (S) to the current London time (the dial reads LONDON). All values are
// in tempo.webp's 719 × 943 pixel space.
const IMG = { w: 719, h: 943 };
const S = { x: 360.68, y: 385.95 };
const HANDS = {
  hour: { w: 35, h: 244, shaftX: 12, shaftY: 227 },
  minute: { w: 42, h: 270, shaftX: 31, shaftY: 249 },
};
const CAP = { x: 348, y: 373, size: 25 };

const pct = (n: number, of: number) => `${(n / of) * 100}%`;

function londonTime() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return { h: get("hour"), m: get("minute"), s: get("second") };
}

function TempoHands() {
  const [t, setT] = useState(londonTime);

  useEffect(() => {
    const id = setInterval(() => setT(londonTime()), 1000);
    return () => clearInterval(id);
  }, []);

  const minuteDeg = (t.m + t.s / 60) * 6;
  const hourDeg = ((t.h % 12) + t.m / 60 + t.s / 3600) * 30;

  const handStyle = (hand: (typeof HANDS)["hour"], deg: number): CSSProperties => ({
    left: pct(S.x - hand.shaftX, IMG.w),
    top: pct(S.y - hand.shaftY, IMG.h),
    width: pct(hand.w, IMG.w),
    height: pct(hand.h, IMG.h),
    transformOrigin: `${pct(hand.shaftX, hand.w)} ${pct(hand.shaftY, hand.h)}`,
    transform: `rotate(${deg}deg)`,
  });

  /* eslint-disable @next/next/no-img-element */
  return (
    <>
      {/* (Dial video will sit here, under the hands.) */}
      <img
        src="/images/works/tempo-hour.webp"
        alt=""
        aria-hidden
        draggable={false}
        className="absolute"
        style={handStyle(HANDS.hour, hourDeg)}
      />
      <img
        src="/images/works/tempo-minute.webp"
        alt=""
        aria-hidden
        draggable={false}
        className="absolute"
        style={handStyle(HANDS.minute, minuteDeg)}
      />
      <img
        src="/images/works/tempo-cap.webp"
        alt=""
        aria-hidden
        draggable={false}
        className="absolute"
        style={{
          left: pct(CAP.x, IMG.w),
          top: pct(CAP.y, IMG.h),
          width: pct(CAP.size, IMG.w),
          height: pct(CAP.size, IMG.h),
        }}
      />
    </>
  );
  /* eslint-enable @next/next/no-img-element */
}
