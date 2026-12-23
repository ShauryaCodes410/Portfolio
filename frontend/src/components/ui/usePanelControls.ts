"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { session } from "@/game/state/session";

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), input, select, textarea';

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Shared behaviour for every destination overlay:
 * - Escape (or the returned `requestClose`) plays the exit animation once,
 *   then hands control back to the game via session.closePanel().
 * - Focus moves into the dialog on open, Tab is kept inside it, and focus is
 *   returned to whatever had it before (usually the game canvas host).
 * - All listeners and timers are removed on unmount.
 */
export function usePanelControls(
  dialogRef: RefObject<HTMLElement | null>,
  initialFocusRef: RefObject<HTMLElement | null>,
  closeMs: number,
): { closing: boolean; requestClose: () => void } {
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    const delay = prefersReducedMotion() ? 0 : closeMs;
    timerRef.current = window.setTimeout(() => session.closePanel(), delay);
  }, [closeMs]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    initialFocusRef.current?.focus({ preventScroll: true });

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        requestClose();
        return;
      }
      if (event.key !== "Tab") return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (element) => element.offsetParent !== null && !element.closest("[inert]"),
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (previous && document.contains(previous)) previous.focus({ preventScroll: true });
    };
  }, [dialogRef, initialFocusRef, requestClose]);

  return { closing, requestClose };
}
