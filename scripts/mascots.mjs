// Turns the VNBot mascot artwork (256 x 256 vector shapes) into the stroke table in app/mascots.blood.
// Blood's browser canvas draws strokes only, so a filled shape becomes its exact outline plus overlapping rows.
import { writeFileSync } from "node:fs";

const FEET = (left, right) => ({ feet: [left, right] });
const EYES = (left, right, top) => ({ eyes: [left, right], top });
const MASCOTS = {
  NON: ["#93A460", [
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
  AODAI: ["#F3E1C9", [
    FEET(82, 144),
    { d: "M128 66 C174 66 200 124 202 166 C204 202 178 208 128 208 C78 208 52 202 54 166 C56 124 82 66 128 66 Z", fill: "body" },
    { d: "M62 150 Q128 182 194 150", line: "#E2B32E", width: 8 },
    { d: "M128 166 L112 158 Q108 170 114 176 Z M128 166 L144 158 Q148 170 142 176 Z", fill: "#E2B32E", edge: "#C6961A", width: 2.5 },
    { dot: [128, 167, 5.5] },
    EYES(104, 140, 120),
  ]],
  RAN: ["#4D5A80", [
    FEET(80, 146),
    { d: "M54 190 C46 116 80 70 128 70 C176 70 210 116 202 190 C200 208 56 208 54 190 Z", fill: "body" },
    { d: "M150 156 L178 160 L186 210 L160 212 Z", check: true, edge: "#1E1E1E", width: 3 },
    { d: "M44 138 Q128 160 212 138 L210 160 Q128 182 46 160 Z", check: true, edge: "#1E1E1E", width: 3 },
    EYES(102, 142, 112),
  ]],
  SUONG: ["#1FA7A0", [
    FEET(84, 142),
    { d: "M128 46 C134 82 200 108 200 158 C200 192 172 206 128 206 C84 206 56 192 56 158 C56 108 122 82 128 46 Z", fill: "body" },
    { d: "M85 126 C90 118 97 111 105 105", line: "#84CFCB", width: 9 },
    { d: "M127 60 C126 34 150 18 188 24 C184 54 156 70 127 60 Z", fill: "#6E9B4A", edge: "#4F7634", width: 2.5, swing: true },
    { d: "M129 58 C144 50 158 40 174 31", line: "#4F7634", width: 2.5, swing: true },
    EYES(104, 140, 140),
  ]],
  LONGDEN: ["#C8322B", [
    { d: "M128 178 L128 196", line: "#C6961A", width: 4, swing: true },
    { d: "M118 200 L138 200 L143 222 Q128 227 113 222 Z", fill: "#E2B32E", edge: "#C6961A", width: 2.5, swing: true },
    { d: "M123 204 L121 221 M133 204 L135 221", line: "#C6961A", width: 2.5, swing: true },
    { dot: [128, 196, 7], swing: true },
    { bar: [22, 119, 41, 137, 41], fill: "shade14" },
    { d: "M128 44 C184 44 218 74 218 108 C218 142 184 172 128 172 C72 172 38 142 38 108 C38 74 72 44 128 44 Z", fill: "body" },
    { d: "M112 45 C78 62 78 154 112 171 M144 45 C178 62 178 154 144 171", line: "shade16", width: 3 },
    { d: "M94 49 C46 72 46 144 94 167 M162 49 C210 72 210 144 162 167", line: "shade16", width: 3 },
    { bar: [14, 111, 173, 145, 173], fill: "#E2B32E", edge: "#C6961A" },
    EYES(104, 140, 96),
  ]],
  TRE: ["#F2B705", [
    FEET(86, 140),
    { d: "M128 68 C164 68 196 120 196 162 C196 194 172 206 128 206 C84 206 60 194 60 162 C60 120 92 68 128 68 Z", fill: "body" },
    { d: "M140 78 L145 48 L157 50 L152 80 Q145 84 140 78 Z", fill: "#7FA650", edge: "#4F7634", width: 2.5, swing: true },
    { d: "M142 64 L155 66", line: "#4F7634", width: 2.5, swing: true },
    { d: "M150 50 C132 46 124 30 128 14 C146 18 156 32 150 50 Z", fill: "#6E9B4A", edge: "#4F7634", width: 2.5, swing: true },
    { d: "M151 50 C156 32 174 22 196 26 C190 46 172 56 151 50 Z", fill: "#7FA650", edge: "#4F7634", width: 2.5, swing: true },
    EYES(104, 140, 134),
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
    const steps = op === "Q" ? 7 : 10;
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

// Sample the 8-unit squares of the scarf within each outline.
function checks(path) {
  const rows = [];
  const transposed = path.map(([x, y]) => [y, x]);
  const xs = path.map(([x]) => x);
  for (let x = Math.min(...xs); x < Math.max(...xs);) {
    const right = Math.min(Math.max(...xs), 8 * (Math.floor(x / 8) + 1));
    const centre = (x + right) / 2;
    const [top, bottom] = crossings(transposed, centre);
    for (let y = top; y < bottom;) {
      const end = Math.min(bottom, 8 * (Math.floor(y / 8) + 1));
      const grey = (Math.floor(x / 8) % 2) + (Math.floor(y / 8) % 2);
      rows.push([ink(["#4D4D4D", "#8C8C8C", "#FFFFFF"][grey]), right - x + .4, centre, y - .2, centre, end + .2]);
      y = end;
    }
    x = right;
  }
  return rows;
}

const radii = { NON: 74, CHUNG: 74, AODAI: 72, RAN: 76, SEN: 70, SUONG: 70, LONGDEN: 34, TRE: 66 };

let text = "namespace bloodbot\n\n// Generated by scripts/mascots.mjs from the VNBot mascot artwork. Do not edit by hand.\n// Parts: shadow, feet, body, accessory, swinging accessory, eyes, square checks.\n// Each row: part, colour index, width, x1, y1, x2, y2 on a 256 x 256 board.\n";
for (const [name, [body, parts]] of Object.entries(MASCOTS)) {
  const colour = (key) => ink(key === "body" ? body : key === "shade14" ? shade(body, 0.14) : key === "shade16" ? shade(body, 0.16) : key);
  const strokes = (part) => {
    if (part.dot) {
      const [x, y, r] = part.dot;
      return strokes({ bar: [2 * r, x - .1, y, x + .1, y], fill: "#E2B32E", edge: "#C6961A" });
    }
    if (part.bar) {
      const [width, ...points] = part.bar;
      return part.edge ? [[ink(part.edge), width + 2.5, ...points], [ink(part.fill), width - 2.5, ...points]]
        : [[colour(part.fill), ...part.bar]];
    }
    if (part.feet) return part.feet.map((x) => [ink(shade(body, 0.14)), 20, x + 10, 206, x + 20, 206]);
    if (part.eyes) return part.eyes.map((x) => [ink("#000000"), 12, x + 6, part.top + 6, x + 6, part.top + 16]);
    return outlines(part.d).flatMap((path) => {
      const filled = part.check ? checks(path) : part.fill ? fill(path, colour(part.fill), part.rim) : [];
      const line = part.line ?? part.edge;
      return line ? [...filled, ...segments(path, path.closed).map(([a, b]) => [colour(line), part.width, ...a, ...b])] : filled;
    });
  };
  const y = name === "LONGDEN" ? 226 : 216;
  const rows = [.96, .88, .75, .55, .32].map((scale, i) => {
    const r = radii[name] * scale;
    return [0, ink("#000000"), (name === "LONGDEN" ? 6 : 10) + i, 128-r, y, 128+r, y];
  });
  for (const part of parts) {
    const layer = part.feet ? 1 : part.eyes ? 5 : part.swing ? 4 : part.fill === "body" ? 2 : 3;
    for (const row of strokes(part)) rows.push([part.check && row[0] !== ink(part.edge) ? 6 : layer, ...row]);
  }
  if (rows.length > 256) throw new Error(`${name} needs ${rows.length} strokes, a canvas holds 256.`);
  console.log(name, rows.length);
  text += `priv const ${name}: [[f32; 7]; ${rows.length}] = [\n${rows.map((r) => `    [${r.map((v) => { const s = String(Math.round(v * 10) / 10); return s.includes(".") ? s : `${s}.0`; }).join(", ")}],`).join("\n")}\n]\n`;
}
text += `priv const MASCOT_INK: [[u8; 3]; ${palette.length}] = [\n${palette.map((h) => `    [${[1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16)).join(", ")}],`).join("\n")}\n]\n`;
writeFileSync(new URL("../app/mascots.blood", import.meta.url), text);
