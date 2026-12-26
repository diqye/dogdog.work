import { useLayoutEffect, useRef, type ClipboardEvent, type CSSProperties, type RefObject } from "react";
import { Artwork } from "../../common/Artwork";
import { Byline, Seal } from "../../common/PoemMarks";
import type { CardTheme, CardMat, poemFonts } from "../themes";
import {
  CARD_H, CARD_W, CARD_PAD, shadowSpecs, shadowCss, stripHtml,
  type Align, type CardContent, type FontSize, type SigPos,
} from "../types";

const BODY_FONT_SIZE: Record<FontSize, number> = { s: 40, m: 48, l: 56 };
const JUSTIFY: Record<Align, string> = { left: "flex-start", center: "center", right: "flex-end" };

type PoemProps = {
  content: CardContent;
  showTitle: boolean;
  theme: CardTheme;
  fonts: ReturnType<typeof poemFonts>;
  mat: CardMat;
  fontSize: FontSize;
  align: Align;
  sigPos: SigPos;
  editor?: {
    title: (html: string) => void;
    body: (html: string) => void;
    seal: () => void;
  };
};

/** 只在外部内容变化时回灌富文本，不让 React 重建编辑区打断光标。 */
function useSyncHtml(ref: RefObject<HTMLElement | null>, html: string) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && el.innerHTML !== html) el.innerHTML = html;
  });
}

function pastePlain(e: ClipboardEvent) {
  e.preventDefault();
  document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
}

import { texture } from "../mat";

export function Poem({ content, showTitle, theme, fonts, mat, fontSize, align, sigPos, editor }: PoemProps) {
  const bodyFs = BODY_FONT_SIZE[fontSize];
  // 预留印章的位置，长题缩至正文的一倍半后改为折行。
  const titleLength = Array.from(stripHtml(content.title)).length;
  const titleSize = Math.max(1.5 * bodyFs, Math.min(4.4 * bodyFs, 720 / Math.max(1, titleLength)));
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  useSyncHtml(titleRef, content.title);
  useSyncHtml(bodyRef, content.body);

  const cardStyle: CSSProperties = {
    width: CARD_W,
    minHeight: CARD_H,
    position: "relative",
    isolation: "isolate",
    overflow: "hidden",
    borderRadius: 0,
    boxShadow: mat.id === "none" ? "none" : `0 0 0 8px #faf3df, ${shadowCss(shadowSpecs(mat.shadow))}`,
    padding: "240px 112px 270px",
    backgroundColor: theme.background,
    color: theme.ink,
    fontFamily: `${fonts.font.family}, 'PingFang SC', serif`,
    display: "flex",
    flexDirection: "column",
  };
  const sigStyle: CSSProperties = {
    maxWidth: "100%",
    overflowWrap: "anywhere",
    fontSize: bodyFs * 0.86,
    lineHeight: 1.6,
    letterSpacing: "0.1em",
    color: theme.inkSoft,
  };
  const signature = (content.signature || content.date) && (
    <>
      {content.signature && (sigPos === "under-title" ? <Byline>{content.signature}</Byline> : <div>{content.signature}</div>)}
      {content.date && <div style={{ fontSize: "0.84em" }}>{content.date}</div>}
    </>
  );
  const textClass = editor ? "poem-text card-editable" : "poem-text";

  return (
    <div style={{ background: mat.id === "none" ? "none" : `url(${texture(mat)})`, padding: mat.id === "none" ? 0 : CARD_PAD, width: "fit-content" }}>
      <div data-export-card="" style={cardStyle}>
        <div style={{ position: "absolute", inset: 0, zIndex: -1, borderRadius: "inherit", overflow: "hidden" }}>
          <Artwork scene={theme.scene} />
        </div>
        {showTitle && (editor || content.title) && (
          <div className="poem-heading" style={{ alignSelf: JUSTIFY[align], fontSize: titleSize }}>
            <h1
              ref={titleRef}
              contentEditable={!!editor}
              suppressContentEditableWarning
              spellCheck={false}
              data-ph="输入标题"
              aria-label="标题"
              className={textClass}
              onInput={(e) => editor?.title(e.currentTarget.innerHTML)}
              onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
              onPaste={pastePlain}
              style={{ fontFamily: fonts.titleFont.family, textAlign: align }}
            />
            {content.title && <Seal text={content.seal} onEdit={editor?.seal} />}
          </div>
        )}
        {signature && sigPos === "under-title" && (
          <div style={{ ...sigStyle, alignSelf: JUSTIFY[align], textAlign: align, marginBlockStart: 24 }}>{signature}</div>
        )}

        {/* 导出前冻结正文的居中位置，避免 SVG 上下文的字形度量差异导致末字换行。 */}
        <div data-export-stretch="" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: JUSTIFY[align], padding: "56px 0" }}>
          <div data-export-mid="" style={{ minWidth: 0 }}>
            <div
              ref={bodyRef}
              contentEditable={!!editor}
              suppressContentEditableWarning
              spellCheck={false}
              data-ph="点击输入正文"
              aria-label="正文"
              className={textClass}
              onInput={(e) => editor?.body(e.currentTarget.innerHTML)}
              onPaste={pastePlain}
              style={{ fontSize: bodyFs * 1.14, lineHeight: 1.74, letterSpacing: "0.075em", textAlign: align, overflowWrap: "anywhere" }}
            />
          </div>
        </div>
        {signature && sigPos === "br" && (
          <footer style={{ ...sigStyle, alignSelf: "flex-end", textAlign: "right" }}>{signature}</footer>
        )}
      </div>
    </div>
  );
}
