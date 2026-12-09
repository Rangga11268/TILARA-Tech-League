import AxeBuilder from "@axe-core/playwright";
import type { Page } from "playwright";

export interface AxeFinding {
  id: string;
  impact: string;
  description: string;
  selector: string;
  html: string;
}

export async function runAxeAudit(page: Page): Promise<{
  violations: AxeFinding[];
  passesCount: number;
  score: number;
}> {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();

  const violations: AxeFinding[] = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact ?? "moderate",
    description: v.help,
    selector: v.nodes[0]?.target.join(" ") ?? "body",
    html: v.nodes[0]?.html ?? "",
  }));

  const total = results.passes.length + violations.length;
  const score = total === 0 ? 100 : Math.round((results.passes.length / total) * 100);

  return { violations, passesCount: results.passes.length, score };
}
