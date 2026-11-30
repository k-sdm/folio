"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { ObjectLabel } from "./object-label";
import type { Px, SizeVars } from "./project-stage";

// The five device photos are exported at the same scale as each other, each
// with a drop shadow below. One factor maps them onto the stage: Tempo's body
// (772px tall in its image, excluding the shadow) stands at 76.5% of Arena
// Frame's height (1178px; 85%, then 10% smaller), so every image's size is
// multiplied by K.
const ARENA_FRAME_PX_H = 1178;
const TEMPO_BODY_H = 772;
const K = (0.85 * 0.9 * ARENA_FRAME_PX_H) / TEMPO_BODY_H;

// The stage bottom-aligns footprints. Arena Frame and Journey bodies sit ~155
// stage-px above their footprint bottom (the rest is shadow); these photos carry
// more shadow, so each footprint is trimmed until its body sits at the same
// height. The trimmed shadow just overhangs the footprint.
const BODY_GAP = 155;

/**
 * A looping screen video laid over the photo. x/y/w/h are the screen's box in
 * the photo's own pixels (from the *-screens.png masks). Videos are pre-cropped
 * to their box's aspect, except where `fit: "contain"` letterboxes onto `bg`.
 */
type Screen = {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  round?: boolean;
  fit?: "fill" | "contain";
  bg?: string;
};

type Device = {
  key: string;
  name: string;
  img: Px; // photo size in its own pixels
  full: Px; // photo size on the stage
  px: Px; // stage footprint (shadow trimmed)
  screens: Screen[];
};

// w × h: image size; pad: px between the body's base and the image bottom.
const device = (
  key: string,
  name: string,
  w: number,
  h: number,
  pad: number,
  screens: Screen[],
): Device => {
  const full = { w: w * K, h: h * K };
  return { key, name, img: { w, h }, full, px: { w: full.w, h: full.h - (pad * K - BODY_GAP) }, screens };
};

const V = "/videos/works";
const DEVICES = [
  device("tempo", "Tempo", 719, 943, 155, [
    { src: `${V}/tempo.webm`, x: 174, y: 193, w: 367, h: 367, round: true },
  ]),
  device("oracle", "Oracle", 779, 1169, 148, [
    { src: `${V}/oracle-eye.webm`, x: 310, y: 283, w: 156, h: 155 },
    // 2:1 clip in a ~1.76:1 screen: letterbox onto the clip's own blue.
    { src: `${V}/oracle-mouth.webm`, x: 172, y: 522, w: 434, h: 247, fit: "contain", bg: "rgb(26, 61, 214)" },
  ]),
  device("pioneer", "Pioneer", 1407, 762, 155, [
    // Mask box (312, 197, 791 × 165) scaled up 2% about its centre.
    { src: `${V}/pioneer.webm`, x: 304.09, y: 195.35, w: 806.82, h: 168.3 },
  ]),
  device(
    "candle",
    "Candle",
    1622,
    891,
    153,
    // Seven e-paper panels, split from one clip and recoloured to the paper tone.
    [
      [69, 117, 338],
      [287, 121, 334],
      [505, 122, 333],
      [723, 122, 333],
      [938, 122, 333],
      [1153, 122, 333],
      [1368, 124, 333],
    ].map(([x, y, h], i) => ({ src: `${V}/candle-p${i + 1}.webm`, x, y, w: 166, h })),
  ),
  // Session's key screens are tilted; each clip is pre-warped into its quad
  // (black outside, matching the key bezel). The gauge is the photo, with a
  // drawn needle on top (SessionNeedle).
  device("session", "Session", 719, 902, 155, [
    { src: `${V}/session-key1.webm`, x: 127, y: 524, w: 104, h: 36 },
    { src: `${V}/session-key2.webm`, x: 295, y: 524, w: 104, h: 36 },
    { src: `${V}/session-key3.webm`, x: 463, y: 524, w: 104, h: 36 },
  ]),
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
  // Session's needle follows the first key clip's clock (both are 90 s loops).
  const sessionClock = useRef<HTMLVideoElement>(null);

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
          {dev.screens.map((s, i) => (
            <video
              key={s.src}
              ref={dev.key === "session" && i === 0 ? sessionClock : undefined}
              src={s.src}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden
              className="pointer-events-none absolute"
              style={{
                left: pct(s.x, dev.img.w),
                top: pct(s.y, dev.img.h),
                width: pct(s.w, dev.img.w),
                height: pct(s.h, dev.img.h),
                objectFit: s.fit ?? "fill",
                background: s.bg,
                borderRadius: s.round ? "50%" : undefined,
              }}
            />
          ))}
          {dev.key === "tempo" && <TempoHands />}
          {dev.key === "session" && <SessionNeedle clock={sessionClock} />}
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

// --- Session: drawn gauge needle ---------------------------------------------
// The photographed needle is removed from session.webp. This one is drawn in
// the photo's pixel space and driven by the demo's needle log
// (session-needle.json, 15 fps over the 90 s loop): per frame, the needle's
// angle (° clockwise from vertical, ×100) and length (px, ×10) about pivot N,
// already mapped from the clip's flat dial onto the photographed (perspective)
// dial. It's clipped to the gauge window, so its base hides below the window
// edge like the real one.
const SESSION_IMG = { w: 719, h: 902 };
const NEEDLE_PIVOT = { x: 347.5, y: 374.5 };
const NEEDLE_RED = [0.706, 0.843]; // red sleeve, as fractions of the length
const GAUGE_WINDOW = "545,154 166,157 161,333 545,333";

function SessionNeedle({ clock }: { clock: RefObject<HTMLVideoElement | null> }) {
  const g = useRef<SVGGElement>(null);
  const body = useRef<SVGRectElement>(null);
  const red = useRef<SVGRectElement>(null);

  useEffect(() => {
    let data: { fps: number; a: number[]; l: number[] } | null = null;
    let raf = 0;
    let alive = true;
    fetch(`${V}/session-needle.json`)
      .then((r) => r.json())
      .then((d) => {
        data = d;
      })
      .catch(() => {});
    const tick = () => {
      if (!alive) return;
      const v = clock.current;
      if (data && v && g.current && body.current && red.current) {
        const n = data.a.length;
        const f = (v.currentTime * data.fps) % n;
        const i = Math.floor(f);
        const j = (i + 1) % n;
        const t = f - i;
        const ang = (data.a[i] + (data.a[j] - data.a[i]) * t) / 100;
        const len = (data.l[i] + (data.l[j] - data.l[i]) * t) / 10;
        g.current.setAttribute("transform", `rotate(${ang} ${NEEDLE_PIVOT.x} ${NEEDLE_PIVOT.y})`);
        body.current.setAttribute("y", String(NEEDLE_PIVOT.y - len));
        body.current.setAttribute("height", String(len));
        red.current.setAttribute("y", String(NEEDLE_PIVOT.y - len * NEEDLE_RED[1]));
        red.current.setAttribute("height", String(len * (NEEDLE_RED[1] - NEEDLE_RED[0])));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [clock]);

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox={`0 0 ${SESSION_IMG.w} ${SESSION_IMG.h}`}
      aria-hidden
    >
      <defs>
        <clipPath id="session-gauge-window">
          <polygon points={GAUGE_WINDOW} />
        </clipPath>
      </defs>
      <g clipPath="url(#session-gauge-window)">
        <g ref={g}>
          {/* clear plastic body with faint edges, and the red sleeve */}
          <rect
            ref={body}
            x={NEEDLE_PIVOT.x - 2.75}
            y={NEEDLE_PIVOT.y}
            width={5.5}
            height={0}
            fill="#fff"
            fillOpacity={0.55}
            stroke="#000"
            strokeOpacity={0.18}
            strokeWidth={0.6}
          />
          <rect
            ref={red}
            x={NEEDLE_PIVOT.x - 4}
            y={NEEDLE_PIVOT.y}
            width={8}
            height={0}
            fill="rgb(200, 66, 62)"
            fillOpacity={0.9}
          />
        </g>
      </g>
    </svg>
  );
}
