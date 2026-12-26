import { ArrowRight, ArrowUpRight, History } from "lucide-react";
import { Artwork } from "../common/Artwork";
import { Brand } from "../common/Brand";
import { Byline, Seal } from "../common/PoemMarks";
import { WindowDots } from "../common/WindowDots";

function PoemCover() {
  return (
    <div className="cover poem-cover">
      <Artwork scene="moon" />
      <div className="poem-name">
        静夜思<Seal text="唐诗" />
      </div>
      <div className="credit"><Byline>唐 · 李白</Byline></div>
    </div>
  );
}

// 首页示例是静态排印，进入编辑器才加载 Shiki。
function CodeCover() {
  return (
    <div className="cover code-cover">
      <Artwork scene="sunset" />
      <div className="sample-window">
        <div className="sample-bar"><WindowDots />moon.ts</div>
        <code>
          <b>function</b> <em>greet</em>(<i>name</i>: <strong>string</strong>) {"{"}<br />
          {"  "}<b>return</b> <q>{"`Hello, "}</q>{"${"}<i>name</i>{"}"}<q>{"!`"}</q>;<br />
          {"}"}<br /><br />
          <em>greet</em>(<q>"Moon"</q>);
        </code>
      </div>
    </div>
  );
}

export function HomePage() {
  return (
    <div className="home">
      <header className="masthead">
        <Brand />
        <a className="log-link" href="/changelog" target="_blank" rel="noreferrer">
          <History size={16} />更新日志<ArrowUpRight size={14} />
        </a>
      </header>
      <main className="gallery">
        <div className="intro">
          <h1>诗与代码</h1>
          <p>将诗句与代码，制成一张卡片</p>
        </div>
        <div className="works">
          <a href="/poem" aria-label="制作诗卡">
            <PoemCover />
            <div className="caption"><h2>诗卡</h2><span>POETRY</span><ArrowRight /></div>
          </a>
          <a href="/code" aria-label="制作代码卡">
            <CodeCover />
            <div className="caption"><h2>代码卡</h2><span>CODE</span><ArrowRight /></div>
          </a>
        </div>
      </main>
    </div>
  );
}
