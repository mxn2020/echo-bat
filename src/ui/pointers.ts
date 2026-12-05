import { unlock } from "../audio/tones";

export interface StickAx {
  x: number;
  y: number;
  on: boolean;
}

export interface Drag {
  x: number;
  y: number;
  on: boolean;
  ox: number;
  oy: number;
  moved: boolean;
}

export function bindStick(stick: HTMLElement, knob: HTMLElement, ax: StickAx): void {
  stick.addEventListener("pointerdown", (ev) => {
    if (ev.button !== 0) {
      return;
    }
    unlock();
    stick.setPointerCapture(ev.pointerId);
    ax.on = true;
    moveStick(ev, stick, knob, ax);
  });
  stick.addEventListener("pointermove", (ev) => {
    if (!ax.on) {
      return;
    }
    moveStick(ev, stick, knob, ax);
  });
  const end = (): void => {
    ax.on = false;
    ax.x = 0;
    ax.y = 0;
    knob.style.transform = "translate(-50%, -50%)";
  };
  stick.addEventListener("pointerup", end);
  stick.addEventListener("pointercancel", end);
}

export function bindDrag(drag: Drag, onTap: () => void): void {
  const canvas = document.querySelector("#view");
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Missing view");
  }
  canvas.addEventListener("pointerdown", (ev) => {
    if (ev.button !== 0) {
      return;
    }
    unlock();
    canvas.setPointerCapture(ev.pointerId);
    drag.on = true;
    drag.ox = ev.clientX;
    drag.oy = ev.clientY;
    drag.moved = false;
    drag.x = 0;
    drag.y = 0;
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (!drag.on) {
      return;
    }
    const dx = ev.clientX - drag.ox;
    const dy = ev.clientY - drag.oy;
    if (dx * dx + dy * dy > 36) {
      drag.moved = true;
    }
    drag.x = clamp(dx / 90, -1, 1);
    drag.y = clamp(-dy / 90, -1, 1);
  });
  const end = (): void => {
    if (drag.on && !drag.moved) {
      onTap();
    }
    drag.on = false;
    drag.x = 0;
    drag.y = 0;
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
}

export function moveStick(ev: PointerEvent, stick: HTMLElement, knob: HTMLElement, ax: StickAx): void {
  const rect = stick.getBoundingClientRect();
  const dx = ev.clientX - (rect.left + rect.width * 0.5);
  const dy = ev.clientY - (rect.top + rect.height * 0.5);
  ax.x = clamp(dx / (rect.width * 0.38), -1, 1);
  ax.y = clamp(-dy / (rect.height * 0.38), -1, 1);
  const px = ax.x * rect.width * 0.28;
  const py = -ax.y * rect.height * 0.28;
  knob.style.transform = `translate(calc(-50% + ${px}px), calc(-50% + ${py}px))`;
}

export function resetKnob(knob: HTMLElement): void {
  knob.style.transform = "translate(-50%, -50%)";
}

function clamp(v: number, lo: number, hi: number): number {
  if (v < lo) {
    return lo;
  }
  if (v > hi) {
    return hi;
  }
  return v;
}
