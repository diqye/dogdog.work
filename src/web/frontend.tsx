import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./index.css";
import { fontById } from "./card/fonts";

// 保持样式表独立：直接写进 index.html 会让 Bun 把字体分包内联进首屏。
for (const href of [fontById("ma-shan-zheng").cssPath!, fontById("lxgw-wenkai").cssPath!, "/static/fonts/jetbrains-mono/400.css"]) {
  if (document.querySelector(`link[href="${href}"]`)) continue;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.append(link);
}

const elem = document.getElementById("root")!;
(import.meta.hot.data.root ??= createRoot(elem)).render(<App />);
