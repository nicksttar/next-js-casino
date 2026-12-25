"use client";
import { useEffect } from "react";
import { useStore } from "./store";

// Файл записан с запасом в начале и в конце, петля берётся из середины, поэтому стыка не слышно
const PRE = 0.25, LOOP = 16 * 4 * (60 / 84), LEVEL = { tomb: 0.3, gods: 0.42 };
let ctx;
const files = {};
const load = (name) => (files[name] ??= fetch(`/music/${name}.mp3`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => { delete files[name]; return null; }));

/** Фоновая музыка страницы. track: tomb или gods, смена идёт плавно */
export function useMusic(track) {
  const { music, sound, ready } = useStore(), on = ready && music && sound;
  useEffect(() => {
    if (!on) return;
    let node, gain, dead = false;
    const begin = async () => {
      try {
        ctx ??= new AudioContext();
        if (ctx.state === "suspended") await ctx.resume();
        const buf = await load(track);
        if (dead || node || !buf) return;
        node = ctx.createBufferSource(); gain = ctx.createGain();
        node.buffer = buf; node.loop = true; node.loopStart = PRE; node.loopEnd = PRE + LOOP;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime); gain.gain.linearRampToValueAtTime(LEVEL[track], ctx.currentTime + (track === "gods" ? 0.5 : 2));
        node.connect(gain).connect(ctx.destination); node.start(0, PRE);
        document.documentElement.dataset.music = track;
      } catch { /* браузер не дал звук */ }
    };
    // Браузер разрешает звук только после первого нажатия на странице
    const wake = () => begin(), events = ["pointerdown", "keydown"];
    events.forEach((e) => addEventListener(e, wake));
    if (ctx?.state === "running" || navigator.userActivation?.hasBeenActive) begin();
    const hide = () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); };
    document.addEventListener("visibilitychange", hide);
    return () => {
      dead = true;
      events.forEach((e) => removeEventListener(e, wake)); document.removeEventListener("visibilitychange", hide);
      delete document.documentElement.dataset.music;
      if (node) { const t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0.0001, t + 0.9); node.stop(t + 1); }
    };
  }, [on, track]);
}
