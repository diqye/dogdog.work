/** 多页诗卡。标题归首页，题下署名随标题，右下署名随尾页。 */
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CARD_PAD, shadowSpecs, textToBodyHtml, stripHtml, parseCardText, cardToText, FONT_SIZES, ALIGNS, SIG_POSITIONS, type Align, type CardContent, type FontSize, type SigPos } from "../card/types";
import { texture } from "../card/mat";
import { THEMES, resolveTheme, poemFonts, SEAL_FONT, MATS, matById } from "../card/themes";
import { FONTS } from "../card/fonts";
import { Poem } from "../card/templates/Poem";
import { exportCards } from "../lib/export";
import { useFitScale } from "../lib/useFitScale";
import { encodeCardState, decodeCardState, type CardState } from "../card/share";
import { SelectionToolbar } from "../components/SelectionToolbar";
import { AlignCenter, AlignLeft, AlignRight, Check, ChevronLeft, ChevronRight, ClipboardPaste, Copy, Plus, Trash2 } from "lucide-react";
import { Artwork } from "../common/Artwork";
import { WorkHeader, Panels, SizePicker, type Panel } from "../common/Workspace";

const DEFAULT_TITLE = "静夜思";
const DEFAULT_BODY = `床前明月光
疑是地上霜
举头望明月
低头思故乡`;
const DEFAULT_SIGNATURE = "唐 · 李白";

/** 打开分享链接还原状态;坏链/无参回退默认内容 */
const INITIAL = decodeCardState(new URLSearchParams(location.search).get("c") ?? "");

/* 设置持久化(localStorage):只存版式设置,内容(标题/正文)不存。
 * 读取优先级:url param > localStorage > 默认 —— 逐字段 ?? 链实现(url 命中时 INITIAL 字段全量存在);
 * 脏值(手改/旧版本结构)逐项合法性校验后采用 */
const LS_SETTINGS_KEY = "card-settings";

interface SavedSettings {
  themeId?: string;
  matId?: string;
  fontSize?: FontSize;
  align?: Align;
  sigPos?: SigPos;
  signature?: string;
  sigOn?: boolean;
  dateOn?: boolean;
}

const SAVED: SavedSettings = (() => {
  try {
    const s = JSON.parse(localStorage.getItem(LS_SETTINGS_KEY) ?? "{}") as Record<string, unknown>;
    return {
      themeId: THEMES.some((t) => t.id === s.themeId) ? (s.themeId as string) : undefined,
      matId: typeof s.matId === "string" ? s.matId : undefined,
      fontSize: FONT_SIZES.includes(s.fontSize as FontSize) ? (s.fontSize as FontSize) : undefined,
      align: ALIGNS.includes(s.align as Align) ? (s.align as Align) : undefined,
      sigPos: SIG_POSITIONS.includes(s.sigPos as SigPos) ? (s.sigPos as SigPos) : undefined,
      signature: typeof s.signature === "string" && s.signature !== "" ? s.signature : undefined,
      sigOn: typeof s.sigOn === "boolean" ? s.sigOn : undefined,
      dateOn: typeof s.dateOn === "boolean" ? s.dateOn : undefined,
    };
  } catch {
    return {};
  }
})();

export function CardPage() {
  const [panel, setPanel] = useState<Panel>("主题");
  const [title, setTitle] = useState(INITIAL?.title ?? DEFAULT_TITLE);
  const [seal, setSeal] = useState(INITIAL?.seal ?? "现代诗");
  const sealInput = useRef<HTMLInputElement>(null);
  // 多页正文:页数用户管理,新增/删除见下方页切换条
  const [pages, setPages] = useState<string[]>(INITIAL?.pages ?? [textToBodyHtml(DEFAULT_BODY)]);
  const [cur, setCur] = useState(0);
  const [signature, setSignature] = useState(INITIAL?.signature ?? SAVED.signature ?? DEFAULT_SIGNATURE);
  const [sigOn, setSigOn] = useState(INITIAL?.sigOn ?? SAVED.sigOn ?? true);
  const [sigPos, setSigPos] = useState<SigPos>(INITIAL?.sigPos ?? SAVED.sigPos ?? "under-title");
  const [dateOn, setDateOn] = useState(INITIAL?.dateOn ?? SAVED.dateOn ?? false);
  const [theme, setTheme] = useState(() => resolveTheme(INITIAL?.themeId ?? SAVED.themeId));
  const themeId = theme.id;
  // 装裱垫层底色(卡外四周):全主题生效;null = 月灰
  const [matId, setMatId] = useState<string | null>(INITIAL?.matId ?? SAVED.matId ?? null);
  // 字体临时覆盖:跟主题走(主题一点即清),用户手改后生效到导出;不持久化不进分享链
  const [fontOverrideId, setFontOverrideId] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState<FontSize>(INITIAL?.fontSize ?? SAVED.fontSize ?? "m");
  const [align, setAlign] = useState<Align>(INITIAL?.align ?? SAVED.align ?? "center");
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedCard, setCopiedCard] = useState(false);

  const fonts = poemFonts(theme, fontOverrideId);
  const { font, titleFont } = fonts;
  const mat = matById(matId);
  const { fitRef, cardRef, width, height, scale } = useFitScale();
  // 离屏渲染层:全部页按设计尺寸真实渲染(字体分包按需加载也在此发生),导出从这里截图
  const exportWrapRef = useRef<HTMLDivElement>(null);

  const last = pages.length - 1;

  /** 组装第 i 页内容:标题只进首页;落款(署名+日期)随 sigPos 归页——右下进尾页,题下跟标题进首页 */
  const contentAt = (i: number): CardContent => {
    const sigPage = sigPos === "under-title" ? 0 : last;
    return {
      title: i === 0 ? title : "",
      seal: i === 0 ? seal.trim() : "",
      body: pages[i] ?? "",
      signature: i === sigPage && sigOn ? signature.trim() : "",
      date: i === sigPage && dateOn ? formatToday() : "",
    };
  };

  // 设置变化写回 localStorage(含 url 打开后的手动调整,下次无参打开时生效);
  // 空署名不持久化 —— 分享链常无署名,回写会把默认值永久清空
  useEffect(() => {
    const s: SavedSettings = { themeId, matId: matId ?? undefined, fontSize, align, sigPos, sigOn, dateOn, signature: signature === "" ? undefined : signature };
    localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(s));
  }, [themeId, matId, fontSize, align, sigPos, signature, sigOn, dateOn]);

  // 错误提示弹几秒自动消失
  useEffect(() => {
    if (error == null) return;
    const t = setTimeout(() => setError(null), 3000);
    return () => clearTimeout(t);
  }, [error]);

  // 中性通知同样自动消失
  useEffect(() => {
    if (notice == null) return;
    const t = setTimeout(() => setNotice(null), 2500);
    return () => clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    if (!font.cssPath || document.querySelector(`link[href="${font.cssPath}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = font.cssPath;
    document.head.append(link);
    return () => link.remove();
  }, [font]);

  /** 当前页后插入空页并切入,便于把长文后半段挪过去 */
  function addPage() {
    setPages((ps) => [...ps.slice(0, cur + 1), "", ...ps.slice(cur + 1)]);
    setCur(cur + 1);
  }

  function delPage() {
    if (pages.length <= 1) return;
    setPages((ps) => ps.filter((_, i) => i !== cur));
    setCur(Math.max(0, Math.min(cur, pages.length - 2)));
  }

  async function onExport() {
    const wrap = exportWrapRef.current;
    const nodes = wrap == null ? [] : ([...wrap.children] as HTMLElement[]);
    if (nodes.length === 0 || exporting) return;
    setExporting(true);
    setError(null);
    try {
      const embedded = new Set([font, titleFont]);
      if (seal.trim() && title) embedded.add(SEAL_FONT);
      const css = [...embedded].flatMap((f) => f.cssPath ? [f.cssPath] : []);
      const result = await exportCards(nodes, stripHtml(title).trim() || "诗卡", css, {
        bg: mat.bg,
        tile: texture(mat),
        pad: mat.id === "none" ? 0 : CARD_PAD,
        shadows: shadowSpecs(mat.shadow),
      });
      // 分享未弹出(手势过期/环境不支持)转为下载时告知用户去向
      if (result === "downloaded") setNotice("已转为逐张下载");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setExporting(false);
    }
  }

  /** 分享链接写入地址栏并复制;复制失败(权限/非 https)时地址栏已是链接,提示手动复制 */
  async function onShare() {
    const state: CardState = { title, pages, seal, signature, sigOn, sigPos, dateOn, themeId, matId, fontSize, align };
    const url = `${location.origin}${location.pathname}?c=${encodeCardState(state)}`;
    history.replaceState(null, "", url);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("复制失败,请手动复制地址栏链接");
    }
  }

  /** 卡片内容整段复制(粘贴解析的逆):标题+正文+「- 署名」,回贴可完整还原 */
  async function onCopyCard() {
    const text = cardToText(title, pages, signature);
    if (text === "") {
      setError("没有可复制的内容");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCard(true);
      setTimeout(() => setCopiedCard(false), 2000);
    } catch {
      setError("复制失败,请检查浏览器授权");
    }
  }

  /** 读剪贴板整段文本填卡:末行「- 署名」完整解析(标题/正文/署名),否则只覆盖正文 */
  async function onPasteParse() {
    setError(null);
    let text: string;
    try {
      text = await navigator.clipboard.readText();
    } catch {
      setError("无法读取剪贴板,请检查浏览器授权");
      return;
    }
    const parsed = parseCardText(text);
    if (parsed == null) {
      setError("剪贴板没有文本内容");
      return;
    }
    if (parsed.title !== undefined) setTitle(parsed.title);
    setPages([parsed.body]);
    if (parsed.signature !== undefined) {
      setSignature(parsed.signature);
      setSigOn(true);
    }
    setCur(0);
  }

  function editSeal() {
    // 先让排版栏可见，在本次点击手势内聚焦，移动端才能直接唤起键盘。
    flushSync(() => setPanel("排版"));
    sealInput.current?.focus();
    sealInput.current?.select();
  }

  const card = { theme, fonts, mat, fontSize, align, sigPos };

  return (
    <div className="workspace">
      {/* 错误提示:顶部弹出,红色,自动消失 */}
      {error != null && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-surface border border-red-200 text-red-600 text-sm shadow-md">
          {error}
        </div>
      )}
      {notice != null && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-ink text-canvas text-sm shadow-md">{notice}</div>
      )}
      <WorkHeader tool="poem" onShare={onShare} onExport={onExport} copied={copied} exporting={exporting} count={pages.length} />
      <main className="desk">
        <div className="stage">
          <div ref={fitRef} className="w-full flex justify-center">
            <div className="print" style={{ width, height }}>
              <div ref={cardRef} style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}>
                <Poem
                  {...card}
                  content={contentAt(cur)}
                  showTitle={cur === 0}
                  editor={{
                    title: setTitle,
                    body: (html) => setPages((ps) => ps.map((p, i) => i === cur ? html : p)),
                    seal: editSeal,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="pager">
            <button onClick={() => setCur(cur - 1)} disabled={cur === 0} aria-label="上一页"><ChevronLeft /></button>
            <span>{cur + 1} / {pages.length}</span>
            <button onClick={() => setCur(cur + 1)} disabled={cur === last} aria-label="下一页"><ChevronRight /></button>
            <button onClick={addPage} title="在当前页后新增一页"><Plus />新增页</button>
            <button onClick={delPage} disabled={pages.length <= 1} title="删除当前页"><Trash2 /></button>
          </div>
        </div>

        <SelectionToolbar cardRef={cardRef} />
        <aside className="tools" data-panel={panel}>
          <Panels items={["主题", "排版", "装裱"]} panel={panel} onChange={setPanel} />
          <div className="themes">
            <div className="swatches">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  title={t.desc}
                  aria-pressed={themeId === t.id}
                  onClick={() => {
                    setTheme(t);
                    setFontOverrideId(null);
                  }}
                >
                  <div className="sample" style={{ backgroundColor: t.background, color: t.ink }}>
                    <Artwork scene={t.scene} miniature />
                    <span>{t.sample}</span>
                  </div>
                  <div className="tag">{t.name}{themeId === t.id && <Check />}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="settings">
            <div className="paste-buttons">
              <button className="secondary" onClick={onCopyCard}><Copy />{copiedCard ? "已复制" : "复制内容"}</button>
              <button className="secondary" onClick={onPasteParse}><ClipboardPaste />粘贴内容</button>
            </div>
            <label className="field">印文
              <input ref={sealInput} type="text" value={seal} onChange={(e) => setSeal(e.target.value)} placeholder="留空不显示" />
            </label>
            <label className="field">字体
              <select value={font.id} onChange={(e) => setFontOverrideId(e.target.value)} title="字体默认随主题，可临时单独更换">
                {FONTS.map((f) => <option key={f.id} value={f.id} style={{ fontFamily: f.family }}>{f.name}</option>)}
              </select>
            </label>
            <div className="field">字号<SizePicker value={fontSize} onChange={setFontSize} /></div>
            <div className="field">对齐
              <div className="segments" role="group" aria-label="对齐">
                {([ ["left", AlignLeft, "左对齐"], ["center", AlignCenter, "居中"], ["right", AlignRight, "右对齐"] ] as const).map(([a, Icon, label]) => (
                  <button key={a} onClick={() => setAlign(a)} aria-label={label} aria-pressed={align === a}><Icon /></button>
                ))}
              </div>
            </div>
            <div className="field">
              <label><input type="checkbox" checked={sigOn} onChange={(e) => setSigOn(e.target.checked)} />署名</label>
              {sigOn && <input type="text" aria-label="署名内容" value={signature} onChange={(e) => setSignature(e.target.value)} />}
            </div>
            {sigOn && <div className="field">署名位置
              <div className="segments">
                <button aria-pressed={sigPos === "br"} onClick={() => setSigPos("br")}>右下</button>
                <button aria-pressed={sigPos === "under-title"} onClick={() => setSigPos("under-title")}>题下</button>
              </div>
            </div>}
            <label><input type="checkbox" checked={dateOn} onChange={(e) => setDateOn(e.target.checked)} />日期</label>
          </div>
          <div className="mat">
            {MATS.map((m) => (
              <button key={m.id} aria-pressed={mat.id === m.id} onClick={() => setMatId(m.id === MATS[0]!.id ? null : m.id)}>
                <i style={{ background: m.id === "none" ? "linear-gradient(135deg, transparent 49%, #aaa 50%, transparent 52%)" : `url(${texture(m)}) center / 160px` }} />{m.name}
              </button>
            ))}
          </div>
        </aside>
      </main>

      {/* 离屏导出层:全部页按设计尺寸渲染(无 scale/编辑态),导出逐张从此截取 */}
      <div aria-hidden ref={exportWrapRef} style={{ position: "fixed", left: -9999, top: 0, pointerEvents: "none" }}>
        {pages.map((_, i) => (
          <Poem key={i} content={contentAt(i)} showTitle={i === 0} {...card} />
        ))}
      </div>
    </div>
  );
}

function formatToday(): string {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}
