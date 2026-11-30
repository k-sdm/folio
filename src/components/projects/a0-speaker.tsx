"use client";

import { useState } from "react";
import { ObjectLabel } from "./object-label";

// The photo has no drop shadow, so its base sits on the shared body baseline:
// other objects' bodies sit BODY_GAP stage-px above their footprint bottom (the
// rest is shadow). The footprint is the full stage height (REF_H, the Sky Vase
// reference) with BODY_GAP left empty below the image.
//
// Mobile: the image fills the rest of the footprint (IMG_FRAC of its height).
// Desktop: it runs further, up past the stage into the 96px header band to the
// top of the page (the home header floats transparently over the stage), and
// its width follows that taller height.
const REF_H = 2267;
const BODY_GAP = 155;
const IMG = { w: 1861, h: 2633 };
const IMG_FRAC = (REF_H - BODY_GAP) / REF_H; // 0.93163
const ASPECT = IMG.w / IMG.h; // 0.70680

export const A0_SPEAKER_PX = { w: REF_H * IMG_FRAC * ASPECT, h: REF_H };

/** A0 speakers — a frosted A0 panel. Label overlays the top of the image. */
export function A0Speaker({ name, year }: { name: string; year: string }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative h-auto w-[var(--obj-mobile-w)] select-none aspect-[var(--a0-aspect)] md:aspect-auto md:h-[var(--obj-desktop-h)] md:w-[calc(((100dvh_-_96px)_*_0.93163_+_96px)_*_0.7068)]"
      style={{ "--a0-aspect": `${A0_SPEAKER_PX.w} / ${A0_SPEAKER_PX.h}` } as React.CSSProperties}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/a0-speaker.webp"
        alt="A0 speakers"
        draggable={false}
        className="absolute left-0 top-0 h-[93.163%] w-full md:-top-24 md:h-[calc(93.163%_+_96px)]"
      />
      <ObjectLabel name={name} year={year} show={hovered} className="top-[3%]" />
    </div>
  );
}
