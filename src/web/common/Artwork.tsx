import { useLayoutEffect, useRef } from "react";
import { landscape, type Landscape } from "./landscape";
import { pixels, type Daylight } from "./pixels";

type Scene = Landscape | Daylight;

/** 按卡面比例落笔，而不是按缩放后的预览尺寸。CSS 背景也能进入 WebKit 的导出层。 */
export function Artwork({ scene, miniature = false }: { scene: Scene; miniature?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const pixelArt = scene === "sunset" || scene === "midnight" || scene === "mint" || scene === "apricot";
    const width = pixelArt ? 320 : miniature ? 360 : 1200;
    let height = 0;
    const draw = () => {
      if (!el.clientWidth) return;
      const next = Math.min(width * 2, Math.round(width * el.clientHeight / el.clientWidth));
      if (height === next) return;
      height = next;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const c = canvas.getContext("2d")!;
      if (pixelArt) {
        pixels(c, height, scene);
      } else {
        c.scale(width / 1200, width / 1200);
        landscape(c, height * 1200 / width, scene);
      }
      const url = pixelArt ? canvas.toDataURL() : canvas.toDataURL("image/jpeg", 0.94);
      el.style.backgroundImage = `url(${url})`;
      el.style.imageRendering = pixelArt ? "pixelated" : "auto";
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, [scene, miniature]);
  return <div aria-hidden ref={ref} style={{ position: "absolute", inset: 0, pointerEvents: "none", backgroundSize: "100% 100%" }} />;
}
