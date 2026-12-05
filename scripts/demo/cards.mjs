// Title and closing cards for the demo video. Pure HTML so the recording pipeline
// stays in one browser and the typography matches the editor.

const styles = `
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; }
  body {
    background: #ececeb;
    color: #16181a;
    font: 400 16px/1.5 -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, Helvetica, Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
    overflow: hidden;
  }
  .grid {
    position: fixed;
    inset: 0;
    background-image:
      linear-gradient(to right, rgba(22, 24, 26, 0.045) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(22, 24, 26, 0.045) 1px, transparent 1px);
    background-size: 64px 64px;
    mask-image: radial-gradient(120% 90% at 50% 40%, #000 20%, transparent 78%);
  }
  .glow {
    position: fixed;
    width: 1100px;
    height: 700px;
    left: 50%;
    top: 42%;
    transform: translate(-50%, -50%);
    background: radial-gradient(closest-side, rgba(180, 82, 30, 0.10), transparent 70%);
    filter: blur(10px);
  }
  .frame {
    position: relative;
    height: 100%;
    padding: 56px 72px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .row { display: flex; align-items: center; justify-content: space-between; }
  .mark {
    font-size: 13px;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: #6e7378;
  }
  .mark b { color: #16181a; font-weight: 600; letter-spacing: 0.22em; }
  .stage { max-width: 1180px; }
  .kicker {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 12px;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    color: #6e7378;
    margin-bottom: 28px;
  }
  .kicker:before {
    content: '';
    width: 44px;
    height: 1px;
    background: #16181a;
    opacity: 0.35;
  }
  h1 {
    margin: 0;
    font-size: 78px;
    line-height: 1.03;
    letter-spacing: -0.035em;
    font-weight: 600;
    max-width: 1080px;
  }
  h1 em {
    font-family: Georgia, 'Iowan Old Style', 'Times New Roman', serif;
    font-weight: 400;
    font-style: italic;
    letter-spacing: -0.02em;
  }
  .sub {
    margin-top: 30px;
    font-size: 21px;
    line-height: 1.6;
    color: #4a443e;
    max-width: 720px;
  }
  .chips { display: flex; gap: 10px; }
  .chip {
    padding: 7px 13px;
    border: 1px solid rgba(22, 24, 26, 0.14);
    border-radius: 999px;
    font-size: 12px;
    letter-spacing: 0.02em;
    color: #3a3e42;
    background: rgba(255, 255, 255, 0.5);
  }
  .url {
    font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
    font-size: 13px;
    color: #6e7378;
  }
  .install {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    margin-top: 34px;
    padding: 12px 16px;
    border-radius: 8px;
    background: #16181a;
    color: #ffffff;
    font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
    font-size: 15px;
  }
  .install span { color: #8a8f94; }
  .rise { opacity: 0; transform: translateY(14px); }
  .in .rise {
    animation: rise 900ms cubic-bezier(0.2, 0.7, 0.2, 1) forwards;
  }
  .in .rise:nth-child(2) { animation-delay: 120ms; }
  .in .rise:nth-child(3) { animation-delay: 240ms; }
  .in .rise:nth-child(4) { animation-delay: 360ms; }
  .in .rise:nth-child(5) { animation-delay: 480ms; }
  @keyframes rise {
    to { opacity: 1; transform: translateY(0); }
  }
  .fade { opacity: 0; animation: fade 1200ms ease forwards; }
  @keyframes fade { to { opacity: 1; } }
`

const shell = body => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>leafset</title>
<style>${styles}</style>
</head>
<body>
  <div class="grid"></div>
  <div class="glow"></div>
  ${body}
  <script>requestAnimationFrame(() => document.body.classList.add('in'))</script>
</body>
</html>`

export const titleCard = () =>
  shell(`
  <div class="frame">
    <div class="row fade"><div class="mark"><b>leafset</b></div><div class="url">github.com/andrei10k/leafset</div></div>
    <div class="stage">
      <div class="kicker rise">Print-ready pages from HTML blocks</div>
      <h1 class="rise">An editor for documents that have to look right <em>on paper</em>.</h1>
      <p class="sub rise">Invoices, proposals, certificates. Compose them from blocks, fill them with your data, and export one clean HTML file that prints or becomes a PDF.</p>
      <div class="chips rise"><span class="chip">React 18+</span><span class="chip">MIT</span><span class="chip">one runtime dependency</span><span class="chip">no template DSL</span></div>
    </div>
    <div class="row fade"><div class="mark">Demo</div><div class="url">2 min</div></div>
  </div>`)

export const endCard = () =>
  shell(`
  <div class="frame">
    <div class="row fade"><div class="mark"><b>leafset</b></div><div class="url">MIT license</div></div>
    <div class="stage">
      <div class="kicker rise">Ready when you are</div>
      <h1 class="rise">Arrange the page. Ship the <em>HTML</em>.</h1>
      <div class="install rise"><span>$</span> npm install leafset</div>
      <p class="sub rise">Docs, presets, a reference server and the source: <br>github.com/andrei10k/leafset</p>
    </div>
    <div class="row fade"><div class="mark">Thanks for watching</div><div class="url">react 18+ · MIT</div></div>
  </div>`)
