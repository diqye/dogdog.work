import { glow, randomSource, ridge, wash, type Brush } from "./paint";

const LIGHT = {
  sunset: { sky: ["#423577", "#9263ad", "#f0829e", "#ffaf83", "#ffd792"], hills: ["#d4788d", "#9c5890", "#613f7e", "#372c60", "#201e41"], sun: "#fff5bc" },
  midnight: { sky: ["#111b49", "#203878", "#326baa", "#6198c6", "#d5c3c1"], hills: ["#6582ae", "#465d95", "#253b72", "#122756", "#111938"], sun: "#f4ffed" },
  mint: { sky: ["#437f9a", "#62acbb", "#a2d8d1", "#ffe3bd", "#ffe2a1"], hills: ["#90adb0", "#548d98", "#37667d", "#214c62", "#122d3b"], sun: "#fff8d3" },
  apricot: { sky: ["#91618b", "#cc8188", "#ffa579", "#ffc677", "#ffdb95"], hills: ["#d08168", "#b2575e", "#8a4358", "#572d4a", "#371f3a"], sun: "#fffaca" },
};
export type Daylight = keyof typeof LIGHT;

/** 逻辑宽度 320 像素。山线、云边、树枝都对齐到同一张像素网格。 */
export function pixels(c: Brush, height: number, light: Daylight) {
  const { sky, hills, sun } = LIGHT[light];
  const rand = randomSource(722);
  const horizon = Math.round(height * 0.754);
  const sx = 263, sy = Math.round(horizon * 0.7);
  const dot = (x: number, y: number, w = 1, h = 1) => c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  c.fillStyle = wash(c, 0, horizon, sky);
  dot(0, 0, 320, horizon);
  glow(c, sx, sy, 80, sun + "70");
  c.fillStyle = sun;
  for (let i = 0; i < 176; i++) {
    const x = rand() * 320, y = rand() * sy;
    c.globalAlpha = rand() * 0.8 + 0.2;
    dot(x, y);
    if (i % 18 === 0) {
      dot(x - 1, y, 3);
      dot(x, y - 2, 1, 5);
    }
  }
  c.globalAlpha = 1;
  glow(c, sx, sy, 34, sun + "aa");
  c.fillStyle = sun;
  const radius = Math.min(18, Math.floor(horizon * 0.19));
  for (let y = -radius; y <= radius; y++) {
    const w = Math.round(Math.sqrt((radius + 0.35) ** 2 - y ** 2));
    dot(sx - w, sy + y, 2 * w + 1);
  }

  function cloud(x: number, y: number, size: number) {
    const w = Math.floor(size * 6);
    const top = new Float32Array(w);
    for (let i = 0; i < 21; i++) {
      const cx = rand() * w;
      const r = size * (0.18 + rand() * 0.67) * Math.sin(Math.PI * cx / w);
      for (let j = 0; j < w; j++) {
        const dist = (j - cx) * 0.73;
        if (Math.abs(dist) < r) top[j] = Math.max(top[j]!, Math.sqrt(r * r - dist * dist));
      }
    }
    const color = c.createLinearGradient(0, y - size, 0, y);
    color.addColorStop(0, sky[0]! + "99");
    color.addColorStop(1, sky[2]! + "aa");
    top.forEach((value, i) => {
      const h = Math.floor(value + rand() * 0.6);
      if (h === 0) return;
      c.fillStyle = color;
      dot(x + i, y - h, 1, h);
      c.fillStyle = sky[3]!;
      dot(x + i, y - 1 - Math.round(rand()), 1, 2);
    });
    c.fillStyle = sky[4]!;
    for (let i = 0; i < 14; i++) dot(x + rand() * w, y + rand() * 5, rand() * 17);
  }
  c.globalAlpha = 0.74;
  cloud(-28, horizon * 0.2, 22);
  cloud(92, horizon * 0.12, 10);
  cloud(160, horizon * 0.29, 14);
  cloud(251, horizon * 0.42, 26);
  cloud(-58, horizon * 0.6, 23);
  cloud(212, sy + 9, 8);
  cloud(269, sy + 12, 16);
  c.globalAlpha = 1;

  function pine(x: number, base: number, h: number) {
    const top = base - h;
    dot(x, top, Math.max(1, h / 39), h);
    for (let y = 1; y < h * 0.86; y++) {
      const tier = ((y * 8 / h) % 1) ** 0.7;
      const w = y * (0.1 + 0.16 * tier);
      dot(x - w - rand(), top + y, w * 2 + rand() * 2, 1);
    }
  }
  function hill(points: number[], y: number, color: string, trees: number) {
    const line = ridge(points, 320, 0.7, rand);
    c.fillStyle = color;
    line.forEach((alt, x) => {
      const top = Math.round(y - alt);
      if (top >= y) return;
      dot(x, top, 1, y - top);
      if (trees && rand() < 0.38) pine(x, top + 2, 2 + rand() * trees);
    });
  }
  hill([34, 23, 42, 30, 6, 18, 29, 8, 21, 6, 20, 9, 27], horizon, hills[0]!, 0);
  hill([35, 22, 5, 13, 19, 26, 7, 5, 11, 0, 6, 23, 33], horizon, hills[1]!, 0);
  hill([26, 15, 6, 2, 16, 19, 13, 3, 4, -3, -3, 7, 18], horizon, hills[2]!, 4);

  c.fillStyle = wash(c, horizon, height, [sky[3]!, sky[2]!, hills[2]!]);
  dot(0, horizon, 320, height - horizon);
  for (let i = 0; i < 920; i++) {
    const d = rand();
    c.globalAlpha = 0.24 + rand() * 0.65;
    c.fillStyle = i % 2 ? hills[1]! : sky[4]!;
    dot(rand() * 320, horizon + d * (height - horizon), rand() * 9);
    if (i % 5 === 0) {
      c.fillStyle = sun;
      dot(sx - 4 + (rand() - 0.5) * (30 - d * 15), horizon + d * (height - horizon), rand() * 13);
    }
  }
  c.globalAlpha = 1;
  hill([28, 23, 13, 15, 5, 10, 7, -1, -8, -15, -9, -7, 7, 18], horizon + 5, hills[3]!, 12);
  hill([47, 28, 23, 18, 12, 8, 4, 9, 3, -3, -7, 2, 12, 29], height, hills[3]!, 7);
  hill([34, 20, 12, 6, 5, -2, 5, -6, -12, -3, -6, 14, 39], height, hills[4]!, 6);
  for (const [x, h] of [[2, 88], [14, 48], [20, 56], [34, 26], [312, 80], [302, 51], [291, 37], [285, 19], [319, 59]] as const) {
    pine(x, height, Math.min(height * 0.53, h));
  }
  for (const [x, y] of [[236, sy - 18], [251, sy - 26], [244, sy - 22]] as const) {
    dot(x, y, 2);
    dot(x - 2, y - 1, 2);
    dot(x + 2, y - 1, 2);
    dot(x + 4, y - 2);
  }
}
