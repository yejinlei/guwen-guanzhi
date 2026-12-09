/* 《古文观止》深度本体论 · 前端应用引擎
   视觉体系与《世说新语》深度本体论站对齐：纸墨青瓷 + 双线古籍边框 */
const GWGZ_APP = (() => {
  const FILES = ["ontology", "eras", "volumes", "genres", "sources", "authors", "editions", "essays", "versions", "texts"];
  const DB = {};
  let graphChart = null;
  let volChart = null;

  const esc = (s) => String(s === undefined || s === null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const idx = (arr) => Object.fromEntries(arr.map((o) => [o.id, o]));

  async function boot() {
    const rs = await Promise.all(FILES.map((f) => fetch("data/" + f + ".json").then((r) => r.json())));
    FILES.forEach((f, i) => { DB[f] = rs[i]; });
    DB.A = idx(DB.authors); DB.S = idx(DB.sources); DB.V = idx(DB.volumes);
    DB.G = idx(DB.genres);  DB.E = idx(DB.eras);    DB.O = idx(DB.editions);
    window.addEventListener("hashchange", route);
    route();
  }

  function disposeCharts() {
    if (graphChart) { graphChart.dispose(); graphChart = null; }
    if (volChart) { volChart.dispose(); volChart = null; }
  }

  function route() {
    const raw = location.hash.replace(/^#\/?/, "");
    const parts = raw.split("/");
    const view = parts[0] || "home";
    const arg = parts[1];
    document.querySelectorAll("#nav a").forEach((a) => a.classList.toggle("active", a.dataset.view === view));
    const fn = {
      home, volumes, essays: essaysView, essay: essayView,
      authors: authorsView, graph: graphView, versions: versionsView, about
    }[view] || home;
    const app = document.getElementById("app");
    disposeCharts();
    fn(app, arg);
    window.scrollTo(0, 0);
  }

  // ========== 导论·总览 ==========
  function home(app) {
    const total = DB.essays.length;
    const classCards = [
      ["Volume", "卷", DB.volumes.length, "卷一至卷十二，以时代为纲编排"],
      ["Essay", "篇", total, "站点第一公民，每篇一个独立页"],
      ["Author", "作者", DB.authors.length, "左丘明、司马迁、韩愈、苏轼等"],
      ["Source", "典籍", DB.sources.length, "左传、国语、战国策、史记…"],
      ["Era", "时代", DB.eras.length, "周·战国·秦·汉·六朝·唐·宋·明"],
      ["Genre", "文体", DB.genres.length, "论辩、奏疏、书信、游记、辞赋…"],
      ["Edition", "版本", DB.editions.length, "映雪堂本、文富堂本、鸿文堂本…"]
    ];
    app.innerHTML = `
      <section class="ancient-box hero-box">
        <div class="hero-main">
          <span class="badge badge-seal">本体论知识库</span>
          <span class="badge badge-celadon">清·吴楚材 吴调侯 编选 · 底本 映雪堂本</span>
          <h1>《古文观止》深度本体论</h1>
          <p>以“实体—关系—可视化”为骨架，把十二卷 ${total} 篇古文组织成可检索、可追溯的知识网络：
             篇目上承作者、典籍、时代与文体，下启原文与多版本对照。</p>
          <div class="hero-actions">
            <a href="#/essays" class="btn btn-primary">📖 篇目检索</a>
            <a href="#/graph" class="btn">🕸️ 本体图谱</a>
            <a href="#/about" class="btn">🏛️ 本体架构</a>
          </div>
        </div>
        <div class="stat-grid">
          <div class="stat-box"><b>${DB.volumes.length}</b><span>卷</span></div>
          <div class="stat-box seal"><b>${total}</b><span>篇</span></div>
          <div class="stat-box"><b>${DB.authors.length}</b><span>作者</span></div>
          <div class="stat-box seal"><b>${DB.sources.length}</b><span>典籍</span></div>
        </div>
      </section>

      <section style="margin-bottom:22px">
        <h2 class="ink-title">一、本体总览 · 实体类</h2>
        <div class="card-grid">
          ${classCards.map(([k, label, n, desc]) => `
            <div class="card">
              <span class="badge badge-celadon">${esc(k)}</span>
              <h3>${esc(label)} · ${n}</h3>
              <p>${esc(desc)}</p>
            </div>`).join("")}
        </div>
      </section>

      <section class="ancient-box">
        <h2 class="ink-title">二、十二卷篇目分布</h2>
        <div id="vol-chart" class="chart"></div>
      </section>

      <section class="ancient-box">
        <h2 class="ink-title">三、时代脉络</h2>
        <div class="timeline">
          ${[...DB.eras].sort((a, b) => a.seq - b.seq).map((e) => `
            <div class="tl-item"><b>${esc(e.name)}</b><span>${DB.essays.filter((x) => x.e === e.id).length} 篇</span></div>`).join("")}
        </div>
      </section>`;
    drawVolChart();
  }

  function drawVolChart() {
    const el = document.getElementById("vol-chart");
    if (!el || typeof echarts === "undefined") return;
    volChart = echarts.init(el);
    volChart.setOption({
      tooltip: { trigger: "axis" },
      grid: { left: 40, right: 20, top: 30, bottom: 40 },
      xAxis: { type: "category", data: DB.volumes.map((v) => v.name), axisLabel: { color: "#555b5e" }, axisLine: { lineStyle: { color: "#b8a68a" } } },
      yAxis: { type: "value", name: "篇数", axisLabel: { color: "#555b5e" }, splitLine: { lineStyle: { color: "#eae3d5" } } },
      series: [{
        type: "bar", barWidth: "52%",
        data: DB.volumes.map((v) => DB.essays.filter((e) => e.v === v.id).length),
        itemStyle: { color: "#1f4e5f", borderRadius: [4, 4, 0, 0] },
        emphasis: { itemStyle: { color: "#8b261d" } }
      }]
    });
    window.addEventListener("resize", () => volChart && volChart.resize());
  }

  // ========== 卷次篇目 ==========
  function volumes(app) {
    app.innerHTML = DB.volumes.map((v) => {
      const list = DB.essays.filter((e) => e.v === v.id);
      return `
      <section class="ancient-box">
        <div class="vol-head">
          <h3>${esc(v.name)}</h3>
          <em>${esc(v.category)} · 出自 ${esc(v.source)} · 共 ${list.length} 篇</em>
        </div>
        <div class="plist">
          ${list.map((e) => `<a href="#/essay/${e.id}"><span class="idx">${e.id}</span>${esc(e.t)}</a>`).join("")}
        </div>
      </section>`;
    }).join("");
  }

  // ========== 篇目检索 ==========
  function essaysView(app) {
    app.innerHTML = `
      <section class="ancient-box">
        <h2 class="ink-title">篇目检索</h2>
        <div class="tools">
          <input id="q" placeholder="搜索篇名 / 作者 / 出处…">
          <select id="fv"><option value="">全部卷次</option>${DB.volumes.map((v) => `<option value="${v.id}">${esc(v.name)}</option>`).join("")}</select>
          <select id="fg"><option value="">全部文体</option>${DB.genres.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join("")}</select>
          <select id="fa"><option value="">全部作者</option>${DB.authors.map((a) => `<option value="${a.id}">${esc(a.name)}</option>`).join("")}</select>
        </div>
        <div id="list"></div>
      </section>`;
    const render = () => {
      const q = document.getElementById("q").value.trim();
      const fv = document.getElementById("fv").value;
      const fg = document.getElementById("fg").value;
      const fa = document.getElementById("fa").value;
      const rows = DB.essays.filter((e) =>
        (!fv || e.v === fv) && (!fg || e.g === fg) && (!fa || e.a === fa) &&
        (!q || e.t.includes(q) || (DB.A[e.a] ? DB.A[e.a].name : "").includes(q) || (DB.S[e.s] ? DB.S[e.s].name : "").includes(q)));
      document.getElementById("list").innerHTML = `<p class="note" style="margin:0 0 12px">共 ${rows.length} 篇</p>` +
        DB.volumes.map((v) => {
          const sub = rows.filter((e) => e.v === v.id);
          if (!sub.length) return "";
          return `<div class="vol-head" style="margin-top:14px"><h3 style="font-size:15px">${esc(v.name)}</h3><em>${esc(v.category)} · ${sub.length} 篇</em></div>
            <div class="plist">${sub.map((e) => `<a href="#/essay/${e.id}"><span class="idx">${e.id}</span>${esc(e.t)}</a>`).join("")}</div>`;
        }).join("");
    };
    ["q", "fv", "fg", "fa"].forEach((k) => document.getElementById(k).addEventListener("input", render));
    render();
  }

  // ========== 篇章详情 ==========
  function essayView(app, id) {
    const e = DB.essays.find((x) => String(x.id) === String(id));
    if (!e) { app.innerHTML = `<section class="ancient-box"><p class="note">未找到该篇。</p></section>`; return; }
    const a = DB.A[e.a], s = DB.S[e.s], g = DB.G[e.g], er = DB.E[e.e], v = DB.V[e.v];
    const tx = DB.texts[String(e.id)] || {};
    const modes = [["s", "简体 · 古诗词网"], ["t", "繁体 · 古诗词网"], ["gw", "繁体 · 古腾堡"]].filter((m) => tx[m[0]]);
    app.innerHTML = `
      <section class="ancient-box">
        <h2 class="ink-title">${esc(e.t)}</h2>
        <div class="meta-row">
          ${a ? `<span class="badge badge-celadon">${esc(a.name)}</span>` : ""}
          ${v ? `<span class="badge badge-default">${esc(v.name)}</span>` : ""}
          ${s ? `<span class="badge badge-default">《${esc(s.name)}》</span>` : ""}
          ${er ? `<span class="badge badge-default">${esc(er.name)}</span>` : ""}
          ${g ? `<span class="badge badge-seal">${esc(g.name)}</span>` : ""}
        </div>
        <p class="note">本体关系：本篇属「${esc(v ? v.category : "")}」，出自《${esc(s ? s.name : "")}》，作者 ${esc(a ? a.name : "")}，文体为${esc(g ? g.name : "")}，时代属${esc(er ? er.name : "")}。</p>
        ${modes.length ? `<div class="tools" id="vswitch">
          ${modes.map((m, i) => `<button class="btn${i === 0 ? " active" : ""}" data-m="${m[0]}">${m[1]}</button>`).join("")}
        </div>` : ""}
        <div id="text-body"></div>
      </section>`;
    const body = document.getElementById("text-body");
    const show = (k) => { body.innerHTML = `<div class="entry-text">${esc(tx[k])}</div>`; };
    if (modes.length) {
      document.querySelectorAll("#vswitch .btn").forEach((b) => b.addEventListener("click", () => {
        document.querySelectorAll("#vswitch .btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        show(b.dataset.m);
      }));
      show(modes[0][0]);
    } else {
      body.innerHTML = `<p class="note">本篇暂无正文数据。</p>`;
    }
  }

  // ========== 作者谱系 ==========
  function authorsView(app) {
    app.innerHTML = [...DB.eras].sort((x, y) => x.seq - y.seq).map((er) => {
      const list = DB.authors.filter((a) => a.eraId === er.id);
      if (!list.length) return "";
      return `
      <section class="ancient-box">
        <h2 class="ink-title">${esc(er.name)}<span class="note"> · ${list.length} 位作者</span></h2>
        <div class="card-grid">
          ${list.map((a) => {
            const es = DB.essays.filter((e) => e.a === a.id);
            return `<div class="card">
              <h3>${esc(a.name)}</h3>
              <p>${esc(a.dynasty)} · 入选 ${es.length} 篇</p>
              <div class="plist" style="margin-top:8px">${es.slice(0, 8).map((e) => `<a href="#/essay/${e.id}">${esc(e.t)}</a>`).join("")}</div>
            </div>`;
          }).join("")}
        </div>
      </section>`;
    }).join("");
  }

  // ========== 本体图谱 ==========
  function graphView(app) {
    app.innerHTML = `
      <section class="ancient-box">
        <h2 class="ink-title">本体关系图谱</h2>
        <p class="note">节点：时代 · 典籍 · 作者 · 卷；边：作者—时代、典籍—时代、篇—卷。拖动查看，滚轮缩放。</p>
        <div id="graph"></div>
      </section>`;
    const el = document.getElementById("graph");
    if (typeof echarts === "undefined") return;
    const nodes = [], links = [];
    const push = (id, name, cat, size) => nodes.push({ id, name, category: cat, symbolSize: size, label: { show: true, color: "#222629", fontSize: 11 } });
    DB.eras.forEach((e) => push("era:" + e.id, e.name, 0, 30));
    DB.sources.forEach((s) => push("src:" + s.id, s.name, 1, 22));
    DB.authors.forEach((a) => push("aut:" + a.id, a.name, 2, 13));
    DB.volumes.forEach((v) => push("vol:" + v.id, v.name, 3, 17));
    DB.authors.forEach((a) => { if (a.eraId) links.push({ source: "aut:" + a.id, target: "era:" + a.eraId }); });
    DB.sources.forEach((s) => { if (s.eraId) links.push({ source: "src:" + s.id, target: "era:" + s.eraId }); });
    DB.essays.forEach((e) => {
      links.push({ source: "vol:" + e.v, target: "aut:" + e.a });
      links.push({ source: "vol:" + e.v, target: "src:" + e.s });
    });
    graphChart = echarts.init(el);
    graphChart.setOption({
      tooltip: {},
      legend: { data: ["时代", "典籍", "作者", "卷"], bottom: 0, textStyle: { color: "#555b5e" } },
      color: ["#8b261d", "#6e5a44", "#1f4e5f", "#3d7a8a"],
      series: [{
        type: "graph", layout: "force", roam: true, draggable: true,
        categories: [{ name: "时代" }, { name: "典籍" }, { name: "作者" }, { name: "卷" }],
        data: nodes, links,
        force: { repulsion: 130, edgeLength: [30, 95], gravity: 0.08 },
        lineStyle: { color: "#c9c2b6", curveness: 0.1 },
        emphasis: { focus: "adjacency" }
      }]
    });
    window.addEventListener("resize", () => graphChart && graphChart.resize());
  }

  // ========== 版本对照 ==========
  function versionsView(app) {
    app.innerHTML = `
      <section class="ancient-box">
        <h2 class="ink-title">一、已收录的版本与文本</h2>
        <table class="data-table">
          <thead><tr><th>版本</th><th>系统</th><th>字体</th><th>标点</th><th>覆盖</th><th>获取</th></tr></thead>
          <tbody>${DB.versions.map((v) => `<tr>
            <td>${esc(v.name)}</td><td>${esc(v.system)}</td><td>${esc(v.charset)}</td>
            <td>${esc(v.punctuation)}</td><td>${esc(v.coverage)}</td>
            <td><a href="${esc(v.file)}" download>下载</a></td>
          </tr>`).join("")}</tbody>
        </table>
      </section>

      <section class="ancient-box">
        <h2 class="ink-title">二、版本谱系 · 清刻至现代整理本</h2>
        <table class="data-table">
          <thead><tr><th>版本</th><th>年代</th><th>系统</th><th>说明</th></tr></thead>
          <tbody>${DB.editions.map((e) => `<tr>
            <td>${esc(e.name)}</td><td>${esc(e.year)}</td><td>${esc(e.system)}</td><td>${esc(e.note || "")}</td>
          </tr>`).join("")}</tbody>
        </table>
      </section>`;
  }

  // ========== 本体架构 ==========
  function about(app) {
    const o = DB.ontology;
    const classCards = [
      ["Volume", "卷", DB.volumes.length], ["Essay", "篇", DB.essays.length],
      ["Author", "作者", DB.authors.length], ["Source", "典籍", DB.sources.length],
      ["Era", "时代", DB.eras.length], ["Genre", "文体", DB.genres.length],
      ["Edition", "版本", DB.editions.length]
    ];
    app.innerHTML = `
      <section class="ancient-box">
        <h2 class="ink-title">本体架构（Ontology）</h2>
        <p>编选者：${o.editors.map(esc).join("、")}；底本：${esc(DB.O[o.editionBase] ? DB.O[o.editionBase].name : "")}。
           全部实体以 JSON 存储，通过 id 字段建立关系，前端动态渲染。</p>
      </section>

      <section style="margin-bottom:22px">
        <h2 class="ink-title">一、实体类</h2>
        <div class="card-grid">
          ${classCards.map(([k, label, n]) => `
            <div class="card">
              <span class="badge badge-celadon">${esc(k)}</span>
              <h3>${esc(label)} · ${n}</h3>
              <p>${esc(o.classes[k] ? o.classes[k].file : "")}</p>
            </div>`).join("")}
        </div>
      </section>

      <section class="ancient-box">
        <h2 class="ink-title">二、关系定义</h2>
        <ul style="line-height:2;margin:0;padding-left:22px">
          ${o.relations.map((r) => `<li><code>${esc(r)}</code></li>`).join("")}
        </ul>
      </section>`;
  }

  return { boot };
})();
GWGZ_APP.boot();
