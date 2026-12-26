import { Check, CodeXml, Download, Feather, Frame, Link2, Palette, SlidersHorizontal } from "lucide-react";
import { Brand } from "./Brand";

type HeaderProps = {
  tool: "poem" | "code";
  onShare: () => void;
  onExport: () => void;
  copied: boolean;
  exporting: boolean;
  count: number;
};

export function WorkHeader({ tool, onShare, onExport, copied, exporting, count }: HeaderProps) {
  return (
    <header className="work-head">
      <Brand />
      <nav aria-label="制卡工具">
        <a href="/poem" aria-current={tool === "poem" ? "page" : undefined}><Feather />诗卡</a>
        <a href="/code" aria-current={tool === "code" ? "page" : undefined}><CodeXml />代码卡</a>
      </nav>
      <div className="actions">
        <button onClick={onShare} aria-label={copied ? "已复制" : "分享链接"} title="分享链接">
          {copied ? <Check /> : <Link2 />}<span>{copied ? "已复制" : "分享链接"}</span>
        </button>
        <button className="export" onClick={onExport} disabled={exporting}>
          <Download />{exporting ? "导出中…" : count > 1 ? `导出 ${count} 张` : "导出图片"}
        </button>
      </div>
    </header>
  );
}

const SECTIONS = { 主题: Palette, 排版: SlidersHorizontal, 装裱: Frame };
export type Panel = keyof typeof SECTIONS;

export function Panels({ items, panel, onChange }: { items: Panel[]; panel: Panel; onChange: (value: Panel) => void }) {
  return (
    <nav aria-label="创作工具">
      {items.map((name) => {
        const Icon = SECTIONS[name];
        return (
          <button key={name} aria-pressed={panel === name} onClick={() => onChange(name)}>
            <Icon />{name}
          </button>
        );
      })}
    </nav>
  );
}

export function SizePicker({ value, onChange }: { value: "s" | "m" | "l"; onChange: (value: "s" | "m" | "l") => void }) {
  return (
    <div className="segments" role="group" aria-label="字号">
      {([ ["s", "小", 12], ["m", "中", 15], ["l", "大", 18] ] as const).map(([size, label, height]) => (
        <button key={size} style={{ fontSize: height }} aria-label={`${label}号字`} aria-pressed={value === size} onClick={() => onChange(size)}>A</button>
      ))}
    </div>
  );
}
