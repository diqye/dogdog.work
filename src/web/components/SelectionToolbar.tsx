import { useEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { Bold, Italic, Strikethrough } from "lucide-react";

const FORMATS = [
  { command: "bold", label: "加粗", Icon: Bold },
  { command: "italic", label: "斜体", Icon: Italic },
  { command: "strikeThrough", label: "删除线", Icon: Strikethrough },
] as const;

type SelectionInfo = { x: number; y: number; active: boolean[] };

export function SelectionToolbar({ cardRef }: { cardRef: RefObject<HTMLDivElement | null> }) {
  const [selection, setSelection] = useState<SelectionInfo | null>(null);

  useEffect(() => {
    const hide = () => setSelection(null);
    const update = () => {
      const sel = document.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return hide();
      const range = sel.getRangeAt(0);
      const node = range.commonAncestorContainer;
      const el = node instanceof HTMLElement ? node : node.parentElement;
      if (!el?.isContentEditable || !cardRef.current?.contains(el)) return hide();
      const rect = range.getBoundingClientRect();
      setSelection({
        x: rect.left + rect.width / 2,
        y: rect.top,
        active: FORMATS.map(({ command }) => document.queryCommandState(command)),
      });
    };
    document.addEventListener("selectionchange", update);
    window.addEventListener("scroll", hide, true);
    return () => {
      document.removeEventListener("selectionchange", update);
      window.removeEventListener("scroll", hide, true);
    };
  }, [cardRef]);

  if (!selection) return null;
  return createPortal(
    <div
      role="group"
      aria-label="文字格式"
      className="fixed z-50 -translate-x-1/2 flex gap-1 rounded-xl bg-ink text-canvas p-1 shadow-md select-none"
      style={{ left: Math.min(Math.max(selection.x, 64), window.innerWidth - 64), top: Math.max(8, selection.y - 48) }}
    >
      {FORMATS.map(({ command, label, Icon }, i) => (
        <button
          key={command}
          title={label}
          aria-pressed={selection.active[i]}
          className="grid size-8 place-items-center rounded-lg hover:bg-white/15 aria-pressed:bg-white/25"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            document.execCommand("styleWithCSS", false, "true");
            document.execCommand(command);
            document.getSelection()?.collapseToEnd();
          }}
        >
          <Icon size={15} />
        </button>
      ))}
    </div>,
    document.body,
  );
}
