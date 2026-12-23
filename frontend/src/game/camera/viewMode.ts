const EVENT = "portfolio-map-view";
const FLAG = "__portfolioMapOpen";

type MapWindow = Window & { [FLAG]?: boolean };

function readOpen(): boolean {
  return Boolean((window as MapWindow)[FLAG]);
}

type Listener = (open: boolean) => void;

/**
 * Map open/closed state. Stored on window and broadcast with an event so the
 * React shell and the Phaser chunk share one value even if the module is duplicated.
 */
class ViewMode {
  subscribe(listener: Listener): () => void {
    const onChange = () => listener(readOpen());
    window.addEventListener(EVENT, onChange);
    listener(readOpen());
    return () => window.removeEventListener(EVENT, onChange);
  }

  isMapOpen(): boolean {
    return readOpen();
  }

  setMapOpen(open: boolean): void {
    const target = window as MapWindow;
    if (Boolean(target[FLAG]) === open) return;
    target[FLAG] = open;
    window.dispatchEvent(new Event(EVENT));
  }
}

export const viewMode = new ViewMode();
