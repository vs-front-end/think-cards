import { z } from "zod";

const STATE_KEY = "tc_share_prompt";
const PENDING_KEY = "tc_share_prompt_pending";

export const SHARE_MILESTONES = [3, 7, 14, 30, 60, 100, 180, 365] as const;

const stateSchema = z.object({ shown: z.array(z.number()) });

const readShown = (): number[] => {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return [];
    const parsed = stateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data.shown : [];
  } catch {
    return [];
  }
};

export const requestSharePrompt = (): void => {
  sessionStorage.setItem(PENDING_KEY, "1");
};

export const isSharePromptPending = (): boolean =>
  !!sessionStorage.getItem(PENDING_KEY);

export const clearSharePromptPending = (): void => {
  sessionStorage.removeItem(PENDING_KEY);
};

export const getDueMilestone = (streak: number): number | null => {
  const shown = readShown();
  const reached = SHARE_MILESTONES.filter(
    (m) => m <= streak && !shown.includes(m),
  );
  return reached.length ? Math.max(...reached) : null;
};

export const markMilestonesShown = (streak: number): void => {
  const shown = new Set(readShown());
  SHARE_MILESTONES.filter((m) => m <= streak).forEach((m) => shown.add(m));
  localStorage.setItem(STATE_KEY, JSON.stringify({ shown: [...shown] }));
};
