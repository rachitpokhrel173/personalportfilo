import * as THREE from "three";

/** Soft white radial falloff, used for glows and light pools. */
export function makeRadialTexture(size = 128, inner = 1, mid = 0.25) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, `rgba(255,255,255,${inner})`);
  g.addColorStop(0.35, `rgba(255,255,255,${mid})`);
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Vertical white fade (bright at the bottom), used for light shafts. */
export function makeShaftTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 4;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 128, 0, 0);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** The CSS font stacks next/font generated, so the canvas uses the same typefaces. */
export function fontStacks() {
  const root = getComputedStyle(document.documentElement);
  const sans = root.getPropertyValue("--font-inter").trim() || "system-ui, sans-serif";
  const mono = root.getPropertyValue("--font-jetbrains").trim() || "ui-monospace, monospace";
  return { sans, mono };
}

export type ScreenCopy = { name: string; title: string; tagline: string; prompt: string };

/**
 * Draws the laptop's screen. `reveal` (0..1) types the lines on one after another,
 * so the opening sequence can boot the screen.
 */
export function drawLaptopScreen(ctx: CanvasRenderingContext2D, copy: ScreenCopy, reveal: number) {
  let caret = { u: 0.5, v: 0.88 };
  const { width: w, height: h } = ctx.canvas;
  const { sans, mono } = fontStacks();

  ctx.fillStyle = "#030303";
  ctx.fillRect(0, 0, w, h);

  // Faint vignette and grid, so the screen reads as a lit display.
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, w * 0.7);
  glow.addColorStop(0, "rgba(255,255,255,0.07)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(255,255,255,0.035)";
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(w, y + 0.5);
    ctx.stroke();
  }

  // Window chrome.
  const pad = w * 0.06;
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = `500 ${Math.round(w * 0.014)}px ${mono}`;
  ctx.textBaseline = "middle";
  ctx.fillText("rachit@portfolio: ~", pad, h * 0.07);
  ctx.textAlign = "right";
  ctx.fillText("SCENE 01 / SPAWN", w - pad, h * 0.07);
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(pad, h * 0.115, w - pad * 2, 1);

  // Lines, typed on in sequence.
  const lines: { text: string; font: string; color: string; y: number; tracking?: number }[] = [
    { text: copy.name.toUpperCase(), font: `800 ${Math.round(w * 0.088)}px ${sans}`, color: "#ffffff", y: h * 0.43, tracking: -0.03 },
    { text: copy.title.toUpperCase(), font: `500 ${Math.round(w * 0.019)}px ${mono}`, color: "rgba(255,255,255,0.78)", y: h * 0.56, tracking: 0.3 },
    { text: copy.tagline, font: `400 ${Math.round(w * 0.024)}px ${sans}`, color: "rgba(255,255,255,0.55)", y: h * 0.66 },
    { text: copy.prompt, font: `500 ${Math.round(w * 0.015)}px ${mono}`, color: "rgba(255,255,255,0.4)", y: h * 0.88 },
  ];
  const per = 1 / lines.length;
  lines.forEach((line, i) => {
    const local = Math.min(1, Math.max(0, (reveal - i * per * 0.8) / (per * 1.2)));
    if (local <= 0) return;
    ctx.font = line.font;
    ctx.fillStyle = line.color;
    const size = Number(/(\d+)px/.exec(line.font)?.[1] ?? 16);
    ctx.letterSpacing = `${(line.tracking ?? 0) * size}px`;
    const full = ctx.measureText(line.text).width;
    ctx.save();
    ctx.beginPath();
    ctx.rect(pad - 4, line.y - size, full * local + 8, size * 2);
    ctx.clip();
    ctx.fillText(line.text, pad, line.y);
    ctx.restore();
    ctx.letterSpacing = "0px";
    if (i === lines.length - 1) caret = { u: (pad + full + size * 0.5) / w, v: line.y / h };
  });
  return caret;
}
