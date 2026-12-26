import type { ReactNode } from "react";

export function Seal({ text, onEdit }: { text: string; onEdit?: () => void }) {
  if (!text) return null;
  if (!onEdit) return <span className="seal">{text}</span>;
  return (
    <button type="button" className="seal" title="修改印文" onClick={onEdit}>
      {text}
    </button>
  );
}

export function Byline({ children }: { children: ReactNode }) {
  return <div className="byline"><i />{children}<i /></div>;
}
