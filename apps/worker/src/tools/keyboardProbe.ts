import type { Page } from "playwright";

export interface KeyboardProbeResult {
  tabSteps: string[];
  hasKeyboardTrap: boolean;
  nonSemanticClickables: string[];
}

export async function runHeadlessKeyboardSim(page: Page, maxTabs = 15): Promise<KeyboardProbeResult> {
  const tabSteps: string[] = [];
  const seen = new Map<string, number>();
  let hasKeyboardTrap = false;

  for (let i = 0; i < maxTabs; i++) {
    await page.keyboard.press("Tab");
    const active = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return "body";
      const tag = el.tagName.toLowerCase();
      const id = el.id ? `#${el.id}` : "";
      return `${tag}${id}`;
    });
    tabSteps.push(active);
    seen.set(active, (seen.get(active) ?? 0) + 1);
  }

  // Detect if a modal is open and Escape fails to close it
  const modalStillOpen = await page.evaluate(async () => {
    const modal = document.querySelector("#promo-modal, [role='dialog']");
    return Boolean(modal);
  });

  if (modalStillOpen) {
    await page.keyboard.press("Escape");
    const stillThere = await page.evaluate(() => Boolean(document.querySelector("#promo-modal, [role='dialog']")));
    if (stillThere) hasKeyboardTrap = true;
  }

  const nonSemanticClickables = await page.evaluate(() => {
    const divs = Array.from(document.querySelectorAll("div[onclick], span[onclick], #cart-trigger"));
    return divs
      .filter((el) => el.tagName.toLowerCase() !== "button" && !el.hasAttribute("tabindex"))
      .map((el) => (el.id ? `#${el.id}` : el.tagName.toLowerCase()));
  });

  return { tabSteps, hasKeyboardTrap, nonSemanticClickables };
}
