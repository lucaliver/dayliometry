import {
  mdiCakeVariant,
  mdiCalendarSync,
  mdiChevronRight,
  mdiEmoticonHappy,
  mdiEmoticonSad,
  mdiNotebookEdit,
  mdiPageNextOutline,
  mdiTrendingDown,
  mdiTrendingUp,
  mdiTrophy,
  mdiTuneVariant,
} from "@mdi/js";
import type { Insight } from "../types";
import { useOpenActivity } from "./activityContext";
import { Card } from "./Card";
import { Icon, IconDisc } from "./Icon";
import { RichTextView } from "./RichTextView";

const LOOKS: Record<Insight["kind"], { icon: string; color: string }> = {
  better: { icon: mdiEmoticonHappy, color: "#13b890" },
  worse: { icon: mdiEmoticonSad, color: "#fa6432" },
  nextDay: { icon: mdiPageNextOutline, color: "#58a6d7" },
  rising: { icon: mdiTrendingUp, color: "#8ecd27" },
  fading: { icon: mdiTrendingDown, color: "#f78b1c" },
  habit: { icon: mdiCalendarSync, color: "#c98be6" },
  bestYear: { icon: mdiTrophy, color: "#f9c22e" },
  logging: { icon: mdiNotebookEdit, color: "#58a6d7" },
  scale: { icon: mdiTuneVariant, color: "#c98be6" },
  anniversary: { icon: mdiCakeVariant, color: "#f9c22e" },
};

export function KeyInsights({ insights }: { insights: Insight[] }) {
  const openActivity = useOpenActivity();

  return (
    <Card section="insights" subtitle="The clearest patterns in your history">
      <ul>
        {insights.map(({ kind, text, activity }, i) => {
          const { icon, color } = LOOKS[kind];
          const content = (
            <>
              <IconDisc path={icon} color={color} size={32} />
              <span className="flex min-w-0 flex-1 items-center gap-2 border-b border-(--color-border)/60 py-3.5 group-last:border-transparent">
                <span className="min-w-0 flex-1 text-(--color-text-secondary) wrap-anywhere">
                  <RichTextView parts={text} />
                </span>
                {activity && (
                  <Icon path={mdiChevronRight} className="shrink-0 text-(--color-text-tertiary)" />
                )}
              </span>
            </>
          );
          const row = "flex w-full items-center gap-4 rounded-2xl px-2 text-left";
          return (
            <li key={i} className="group">
              {activity ? (
                <button
                  type="button"
                  onClick={() => openActivity(activity)}
                  className={`${row} transition-colors hover:bg-(--color-surface-2) active:bg-(--color-surface-2)`}
                >
                  {content}
                </button>
              ) : (
                <div className={row}>{content}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
