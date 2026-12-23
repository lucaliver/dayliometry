import {
  mdiBookOpenPageVariant,
  mdiCalendarRemove,
  mdiFire,
  mdiFlag,
  mdiMedal,
  mdiMusicNote,
  mdiPulse,
  mdiSync,
  mdiTrophy,
  mdiWeatherNight,
  mdiWeatherSunsetUp,
} from "@mdi/js";
import { useState, type CSSProperties } from "react";
import type { Achievement } from "../types";
import { Card } from "./Card";
import { Icon } from "./Icon";
import { RichTextView } from "./RichTextView";

const ICONS: Record<string, string> = {
  "origin-story": mdiFlag,
  "night-owl": mdiWeatherNight,
  "early-bird": mdiWeatherSunsetUp,
  "the-regular": mdiFire,
  "one-hit-wonders": mdiMusicNote,
  "great-disappearance": mdiCalendarRemove,
  "groundhog-day": mdiSync,
  "war-and-peace": mdiBookOpenPageVariant,
  "mood-rollercoaster": mdiPulse,
  completionist: mdiTrophy,
};

const CONFETTI_COLORS = ["#13b890", "#8ecd27", "#58a6d7", "#f78b1c", "#f31e3c", "#f9c22e"];
const CONFETTI_PIECES = 28;

/** Spread by hand-made formulas, not chance, so rendering stays pure. */
function Confetti() {
  return (
    <span className="pointer-events-none absolute top-1/2 left-1/2 z-10" aria-hidden>
      {Array.from({ length: CONFETTI_PIECES }, (_, i) => {
        const angle = (i / CONFETTI_PIECES) * 2 * Math.PI;
        const distance = 55 + ((i * 37) % 50);
        const style = {
          background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          "--x": `${Math.round(Math.cos(angle) * distance)}px`,
          "--y": `${Math.round(Math.sin(angle) * distance + 35)}px`,
          "--turn": `${(i * 97) % 720}deg`,
        } as CSSProperties;
        return <span key={i} className="confetti absolute h-2.5 w-1.5 rounded-sm" style={style} />;
      })}
    </span>
  );
}

function Medal({ icon }: { icon: string }) {
  return (
    <span className="flex h-18 w-18 items-center justify-center rounded-full bg-black">
      <span className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-[#f9c22e] bg-linear-to-br from-[#ffe08a] to-[#d99a12] text-[#4a3200]">
        <Icon path={icon} size={28} />
      </span>
    </span>
  );
}

export function Achievements({ achievements }: { achievements: Achievement[] }) {
  // Counts taps, so that each one starts the effect again. The first medal starts on its own.
  const [celebrated, setCelebrated] = useState({ id: achievements[0]?.id, taps: 0 });

  return (
    <Card section="achievements" subtitle="Strange patterns in your data">
      <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {achievements.map(({ id, title, description }) => (
          <li key={id} className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setCelebrated(({ taps }) => ({ id, taps: taps + 1 }))}
              aria-label={`Celebrate ${title}`}
              className="relative shrink-0 rounded-full transition-transform active:scale-95"
            >
              <Medal icon={ICONS[id] ?? mdiMedal} />
              {celebrated.id === id && <Confetti key={celebrated.taps} />}
            </button>
            <div className="min-w-0">
              <h3 className="font-bold tracking-tight">{title}</h3>
              <p className="text-sm text-(--color-text-secondary) wrap-anywhere">
                <RichTextView parts={description} />
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
