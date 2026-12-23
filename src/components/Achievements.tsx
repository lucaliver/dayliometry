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
import { IconDisc } from "./Icon";
import { RichTextView } from "./RichTextView";

const LOOKS: Record<string, { icon: string; color: string }> = {
  "origin-story": { icon: mdiFlag, color: "#13b890" },
  "night-owl": { icon: mdiWeatherNight, color: "#8088f2" },
  "early-bird": { icon: mdiWeatherSunsetUp, color: "#f9c22e" },
  "the-regular": { icon: mdiFire, color: "#f78b1c" },
  "one-hit-wonders": { icon: mdiMusicNote, color: "#c98be6" },
  "great-disappearance": { icon: mdiCalendarRemove, color: "#58a6d7" },
  "groundhog-day": { icon: mdiSync, color: "#56d3dc" },
  "war-and-peace": { icon: mdiBookOpenPageVariant, color: "#8ecd27" },
  "mood-rollercoaster": { icon: mdiPulse, color: "#fa6432" },
  completionist: { icon: mdiTrophy, color: "#f9c22e" },
};

const CONFETTI_COLORS = ["#13b890", "#8ecd27", "#58a6d7", "#f78b1c", "#f31e3c", "#f9c22e"];
const CONFETTI_PIECES = 28;

/** Spread by hand-made formulas, not chance, so rendering stays pure. */
function Confetti() {
  return (
    <span className="pointer-events-none absolute top-1/2 left-1/2 z-10" aria-hidden>
      {Array.from({ length: CONFETTI_PIECES }, (_, i) => {
        const angle = (i / CONFETTI_PIECES) * 2 * Math.PI;
        const distance = 35 + ((i * 37) % 40);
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

const DEFAULT_LOOK = { icon: mdiMedal, color: "#f9c22e" };

export function Achievements({ achievements }: { achievements: Achievement[] }) {
  // Counts taps, so that each one starts the effect again. The first medal starts on its own.
  const [celebrated, setCelebrated] = useState({ id: achievements[0]?.id, taps: 0 });

  return (
    <Card section="achievements" subtitle="Odd things in your data">
      <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {achievements.map(({ id, title, description }) => {
          const look = LOOKS[id] ?? DEFAULT_LOOK;
          return (
            <li key={id} className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCelebrated(({ taps }) => ({ id, taps: taps + 1 }))}
                aria-label={`Celebrate ${title}`}
                className="relative shrink-0 rounded-full p-1 transition-transform active:scale-95"
              >
                <IconDisc path={look.icon} color={look.color} size={32} />
                {celebrated.id === id && <Confetti key={celebrated.taps} />}
              </button>
              <div className="min-w-0">
                <h3 className="font-bold tracking-tight">{title}</h3>
                <p className="text-sm text-(--color-text-secondary) wrap-anywhere">
                  <RichTextView parts={description} />
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
