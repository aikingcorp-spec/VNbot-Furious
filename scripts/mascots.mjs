// Turns the VNBot mascot artwork (256 x 256 vector shapes) into the stroke table in app/mascots.blood.
// Blood's browser canvas draws strokes only, so a filled shape becomes its exact outline plus overlapping rows.
import { writeFileSync } from "node:fs";

const FEET = (left, right) => ({ feet: [left, right] });
const EYES = (left, right, top) => ({ eyes: [left, right], top });
const MASCOTS = {
  NON: ["#F3E1C9", [
    FEET(84, 142),
    { d: "M58 156 C58 116 88 106 128 106 C168 106 198 116 198 156 C198 196 176 206 128 206 C80 206 58 196 58 156 Z", fill: "body" },
    { d: "M128 38 L226 112 Q230 120 220 121 Q128 134 36 121 Q26 120 30 112 Z", fill: "#E6C891" },
    { d: "M36 121 Q128 134 220 121 Q214 130 202 131 Q128 142 54 131 Q42 130 36 121 Z", fill: "#C79E62", rim: 6 },
    { d: "M128 40 L84 125 M128 40 L128 128 M128 40 L172 125 M95 64 Q128 70 161 64 M66 90 Q128 102 190 90", line: "#B88E55", width: 2.5 },
    EYES(104, 140, 140),
  ]],
  CHUNG: ["#6C763D", [
    FEET(78, 148),
    { d: "M82 74 L174 74 Q202 74 202 102 L202 180 Q202 208 174 208 L82 208 Q54 208 54 180 L54 102 Q54 74 82 74 Z", fill: "body" },
    { d: "M121 74 L135 74 L135 208 L121 208 Z M54 158 L202 158 L202 170 L54 170 Z", fill: "#E2C98A" },
    { d: "M121 75 L121 158 M121 170 L121 207 M135 75 L135 158 M135 170 L135 207 M55 158 L121 158 M135 158 L201 158 M55 170 L121 170 M135 170 L201 170", line: "#C6A55E", width: 2 },
    EYES(100, 144, 128),
  ]],
  SEN: ["#F1A4A4", [
    FEET(84, 142),
    { d: "M128 40 C150 62 178 78 196 120 C210 160 196 206 128 206 C60 206 46 160 60 120 C78 78 106 62 128 40 Z", fill: "body" },
    { d: "M128 72 C160 94 176 130 168 168 C160 196 96 196 88 168 C80 130 96 94 128 72 Z", line: "shade16", width: 3 },
    { d: "M60 120 C80 140 96 172 100 204 C70 200 52 184 52 158 C52 142 55 130 60 120 Z", fill: "body", edge: "shade16", width: 3 },
    { d: "M196 120 C176 140 160 172 156 204 C186 200 204 184 204 158 C204 142 201 130 196 120 Z", fill: "body", edge: "shade16", width: 3 },
    EYES(104, 140, 136),
  ]],
};

const ROW = 12;
const palette = [];
const ink = (hex) => {
  const at = palette.indexOf(hex);
  return at < 0 ? palette.push(hex) - 1 : at;
};
const shade = (hex, by) => "#" + [1, 3, 5].map((i) => Math.round(Number.parseInt(hex.slice(i, i + 2), 16) * (1 - by)).toString(16).padStart(2, "0")).join("").toUpperCase();

function outlines(d) {
  const paths = [];
  let at;
  for (const [, op, rest] of d.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map(Number);
    const path = paths.at(-1);
    if (op === "M") paths.push([(at = [n[0], n[1]])]);
    if (op === "Z") path.closed = true;
    if (op === "L") path.push((at = [n[0], n[1]]));
    if (op !== "Q" && op !== "C") continue;
    const from = at;
    const steps = op === "Q" ? 6 : 9;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const s = 1 - t;
      const mix = (k) =>
        op === "Q"
          ? s * s * from[k] + 2 * s * t * n[k] + t * t * n[2 + k]
          : s ** 3 * from[k] + 3 * s * s * t * n[k] + 3 * s * t * t * n[2 + k] + t ** 3 * n[4 + k];
      path.push((at = [mix(0), mix(1)]));
    }
  }
  return paths;
}

function inset(points, by) {
  const ring = points.filter((p, i) => i === 0 || Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) > 0.01);
  if (Math.hypot(ring[0][0] - ring.at(-1)[0], ring[0][1] - ring.at(-1)[1]) < 0.01) ring.pop();
  const turn = Math.sign(ring.reduce((sum, p, i) => sum + p[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * p[1], 0));
  const normal = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(-(b[1] - a[1]) / l) * turn, ((b[0] - a[0]) / l) * turn];
  };
  return ring.map((p, i) => {
    const a = normal(ring.at(i - 1), p);
    const b = normal(p, ring[(i + 1) % ring.length]);
    const scale = by / Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * scale, p[1] + (a[1] + b[1]) * scale];
  });
}

const segments = (points, closed) => points.slice(closed ? 0 : 1).map((p, i) => (closed ? [p, points[(i + 1) % points.length]] : [points[i], p]));

function crossings(points, y) {
  return segments(points, true)
    .filter(([a, b]) => a[1] <= y !== b[1] <= y)
    .map(([a, b]) => a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]))
    .sort((a, b) => a - b);
}

// Rows overlap by half their height, so no pixel between two of them stays half covered.
function fill(points, colour, rim = 8) {
  const out = segments(inset(points, rim / 2), true).map(([a, b]) => [colour, rim, ...a, ...b]);
  const ys = points.map((p) => p[1]);
  for (let y = Math.min(...ys) + ROW / 2 + 1; y < Math.max(...ys) - ROW / 2; y += ROW / 2) {
    const spans = [-0.5, -0.25, 0, 0.25, 0.5].map((at) => crossings(points, y + at * ROW));
    const left = Math.max(...spans.map((x) => x[0])) + ROW / 2;
    const right = Math.min(...spans.map((x) => x.at(-1))) - ROW / 2;
    if (right > left) out.push([colour, ROW, left, y, right, y]);
  }
  return out;
}

let text = "namespace bloodbot\n\n// Generated by scripts/mascots.mjs from the VNBot mascot artwork. Do not edit by hand.\n// Each row: colour index, width, x1, y1, x2, y2 on a 256 x 256 board.\n";
for (const [name, [body, parts]] of Object.entries(MASCOTS)) {
  const colour = (key) => ink(key === "body" ? body : key === "shade16" ? shade(body, 0.16) : key);
  const rows = parts.flatMap((part) => {
    if (part.feet) return part.feet.map((x) => [ink(shade(body, 0.14)), 20, x + 10, 206, x + 20, 206]);
    if (part.eyes) return part.eyes.map((x) => [ink("#000000"), 12, x + 6, part.top + 6, x + 6, part.top + 16]);
    return outlines(part.d).flatMap((path) => {
      const filled = part.fill ? fill(path, colour(part.fill), part.rim) : [];
      const line = part.line ?? part.edge;
      return line ? [...filled, ...segments(path, false).map(([a, b]) => [colour(line), part.width, ...a, ...b])] : filled;
    });
  });
  if (rows.length > 256) throw new Error(`${name} needs ${rows.length} strokes, a canvas holds 256.`);
  console.log(name, rows.length);
  text += `priv const ${name}: [[f32; 6]; ${rows.length}] = [\n${rows.map((r) => `    [${r.map((v) => { const s = String(Math.round(v * 10) / 10); return s.includes(".") ? s : `${s}.0`; }).join(", ")}],`).join("\n")}\n]\n`;
}
text += `priv const MASCOT_INK: [[u8; 3]; ${palette.length}] = [\n${palette.map((h) => `    [${[1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16)).join(", ")}],`).join("\n")}\n]\n`;
writeFileSync(new URL("../app/mascots.blood", import.meta.url), text);
