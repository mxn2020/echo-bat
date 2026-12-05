import { unlock } from "../audio/tones";
import { bindDrag, bindStick, resetKnob, type Drag, type StickAx } from "./pointers";

export interface Axes {
  x: number;
  y: number;
  ping: boolean;
  go: boolean;
}

const keys = new Set<string>();

export interface Input {
  axes: Axes;
  sample: () => void;
}

export function bindInput(
  stick: HTMLElement,
  knob: HTMLElement,
  ping: HTMLButtonElement,
  go: HTMLButtonElement,
): Input {
  const axes: Axes = { x: 0, y: 0, ping: false, go: false };
  const stickAx: StickAx = { x: 0, y: 0, on: false };
  const drag: Drag = { x: 0, y: 0, on: false, ox: 0, oy: 0, moved: false };
  window.addEventListener("keydown", (ev) => {
    unlock();
    if (ev.repeat) {
      return;
    }
    keys.add(ev.code);
    if (ev.code === "Space") {
      axes.ping = true;
    }
    if (isSteer(ev.code) || ev.code === "Enter") {
      axes.go = true;
    }
    if (isSteer(ev.code) || ev.code === "Space" || ev.code === "Enter") {
      ev.preventDefault();
    }
  });
  window.addEventListener("keyup", (ev) => {
    keys.delete(ev.code);
  });
  window.addEventListener("blur", () => {
    keys.clear();
    stickAx.on = false;
    stickAx.x = 0;
    stickAx.y = 0;
    drag.on = false;
    drag.x = 0;
    drag.y = 0;
    resetKnob(knob);
  });
  ping.addEventListener("pointerdown", (ev) => {
    unlock();
    axes.ping = true;
    ev.preventDefault();
  });
  go.addEventListener("pointerdown", (ev) => {
    unlock();
    axes.go = true;
    go.blur();
    ev.preventDefault();
  });
  bindStick(stick, knob, stickAx);
  bindDrag(drag, () => {
    axes.ping = true;
  });
  return {
    axes,
    sample: () => {
      let x = keyAxis("KeyD", "ArrowRight", "KeyA", "ArrowLeft");
      let y = keyAxis("KeyW", "ArrowUp", "KeyS", "ArrowDown");
      if (stickAx.on) {
        x = stickAx.x;
        y = stickAx.y;
      } else if (drag.on && drag.moved) {
        x = drag.x;
        y = drag.y;
      }
      axes.x = x;
      axes.y = y;
    },
  };
}

function keyAxis(pos1: string, pos2: string, neg1: string, neg2: string): number {
  const pos = keys.has(pos1) || keys.has(pos2);
  const neg = keys.has(neg1) || keys.has(neg2);
  if (pos === neg) {
    return 0;
  }
  if (pos) {
    return 1;
  }
  return -1;
}

function isSteer(code: string): boolean {
  return code === "KeyW" || code === "KeyA" || code === "KeyS" || code === "KeyD"
    || code === "ArrowUp" || code === "ArrowDown" || code === "ArrowLeft" || code === "ArrowRight";
}
