import type { CardMat } from './themes';

const tiles = new Map<string, string>();
export function texture(mat: CardMat) {
  if (mat.id === 'none') return '';
  const cached = tiles.get(mat.id);
  if (cached) return cached;
  const tile = document.createElement('canvas');
  tile.width = tile.height = 384;
  const c = tile.getContext('2d')!;
  c.fillStyle = mat.bg;
  c.fillRect(0, 0, 384, 384);
  let seed = 42;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const paper = mat.id === 'yuehui';
  const wood = mat.id === 'walnut';
  const pitch = mat.id === 'nuanbei' ? 8 : 4;
  const pixels = c.getImageData(0, 0, 384, 384);
  const wave = (n: number) => Math.sin(2 * Math.PI * n);
  for (let y = 0; y < 384; y++) {
    for (let x = 0; x < 384; x++) {
      const grain = x + 5 * wave(y / 384 + wave(x / 192) / 4);
      const relief = paper ? 0 : wood ? 10 * wave(grain / 32) + 6 * wave(grain / 6)
        : 9 * wave(x / pitch) + 7 * wave(y / pitch) + 4 * wave((x + y) / 24);
      const value = relief + (rand() - .5) * (paper ? 16 : 24);
      for (let k = 0; k < 3; k++) pixels.data[(384 * y + x) * 4 + k]! += value;
    }
  }
  c.putImageData(pixels, 0, 0);
  if (paper) {
    for (let i = 0; i < 900; i++) {
      const x = rand() * 384, y = rand() * 384;
      c.strokeStyle = rand() < .5 ? '#fff9e966' : '#80532818';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + rand() * 22 - 11, y + rand() * 14 - 7); c.stroke();
    }
  }
  const url = tile.toDataURL();
  tiles.set(mat.id, url);
  return url;
}
