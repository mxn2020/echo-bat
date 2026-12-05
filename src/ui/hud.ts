import { config } from "../sim/config";
import type { Play } from "../sim/types";

export interface Hud {
  lives: HTMLElement;
  score: HTMLElement;
  best: HTMLElement;
  hint: HTMLElement;
  panel: HTMLElement;
  title: HTMLElement;
  blurb: HTMLElement;
  go: HTMLButtonElement;
  ping: HTMLButtonElement;
  stick: HTMLElement;
  knob: HTMLElement;
}

export function mountHud(): Hud {
  const ping = mustButton("#ping");
  ping.textContent = config.texts.ping;
  return {
    lives: must("#lives"),
    score: must("#score"),
    best: must("#best"),
    hint: must("#hint"),
    panel: must("#panel"),
    title: must("#ptitle"),
    blurb: must("#pblurb"),
    go: mustButton("#go"),
    ping,
    stick: must("#stick"),
    knob: must("#knob"),
  };
}

export function paintHud(hud: Hud, play: Play): void {
  const texts = config.texts;
  const best = Math.max(play.best, play.score);
  hud.lives.textContent = `${texts.lives} ${play.lives}`;
  hud.score.textContent = `${texts.moths} ${play.score}`;
  hud.best.textContent = `${texts.best} ${best}`;
  hud.ping.classList.toggle("cool", play.pingCd > 0);
  const flash = play.phase === "fly" && play.invuln > 0 && play.invuln <= config.flight.invuln;
  hud.lives.classList.toggle("flash", flash);
  hud.panel.hidden = play.phase === "fly";
  hud.hint.textContent = play.phase === "fly" ? texts.steer : "";
  if (play.phase === "ready") {
    hud.title.textContent = texts.title;
    hud.blurb.textContent = texts.ready;
    hud.go.textContent = texts.fly;
  }
  if (play.phase === "done") {
    hud.title.textContent = play.won ? texts.win : texts.lose;
    hud.blurb.textContent = `${texts.moths} ${play.score}. ${texts.best} ${best}.`;
    hud.go.textContent = texts.again;
  }
}

function must(id: string): HTMLElement {
  const el = document.querySelector(id);
  if (!(el instanceof HTMLElement)) {
    throw new Error(id);
  }
  return el;
}

function mustButton(id: string): HTMLButtonElement {
  const el = document.querySelector(id);
  if (!(el instanceof HTMLButtonElement)) {
    throw new Error(id);
  }
  return el;
}
