export type Phase = "intro" | "play";
export type PlaceId = "home" | "castle" | "workshop" | "forest" | "mountain" | "harbor";

export interface Nearby {
  id: PlaceId | "cat" | "chest";
  name: string;
  verb: string;
  banner: string;
}

export interface SessionState {
  phase: Phase;
  introReady: boolean;
  panel: PlaceId | null;
  nearby: Nearby | null;
  companion: boolean;
  treasure: boolean;
}

type Listener = () => void;

const EVENT = "portfolio-session";
const STORE = "__portfolioSession";

type SessionWindow = Window & { [STORE]?: SessionState };

const SERVER_SNAPSHOT: SessionState = {
  phase: "intro",
  introReady: false,
  panel: null,
  nearby: null,
  companion: false,
  treasure: false,
};

function ensure(): SessionState {
  const target = window as SessionWindow;
  return (target[STORE] ??= { ...SERVER_SNAPSHOT });
}

function publish(): void {
  window.dispatchEvent(new Event(EVENT));
}

/** Replace the window snapshot with a new object so useSyncExternalStore sees a change. */
function mutate(next: Partial<SessionState>): void {
  const state = ensure();
  let changed = false;
  const draft: SessionState = { ...state };
  (Object.keys(next) as (keyof SessionState)[]).forEach((key) => {
    const value = next[key];
    if (value === undefined || draft[key] === value) return;
    Object.assign(draft, { [key]: value });
    changed = true;
  });
  if (!changed) return;
  (window as SessionWindow)[STORE] = draft;
  publish();
}

export const session = {
  getServerSnapshot(): SessionState {
    return SERVER_SNAPSHOT;
  },

  getSnapshot(): SessionState {
    return ensure();
  },

  subscribe(listener: Listener): () => void {
    const onChange = () => listener();
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  },

  canMove(): boolean {
    const state = ensure();
    return state.phase === "play" && state.panel === null;
  },

  showIntro(): void {
    if (ensure().phase === "intro") mutate({ introReady: true });
  },

  finishIntro(): void {
    mutate({ phase: "play", introReady: false, panel: null, nearby: null });
  },

  setNearby(nearby: Nearby | null): void {
    if (ensure().nearby !== nearby) mutate({ nearby });
  },

  openPanel(id: PlaceId): void {
    if (ensure().phase !== "play") return;
    mutate({ panel: id });
  },

  closePanel(): void {
    mutate({ panel: null });
  },

  interact(): void {
    const state = ensure();
    if (state.phase !== "play" || state.panel || !state.nearby) return;
    const { id } = state.nearby;
    if (id === "cat") mutate({ companion: true, nearby: null });
    else if (id === "chest") mutate({ treasure: true });
    else session.openPanel(id);
  },
};
