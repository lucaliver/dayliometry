import type { RichText } from "../types";
import { Card } from "./Card";
import { RichTextView } from "./RichTextView";

export function KeyInsights({ insights }: { insights: RichText[] }) {
  if (insights.length === 0) return null;

  return (
    <Card title="Key insights" subtitle="About you">
      <ul className="space-y-2">
        {insights.map((insight, i) => (
          <li key={i} className="flex gap-2 text-sm">
            <span className="text-(--color-accent)">•</span>
            <span>
              <RichTextView parts={insight} />
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
