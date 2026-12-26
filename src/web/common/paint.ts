export type Brush = CanvasRenderingContext2D;

// 固定种子，预览、缩略图和离屏导出共用同一片天空。
export function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function wash(ctx: Brush, y1: number, y2: number, colors: string[]) {
  const gradient = ctx.createLinearGradient(0, y1, 0, y2);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}

export function glow(ctx: Brush, x: number, y: number, r: number, color: string) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color.slice(0, 7) + "00");
  ctx.fillStyle = gradient;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** 逐级细分山脊：大势由控制点决定，越细的折线起伏越小。 */
export function ridge(anchors: number[], width: number, roughness: number, random: () => number) {
  const line = new Float32Array(width + 1);
  function divide(left: number, right: number) {
    if (right - left < 2) return;
    const mid = (left + right) >> 1;
    line[mid] = (line[left]! + line[right]!) / 2 + (random() - 0.5) * roughness * (right - left) ** 0.72;
    divide(left, mid);
    divide(mid, right);
  }
  let start = 0;
  anchors.forEach((y, i) => {
    const end = Math.round(i * width / (anchors.length - 1));
    line[end] = y;
    divide(start, end);
    start = end;
  });
  return line;
}
