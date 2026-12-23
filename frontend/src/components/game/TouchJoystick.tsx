"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import "./TouchJoystick.css";
import { inputBus } from "@/game/input/inputBus";

/** Thumb travel (px) from the touch origin that maps to full speed. */
const RADIUS = 46;
/** Fraction of RADIUS ignored around the centre so rest touches don't drift. */
const DEAD_ZONE = 0.15;

/**
 * Floating analog joystick for touch play.
 *
 * There are no on-screen arrow buttons: wherever the thumb lands on the
 * stage becomes the stick's centre, and sliding in any direction walks the
 * player that way (slide right → walk right, slide up-right → walk
 * diagonally, and so on). A translucent base and knob appear under the
 * thumb only while it is down. The layer sits below the interact prompt
 * and the map button, so taps on those still land on the buttons.
 */
export default function TouchJoystick() {
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const pointerId = useRef<number | null>(null);
  const origin = useRef({ x: 0, y: 0 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stop = () => {
      pointerId.current = null;
      inputBus.clear();
      setVisible(false);
    };
    window.addEventListener("blur", stop);
    window.addEventListener("resize", stop);
    document.addEventListener("visibilitychange", stop);
    return () => {
      window.removeEventListener("blur", stop);
      window.removeEventListener("resize", stop);
      document.removeEventListener("visibilitychange", stop);
      inputBus.clear();
    };
  }, []);

  const place = (element: HTMLDivElement | null, x: number, y: number) => {
    if (element) element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== null) return;
    const layer = event.currentTarget;
    const rect = layer.getBoundingClientRect();
    pointerId.current = event.pointerId;
    origin.current = { x: event.clientX, y: event.clientY };
    try {
      layer.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic or already-released pointers have nothing to capture; the
      // stick still works from the move/up handlers on the layer itself.
    }
    inputBus.setAnalog(0, 0);
    setVisible(true);
    // Draw the stick under the thumb immediately, before any movement.
    // Synchronous on purpose: a deferred frame could land after the first
    // pointermove and snap the knob back to the centre.
    place(baseRef.current, event.clientX - rect.left, event.clientY - rect.top);
    place(knobRef.current, 0, 0);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== pointerId.current) return;
    const dx = event.clientX - origin.current.x;
    const dy = event.clientY - origin.current.y;
    const length = Math.hypot(dx, dy);
    const nx = length === 0 ? 0 : dx / length;
    const ny = length === 0 ? 0 : dy / length;
    const travel = Math.min(length, RADIUS);
    place(knobRef.current, nx * travel, ny * travel);

    const magnitude = Math.min(1, length / RADIUS);
    if (magnitude < DEAD_ZONE) {
      inputBus.setAnalog(0, 0);
      return;
    }
    // Rescale past the dead zone so speed ramps smoothly from 0 to full.
    const scaled = (magnitude - DEAD_ZONE) / (1 - DEAD_ZONE);
    // Ease into a slow walk and flatten the response near full travel.
    const speed = scaled * scaled * (3 - 2 * scaled);
    inputBus.setAnalog(nx * speed, ny * speed);
  };

  const endPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== pointerId.current) return;
    pointerId.current = null;
    inputBus.setAnalog(0, 0);
    setVisible(false);
  };

  return (
    <div
      className="joystick-layer"
      aria-hidden="true"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
      onLostPointerCapture={endPointer}
      onContextMenu={(event) => event.preventDefault()}
    >
      <div ref={baseRef} className={visible ? "joystick-base is-on" : "joystick-base"}>
        <div ref={knobRef} className="joystick-knob" />
      </div>
    </div>
  );
}
