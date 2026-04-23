import { useCallback, useEffect, useMemo, useState } from "react";

export type JourneyVariant = "meeting_room" | "private_office" | "virtual_office";

export type JourneyChecklistItem = {
  id: string;
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  required?: boolean;
};

type Options = {
  variant: JourneyVariant;
  /** Optional. If absent, treated as 'guest'. */
  userId?: string | null;
  /** Optional but recommended for multi-tenant scoping. */
  workspaceId?: string | null;
  /** Optional, e.g. booking_id, lease_id, subscription_id, booking_reference */
  resourceId?: string | null;
  /** Default items for this journey checklist (stable IDs!) */
  items: JourneyChecklistItem[];
  /** Optional override for storage key prefix */
  storagePrefix?: string;
};

type State = {
  completed: Record<string, boolean>;
  dismissed: boolean;
  updatedAt: string;
};

const nowIso = () => new Date().toISOString();

const safeParse = (raw: string | null): State | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as State;
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
};

export function useJourneyOnboarding(opts: Options) {
  const {
    variant,
    userId,
    workspaceId,
    resourceId,
    items,
    storagePrefix = "wc:onboarding",
  } = opts;

  const key = useMemo(() => {
    const u = userId || "guest";
    const w = workspaceId || "no_workspace";
    const r = resourceId || "global";
    return `${storagePrefix}:${variant}:${w}:${u}:${r}`;
  }, [storagePrefix, variant, workspaceId, userId, resourceId]);

  const [state, setState] = useState<State>(() => {
    if (typeof window === 'undefined') {
      return { completed: {}, dismissed: false, updatedAt: nowIso() };
    }
    const parsed = safeParse(localStorage.getItem(key));
    return parsed || { completed: {}, dismissed: false, updatedAt: nowIso() };
  });

  // Re-load if key changes (user switches workspace, etc.)
  useEffect(() => {
    const parsed = safeParse(localStorage.getItem(key));
    setState(parsed || { completed: {}, dismissed: false, updatedAt: nowIso() });
  }, [key]);

  // Persist
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);

  const setCompleted = useCallback((id: string, value: boolean) => {
    setState((s) => ({
      ...s,
      completed: { ...s.completed, [id]: value },
      updatedAt: nowIso(),
    }));
  }, []);

  const toggleCompleted = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      completed: { ...s.completed, [id]: !s.completed[id] },
      updatedAt: nowIso(),
    }));
  }, []);

  const dismiss = useCallback(() => {
    setState((s) => ({ ...s, dismissed: true, updatedAt: nowIso() }));
  }, []);

  const reset = useCallback(() => {
    setState({ completed: {}, dismissed: false, updatedAt: nowIso() });
  }, []);

  const normalizedItems = useMemo(() => {
    return items.map((it) => ({
      ...it,
      completed: Boolean(state.completed[it.id]),
    }));
  }, [items, state.completed]);

  const requiredItems = useMemo(
    () => normalizedItems.filter((i) => i.required !== false),
    [normalizedItems]
  );

  const progress = useMemo(() => {
    const denom = Math.max(requiredItems.length, 1);
    const done = requiredItems.filter((i) => i.completed).length;
    return Math.round((done / denom) * 100);
  }, [requiredItems]);

  const isComplete = useMemo(() => {
    return requiredItems.every((i) => i.completed);
  }, [requiredItems]);

  return {
    storageKey: key,
    items: normalizedItems,
    progress,
    isComplete,
    dismissed: state.dismissed,
    updatedAt: state.updatedAt,
    setCompleted,
    toggleCompleted,
    dismiss,
    reset,
  };
}

export default useJourneyOnboarding;
