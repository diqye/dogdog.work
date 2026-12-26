import type { Landscape } from "../common/landscape";
import { fontById, type CardFont } from "./fonts";

/** 装裱垫层色板(卡外四周):全主题生效;投影墨色随垫层明暗配(深垫亮影、浅垫墨影) */
export type CardMat = {
  id: string;
  name: string;
  bg: string;
  /** 投影墨色(hex) */
  shadow: string;
};

export const MATS: CardMat[] = [
  { id: "yuehui", name: "素宣", bg: "#eee7d8", shadow: "#202731" },
  { id: "nuanbei", name: "本麻", bg: "#cdb99b", shadow: "#5c4a33" },
  { id: "qingci", name: "青绫", bg: "#91aaa2", shadow: "#2f4038" },
  { id: "xuanqing", name: "墨绢", bg: "#343f49", shadow: "#121820" },
  { id: "walnut", name: "胡桃", bg: "#694536", shadow: "#22140e" },
  { id: "none", name: "无框", bg: "transparent", shadow: "#000000" },
];

export function matById(id: string | null | undefined): CardMat {
  return MATS.find((m) => m.id === id) ?? MATS[0]!;
}

export type CardTheme = {
  id: string;
  name: string;
  desc: string;
  sample: string;
  scene: Landscape;
  background: string;
  ink: string;
  inkSoft: string;
  font: CardFont;
};

export const THEMES: CardTheme[] = [
  {
    scene: "moon",
    id: "monight",
    name: "墨夜",
    desc: "夜色心事 · 现代诗",
    sample: "静夜思",
    background: "#102f4a",
    ink: "#fff2d4",
    inkSoft: "#ffdc9c",
    font: fontById("lxgw-wenkai"),
  },
  {
    scene: "snow",
    id: "yuebai",
    name: "月白",
    desc: "素白极简 · 短句",
    sample: "江雪",
    background: "#ecf0ef",
    ink: "#212f39",
    inkSoft: "#91533b",
    font: fontById("lxgw-wenkai"),
  },
  {
    scene: "dawn",
    id: "nuansha",
    name: "暖砂",
    desc: "温暖怀旧 · 手记",
    sample: "春晓",
    background: "#ffe2ba",
    ink: "#512d23",
    inkSoft: "#883d2d",
    font: fontById("lxgw-wenkai"),
  },
  {
    scene: "jade",
    id: "daiqing",
    name: "黛青",
    desc: "古意书法 · 古体诗",
    sample: "山居秋暝",
    background: "#113d39",
    ink: "#fff1d5",
    inkSoft: "#f1d394",
    font: fontById("ma-shan-zheng"),
  },
  {
    scene: "violet",
    id: "muzi",
    name: "暮紫",
    desc: "浪漫抒怀 · 情诗",
    sample: "鹊桥仙",
    background: "#39294e",
    ink: "#fff3e8",
    inkSoft: "#f0c6c4",
    font: fontById("lxgw-wenkai"),
  },
  {
    scene: "rose",
    id: "yanzhi",
    name: "胭脂",
    desc: "少女心绪 · 情诗",
    sample: "相思",
    background: "#ffe7da",
    ink: "#54242f",
    inkSoft: "#93404c",
    font: fontById("lxgw-wenkai"),
  },
];

export function resolveTheme(id: string | undefined): CardTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0]!;
}

export const SEAL_FONT = fontById("ma-shan-zheng");

export function poemFonts(theme: CardTheme, override: string | null) {
  const font = override ? fontById(override) : theme.font;
  return { font, titleFont: override ? font : SEAL_FONT };
}
