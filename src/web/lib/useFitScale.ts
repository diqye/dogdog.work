import { useLayoutEffect, useRef, useState } from "react";

/** 以卡面本身量尺寸；transform 不参与布局，所以给预览外层留出缩放后的大小。 */
export function useFitScale() {
  const fitRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0, scale: 1 });

  useLayoutEffect(() => {
    const fit = fitRef.current!;
    const card = cardRef.current!.firstElementChild as HTMLElement;
    const measure = () => {
      const { offsetWidth: w, offsetHeight: h } = card;
      const narrow = window.innerWidth <= 850;
      const available = window.innerHeight - (narrow ? 328 : 210);
      // 长诗和横屏允许垂直滚动，避免按全高缩小到字不可辨。
      const readable = Math.max(available / h, (narrow ? 264 : 320) / w);
      const scale = Math.min(1, fit.clientWidth / w, readable);
      setSize({ width: w * scale, height: h * scale, scale });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(fit);
    ro.observe(card);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return { fitRef, cardRef, ...size };
}
