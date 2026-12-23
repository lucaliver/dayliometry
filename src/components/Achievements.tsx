import { useState, type ComponentType } from "react";
import type { Achievement } from "../types";
import { Card } from "./Card";
import { RichTextView } from "./RichTextView";
import { ShowMoreButton } from "./ShowMoreButton";
import {
  BadgeIcon,
  BookIcon,
  FlagIcon,
  FlameIcon,
  GhostIcon,
  LoopIcon,
  MoonIcon,
  MusicNoteIcon,
  SunriseIcon,
  TrophyIcon,
  ZigzagIcon,
} from "./icons";

const COLLAPSED_COUNT = 3;

const ICONS: Record<string, ComponentType<{ size?: number; className?: string }>> = {
  "origin-story": FlagIcon,
  "night-owl": MoonIcon,
  "early-bird": SunriseIcon,
  "the-regular": FlameIcon,
  "one-hit-wonders": MusicNoteIcon,
  "great-disappearance": GhostIcon,
  "groundhog-day": LoopIcon,
  "war-and-peace": BookIcon,
  "mood-rollercoaster": ZigzagIcon,
  completionist: TrophyIcon,
};

export function Achievements({ achievements }: { achievements: Achievement[] }) {
  const [expanded, setExpanded] = useState(false);

  if (achievements.length === 0) return null;

  const hasMore = achievements.length > COLLAPSED_COUNT;
  const visible = expanded ? achievements : achievements.slice(0, COLLAPSED_COUNT);

  return (
    <Card
      title="Special achievements"
      subtitle="Strange patterns in your data"
    >
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {visible.map((a) => {
          const Icon = ICONS[a.id] ?? BadgeIcon;
          return (
            <li
              key={a.id}
              className="flex items-center gap-3 rounded-2xl border border-(--color-border) bg-(--color-surface-2) p-4"
            >
              <Icon size={28} className="shrink-0 text-(--color-accent)" />
              <div className="min-w-0">
                <p className="font-semibold tracking-tight">{a.title}</p>
                <p className="mt-0.5 text-sm text-(--color-text-secondary)">
                  <RichTextView parts={a.description} />
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      {hasMore && (
        <ShowMoreButton
          expanded={expanded}
          hiddenCount={achievements.length - COLLAPSED_COUNT}
          onToggle={() => setExpanded((v) => !v)}
        />
      )}
    </Card>
  );
}
