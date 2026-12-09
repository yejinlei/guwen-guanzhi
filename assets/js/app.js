/* 古文观止 · 本体论知识站逻辑层 */
const FILES = ["ontology","eras","volumes","genres","sources","authors","editions","essays","versions","texts"];
const DB = {};
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const idx = a => Object.fromEntries(a.map(o => [o.id, o]));

async function boot(){
  const rs = await Promise.all(FILES.map(f => fetch("data/" + f + ".json").then(r => r.json())));
  FILES.forEach((f, i) => DB[f] = rs[i]);
  DB.A = idx(DB.authors); DB.S = idx(DB.sources); DB.V = idx(DB.volumes);
  DB.G = idx(DB.genres);  DB.E = idx(DB.eras);    DB.O = idx(DB.editions);
  addEventListener("hashchange", route);
  route();
}

function route(){
  const raw = location.hash.replace(/^#\/?/, "");
  const [view, id] = raw.split("/");
  document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", a.dataset.view === (view || "home")));
  const app = document.getElementById("app");
  const fn = { home, volumes, essays: essaysView, authors: authorsView, graph: graphView, essay: essayView, versions: versionsView, about }[view] || home;
  fn(app, id);
  scrollTo(0, 0);
}

function home(app){
  app.innerHTML = `
  <section class="hero">
    <h2>《古文观止》本体论知识库</h2>
    <p>以“实体—关系—可视化”为骨架，把 ${DB.volumes.length} 卷 ${DB.essays.length} 篇古文组织成可检索、可追溯的知识网络。</p>
  </section>
  <section class="stats">
    ${[["卷",DB.volumes.length],["篇",DB.essays.length],["作者",DB.authors.length],["典籍",DB.sources.length],["文体",DB.genres.length],["时代",DB.eras.length]]
      .map(([k, v]) => `<div class="card"><b>${v}</b><span>${k}</span></div>`).join("")}
  </section>
  <section class="vol"><h3>时代脉络</h3>
    <div class="plist">${[...DB.eras].sort((a, b) => a.seq - b.seq).map(e => `<span class="tag">${esc(e.name)}</span>`).join("")}</div>
  </section>
  <section class="vol"><h3>卷次速览</h3>
    <div class="plist">${DB.volumes.map(v => `<a href="#/volumes">${esc(v.name)} · ${DB.essays.filter(e => e.v === v.id).length}篇</a>`).join("")}</div>
  </section>`;
}

function volumes(app){
  app.innerHTML = DB.volumes.map(v => `
    <div class="vol">
      <h3>${esc(v.name)}<em>${esc(v.category)} · ${esc(v.source)}</em></h3>
      <div class="plist">${DB.essays.filter(e => e.v === v.id).map(e => `<a href="#/essay/${e.id}">${esc(e.t)}</a>`).join("")}</div>
    </div>`).join("");
}

function essaysView(app){
  app.innerHTML = `
  <div class="tools">
    <input id="q" placeholder="搜索篇名 / 作者 / 出处…">
    <select id="fv"><option value="">全部卷</option>${DB.volumes.map(v => `<option value="${v.id}">${esc(v.name)}</option>`).join("")}</select>
    <select id="fg"><option value="">全部文体</option>${DB.genres.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join("")}</select>
    <select id="fa"><option value="">全部作者</option>${DB.authors.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join("")}</select>
  </div>
  <div id="list"></div>`;
  const render = () => {
    const q = document.getElementById("q").value.trim();
    const fv = document.getElementById("fv").value, fg = document.getElementById("fg").value, fa = document.getElementById("fa").value;
    const rows = DB.essays.filter(e =>
      (!fv || e.v === fv) && (!fg || e.g === fg) && (!fa || e.a === fa) &&
      (!q || e.t.includes(q) || (DB.A[e.a]?.name || "").includes(q) || (DB.S[e.s]?.name || "").includes(q)));
    document.getElementById("list").innerHTML = `<p class="note">共 ${rows.length} 篇</p>` +
      DB.volumes.map(v => {
        const sub = rows.filter(e => e.v === v.id);
        if (!sub.length) return "";
        return `<div class="vol"><h3>${esc(v.name)}<em>${esc(v.category)}</em></h3><div class="plist">${
          sub.map(e => `<a href="#/essay/${e.id}">${esc(e.t)}</a>`).join("")}</div></div>`;
      }).join("");
  };
  ["q","fv","fg","fa"].forEach(k => document.getElementById(k).addEventListener("input", render));
  render();
}

const VTAB = [["s","简体 · 古诗词网"],["t","繁体 · 古诗词网"],["gw","繁体 · 古腾堡"]];

function toParas(str){
  const raw = String(str || "").replace(/\r/g, "").trim();
  if (!raw) return [];
  let segs = raw.includes("\n") ? raw.split("\n") : raw.split("。").map(x => x ? x + "。" : "");
  return segs.map(x => x.replace(/\s+/g, " ").trim()).filter(Boolean);
}

function essayView(app, id){
  const e = DB.essays.find(x => String(x.id) === String(id));
  if (!e) { app.innerHTML = `<p class="note">未找到该篇。</p>`; return; }
  const a = DB.A[e.a], s = DB.S[e.s], g = DB.G[e.g], er = DB.E[e.e], v = DB.V[e.v];
  const tx = (DB.texts && DB.texts[e.id]) || {};
  const tabs = VTAB.filter(([k]) => tx[k]);
  app.innerHTML = `
  <div class="art">
    <h2>${esc(e.t)}</h2>
    <div class="meta">
      ${a ? `<span class="tag">${esc(a.name)}</span>` : ""}
      ${v ? `<span class="tag">${esc(v.name)}</span>` : ""}
      ${s ? `<span class="tag">${esc(s.name)}</span>` : ""}
      ${er ? `<span class="tag">${esc(er.name)}</span>` : ""}
      ${g ? `<span class="tag">${esc(g.name)}</span>` : ""}
    </div>
    ${tabs.length ? `<div class="vtabs">${tabs.map(([k, l], i) => `<button class="vtab${i === 0 ? " on" : ""}" data-v="${k}">${l}</button>`).join("")}</div>
    <div class="text" id="txt"></div>` : `<p class="note">该篇暂未收录正文。</p>`}
    <p class="note">本体关系：本篇属「${esc(v?.category || "")}」，出自《${esc(s?.name || "")}》，作者 ${esc(a?.name || "")}，文体为${esc(g?.name || "")}，时代属${esc(er?.name || "")}。</p>
  </div>`;
  const render = k => {
    const body = toParas(tx[k]).map(p => `<p>${esc(p)}</p>`).join("");
    document.getElementById("txt").innerHTML = body || `<p class="note">该版本未收录正文。</p>`;
    document.querySelectorAll(".vtab").forEach(b => b.classList.toggle("on", b.dataset.v === k));
  };
  document.querySelectorAll(".vtab").forEach(b => b.addEventListener("click", () => render(b.dataset.v)));
  if (tabs.length) render(tabs[0][0]);
}

function versionsView(app){
  const esc2 = esc;
  app.innerHTML = `
  <div class="art">
    <h2>版本与底本</h2>
    <p class="note">正文本体以公版简体通行本为主；另收录古腾堡繁体全本与古诗词网简体/繁体对照本用于对校。下列文件均随站发布，可直接下载。</p>
    <table class="vtable">
      <thead><tr><th>版本</th><th>字体</th><th>标点</th><th>覆盖</th><th>许可</th><th>文件</th></tr></thead>
      <tbody>${(DB.versions || []).map(v => `<tr>
        <td>${esc2(v.name)}</td><td>${esc2(v.charset)}</td><td>${esc2(v.punctuation)}</td>
        <td>${esc2(v.coverage)}</td><td>${esc2(v.license)}</td>
        <td><a href="${encodeURI(v.file)}" download>下载</a></td></tr>`).join("")}</tbody>
    </table>
    <p class="note">逐篇三路正文（简体/繁体/繁体古本）在每篇详情页内切换查看，数据见 data/texts.json。</p>
  </div>`;
}

function authorsView(app){
  app.innerHTML = [...DB.eras].sort((x, y) => x.seq - y.seq).map(er => {
    const list = DB.authors.filter(a => a.eraId === er.id);
    if (!list.length) return "";
    return `<div class="vol"><h3>${esc(er.name)}<em>${list.length} 位</em></h3><div class="plist">${
      list.map(a => `<span class="tag">${esc(a.name)} · ${DB.essays.filter(e => e.a === a.id).length}</span>`).join("")}</div></div>`;
  }).join("");
}

function graphView(app){
  app.innerHTML = `<p class="note">节点：时代 · 典籍 · 作者 · 卷；边：作者—时代、典籍—时代、篇—卷。</p><div id="graph"></div>`;
  const nodes = [], links = [];
  const push = (id, name, cat, size) => nodes.push({ id, name, category: cat, symbolSize: size, label: { show: true } });
  DB.eras.forEach(e => push("era:" + e.id, e.name, 0, 26));
  DB.sources.forEach(s => push("src:" + s.id, s.name, 1, 20));
  DB.authors.forEach(a => push("aut:" + a.id, a.name, 2, 14));
  DB.volumes.forEach(v => push("vol:" + v.id, v.name, 3, 16));
  DB.authors.forEach(a => { if (a.eraId) links.push({ source: "aut:" + a.id, target: "era:" + a.eraId }); });
  DB.sources.forEach(s => { if (s.eraId) links.push({ source: "src:" + s.id, target: "era:" + s.eraId }); });
  DB.essays.forEach(e => { links.push({ source: "vol:" + e.v, target: "aut:" + e.a }); links.push({ source: "vol:" + e.v, target: "src:" + e.s }); });
  const chart = echarts.init(document.getElementById("graph"));
  chart.setOption({
    tooltip: {},
    legend: { data: ["时代","典籍","作者","卷"], bottom: 0 },
    series: [{
      type: "graph", layout: "force", roam: true, draggable: true,
      categories: [{ name: "时代" }, { name: "典籍" }, { name: "作者" }, { name: "卷" }],
      data: nodes, links,
      force: { repulsion: 120, edgeLength: [30, 90], gravity: .08 },
      lineStyle: { color: "#c9c2b6", curveness: .1 },
      emphasis: { focus: "adjacency" }
    }]
  });
  addEventListener("resize", () => chart.resize());
}

function about(app){
  const o = DB.ontology;
  app.innerHTML = `
  <div class="art">
    <h2>关于本站</h2>
    <p>本库以本体（ontology）方式组织《古文观止》，实体与关系定义见 data/ontology.json。</p>
    <p class="note">编选者：${o.editors.map(esc).join("、")}；底本：${esc(DB.O[o.editionBase]?.name || "")}。</p>
    <h3>实体类</h3>
    <div class="plist">${Object.values(o.classes).map(v => `<span class="tag">${esc(v.label)}</span>`).join("")}</div>
    <h3>关系</h3>
    <ul>${o.relations.map(r => `<li>${esc(r)}</li>`).join("")}</ul>
    <h3>版本谱系</h3>
    <ul>${DB.editions.map(e => `<li>${esc(e.name)}（${esc(e.year)}，${esc(e.system)}）</li>`).join("")}</ul>
  </div>`;
}

boot();
