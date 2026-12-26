import { glow, randomSource, ridge, wash, type Brush } from "./paint";

// 天色、由远及近的山色、日月、云线。画幅宽度为 1200，山水从纸底向上量。
const PAINTS = {
  moon: { sky: ["#081e36", "#123859", "#346c83"], hills: ["#5892a0", "#316883", "#174965", "#0b304c", "#061c32"], sun: "#fff0c7", thread: "#f3cb82" },
  snow: { sky: ["#f9f7ef", "#e7eeed", "#faf8f0"], hills: ["#c4d1d2", "#a4babe", "#79939b", "#516f7b", "#294453"], sun: "#d7654c", thread: "#8c7556" },
  jade: { sky: ["#0a2b30", "#115052", "#4e9181"], hills: ["#8bb49a", "#599482", "#226257", "#124142", "#052329"], sun: "#fbe9b6", thread: "#e6c17e" },
  dawn: { sky: ["#f8ebd3", "#f7d9b4", "#ffdbac"], hills: ["#e7a478", "#cd7957", "#a35e47", "#713e35", "#492e31"], sun: "#e25836", thread: "#bb6c44" },
  violet: { sky: ["#211e40", "#48355e", "#ba808e"], hills: ["#a17592", "#785883", "#473963", "#2b284e", "#15162e"], sun: "#ffe4c9", thread: "#eab980" },
  rose: { sky: ["#f9ece6", "#f7dbd1", "#ffebe0"], hills: ["#daa6a1", "#c18785", "#9d646a", "#6b444e", "#482d3d"], sun: "#da6247", thread: "#a46c56" },
};
export type Landscape = keyof typeof PAINTS;

function stars(c: Brush, h: number) {
  const rand = randomSource(104);
  for (let i = 0; i < 360; i++) {
    const x = rand() * 1200, y = rand() * h;
    const r = 0.5 + rand() ** 4 * 2;
    c.globalAlpha = 0.18 + rand() * 0.7;
    if (r > 2.1) glow(c, x, y, r * 6, "#ffe4a963");
    c.fillStyle = "#ffeabd";
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
  for (const [x, y, r] of [[106, 0.3, 9], [395, 0.16, 7], [659, 0.08, 12], [1046, 0.21, 8], [91, 0.64, 6], [872, 0.72, 9]] as const) {
    c.save();
    c.translate(x, h * y);
    glow(c, 0, 0, r * 3, "#ffca628a");
    c.fillStyle = "#fff0bd";
    c.beginPath();
    c.moveTo(0, -r);
    for (let i = 0; i < 4; i++) {
      c.quadraticCurveTo(0, 0, r, 0);
      c.rotate(Math.PI / 2);
    }
    c.fill();
    c.restore();
  }
}

function cloud(c: Brush, x: number, y: number, scale: number, color: string) {
  c.save();
  c.translate(x, y);
  c.scale(scale, Math.abs(scale));
  const ink = c.createLinearGradient(0, 0, 515, 0);
  ink.addColorStop(0, color);
  ink.addColorStop(0.56, color);
  ink.addColorStop(1, color + "00");
  c.strokeStyle = ink;
  c.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    c.globalAlpha = 0.52 - i * 0.11;
    c.stroke(new Path2D("M-80 15 Q42 -26 126 -13 T275 -6 T515 -67"));
    c.translate(0, 6);
  }
  c.globalAlpha = 0.38;
  c.stroke(new Path2D("M-5 -18 Q54 -35 105 -30 C140 -35 149 -63 195 -55 C221 -105 285 -97 320 -67 C347 -68 350 -49 394 -55 M166 -30 C242 -29 281 -45 258 -57 C237 -69 221 -49 246 -49"));
  c.restore();
}

function pine(c: Brush, x: number, y: number, height: number, rand: () => number) {
  c.fillRect(x, y - height, height / 32, height);
  c.beginPath();
  for (const side of [-1, 1]) {
    c.moveTo(x, y - height);
    for (let i = 1; i <= 9; i++) {
      const w = (0.7 + rand()) * height * i / 47;
      const top = y - height * (1 - i / 11);
      c.lineTo(x + side * w, top + height / 9);
      c.lineTo(x + side * w * 0.28, top + height / 22);
    }
    c.lineTo(x, y);
  }
  c.fill();
}

function mountain(c: Brush, h: number, altitudes: number[], color: string, layer: number, rand: () => number) {
  const scale = Math.min(1, h / 780);
  const line = ridge(altitudes.map(alt => h - alt * scale), 1200, layer < 2 ? 2.6 : 1.7, rand);
  c.save();
  c.fillStyle = color;
  if (layer >= 2) {
    for (let x = 0; x < 1200; x += 2 + Math.floor(rand() * 4)) {
      const size = (layer - 1) ** 2 * (Math.abs(x - 600) / 600) ** 2;
      pine(c, x, line[x]! + 7, 12 + (3 + rand() * 11) * size * scale, rand);
    }
  }
  const path = new Path2D();
  path.moveTo(0, h);
  line.forEach((y, x) => path.lineTo(x, y));
  path.lineTo(1200, h);
  c.fill(path);
  c.clip(path);
  if (layer < 3) {
    // 从山脊往下皴染，向阳的一侧留出细碎的金边。
    c.strokeStyle = "#ffe5a96e";
    c.lineWidth = layer === 0 ? 4 : 1.4;
    c.stroke(path);
    for (let x = 0; x < 1200; x += 2) {
      const y = line[x]!;
      const light = line[Math.min(1200, x + 18)]! - y > 0;
      const len = (10 + rand() * 105) * scale;
      const slope = (x < 600 ? 1 : -1) * (0.45 + Math.cos(x * 0.019) * 0.25);
      c.lineWidth = 2 + rand() * 10;
      c.strokeStyle = light ? "#ffefd511" : "#061c3711";
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + len * slope * 0.4, y + len * 0.55);
      c.lineTo(x + len * slope, y + len);
      c.stroke();
    }
    c.fillStyle = wash(c, h - 200 * scale, h, ["#f1e3ba00", "#f1e3ba62"]);
    c.fillRect(0, 0, 1200, h);
  }
  c.restore();
}

function lake(c: Brush, y: number, depth: number, color: string, shore: string, thread: string) {
  const rand = randomSource(53);
  c.save();
  c.translate(0, y);
  c.fillStyle = wash(c, 0, depth, [color, shore]);
  c.fillRect(0, 0, 1200, depth);
  for (let i = 0; i < 440; i++) {
    c.globalAlpha = rand() * 0.58;
    c.fillStyle = i % 3 === 0 ? thread : shore;
    const x = i < 90 ? 656 + (rand() - 0.5) * 62 : rand() * 1200;
    c.fillRect(x, depth * rand(), 1 + rand() ** 2 * (i < 90 ? 20 : 70), 0.5 + rand() * 2);
  }
  c.globalAlpha = 1;
  c.translate(664, depth * 0.51);
  c.fillStyle = shore;
  c.fill(new Path2D("M-62 -10 Q-12 -2 53 -8 L38 0 L-45 0Z M-34 -6 Q-30 -33 -17 -26 H12 Q23 -24 23 -5Z M30 -7 L32 -30 L37 -30 L43 -7Z M26 -28 L34 -35 L42 -29Z"));
  c.strokeStyle = shore;
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(22, -35);
  c.lineTo(57, 5);
  c.stroke();
  glow(c, -15, -17, 30, "#ff963e96");
  c.fillStyle = "#ffdd88";
  c.fillRect(-18, -22, 6, 10);
  c.restore();
}

/** 纸纤维的明暗与颜料的不均匀沉积。 */
function grain(c: Brush, amount: number) {
  const { width, height } = c.canvas;
  const pixels = c.getImageData(0, 0, width, height);
  const rand = randomSource(32);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    const offset = (rand() + rand() - 1) * amount;
    data[i] = data[i]! + offset;
    data[i + 1] = data[i + 1]! + offset;
    data[i + 2] = data[i + 2]! + offset;
  }
  c.putImageData(pixels, 0, 0);
}

export function landscape(c: Brush, h: number, scene: Landscape) {
  const { sky, hills, sun, thread } = PAINTS[scene];
  const dark = scene === "moon" || scene === "jade" || scene === "violet";
  const rand = randomSource(9137);
  c.fillStyle = wash(c, 0, h, sky);
  c.fillRect(0, 0, 1200, h);
  glow(c, 1150, h * 0.5, 900, "#fceac91c");
  if (dark) stars(c, h);
  const moonY = Math.min(168, h * 0.155);
  glow(c, 908, moonY, 185, sun + "26");
  glow(c, 908, moonY, 74, sun + "58");
  c.fillStyle = sun;
  c.beginPath();
  c.arc(908, moonY, 42, 0, Math.PI * 2);
  c.fill();
  cloud(c, -28, moonY * 0.8, 1.18, thread);
  cloud(c, 1220, moonY * 1.4, -0.76, thread);
  cloud(c, 1220, h - 292, -0.84, thread);
  cloud(c, -15, h - 233, 0.64, thread);
  const ridges = [
    [206, 164, 211, 170, 119, 105, 97, 132, 128, 174, 201, 290, 240],
    [210, 176, 122, 124, 99, 100, 85, 94, 112, 143, 165, 171, 184],
    [189, 133, 112, 92, 68, 113, 84, 63, 62, 88, 129, 161, 121],
    [178, 98, 92, 72, 38, 11, -24, -35, 26, 57, 66, 100, 147],
    [116, 95, 32, 15, 4, -30, -65, -60, -38, -7, 22, 44, 82],
  ];
  const depth = Math.min(80, h * 0.102);
  ridges.forEach((line, i) => {
    if (i === 3) lake(c, h - depth, depth, hills[0]!, hills[4]!, thread);
    mountain(c, h, line, hills[i]!, i, rand);
  });
  grain(c, dark ? 31 : 20);
}
