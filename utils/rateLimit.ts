type Window = { count: number; resetAt: number };

const windows = new Map<string, Window>();

/**
 * Counts in memory, so each server instance keeps its own tally and it resets on
 * deploy. That stops casual abuse; the hard limit is the prepaid API balance.
 */
export const allow = (key: string, limit: number, windowMs: number) => {
  const now = Date.now();
  if (windows.size > 5000) {
    windows.forEach((w, k) => w.resetAt <= now && windows.delete(k));
  }
  const current = windows.get(key);
  if (!current || current.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  current.count++;
  return current.count <= limit;
};
