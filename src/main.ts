import { nullAds } from "./ads/nullAds";
import { blip } from "./audio/tones";
import { buildLevel } from "./sim/level";
import { createPlay, updatePlay } from "./sim/motion";
import { loadSave, writeSave } from "./sim/save";
import type { Phase, Play } from "./sim/types";
import { mountHud, paintHud } from "./ui/hud";
import { bindInput } from "./ui/input";
import { makeView, paint, resize } from "./view/scene";

const canvas = document.querySelector("#view");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("Missing view");
}

const ads = nullAds();
const level = buildLevel();
const save = loadSave();
let play: Play = createPlay(level, save.best, false);
const view = makeView(canvas, level);
const hud = mountHud();
const input = bindInput(hud.stick, hud.knob, hud.ping, hud.go);

let last = performance.now();

function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!document.hidden) {
    input.sample();
    const was = play.phase;
    updatePlay(play, level, input.axes, dt);
    note(play, was);
    if (play.wantsReset) {
      play = createPlay(level, save.best, true);
    }
    input.axes.ping = false;
    input.axes.go = false;
  }
  resize(view);
  paint(view, play, level, dt);
  paintHud(hud, play);
  requestAnimationFrame(frame);
}

function note(state: Play, was: Phase): void {
  if (state.pinged) {
    blip(640, 70);
  }
  if (state.picked) {
    blip(920, 80);
  }
  if (state.hurt && state.phase !== "done") {
    blip(140, 160);
  }
  let dirty = false;
  if (state.score > save.best) {
    save.best = state.score;
    state.best = save.best;
    dirty = true;
  }
  if (was !== "done" && state.phase === "done") {
    save.runs += 1;
    state.best = save.best;
    dirty = true;
    blip(state.won ? 523 : 90, 240);
  }
  if (dirty) {
    writeSave(save);
  }
}

paintHud(hud, play);
void ads.showMidgame("boot");
requestAnimationFrame(frame);
