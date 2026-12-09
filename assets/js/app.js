/* 《古文观止》深度本体论 · 渲染内核
 * 页面只保留骨架（导航 + <main id="main-content">），
 * 全部内容由本文件按需 fetch data/*.json 后渲染——数据不写进 HTML。
 * 体例参照 yejinlei 数字园林“一册一山河”：多页面 + data 层 + 渲染内核。
 */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const _c = {};
  async function J(n) {
    if (_c[n]) return _c[n];
    const res = await fetch('data/' + n, { cache: 'no-cache' });
    if (!res.ok) throw new Error(n + ' HTTP ' + res.status);
    const d = await res.json(); _c[n] = d; return d;
  }
  const mount = (h) => { const m = $('#main-content'); m.innerHTML = h; return m; };
  const sec = (t, en) => `<section><h2 class="section-title">${esc(t)}<span class="en">${esc(en || '')}</span></h2>`;
  const byId = (arr) => Object.fromEntries(arr.map((o) => [o.id, o]));

  let SITE, E, V, A, S, G, ER, ED, ON, REL, TX, VERS, VAR;
  const PAGE = document.body.dataset.page || 'home';

  // 子页面 → 所属顶级大项（与世说新语站六大菜单对齐）
  const PAGE2TOP = {
    home: 'home', ontology: 'ontology', topics: 'topics',
    read: 'read', essays: 'read', essay: 'read', facsimile: 'read', editions: 'read',
    graph: 'graph', volumes: 'graph', authors: 'graph', sources: 'graph',
    research: 'research', commentary: 'research', about: 'research'
  };
  // 子页面 → 所属子标签组
  const PAGE2GROUP = {
    read: 'read', essays: 'read', essay: 'read', facsimile: 'read', editions: 'read',
    graph: 'graph', volumes: 'graph', authors: 'graph', sources: 'graph',
    research: 'research', commentary: 'research', about: 'research'
  };

  async function buildNav() {
    const cur = PAGE;
    const topKey = PAGE2TOP[cur] || cur;
    const box = $('#topnav-links');
    if (box) box.innerHTML = SITE.nav.map((n) =>
      `<a href="${n.href}"${n.key === topKey ? ' class="active"' : ''}>${esc(n.label)}</a>`).join('');
    const label = (SITE.nav.find((n) => n.key === topKey) || {}).label;
    if (label) document.title = SITE.meta.title + '深度本体论 · ' + label;
    const ft = $('#footer-note');
    if (ft) ft.innerHTML = `纯静态站 · 内容由 <code>data/*.json</code> 按需读取渲染，未写入网页 · <a href="about.html">关于本站</a><br>《古文观止》公版文本 · 清·吴楚材 吴调侯 编 · 底本 ${esc(SITE.meta.editionBase)} · 体例参照 yejinlei 数字园林“一册一山河”`;
  }

  // 在主内容顶部插入所属大项的子标签栏（被合并页面借此切换）
  function buildSubnav() {
    const gk = PAGE2GROUP[PAGE];
    const grp = gk && SITE.groups ? SITE.groups[gk] : null;
    if (!grp || !grp.items || !grp.items.length) return;
    const bar = document.createElement('div');
    bar.className = 'subnav';
    bar.innerHTML = grp.items.map((it) =>
      `<a href="${it.href}"${it.key === PAGE ? ' class="active"' : ''}>${esc(it.label)}</a>`).join('');
    const m = $('#main-content');
    if (m) m.insertBefore(bar, m.firstChild);
  }

  function mkChart(id, opt) {
    const node = document.getElementById(id);
    if (!node || !window.echarts) return null;
    const c = echarts.init(node, null, { renderer: 'canvas' });
    c.setOption(opt);
    if (window.ResizeObserver) new ResizeObserver(() => c.resize()).observe(node.parentElement || node);
    else window.addEventListener('resize', () => c.resize());
    return c;
  }
  const chartBox = (id, h) => `<div class="chart"><div id="${id}" style="height:${h}px"></div></div>`;
  const PALETTE = ['#a8322d', '#2c4a6e', '#4a6741', '#c1913c', '#7c5a8c', '#2e7d78', '#8a5a44', '#3d7a8a'];

  /* ================= 导论 · 总览 ================= */
  async function home() {
    const st = SITE.stats;
    const volCount = V.map((v) => ({ name: v.name, n: E.filter((e) => e.v === v.id).length }));
    const eraCount = ER.map((er) => ({ name: er.name, n: E.filter((e) => e.e === er.id).length })).filter((x) => x.n);
    mount(`
      <div class="hero">
        <span class="badge">七轴 × 七层 × 222 篇</span>
        <h1>古文观止<span class="seal">观止</span></h1>
        <p class="sub">Guwen Guanzhi · Deep Ontology</p>
        <p class="intro">${esc(SITE.meta.gist)}　　本库以本体（ontology）方式组织这 222 篇文章：十二卷为经，时代为纬，作者、典籍、文体、主题、名句、人物、地点各成一轴，二吴评注自为一轴。全部实体与关系以 JSON 外置，页面按需渲染，可用于检索、追溯与研究。</p>
      </div>
      <section>
        <div class="kpis">
          ${[['卷', st.volumes], ['篇', st.essays], ['作者', st.authors], ['典籍', st.sources], ['文体', st.genres], ['时代', st.eras],
             ['版本', st.editions], ['本体类', ON.classes.length], ['对象属性', ON.objectProperties.length], ['受控词表', Object.keys(ON.vocabularies).length],
             ['简体字数', (st.chars / 10000).toFixed(1) + '万'], ['评点家', st.commentators], ['主题', st.themes], ['精读已录', (st.reader_essays || 0) + ' 篇'], ['影印入口', st.facsimiles]]
            .map(([k, v]) => `<div class="kpi"><div class="v">${esc(v)}</div><div class="k">${esc(k)}</div></div>`).join('')}
        </div>
      </section>
      ${sec('一、七轴：本体的七个正交维度', 'Seven Axes')}
        <div class="grid g3">
          ${SITE.axes.map((ax) => `
            <div class="card">
              <h3>${esc(ax.n)}、${esc(ax.name)}<span class="tag">${esc(ax.en)}</span></h3>
              <p>${esc(ax.desc)}</p>
              <div class="chips">${ax.chips.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>
            </div>`).join('')}
        </div>
      </section>
      ${sec('二、十二卷 · 篇目分布', 'Volumes')}
        <p class="section-note">每卷篇数；竖轴为卷次，以时代为纲：卷一至卷三周文，卷四战国文，卷五至卷六汉文，卷七至卷八六朝唐文，卷九至卷十一宋文（含唐宋文），卷十二明文。</p>
        ${chartBox('chVol', 340)}
      </section>
      ${sec('三、时代脉络', 'Eras')}
        <p class="section-note">选文上起《左传》，下讫明末，历二千三百年；下表为各时代入选篇数。</p>
        ${chartBox('chEra', 300)}
      </section>
      ${sec('四、站点结构', 'Architecture')}
        <div class="grid g3">
          ${[['版本阅读', 'read.html', '全文 222 篇对读 · 篇目检索 · 刻本影印 · 版本谱系与异文'],
             ['本体图谱', 'graph.html', '篇—卷—作者—典籍—时代—文体 的关系网络，及卷次、作者、典籍各轴'],
             ['本体架构', 'ontology.html', '七轴七层、16 类实体、对象属性与受控词表'],
             ['学术研究', 'research.html', '二吴评注体例与历代评点，及本站数据来源与版权说明'],
             ['专题深研', 'topics.html', '八大主题归类与各主题下的名篇'],
             ['篇目检索', 'essays.html', '按卷 / 时代 / 文体 / 作者四维筛选，进入逐篇精读']]
            .map(([t, h, d]) => `<a class="card" href="${h}"><h3>${esc(t)}</h3><p>${esc(d)}</p></a>`).join('')}
        </div>
      </section>`);
    mkChart('chVol', {
      grid: { left: 60, right: 24, top: 20, bottom: 30 },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'value', splitLine: { lineStyle: { color: '#e6ddcd' } } },
      yAxis: { type: 'category', data: volCount.map((x) => x.name).reverse(), axisLine: { lineStyle: { color: '#c9bfae' } } },
      series: [{ type: 'bar', data: volCount.map((x) => x.n).reverse(), itemStyle: { color: '#a8322d', borderRadius: [0, 3, 3, 0] }, barWidth: '58%', label: { show: true, position: 'right', color: '#5b5348' } }]
    });
    mkChart('chEra', {
      grid: { left: 40, right: 24, top: 20, bottom: 30 },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: eraCount.map((x) => x.name), axisLabel: { color: '#5b5348' } },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: '#e6ddcd' } } },
      series: [{ type: 'bar', data: eraCount.map((x) => x.n), itemStyle: { color: '#2c4a6e', borderRadius: [3, 3, 0, 0] }, barWidth: '46%', label: { show: true, position: 'top', color: '#5b5348' } }]
    });
  }

  /* ================= 本体架构 ================= */
  async function ontology() {
    const AX = ON.axes, LY = ON.layers;
    mount(`
      ${sec('本体总纲', 'Ontology')}
        <p class="section-note">${esc(ON.meta.formalism)}　编选者：${ON.meta.editors.map(esc).join('、')}；底本：${esc(ON.meta.editionBase)}；形式：${esc(ON.meta.architecture)}。</p>
        <p class="section-note">${esc(ON.meta.span)}</p>
      ${sec('一、七轴：正交的七个维度', 'Axes')}
        <div class="grid g3">
          ${AX.map((ax) => `<div class="card"><h3>${esc(ax.no)}、${esc(ax.name)}<span class="tag">${esc(ax.en)}</span></h3>
            <p>${esc(ax.desc)}</p>
            <div class="chips">${ax.keyClasses.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}${ax.layerSpan.map((l) => `<span class="chip dot" style="color:#7c5a8c">${esc(l)}</span>`).join('')}</div></div>`).join('')}
        </div>
      ${sec('二、七层：从元模型到外延', 'Layers')}
        ${LY.map((l) => `<details class="layer"${l.id === 'L0' ? ' open' : ''}><summary><span class="lid">${esc(l.id)}</span> <b>${esc(l.name)}</b> <span class="len">${esc(l.en)}</span></summary>
          <div class="lbody"><p>${esc(l.desc)}</p><div class="covers">${l.covers.map((c) => `<span>${esc(c)}</span>`).join('')}</div></div></details>`).join('')}
      ${sec('三、类：16 个实体类型', 'Classes')}
        <div class="tbl-wrap"><table class="data-table"><thead><tr><th>类</th><th>中文</th><th>层</th><th>轴</th><th>定义</th></tr></thead><tbody>
          ${ON.classes.map((c) => `<tr><td><code>${esc(c.id)}</code></td><td><b>${esc(c.label)}</b></td><td>${esc(c.layer)}</td><td>${esc(c.axis)}</td><td>${esc(c.note)}</td></tr>`).join('')}
        </tbody></table></div>
      ${sec('四、对象属性：实体间的关系', 'Object Properties')}
        <div class="tbl-wrap"><table class="data-table"><thead><tr><th>属性</th><th>域 → 值域</th><th>层</th><th>取值</th></tr></thead><tbody>
          ${ON.objectProperties.map((p) => `<tr><td>${esc(p.name)}</td><td><code>${esc(p.dom)} → ${esc(p.range)}</code></td><td>${esc(p.layer)}</td><td>${p.items.map(esc).join('、')}</td></tr>`).join('')}
        </tbody></table></div>
      ${sec('五、数据属性与受控词表', 'Datatype Properties & Vocabularies')}
        <div class="grid g4">
          ${ON.datatypeProperties.map((p) => `<div class="card"><h3>${esc(p.name)}<span class="tag">${esc(p.en)}</span></h3><p><code>${esc(p.dom)} → ${esc(p.range)}</code></p></div>`).join('')}
        </div>
        <div class="grid g3" style="margin-top:16px">
          ${Object.entries(ON.vocabularies).map(([k, v]) => `<div class="card"><h3>${esc(v.label)}</h3><p>${esc(v.desc)}</p>
            <div class="chips">${v.terms.map((t) => `<span class="chip"${t.color ? ` style="border-color:${t.color};color:${t.color}"` : ''}>${esc(t.label)}</span>`).join('')}</div></div>`).join('')}
        </div>
      ${sec('六、三元组示例', 'Triples')}
        <div class="tbl-wrap"><table class="data-table"><thead><tr><th>主语</th><th>谓语</th><th>宾语</th><th>轴</th><th>说明</th></tr></thead><tbody>
          ${ON.triples.map((t) => `<tr><td><b>${esc(t.s)}</b></td><td>${esc(t.p)}</td><td>${esc(t.o)}</td><td>${esc(t.axis)}</td><td>${esc(t.note || '')}</td></tr>`).join('')}
        </tbody></table></div>
      </section>`);
  }

  /* ================= 知识图谱 ================= */
  function graph() {
    mount(`
      ${sec('选本知识图谱', 'Knowledge Graph')}
        <p class="section-note">节点为实体（作者、典籍、时代、卷、文体），边为关系（作者著篇、篇出典籍、篇属时代与文体等）。可拖拽、缩放，点击节点高亮其邻接关系。切换视图可改换图谱的聚焦维度。</p>
        <div class="reader-tools" id="gTools">
          <button class="btn" data-mode="axis" aria-pressed="true">维度总览</button>
          <button class="btn" data-mode="author" aria-pressed="false">作者为中心</button>
          <button class="btn" data-mode="source" aria-pressed="false">典籍为中心</button>
          <button class="btn" data-mode="era" aria-pressed="false">时代为中心</button>
        </div>
        ${chartBox('chGraph', 620)}
        <div id="detail"><div class="empty">点击图中节点查看实体详情。</div></div>
      </section>`);
    let chart = null;
    const NODE_COLOR = { Author: '#a8322d', Source: '#2c4a6e', Era: '#4a6741', Volume: '#c1913c', Genre: '#7c5a8c' };
    const NODE_SIZE = { Era: 34, Source: 24, Author: 20, Volume: 18, Genre: 16 };
    function build(mode) {
      const nodes = [], links = [];
      const seen = new Set();
      const add = (id, name, cat) => { if (seen.has(id)) return; seen.add(id); nodes.push({ id, name, category: cat, symbolSize: NODE_SIZE[cat] || 16, label: { show: true, fontSize: 11 } }); };
      const link = (s, t, v) => { if (seen.has(s) && seen.has(t)) links.push({ source: s, target: t, value: v }); };
      ER.forEach((e) => add('era:' + e.id, e.name, 'Era'));
      S.forEach((s) => add('src:' + s.id, s.name, 'Source'));
      A.forEach((a) => add('aut:' + a.id, a.name, 'Author'));
      V.forEach((v) => add('vol:' + v.id, v.name, 'Volume'));
      G.forEach((g) => add('gen:' + g.id, g.name, 'Genre'));
      A.forEach((a) => link('aut:' + a.id, 'era:' + a.eraId, '属'));
      S.forEach((s) => link('src:' + s.id, 'era:' + s.eraId, '属'));
      E.forEach((e) => {
        link('vol:' + e.v, 'aut:' + e.a, e.t); link('vol:' + e.v, 'src:' + e.s, e.t); link('vol:' + e.v, 'gen:' + e.g, e.t); link('vol:' + e.v, 'era:' + e.e, e.t);
      });
      return { nodes, links };
    }
    function render(mode) {
      const d = build(mode);
      if (chart) chart.dispose();
      chart = mkChart('chGraph', {
        tooltip: { formatter: (p) => (p.dataType === 'edge' ? esc(p.data.value || '') : esc(p.data.name)) },
        legend: { data: Object.keys(NODE_COLOR), bottom: 0, textStyle: { color: '#5b5348' } },
        series: [{
          type: 'graph', layout: 'force', roam: true, draggable: true,
          categories: Object.keys(NODE_COLOR).map((k) => ({ name: k, itemStyle: { color: NODE_COLOR[k] } })),
          data: d.nodes, links: d.links,
          force: { repulsion: mode === 'axis' ? 130 : 260, edgeLength: [40, 120], gravity: 0.08 },
          lineStyle: { color: '#c9bfae', curveness: 0.12, width: 0.7 },
          label: { position: 'right', color: '#2a2620' },
          emphasis: { focus: 'adjacency', lineStyle: { width: 2 } }
        }]
      });
      if (chart) chart.on('click', (p) => {
        const box = $('#detail');
        if (p.dataType !== 'node') return;
        const [cat, id] = p.data.id.split(':');
        const rec = { Author: () => A.find((x) => x.id === id), Source: () => S.find((x) => x.id === id), Era: () => ER.find((x) => x.id === id), Volume: () => V.find((x) => x.id === id), Genre: () => G.find((x) => x.id === id) }[cat];
        const o = rec && rec();
        if (!o) return;
        let extra = '';
        if (cat === 'Author') { const es = E.filter((e) => e.a === id); extra = `著录 ${es.length} 篇：` + es.slice(0, 12).map((e) => `<a href="essay.html?id=${e.id}">${esc(e.t)}</a>`).join('、') + (es.length > 12 ? ' 等' : ''); }
        if (cat === 'Source') { const es = E.filter((e) => e.s === id); extra = `所出 ${es.length} 篇：` + es.slice(0, 12).map((e) => `<a href="essay.html?id=${e.id}">${esc(e.t)}</a>`).join('、') + (es.length > 12 ? ' 等' : ''); }
        if (cat === 'Era') { const es = E.filter((e) => e.e === id); extra = `选文 ${es.length} 篇。`; }
        if (cat === 'Volume') { const es = E.filter((e) => e.v === id); extra = `${es.length} 篇：` + es.map((e) => `<a href="essay.html?id=${e.id}">${esc(e.t)}</a>`).join('、'); }
        if (cat === 'Genre') { const es = E.filter((e) => e.g === id); extra = `计 ${es.length} 篇。`; }
        box.innerHTML = `<p><b>${esc(o.name)}</b>　<span class="chip">${esc(cat)}</span></p><p>${extra}</p>`;
      });
    }
    $('#gTools').addEventListener('click', (ev) => {
      const b = ev.target.closest('button[data-mode]'); if (!b) return;
      $$('#gTools button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      render(b.dataset.mode);
    });
    render('axis');
  }

  /* ================= 卷次结构 ================= */
  function volumes() {
    mount(`
      ${sec('十二卷 · 二百二十二篇', 'Volumes')}
        <p class="section-note">《古文观止》以时代为纲分十二卷。下表列每卷栏目、所出典籍与篇目，点击篇名进入精读页。</p>
        ${chartBox('chVolB', 320)}
        <div id="volList"></div>
      </section>`);
    mkChart('chVolB', {
      grid: { left: 50, right: 24, top: 20, bottom: 30 },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: V.map((v) => v.name), axisLabel: { color: '#5b5348' } },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: '#e6ddcd' } } },
      series: [{ type: 'bar', data: V.map((v) => E.filter((e) => e.v === v.id).length), itemStyle: { color: '#2c4a6e', borderRadius: [3, 3, 0, 0] }, barWidth: '48%', label: { show: true, position: 'top', color: '#5b5348' } }]
    });
    $('#volList').innerHTML = V.map((v) => `
      <div class="card" style="margin-bottom:14px">
        <h3>${esc(v.name)}<span class="tag">${esc(v.category)}</span></h3>
        <p class="section-note" style="margin:0 0 10px">时代：${esc(v.era)}　·　主要出处：${esc(v.source)}　·　${E.filter((e) => e.v === v.id).length} 篇</p>
        <div class="chips">${E.filter((e) => e.v === v.id).map((e) => `<a class="chip" href="essay.html?id=${e.id}">${esc(e.t)}</a>`).join('')}</div>
      </div>`).join('');
  }

  /* ================= 篇目检索 ================= */
  function essays() {
    mount(`
      ${sec('篇目检索', 'Essays')}
        <p class="section-note">共 222 篇。可按卷、时代、文体、作者筛选，或直接检索篇名与作者。</p>
        <div class="reader-tools">
          <input id="q" class="q" placeholder="检索篇名 / 作者 / 出处…">
          <select id="fv"><option value="">全部卷</option>${V.map((v) => `<option value="${v.id}">${esc(v.name)}</option>`).join('')}</select>
          <select id="fe"><option value="">全部时代</option>${ER.map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join('')}</select>
          <select id="fg"><option value="">全部文体</option>${G.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select>
          <select id="fa"><option value="">全部作者</option>${A.map((a) => `<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select>
        </div>
        <div id="list"></div>
      </section>`);
    const AN = byId(A), SN = byId(S), GN = byId(G), EN = byId(ER), VN = byId(V);
    const render = () => {
      const q = $('#q').value.trim(), fv = $('#fv').value, fe = $('#fe').value, fg = $('#fg').value, fa = $('#fa').value;
      const rows = E.filter((e) => (!fv || e.v === fv) && (!fe || e.e === fe) && (!fg || e.g === fg) && (!fa || e.a === fa) &&
        (!q || e.t.includes(q) || (AN[e.a] && AN[e.a].name.includes(q)) || (SN[e.s] && SN[e.s].name.includes(q))));
      $('#list').innerHTML = `<p class="section-note">命中 <b>${rows.length}</b> 篇</p>
        <div class="tbl-wrap"><table class="data-table"><thead><tr><th>#</th><th>篇名</th><th>作者</th><th>卷</th><th>出处</th><th>时代</th><th>文体</th></tr></thead><tbody>
        ${rows.map((e) => `<tr><td>${e.id}</td><td><a href="essay.html?id=${e.id}"><b>${esc(e.t)}</b></a></td><td>${esc(AN[e.a] ? AN[e.a].name : '')}</td><td>${esc(VN[e.v] ? VN[e.v].name : '')}</td><td>${esc(SN[e.s] ? SN[e.s].name : '')}</td><td>${esc(EN[e.e] ? EN[e.e].name : '')}</td><td>${esc(GN[e.g] ? GN[e.g].name : '')}</td></tr>`).join('')}
        </tbody></table></div>`;
    };
    ['q', 'fv', 'fe', 'fg', 'fa'].forEach((k) => { const el = $('#' + k); el.addEventListener('input', render); el.addEventListener('change', render); });
    render();
  }

  /* ================= 篇章精读 ================= */
  async function essay() {
    const id = new URLSearchParams(location.search).get('id') || '1';
    const e = E.find((x) => String(x.id) === String(id));
    if (!e) { mount(`<p class="empty">未找到该篇。</p>`); return; }
    TX = await J('texts.json');
    const t = TX[String(e.id)] || {};
    const AN = byId(A), SN = byId(S), GN = byId(G), EN = byId(ER), VN = byId(V);
    const idx = E.findIndex((x) => x.id === e.id);
    const prev = E[idx - 1], next = E[idx + 1];
    mount(`
      <div class="art">
        <h1 class="essay-title">${esc(e.t)}</h1>
        <p class="section-note">${esc(AN[e.a] ? AN[e.a].name : '')}　${t.src ? '·　' + esc(t.src) : ''}</p>
        <div class="chips" style="margin-bottom:14px">
          <span class="chip">${esc(VN[e.v] ? VN[e.v].name : '')}</span>
          <span class="chip">${esc(SN[e.s] ? SN[e.s].name : '')}</span>
          <span class="chip">${esc(EN[e.e] ? EN[e.e].name : '')}</span>
          <span class="chip">${esc(GN[e.g] ? GN[e.g].name : '')}</span>
        </div>
        <div class="reader-tools">
          <button class="btn" data-v="qq" aria-pressed="true">简体 · 通行本</button>
          <button class="btn" data-v="gw" aria-pressed="false">繁体 · 古腾堡本</button>
        </div>
        <div id="body" class="entry-text"></div>
        <div id="rd"></div>
        <div id="rel" style="margin-top:20px"></div>
        <div id="vr" style="margin-top:20px"></div>
        <div class="pager" style="margin-top:18px;display:flex;justify-content:space-between">
          ${prev ? `<a class="btn" href="essay.html?id=${prev.id}">← ${esc(prev.t)}</a>` : '<span></span>'}
          ${next ? `<a class="btn" href="essay.html?id=${next.id}">${esc(next.t)} →</a>` : '<span></span>'}
        </div>
      </div>`);
    const show = (v) => { $('#body').innerHTML = (t[v] || '').split('\n').map((p) => `<p>${esc(p)}</p>`).join(''); };
    $('#body').parentElement.querySelectorAll('button[data-v]').forEach((b) => b.addEventListener('click', () => {
      $('#body').parentElement.querySelectorAll('button[data-v]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      show(b.dataset.v);
    }));
    show('qq');
    const ridx = await J('reader/index.json').catch(() => null);
    const rdone = !!(ridx && ridx.items && ridx.items.some((x) => String(x.id) === String(e.id) && x.status === 'done'));
    const rd = rdone ? await J('reader/' + String(e.id).padStart(3, '0') + '.json').catch(() => null) : null;
    $('#rd').innerHTML = `${sec('注释 · 译文', 'Notes & Translation')}
      ${rd ? `<div class="grid g2">
        <div class="card"><h3>注释</h3><ol style="margin:0;padding-left:20px">${(rd.notes || []).map((n) => `<li>${esc(n)}</li>`).join('')}</ol></div>
        <div class="card"><h3>译文</h3>${(rd.translation || []).map((p) => `<p>${esc(p)}</p>`).join('')}</div>
      </div>${rd.appreciation ? `<div class="card" style="margin-top:14px"><h3>篇旨与评析</h3><p>${esc(rd.appreciation)}</p></div>` : ''}`
      : `<p class="section-note">本篇的注释与译文正在分批录入；目前已可读白文，并在页末给出该篇的本体关系三元组。</p>`}`;
    $('#rel').innerHTML = `${sec('本体关系', 'Relations')}
      <div class="grid g4">
        <div class="card"><h3>作者</h3><p>${esc(AN[e.a] ? AN[e.a].name : '')}（${esc(AN[e.a] ? AN[e.a].dynasty : '')}）</p></div>
        <div class="card"><h3>典籍出处</h3><p>${esc(SN[e.s] ? SN[e.s].name : '')}</p></div>
        <div class="card"><h3>文体</h3><p>${esc(GN[e.g] ? GN[e.g].name : '')}</p></div>
        <div class="card"><h3>卷次 · 时代</h3><p>${esc(VN[e.v] ? VN[e.v].name : '')} · ${esc(EN[e.e] ? EN[e.e].name : '')}</p></div>
      </div>
      <p class="section-note" style="margin-top:12px">三元组：<code>gggz:Essay_${e.id} gggz:derivesFrom gggz:${e.s}</code>；<code>gggz:Essay_${e.id} gggz:hasGenre gggz:${e.g}</code>。逐篇注释与译文正在分批录入，参见<a href="read.html">全文阅读</a>与<a href="topics.html">主题分析</a>。</p>`;
    const vrLite = (VAR && VAR.items ? VAR.items : []).find((x) => String(x.id) === String(e.id)) || null;
    const vrCount = vrLite ? (vrLite.diff_count || 0) : 0;
    $('#vr').innerHTML = `${sec('版本异文对照', 'Variants')}
      <p class="section-note">以简体通行本（现代标点）与古腾堡繁体本（无现代标点）对校，本篇去标点归一后共 <b id="vrN">${vrCount}</b> 处字词差异；异文按篇单独载入，点此可展开逐条对读。</p>
      <div id="vrLoad" class="notice" style="cursor:pointer">展开本篇逐条异文</div>
      <div id="vrTable" style="display:none"></div>`;
    $('#vrLoad').addEventListener('click', async () => {
      const box = $('#vrTable'), ld = $('#vrLoad');
      if (ld.dataset.done === '1') { box.style.display = box.style.display === 'none' ? '' : 'none'; return; }
      ld.textContent = '正在载入本篇异文…';
      const vr = await J('variants/' + String(e.id).padStart(3, '0') + '.json').catch(() => null);
      const diffs = vr && Array.isArray(vr.diffs) ? vr.diffs : [];
      ld.dataset.done = '1';
      if (!diffs.length) { ld.textContent = '本篇两路公版正文无显著字词差异。'; ld.style.cursor = 'default'; return; }
      box.innerHTML = `<div class="tbl-wrap"><table class="data-table"><thead><tr><th>类型</th><th>通行本</th><th>古本</th><th>上下文</th></tr></thead><tbody>
        ${diffs.map((d) => `<tr><td>${esc(d.type)}</td><td>${esc(d.qq || '—')}</td><td>${esc(d.gw || '—')}</td><td>${esc(d.ctx || '')}</td></tr>`).join('')}
        </tbody></table></div>
        <p class="section-note">此处仅列机器对校所得，原书异文可能更多。</p>`;
      ld.style.display = 'none'; box.style.display = '';
    });
  }

  /* ================= 作者谱系 ================= */
  async function authors() {
    const order = ER.slice().sort((a, b) => a.seq - b.seq);
    mount(`
      ${sec('作者谱系', 'Authors')}
        <p class="section-note">72 位作者，按时代归组。括号内为入选篇数；一人多篇者以韩愈（24）、左丘明（45）为最。</p>
        ${chartBox('chAuthor', 300)}
        <div id="authorList" style="margin-top:16px"></div>
      </section>`);
    const ranked = A.map((a) => ({ name: a.name, n: E.filter((e) => e.a === a.id).length })).sort((x, y) => y.n - x.n).slice(0, 16);
    mkChart('chAuthor', {
      grid: { left: 90, right: 30, top: 16, bottom: 26 },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'value', splitLine: { lineStyle: { color: '#e6ddcd' } } },
      yAxis: { type: 'category', data: ranked.map((x) => x.name).reverse(), axisLabel: { color: '#5b5348' } },
      series: [{ type: 'bar', data: ranked.map((x) => x.n).reverse(), itemStyle: { color: '#a8322d', borderRadius: [0, 3, 3, 0] }, barWidth: '52%', label: { show: true, position: 'right', color: '#5b5348' } }]
    });
    $('#authorList').innerHTML = order.map((er) => {
      const list = A.filter((a) => a.eraId === er.id);
      if (!list.length) return '';
      return `<div class="card" style="margin-bottom:14px"><h3>${esc(er.name)}<span class="tag">${list.length} 位</span></h3>
        <div class="chips">${list.map((a) => { const n = E.filter((e) => e.a === a.id).length; const link = n ? ` onclick="location.href='essays.html?author=${a.id}'"` : ''; return `<span class="chip"${link}>${esc(a.name)}${n ? ' · ' + n : ''}</span>`; }).join('')}</div></div>`;
    }).join('');
  }

  /* ================= 典籍源流 ================= */
  function sources() {
    mount(`
      ${sec('典籍源流', 'Sources')}
        <p class="section-note">222 篇各有出处。先秦多取经传史子，两汉以下多取史书与别集；下表列 13 部典籍及其所出篇数。</p>
        ${chartBox('chSource', 320)}
        <div id="sourceList" style="margin-top:16px"></div>
      </section>`);
    const sc = S.map((s) => ({ name: s.name, n: E.filter((e) => e.s === s.id).length })).sort((x, y) => y.n - x.n);
    mkChart('chSource', {
      grid: { left: 110, right: 30, top: 16, bottom: 26 },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'value', splitLine: { lineStyle: { color: '#e6ddcd' } } },
      yAxis: { type: 'category', data: sc.map((x) => x.name).reverse(), axisLabel: { color: '#5b5348' } },
      series: [{ type: 'bar', data: sc.map((x) => x.n).reverse(), itemStyle: { color: '#2c4a6e', borderRadius: [0, 3, 3, 0] }, barWidth: '52%', label: { show: true, position: 'right', color: '#5b5348' } }]
    });
    $('#sourceList').innerHTML = S.map((s) => {
      const es = E.filter((e) => e.s === s.id);
      const er = ER.find((x) => x.id === s.eraId);
      return `<div class="card" style="margin-bottom:14px"><h3>${esc(s.name)}<span class="tag">${esc(s.type)} · ${esc(er ? er.name : '')} · ${es.length} 篇</span></h3>
        <div class="chips">${es.map((e) => `<a class="chip" href="essay.html?id=${e.id}">${esc(e.t)}</a>`).join('')}</div></div>`;
    }).join('');
  }

  /* ================= 主题分析 ================= */
  async function topics() {
    const tp = await J('topics.json').catch(() => null);
    if (!tp) { mount(`<p class="empty">主题数据尚未录入。</p>`); return; }
    mount(`
      ${sec('主题分析', 'Themes')}
        <p class="section-note">${esc(tp.meta.note || '')}</p>
        ${chartBox('chTheme', 320)}
        <div id="themeList" style="margin-top:16px"></div>
      </section>`);
    const items = tp.themes || [];
    mkChart('chTheme', {
      grid: { left: 100, right: 30, top: 16, bottom: 26 },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'value', splitLine: { lineStyle: { color: '#e6ddcd' } } },
      yAxis: { type: 'category', data: items.map((x) => x.name).reverse(), axisLabel: { color: '#5b5348' } },
      series: [{ type: 'bar', data: items.map((x) => x.essays.length).reverse(), itemStyle: { color: '#2e7d78', borderRadius: [0, 3, 3, 0] }, barWidth: '52%', label: { show: true, position: 'right', color: '#5b5348' } }]
    });
    $('#themeList').innerHTML = items.map((t) => `<div class="card" style="margin-bottom:14px">
      <h3>${esc(t.name)}<span class="tag">${t.essays.length} 篇</span></h3><p>${esc(t.desc || '')}</p>
      <div class="chips">${t.essays.map((id) => { const e = E.find((x) => String(x.id) === String(id)); return e ? `<a class="chip" href="essay.html?id=${e.id}">${esc(e.t)}</a>` : ''; }).join('')}</div></div>`).join('');
  }

  /* ================= 评点研究 ================= */
  async function commentary() {
    const cm = await J('commentary.json').catch(() => null);
    if (!cm) { mount(`<p class="empty">评点数据尚未录入。</p>`); return; }
    mount(`
      ${sec('评点研究', 'Commentary')}
        <p class="section-note">${esc(cm.meta.note)}</p>
        <div class="grid g3">${cm.commentators.map((c) => `<div class="card"><h3>${esc(c.name)}<span class="tag">${esc(c.era || '')}</span></h3><p>${esc(c.note || '')}</p></div>`).join('')}</div>
      </section>
      ${sec('评点位置体例', 'Positions')}
        <div class="grid g4">${cm.positions.map((p) => `<div class="card"><h3>${esc(p.name)}</h3><p>${esc(p.note || '')}</p></div>`).join('')}</div>
      </section>
      ${sec('二吴评语示例', 'Excerpts')}
        <p class="section-note">评语随本公版，以下三条摘自通行本所载二吴评点，可见其由句法入、由身世出的两路笔法。</p>
        <div class="grid g3">${(cm.examples || []).map((x) => `<div class="card"><h3>${esc(x.title)}</h3><p class="quote">${esc(x.text)}</p></div>`).join('')}</div>
      </section>`);
  }

  /* ================= 版本谱系 ================= */
  async function editions() {
    mount(`
      ${sec('版本谱系', 'Editions')}
        <p class="section-note">《古文观止》传世刻本分作两支：二吴自刻的文富堂（尺木堂）本，与吴兴祚作序的怀泾堂、鸿文堂、映雪堂诸本。据安平秋考证，康熙三十四年（1695）吴兴祚序初刻本已失传，现存最早者为文富堂本；今之通行本多出映雪堂本一系。</p>
        <div class="tbl-wrap"><table class="data-table"><thead><tr><th>版本</th><th>年代</th><th>系统</th><th>说明</th></tr></thead><tbody>
          ${ED.map((e) => `<tr><td><b>${esc(e.name)}</b></td><td>${esc(e.year)}</td><td>${esc(e.system)}</td><td>${esc(e.note || '')}</td></tr>`).join('')}
        </tbody></table></div>
      </section>
      ${sec('清刻两支 · 一脉相承', 'Stemma')}
        <div class="timeline">${ED.map((e) => `<div class="tl-item"><div class="era">${esc(e.year)}</div><div class="nm">${esc(e.name)}</div><div class="nt">${esc(e.system)}${e.note ? '　·　' + esc(e.note) : ''}</div></div>`).join('')}</div>
      </section>
      ${sec('本站所据正文', 'Texts')}
        <p class="section-note">正文一律取自公版文本：简体通行本（现代标点）为主版本，繁体古腾堡本作对照，另有古诗词网简体繁体对照本与塔读别本目录作版本参考。逐篇对读见<a href="read.html">全文阅读</a>，切换“简体 / 繁体”即可。</p>
        <div class="grid g2">${VERS.map((v) => `<div class="card"><h3>${esc(v.name)}<span class="tag">${esc(v.charset)}</span></h3><p>${esc(v.note || '')}</p><div class="chips"><span class="chip">${esc(v.punctuation)}</span><span class="chip">${esc(v.coverage)}</span><span class="chip">${esc(v.source)}</span></div></div>`).join('')}</div>
      </section>
      ${sec('逐篇异文对照', 'Variants')}
        <p class="section-note">以简体通行本（现代标点）与古腾堡繁体本（无现代标点）两路公版正文逐篇对校，去标点归一后标注字词异文，全书共 ${(VAR && VAR.stats && VAR.stats.diff_total) || 0} 处。下表列异文最多的篇目，点篇名可进入精读页查看逐条异文。</p>
        <div class="tbl-wrap"><table class="data-table"><thead><tr><th>篇名</th><th>所出</th><th>异文数</th></tr></thead><tbody>
          ${(VAR && VAR.items ? VAR.items : []).slice().sort((a, b) => b.diff_count - a.diff_count).slice(0, 20).map((x) => `<tr><td><a href="essay.html?id=${x.id}">${esc(x.title)}</a></td><td>${esc(x.src)}</td><td>${x.diff_count}</td></tr>`).join('')}
        </tbody></table></div>
      </section>`);
  }

  /* ================= 影印区 ================= */
  async function facsimile() {
    const fd = await J('facsimile.json').catch(() => null);
    if (!fd) { mount(`<p class="empty">影印数据尚未录入。</p>`); return; }
    const loc = (fd.local && fd.local.items) || [];
    const strip = (bk) => {
      const n = (bk.pages || []).length;
      const figs = (bk.pages || []).map((p) => `<figure style="display:inline-block;margin:0 10px 12px 0;width:132px;vertical-align:top"><img src="${esc(p.img)}" alt="${esc(bk.name + ' ' + (p.label || ''))}" loading="lazy" style="width:100%;border:1px solid #d8cfbd;background:#fff"><figcaption style="font-size:12px;color:#6b6255;margin-top:4px">${esc(p.label || '')}${p.ocr ? '<br>識文：' + esc(p.ocr) : ''}</figcaption></figure>`).join('');
      const cnt = n > 20 ? `<p class="section-note">全册共 ${n} 頁影像，已逐頁存於站內，下依次陳列。</p>` : '';
      const docs = (bk.ocr_docs && bk.ocr_docs.length) ? `<div class="notice" style="margin-top:10px">識文檔（圖像識別原始整理稿，點開閱讀）：${bk.ocr_docs.map((d) => `<a href="${esc(d.file)}" target="_blank" rel="noopener">${esc(d.label)} · 約 ${d.chars} 字</a>`).join('　·　')}</div>` : '';
      const pdf = bk.pdf ? `<div class="notice" style="margin-top:10px"><a class="btn" href="${esc(bk.pdf)}" download>下載整本 PDF</a>　${esc(bk.pdfNote || '')}</div>` : '';
      return `${cnt}<div class="fac-strip">${figs}</div>${docs}${pdf}`;
    };
    mount(`
      ${sec('刻本影印区', 'Facsimile')}
        <p class="section-note">${esc((fd.meta && fd.meta.note) || '收录公版刻本与旧本的扫描影像，与通行本正文对读。')}</p>
        ${loc.map((bk) => `<div class="fac-book" style="margin-top:18px"><h3>${esc(bk.name)}</h3><p class="section-note">${esc(bk.source || '')}${bk.version ? '　·　' + esc(bk.version) : ''}</p><p>${esc(bk.note || '')}</p>${strip(bk)}</div>`).join('')}
        ${(fd.local && fd.local.note) ? `<div class="notice">${esc(fd.local.note)}</div>` : ''}
        <h3 style="margin-top:28px">公藏机构影像入口</h3>
        <div class="fac-grid">${(fd.items || []).map((it) => `<a class="card" href="${esc(it.url)}" target="_blank" rel="noopener"><h3>${esc(it.name)}</h3><p>${esc(it.note || '')}</p><div class="chips"><span class="chip">${esc(it.source || '')}</span><span class="chip">${esc(it.pages || '')}</span></div></a>`).join('')}</div>
        ${(fd.meta && fd.meta.policy) ? `<div class="notice">${esc(fd.meta.policy)}</div>` : ''}
      </section>`);
  }

  /* ================= 全文阅读 ================= */
  async function read() {
    TX = await J('texts.json');
    const idx = await J('reader/index.json').catch(() => null);
    mount(`
      ${sec('全文阅读', 'Reader')}
        <p class="section-note">左栏按十二卷列出 222 篇，点篇名即在右栏读白文；可在“简体通行本”与“繁体古腾堡本”之间切换对读。逐篇注释与译文按卷分批录入，现已录入 ${(idx && idx.meta && idx.meta.done) || 0} 篇，连同篇旨评析与本体关系，点“进入精读页”即可查看。</p>
        <div class="reader">
          <div class="reader-nav" id="rnav"></div>
          <div class="reader-main">
            <h3 id="rTitle"></h3><div class="src" id="rSrc"></div>
            <div class="reader-tools">
              <button class="btn" data-v="qq" aria-pressed="true">简体 · 通行本</button>
              <button class="btn" data-v="gw" aria-pressed="false">繁体 · 古腾堡本</button>
              <a class="btn" id="rLink" href="essay.html?id=1">进入精读页</a>
            </div>
            <div class="txt" id="rBody"></div>
          </div>
        </div>
      </section>`);
    let cur = 1, ver = 'qq';
    $('#rnav').innerHTML = V.map((v) => `<div style="padding:6px 8px;color:#8a8072;font-size:12px;letter-spacing:.1em">${esc(v.name)}　${esc(v.category)}</div>` +
      E.filter((e) => e.v === v.id).map((e) => `<button data-id="${e.id}">${esc(e.t)}</button>`).join('')).join('');
    const show = () => {
      const e = E.find((x) => x.id === cur); const t = TX[String(cur)] || {};
      $('#rTitle').textContent = e.t; $('#rSrc').textContent = (t.src || '') + '　·　' + (ver === 'qq' ? '简体通行本' : '繁体古腾堡本');
      $('#rBody').innerHTML = (t[ver] || '').split('\n').map((p) => `<p>${esc(p)}</p>`).join('');
      $('#rLink').href = 'essay.html?id=' + cur;
      $$('#rnav button').forEach((b) => b.classList.toggle('active', String(cur) === b.dataset.id));
    };
    $('#rnav').addEventListener('click', (ev) => { const b = ev.target.closest('button[data-id]'); if (!b) return; cur = Number(b.dataset.id); show(); window.scrollTo(0, 0); });
    $$('.reader-main button[data-v]').forEach((b) => b.addEventListener('click', () => { ver = b.dataset.v; $$('.reader-main button[data-v]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); show(); }));
    show();
  }

  /* ================= 关于 ================= */
  function about() {
    mount(`
      ${sec('关于本站', 'About')}
        <div class="card"><h3>数据来源与版权</h3>
          <p>《古文观止》正文属公版。本站简体正文以通行本（现代标点）为底本，繁体正文取自 Project Gutenberg 公版电子书（#25225）；注释、译文与篇旨评析为本站自撰，不取用任何现代整理本的注释译文原文。</p></div>
        <div class="card" style="margin-top:14px"><h3>影印与识文</h3>
          <p>刻本影印区所收影像取自公藏机构公开资源：国家图书馆·中华古籍资源库藏《重校古文观止善本》六卷书影六幅、中华典藏所示清光绪二十八年善成堂刊本封面，以及自台湾华文电子书库整本取回的《古文观止》民国二十三年新文化书社七版言文对照本（存第三册，全册 214 页）。识文系对影像所作图像识别（VLM-OCR）整理稿，仅供比对，遇阙讹请以原书影像为准。</p></div>
        <div class="card" style="margin-top:14px"><h3>技术</h3>
          <p>纯静态多页站，内容全部外置于 <code>data/*.json</code>，由 <code>assets/js/app.js</code> 按需读取渲染；图表使用 ECharts，落于 <code>assets/js/echarts.min.js</code>。可直接托管于 GitHub Pages。</p></div>
        <div class="card" style="margin-top:14px"><h3>体例参考</h3>
          <p>参照 yejinlei 数字园林“一册一山河”体例：多页面骨架 + 数据层 + 渲染内核，页面不写内容。</p></div>
      </section>`);
  }

  async function boot() {
    SITE = await J('site.json');
    await buildNav();
    [E, V, A, S, G, ER, ED, ON, REL, VERS, VAR] = await Promise.all([
      J('essays.json'), J('volumes.json'), J('authors.json'), J('sources.json'),
      J('genres.json'), J('eras.json'), J('editions.json'), J('ontology.json'),
      J('relations.json').catch(() => ({ edges: [] })), J('versions.json').catch(() => []),
      J('variants/index.json').catch(() => ({ items: [], stats: {} }))
    ]);
    const views = { home, ontology, graph, volumes, essays, essay, authors, sources, topics, commentary, research: commentary, editions, facsimile, read, about };
    await (views[PAGE] || home)();
    buildSubnav();
  }
  boot().catch((err) => mount(`<div class="card"><h3>数据加载失败</h3><p>${esc(err.message)}。请通过本地服务器访问（如 <code>python3 -m http.server</code>），不要直接双击打开 HTML 文件。</p></div>`));
})();
