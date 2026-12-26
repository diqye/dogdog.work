/** 代码卡在高亮层上直接编辑，分享链接保存全量内容及排版。 */
import { useEffect, useRef, useState } from "react";
import { CodeCard, plainPreHtml } from "../code/CodeCard";
import { CODE_LANGS } from "../code/languages";
import { CODE_THEMES } from "../code/themes";
import { highlightCode } from "../code/highlight";
import { encodeCodeState, decodeCodeState, type CodeState, type CodeFontSize } from "../code/share";
import { exportCards } from "../lib/export";
import { WorkHeader, Panels, SizePicker, type Panel } from "../common/Workspace";
import { Artwork } from "../common/Artwork";
import { WindowDots } from "../common/WindowDots";
import { useFitScale } from "../lib/useFitScale";
import { Check, PencilLine } from "lucide-react";

const DEFAULT_CODE = `type Dog = { name: string; age: number };

// 一只会写代码的狗
const dog: Dog = { name: "旺财", age: 3 };

function bark(d: Dog): string {
  return \`\${d.name} 汪汪 => != == ::\`;
}`;

const INITIAL = decodeCodeState(new URLSearchParams(location.search).get("c") ?? "");

/** 导出需同时嵌入等宽主体和中文回退字体。 */
const FONT_CSS_PATHS = ["/static/fonts/jetbrains-mono/400.css", "/static/fonts/lxgw-wenkai/lxgwwenkai-regular.css"];

const THEME_SAMPLE = 'let x = "Hi";';

export function CodePage() {
  const [panel, setPanel] = useState<Panel>("主题");
  const [code, setCode] = useState(INITIAL?.code ?? DEFAULT_CODE);
  const [lang, setLang] = useState(INITIAL?.lang ?? "typescript");
  const [themeId, setThemeId] = useState(INITIAL?.themeId ?? CODE_THEMES[0]!.id);
  const [filename, setFilename] = useState(INITIAL?.filename ?? "");
  const [fontSize, setFontSize] = useState<CodeFontSize>(INITIAL?.fontSize ?? "m");
  const [ligatures, setLigatures] = useState(INITIAL?.ligatures ?? true);
  const [wrap, setWrap] = useState(INITIAL?.wrap ?? false);
  const [html, setHtml] = useState(() => plainPreHtml(INITIAL?.code ?? DEFAULT_CODE));
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [themePreviews, setThemePreviews] = useState<Record<string, string>>({});

  const { fitRef, cardRef, width, height, scale } = useFitScale();
  const exportRef = useRef<HTMLDivElement>(null);

  // 高亮:先同步出无色文本(引擎首载/切换期间不空白),就绪后换着色 html;乱序丢弃(alive)
  useEffect(() => {
    let alive = true;
    setHtml(plainPreHtml(code));
    highlightCode(code, lang, themeId).then(
      (h) => {
        if (alive) setHtml(h);
      },
      () => {},
    );
    return () => {
      alive = false;
    };
  }, [code, lang, themeId]);

  // 主题块预览:同一引擎逐主题高亮示例(首块随编辑器同步就绪,其余后台补),乱序不覆盖已就绪项
  useEffect(() => {
    for (const t of CODE_THEMES) {
      highlightCode(THEME_SAMPLE, "typescript", t.id).then(
        (preview) => setThemePreviews((m) => (m[t.id] == null ? { ...m, [t.id]: preview } : m)),
        () => {},
      );
    }
  }, []);

  useEffect(() => {
    if (error == null) return;
    const t = setTimeout(() => setError(null), 3000);
    return () => clearTimeout(t);
  }, [error]);

  async function onExport() {
    const node = exportRef.current?.firstElementChild;
    if (!(node instanceof HTMLElement) || exporting) return;
    setExporting(true);
    setError(null);
    try {
      await exportCards([node], filename.trim() || "代码卡", FONT_CSS_PATHS);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setExporting(false);
    }
  }

  async function onShare() {
    const state: CodeState = { code, lang, themeId, filename, fontSize, ligatures, wrap };
    const url = `${location.origin}/code?c=${encodeCodeState(state)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("复制失败,请检查浏览器授权");
    }
  }

  const card = { code, html, langId: lang, themeId, filename, fontSize, ligatures, wrap };

  return (
    <div className="workspace">
      {error && <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-surface border border-red-200 text-red-600 text-sm shadow-md">{error}</div>}
      <WorkHeader tool="code" onShare={onShare} onExport={onExport} copied={copied} exporting={exporting} count={1} />
      <main className="desk">
        <div className="stage code-stage">
          <div ref={fitRef} className="w-full flex justify-center">
            <div className="print" style={{ width, height }}>
              <div ref={cardRef} style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}>
                <CodeCard {...card} editable onCodeChange={setCode} onFilenameChange={setFilename} />
              </div>
            </div>
          </div>
          <div className="edit-hint"><PencilLine />点击卡片中的代码即可编辑</div>
        </div>
        <aside className="tools code-tools" data-panel={panel}>
          <Panels items={["主题", "排版"]} panel={panel} onChange={setPanel} />
          <div className="themes">
            <h2>主题</h2>
            <div className="swatches">
              {CODE_THEMES.map((t) => (
                <button key={t.id} aria-pressed={themeId === t.id} onClick={() => setThemeId(t.id)}>
                  <div className="sample">
                    <Artwork scene={t.light} miniature />
                    <div className="code-body" style={{ background: t.bg, color: t.fg }}>
                      <WindowDots />
                      <div dangerouslySetInnerHTML={{ __html: themePreviews[t.id] ?? plainPreHtml(THEME_SAMPLE) }} />
                    </div>
                  </div>
                  <div className="tag">{t.name}{themeId === t.id && <Check />}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="settings">
            <h2>排版</h2>
            <label className="field">语言
              <select value={lang} onChange={(e) => setLang(e.target.value)}>
                {CODE_LANGS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </label>
            <label className="field">文件名<input type="text" value={filename} onChange={e => setFilename(e.target.value)} /></label>
            <div className="field">字号<SizePicker value={fontSize} onChange={setFontSize} /></div>
            <label><input type="checkbox" checked={ligatures} onChange={(e) => setLigatures(e.target.checked)} />连字</label>
            <label><input type="checkbox" checked={wrap} onChange={(e) => setWrap(e.target.checked)} />自动换行</label>
          </div>
        </aside>
      </main>

      {/* 离屏导出层:同参数纯展示(无 textarea),导出从此截取 */}
      <div aria-hidden style={{ position: "fixed", left: -9999, top: 0, pointerEvents: "none" }}>
        <div ref={exportRef}>
          <CodeCard {...card} />
        </div>
      </div>
    </div>
  );
}
