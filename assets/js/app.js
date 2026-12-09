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

  /* ===== 注疏：类型分四组配色，原文夹注 ===== */
  const KGRP = {
    字音: '字词', 字义: '字词', 通假: '字词', 校勘: '字词',
    名物: '名物', 地名: '名物', 人物: '名物', 官制: '名物',
    典章: '典章', 典故: '典章', 史事: '典章', 文体: '典章', 句法: '句法'
  };
  const KCOL = { 字词: '#a8322d', 名物: '#2c4a6e', 典章: '#a97a25', 句法: '#4a6741' };
  const KTYPES = ['字义', '字音', '通假', '校勘', '名物', '地名', '人物', '官制', '典章', '典故', '史事', '文体', '句法'];
  const kcol = (k) => KCOL[KGRP[k] || '字词'];
  const noteItem = (n, i) =>
    `<div class="gl-item" id="gln-${i}" data-i="${i}" data-k="${esc(n.k || '字义')}" data-s="${esc((((n.t || '') + ' ' + (n.g || ''))).toLowerCase())}">`
    + (n.t ? `<span class="gl-t">${esc(n.t)}</span>` : '')
    + `<span class="gl-k" style="background:${kcol(n.k)}">${esc(n.k || '字义')}</span>`
    + `<span class="gl-g">${esc(n.g || '')}</span></div>`;
  /* 把原文中出现的注疏词条裹成可点按的夹注：最长优先、每条只标首见 */
  function glossify(text, notes) {
    const cand = (notes || []).map((n, i) => ({ t: (n && n.t) || '', i })).filter((c) => c.t)
      .sort((a, b) => b.t.length - a.t.length);
    const used = new Set();
    let out = '', buf = '', pos = 0;
    while (pos < text.length) {
      let hit = null;
      for (const c of cand) {
        if (used.has(c.i)) continue;
        if (text.startsWith(c.t, pos)) { hit = c; break; }
      }
      if (hit) {
        out += esc(buf); buf = '';
        out += '<span class="gl" data-i="' + hit.i + '">' + esc(hit.t) + '</span>';
        used.add(hit.i); pos += hit.t.length;
      } else { buf += text[pos]; pos += 1; }
    }
    return out + esc(buf);
  }

  let SITE, E, V, A, S, G, ER, ED, ON, REL, TX, VERS, VAR, ENT;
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
             ['简体字数', (st.chars / 10000).toFixed(1) + '万'], ['人物', st.characters], ['地点', st.places], ['评点家', st.commentators], ['主题', st.themes], ['精读已录', (st.reader_essays || 0) + ' 篇'], ['注疏', (st.reader_notes || 0) + ' 条'], ['影印入口', st.facsimiles]]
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
      ${sec('四、人物轴与地点轴：逐篇标引的实例', 'Characters & Places')}
        <p class="section-note">人物与地点是七轴中的两轴实例层。全库自 222 篇正文逐篇标引人物 <b>${ENT ? ENT.meta.persons : 0}</b> 条（去重 ${ENT ? ENT.meta.person_terms : 0} 位）、地点 <b>${ENT ? ENT.meta.places : 0}</b> 条（去重 ${ENT ? ENT.meta.place_terms : 0} 处）；凡收录者，其名或别名必见于本篇原文，用字亦以本篇原文为准。悬停可见出现篇数。</p>
        <div class="grid g2">
          <div class="card"><h3>人物 · 出现最多<span class="tag">Character</span></h3><div class="chips">${((ENT && ENT.persons) || []).slice(0, 24).map((p) => `<span class="chip" title="见于 ${p.c} 篇">${esc(p.n)} · ${p.c}</span>`).join('') || '<span class="rd-loading">实例待载。</span>'}</div></div>
          <div class="card"><h3>地点 · 出现最多<span class="tag">Place</span></h3><div class="chips">${((ENT && ENT.places) || []).slice(0, 24).map((p) => `<span class="chip" title="见于 ${p.c} 篇">${esc(p.n)} · ${p.c}</span>`).join('') || '<span class="rd-loading">实例待载。</span>'}</div></div>
        </div>
        <p class="section-note" style="margin-top:12px">三元组：<code>gggz:Person_孔子 gggz:appearsIn gggz:Essay_74</code>；<code>gggz:Place_秦 gggz:appearsIn gggz:Essay_59</code>。完整实例见<a href="graph.html">本体图谱</a>的「人物为中心」「地点为中心」视图。</p>
      ${sec('五、对象属性：实体间的关系', 'Object Properties')}
        <div class="tbl-wrap"><table class="data-table"><thead><tr><th>属性</th><th>域 → 值域</th><th>层</th><th>取值</th></tr></thead><tbody>
          ${ON.objectProperties.map((p) => `<tr><td>${esc(p.name)}</td><td><code>${esc(p.dom)} → ${esc(p.range)}</code></td><td>${esc(p.layer)}</td><td>${p.items.map(esc).join('、')}</td></tr>`).join('')}
        </tbody></table></div>
      ${sec('六、数据属性与受控词表', 'Datatype Properties & Vocabularies')}
        <div class="grid g4">
          ${ON.datatypeProperties.map((p) => `<div class="card"><h3>${esc(p.name)}<span class="tag">${esc(p.en)}</span></h3><p><code>${esc(p.dom)} → ${esc(p.range)}</code></p></div>`).join('')}
        </div>
        <div class="grid g3" style="margin-top:16px">
          ${Object.entries(ON.vocabularies).map(([k, v]) => `<div class="card"><h3>${esc(v.label)}</h3><p>${esc(v.desc)}</p>
            <div class="chips">${v.terms.map((t) => `<span class="chip"${t.color ? ` style="border-color:${t.color};color:${t.color}"` : ''}>${esc(t.label)}</span>`).join('')}</div></div>`).join('')}
        </div>
      ${sec('七、三元组示例', 'Triples')}
        <div class="tbl-wrap"><table class="data-table"><thead><tr><th>主语</th><th>谓语</th><th>宾语</th><th>轴</th><th>说明</th></tr></thead><tbody>
          ${ON.triples.map((t) => `<tr><td><b>${esc(t.s)}</b></td><td>${esc(t.p)}</td><td>${esc(t.o)}</td><td>${esc(t.axis)}</td><td>${esc(t.note || '')}</td></tr>`).join('')}
        </tbody></table></div>
      </section>`);
  }

  /* ================= 知识图谱 ================= */
  function graph() {
    mount(`
      ${sec('选本知识图谱', 'Knowledge Graph')}
        <p class="section-note">节点为实体（作者、典籍、时代、卷、文体，以及逐篇标引的人物与地点），边为关系（作者著篇、篇出典籍、篇属时代与文体、人物与地点见于某篇）。可拖拽、缩放，点击节点高亮其邻接关系。切换视图可改换图谱的聚焦维度。</p>
        <div class="reader-tools" id="gTools">
          <button class="btn" data-mode="axis" aria-pressed="true">维度总览</button>
          <button class="btn" data-mode="author" aria-pressed="false">作者为中心</button>
          <button class="btn" data-mode="source" aria-pressed="false">典籍为中心</button>
          <button class="btn" data-mode="era" aria-pressed="false">时代为中心</button>
          <button class="btn" data-mode="person" aria-pressed="false">人物为中心</button>
          <button class="btn" data-mode="place" aria-pressed="false">地点为中心</button>
        </div>
        ${chartBox('chGraph', 620)}
        <div id="detail"><div class="empty">点击图中节点查看实体详情。</div></div>
      </section>`);
    let chart = null;
    const NODE_COLOR = { Author: '#a8322d', Source: '#2c4a6e', Era: '#4a6741', Volume: '#c1913c', Genre: '#7c5a8c', Character: '#8c4a6e', Place: '#2b6d66', Essay: '#8a8478' };
    const NODE_SIZE = { Era: 34, Source: 24, Author: 20, Volume: 18, Genre: 16, Character: 18, Place: 18, Essay: 11 };
    // 人物 / 地点为中心的二分图：实体 — 见于何篇
    function buildEnt(mode) {
      const nodes = [], links = [], seen = new Set();
      const key = mode === 'person' ? 'persons' : 'places';
      const cat = mode === 'person' ? 'Character' : 'Place';
      const EM = byId(E);
      const top = ((ENT && ENT[key]) || []).slice(0, 28);
      const add = (id, name, c, size) => { if (seen.has(id)) return; seen.add(id);
        nodes.push({ id, name, category: c, symbolSize: size, label: { show: true, fontSize: 11 } }); };
      const link = (s, t, v) => { if (seen.has(s) && seen.has(t)) links.push({ source: s, target: t, value: v }); };
      top.forEach((o) => {
        add('ent:' + o.n, o.n, cat, 12 + Math.min(22, o.c * 2.2));
        o.e.slice(0, 8).forEach((eid) => {
          const e = EM[eid]; if (!e) return;
          add('ess:' + eid, e.t, 'Essay', 10);
          link('ent:' + o.n, 'ess:' + eid, o.n + ' · ' + e.t);
        });
      });
      return { nodes, links };
    }
    function build(mode) {
      if (mode === 'person' || mode === 'place') return buildEnt(mode);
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
      const cats = Object.keys(NODE_COLOR).filter((k) => d.nodes.some((n) => n.category === k));
      chart = mkChart('chGraph', {
        tooltip: { formatter: (p) => (p.dataType === 'edge' ? esc(p.data.value || '') : esc(p.data.name)) },
        legend: { data: cats, bottom: 0, textStyle: { color: '#5b5348' } },
        series: [{
          type: 'graph', layout: 'force', roam: true, draggable: true,
          categories: cats.map((k) => ({ name: k, itemStyle: { color: NODE_COLOR[k] } })),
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
        if (cat === 'ess') {
          const e = byId(E)[id];
          if (e) box.innerHTML = `<p><b>${esc(e.t)}</b>　<span class="chip">篇</span></p><p><a href="read.html?id=${e.id}">进入全文阅读</a>　<a href="essay.html?id=${e.id}">逐篇精读</a></p>`;
          return;
        }
        if (cat === 'ent') {
          const key = mode === 'person' ? 'persons' : 'places';
          const o = ((ENT && ENT[key]) || []).find((x) => x.n === id);
          if (o) box.innerHTML = `<p><b>${esc(o.n)}</b>　<span class="chip">${mode === 'person' ? '人物' : '地点'} · 见于 ${o.c} 篇</span></p><p>`
            + o.e.map((eid) => `<a href="read.html?id=${eid}">${esc((byId(E)[eid] || {}).t || eid)}</a>`).join('、') + '</p>';
          return;
        }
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
    $('#rd').innerHTML = `${sec('注疏 · 译文', 'Gloss & Translation')}
      ${rd && rd.notes ? `<div class="card"><h3>注疏<span class="tag">${rd.notes.length} 条</span></h3>
          <div class="gl-list" style="margin-top:14px">${rd.notes.map((n, i) => noteItem(n, i)).join('')}</div></div>
        <div class="card" style="margin-top:14px"><h3>白话译文</h3>
          ${(rd.translation || []).map((p) => `<p style="text-indent:2em">${esc(p)}</p>`).join('') || '<p class="section-note">译文待补。</p>'}</div>
        ${rd.appreciation && rd.appreciation.length ? `<div class="card" style="margin-top:14px"><h3>篇旨与评析</h3>
          ${rd.appreciation.map((p) => `<p style="text-indent:2em">${esc(p)}</p>`).join('')}</div>` : ''}`
      : `<p class="section-note">本篇的注疏与译文正在分批录入；目前已可读白文，并在页末给出该篇的本体关系三元组。</p>`}`;
    $('#rel').innerHTML = `${sec('本体关系', 'Relations')}
      <div class="grid g4">
        <div class="card"><h3>作者</h3><p>${esc(AN[e.a] ? AN[e.a].name : '')}（${esc(AN[e.a] ? AN[e.a].dynasty : '')}）</p></div>
        <div class="card"><h3>典籍出处</h3><p>${esc(SN[e.s] ? SN[e.s].name : '')}</p></div>
        <div class="card"><h3>文体</h3><p>${esc(GN[e.g] ? GN[e.g].name : '')}</p></div>
        <div class="card"><h3>卷次 · 时代</h3><p>${esc(VN[e.v] ? VN[e.v].name : '')} · ${esc(EN[e.e] ? EN[e.e].name : '')}</p></div>
      </div>
      <p class="section-note" style="margin-top:12px">三元组：<code>gggz:Essay_${e.id} gggz:derivesFrom gggz:${e.s}</code>；<code>gggz:Essay_${e.id} gggz:hasGenre gggz:${e.g}</code>。逐篇注疏与译文见本页上方，也可在<a href="read.html?id=${e.id}">全文阅读</a>中与白文对读，篇旨归入<a href="topics.html">主题分析</a>。</p>`;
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

  /* ================= 专题深研 ================= */
  async function topics() {
    const tp = await J('topics.json').catch(() => null);
    if (!tp) { mount(`<p class="empty">专题数据尚未录入。</p>`); return; }
    const QT = await J('quotes.json').catch(() => null);
    const AN = byId(A);
    const link = (t) => { const e = E.find((x) => x.t === t); return e ? `<a class="chip" href="essay.html?id=${e.id}">${esc(e.t)}</a>` : `<span class="chip">${esc(t)}</span>`; };
    const cap = (note) => note ? `<p class="viz-cap">${esc(note)}</p>` : '';
    const toc = tp.topics.map((t) => `<a class="chip" href="#tp-${t.id}">${esc(t.no)} ${esc(t.title)}</a>`).join('');
    mount(`
      ${sec('专题深研', 'Deep Dives')}
        <p class="section-note">${esc(tp.meta.note)}</p>
        <div class="chips topic-toc">${toc}</div>
        <div id="tpWrap"></div>
      </section>`);
    $('#tpWrap').innerHTML = tp.topics.map((t) => `
      <article class="topic" id="tp-${t.id}">
        <header class="topic-head">
          <span class="topic-no">${esc(t.no)}</span>
          <div class="topic-hd"><h3 class="topic-title">${esc(t.title)}</h3><p class="topic-sub">${esc(t.subtitle)}</p></div>
        </header>
        <p class="topic-hook">${esc(t.hook)}</p>
        <div class="topic-lead">${t.lead.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
        <div class="topic-viz" id="viz-${t.id}"></div>
        <div class="topic-findings">${(t.findings || []).map((f) => `<div class="finding"><div class="fk">${esc(f.k)}</div><div class="fv">${esc(f.v)}</div></div>`).join('')}</div>
        ${t.essays && t.essays.length ? `<div class="topic-essays"><span class="lbl">相关篇目</span>${t.essays.map(link).join('')}</div>` : ''}
      </article>`).join('');

    // 壹 时代纵轴
    (function () {
      const t = tp.topics.find((x) => x.id === 'era'); const box = $('#viz-era'); if (!box) return;
      const rows = ER.map((er) => ({ n: er.name, v: E.filter((e) => e.e === er.id).length }));
      box.innerHTML = cap(t.viz.note) + `<div class="chart"><div id="cEra" style="height:300px"></div></div>`;
      mkChart('cEra', {
        grid: { left: 56, right: 54, top: 14, bottom: 28 }, tooltip: { trigger: 'axis' },
        xAxis: { type: 'value', splitLine: { lineStyle: { color: '#e6ddcd' } } },
        yAxis: { type: 'category', data: rows.map((x) => x.n), axisLabel: { color: '#5b5348' } },
        series: [{ type: 'bar', data: rows.map((x) => x.v), itemStyle: { color: '#a8322d', borderRadius: [0, 3, 3, 0] }, barWidth: '54%', label: { show: true, position: 'right', color: '#5b5348' } }]
      });
    })();

    // 贰 文体 × 时代 热力
    (function () {
      const t = tp.topics.find((x) => x.id === 'genre'); const box = $('#viz-genre'); if (!box) return;
      const eras = ER;
      const gs = G.slice().sort((a, b) => E.filter((e) => e.g === b.id).length - E.filter((e) => e.g === a.id).length);
      const data = [];
      gs.forEach((g, gi) => eras.forEach((er, ei) => { data.push([ei, gi, E.filter((e) => e.g === g.id && e.e === er.id).length]); }));
      const max = Math.max.apply(null, data.map((d) => d[2]));
      box.innerHTML = cap(t.viz.note) + `<div class="chart"><div id="cHeat" style="height:${Math.max(360, gs.length * 22 + 96)}px"></div></div>`;
      mkChart('cHeat', {
        tooltip: { position: 'top', formatter: (p) => gs[p.value[1]].name + ' · ' + eras[p.value[0]].name + '<br>' + p.value[2] + ' 篇' },
        grid: { left: 82, right: 24, top: 14, bottom: 68 },
        xAxis: { type: 'category', data: eras.map((e) => e.name), splitArea: { show: true }, axisLabel: { color: '#5b5348' } },
        yAxis: { type: 'category', data: gs.map((g) => g.name), splitArea: { show: true }, axisLabel: { color: '#5b5348' } },
        visualMap: { min: 0, max: max, calculable: true, orient: 'horizontal', left: 'center', bottom: 6, inRange: { color: ['#f7f2e8', '#e7c9b5', '#cf8a6f', '#a8322d'] } },
        series: [{ type: 'heatmap', data: data, label: { show: true, fontSize: 10, color: '#3a352d' }, emphasis: { itemStyle: { shadowBlur: 6, shadowColor: 'rgba(0,0,0,.3)' } } }]
      });
    })();

    // 叁 作者关系网
    (function () {
      const t = tp.topics.find((x) => x.id === 'net'); const box = $('#viz-net'); if (!box) return;
      const base = ['属卷', '作者', '出自', '时代', '文体'];
      const extra = (REL.edges || []).filter((e) => e.length >= 3 && base.indexOf(e[2]) < 0);
      const links = extra.map((e) => ({ source: e[0], target: e[1], value: e[2] }));
      const names = []; const seen = {}; const deg = {};
      links.forEach((l) => { [l.source, l.target].forEach((n) => { if (!seen[n]) { seen[n] = 1; names.push(n); } deg[n] = (deg[n] || 0) + 1; }); });
      const nodes = names.map((n) => ({ name: n, symbolSize: 16 + (deg[n] || 1) * 7, label: { show: true, fontSize: 12 } }));
      box.innerHTML = cap(t.viz.note) + `<div class="chart"><div id="cNet" style="height:480px"></div></div>`;
      mkChart('cNet', {
        tooltip: { formatter: (p) => (p.dataType === 'edge' ? String(p.data.value) : String(p.data.name)) },
        series: [{
          type: 'graph', layout: 'force', roam: true, draggable: true,
          force: { repulsion: 460, edgeLength: [70, 150], gravity: 0.08 },
          label: { color: '#3a352d' }, lineStyle: { color: '#c9bfa8', width: 1.4, curveness: 0.06 },
          edgeLabel: { show: true, fontSize: 10, color: '#8a5a44', formatter: (p) => p.data.value || '' },
          emphasis: { focus: 'adjacency' },
          data: nodes, links: links
        }]
      });
    })();

    // 肆 作者篇数榜
    (function () {
      const t = tp.topics.find((x) => x.id === 'rank'); const box = $('#viz-rank'); if (!box) return;
      const c = {}; E.forEach((e) => { c[e.a] = (c[e.a] || 0) + 1; });
      const top = Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 20).map((id) => ({ n: AN[id] ? AN[id].name : id, v: c[id] }));
      top.reverse();
      box.innerHTML = cap(t.viz.note) + `<div class="chart"><div id="cRank" style="height:500px"></div></div>`;
      mkChart('cRank', {
        grid: { left: 82, right: 50, top: 12, bottom: 26 }, tooltip: { trigger: 'axis' },
        xAxis: { type: 'value', splitLine: { lineStyle: { color: '#e6ddcd' } } },
        yAxis: { type: 'category', data: top.map((x) => x.n), axisLabel: { color: '#5b5348' } },
        series: [{ type: 'bar', data: top.map((x) => x.v), itemStyle: { color: '#2c4a6e', borderRadius: [0, 3, 3, 0] }, barWidth: '58%', label: { show: true, position: 'right', color: '#5b5348' } }]
      });
    })();

    // 伍 谏诤时间线（HTML）
    (function () {
      const t = tp.topics.find((x) => x.id === 'remonstrance'); const box = $('#viz-remonstrance'); if (!box) return;
      const FLOW = [
        ['石碏谏宠州吁', '直谏 · 谏子之宠'],
        ['臧僖伯谏观鱼', '以礼规谏'],
        ['宫之奇谏假道', '设喻 · 唇亡齿寒'],
        ['召公谏厉王止谤', '借喻 · 防民之口'],
        ['邹忌讽齐王纳谏', '设喻 · 以家事喻国事'],
        ['触龙说赵太后', '迂回 · 以情动人'],
        ['谏太宗十思疏', '条陈 · 载舟覆舟'],
        ['谏院题名记', '借题发挥 · 讽谏']
      ];
      box.innerHTML = cap(t.viz.note) + `<div class="tl-flow">${FLOW.map((row, i) => {
        const e = E.find((x) => x.t === row[0]);
        return `<div class="flow-item"><span class="flow-i">${String(i + 1).padStart(2, '0')}</span><div class="flow-b"><a href="essay.html?id=${e ? e.id : ''}" class="flow-t">${esc(row[0])}</a><span class="flow-w">${esc(row[1])}</span></div></div>`;
      }).join('')}</div>`;
    })();

    // 陆 名句墙（HTML）
    (function () {
      const t = tp.topics.find((x) => x.id === 'quote'); const box = $('#viz-quote'); if (!box) return;
      if (!QT) { box.innerHTML = `<p class="empty">名句数据未加载。</p>`; return; }
      const groups = {}; QT.quotes.forEach((q) => { (groups[q.era] = groups[q.era] || []).push(q); });
      const eras = ER.map((e) => e.name).filter((n) => groups[n]);
      box.innerHTML = cap(t.viz.note) + eras.map((er) => `
        <div class="qgroup"><h4 class="qera">${esc(er)}</h4>
        <div class="qgrid">${groups[er].map((q) => `<div class="qcard"><div class="qq">${esc(q.q)}</div><div class="qmeta"><a href="essay.html?id=${q.e}">${esc(q.t)}</a> · ${esc(q.a)}</div><div class="qnote">${esc(q.note || '')}</div></div>`).join('')}</div></div>`).join('');
    })();

    // 柒 异文对照（HTML，按篇懒加载）
    (async function () {
      const t = tp.topics.find((x) => x.id === 'variant'); const box = $('#viz-variant'); if (!box) return;
      if (!VAR || !VAR.items) { box.innerHTML = `<p class="empty">异文数据未加载。</p>`; return; }
      box.innerHTML = cap(t.viz.note) + `<div id="varPick" class="empty">异文数据加载中…</div>`;
      const picks = VAR.items.slice().sort((a, b) => b.diff_count - a.diff_count).slice(0, 4);
      const datas = [];
      for (let i = 0; i < picks.length; i++) {
        const f = 'variants/' + String(picks[i].id).padStart(3, '0') + '.json';
        const d = await J(f).catch(() => null); if (d) datas.push(d);
      }
      const host = $('#varPick'); if (!host) return;
      host.className = '';
      host.innerHTML = datas.map((d) => `
        <div class="vblock"><h4 class="vtitle">${esc(d.title)}<span class="vtip">${d.diff_count} 处异文</span></h4>
        <div class="tbl-wrap"><table class="data-table vb"><thead><tr><th>通行本</th><th>古本</th><th>上下文</th></tr></thead><tbody>
        ${d.diffs.slice(0, 20).map((x) => `<tr><td class="vq">${esc(x.qq)}</td><td class="vg">${esc(x.gw)}</td><td class="vc">…${esc(x.ctx)}…</td></tr>`).join('')}
        </tbody></table></div></div>`).join('');
    })();

    // 捌 版本时间线（HTML）
    (function () {
      const t = tp.topics.find((x) => x.id === 'edition'); const box = $('#viz-edition'); if (!box) return;
      box.innerHTML = cap(t.viz.note) + `<div class="timeline">${ED.map((e) => `<div class="tl-item"><div class="era">${esc(e.year)}</div><div class="nm">${esc(e.name)}</div><div class="nt">${esc(e.system)}${e.note ? '　·　' + esc(e.note) : ''}</div></div>`).join('')}</div>`;
    })();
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

  /* ================= 学术研究（总览） ================= */
  async function research() {
    const cm = await J('commentary.json').catch(() => null);
    const st = SITE.stats || {};
    const tracks = [
      ['评点研究', 'commentary.html', '《古文观止》本是一部评注本，二吴夹批旁批、篇末总评与正文同为一书之体，欲究选本的批评用心，须先理清这副文本。', ['二吴评语体例', '八位评点家', '三则评语示例']],
      ['版本谱系', 'editions.html', '自康熙三十四年吴兴祚序本以下，文富堂与映雪堂两支并行，后人改笔与传刻之讹，须以版本为据方能判明。', ['八种版本', '2418 处异文', '公藏影像入口']],
      ['专题深研', 'topics.html', '把 222 篇放回时代、文体、作者、名句诸轴作量化观察，看这部选本如何从二百余年的文本里取舍。', ['八大专题', '时代纵轴', '关系网与名句墙']],
      ['关于本站', 'about.html', '交代数据来源、公版边界与体例参照，含本站自撰材料与公版材料的划分说明。', ['数据来源与版权', '影印与识文', '技术实现']],
    ];
    const ideas = [
      ['选本即批评', '选文本身即是一种批评。二吴自述“遍采名家旧注，参以己私”，其去取与圈点，须与评语合观，方能见其标举何体、贬抑何风。'],
      ['版本即证据', '正文异文不作正误之判，先作版本之归。简体通行本与繁体旧本逐篇对校，凡改笔、讹字、增删皆落于篇，供复核而非定谳。'],
      ['数据即论证', '诸轴数据由篇目逐条标引而来，凡统计皆有篇可指。可复核是取信的前提，故本站每一数字都能回到具体篇目。'],
    ];
    mount(`
      ${sec('学术研究', 'Research')}
        <p class="section-note">本站把《古文观止》全帙视作一份可复核的语料：十二卷为经，时代为纬，作者、典籍、文体、主题诸轴为目，逐篇标注并外置为数据。此页列出四条研究进路及其入口，具体材料分见各页。</p>
        <div class="grid g2">${tracks.map((t) => `<a class="card" href="${esc(t[1])}"><h3>${esc(t[0])}<span class="tag">进路</span></h3><p>${esc(t[2])}</p><div class="chips">${t[3].map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div></a>`).join('')}</div>
      </section>
      ${sec('三条读法', 'Approaches')}
        <div class="grid g3">${ideas.map((x) => `<div class="card"><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></div>`).join('')}</div>
      </section>
      ${sec('语料规模', 'Corpus')}
        <p class="section-note">下列各项均可逐条回溯到篇目，注疏、译文与篇旨评析为本站自撰，正文取公版文本。</p>
        <div class="grid g4">
          <div class="card"><h3>${st.volumes || 0}<span class="tag">卷</span></h3><p>全帙十二卷，自《左传》至明末。</p></div>
          <div class="card"><h3>${st.essays || 0}<span class="tag">篇</span></h3><p>逐篇精读页，含原文、注疏、译文与篇旨。</p></div>
          <div class="card"><h3>${st.reader_notes || 0}<span class="tag">条注疏</span></h3><p>分 ${st.gloss_types || 0} 类，涉 ${st.gloss_terms || 0} 个词条。</p></div>
          <div class="card"><h3>${st.variants_diff || 0}<span class="tag">处异文</span></h3><p>简体通行本与繁体旧本逐篇对校所得。</p></div>
        </div>
      </section>
      ${sec('以序例为证', 'Testimony')}
        <p class="section-note">选本的性质，二吴与序者已自言之。以下引文随本公版，可作“选本即批评”一说的内证。</p>
        <div class="grid g2">
          <div class="card"><h3>吴兴祚《古文观止序》<span class="tag">康熙三十四年</span></h3><p class="quote">选简而该，评注详而不繁，其审音、辨字无不精切而确当。</p></div>
          <div class="card"><h3>二吴《例言》</h3><p class="quote">遍采名家旧注，参以己私。</p></div>
        </div>
        ${cm && cm.meta ? `<div class="notice">评点体例与八位评点家的分述见<a href="commentary.html">评点研究</a>；本页引文所据文献：${(cm.meta.sources || []).map((s) => esc(s)).join('　·　')}。</div>` : ''}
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
    const TIDX = await J('text/index.json');          // 17KB 轻量定位/检索索引
    const RIDX = await J('reader/index.json').catch(() => null);
    const items = TIDX.items;
    const amap = Object.fromEntries(items.map((o) => [o.id, o]));
    const Q = new URLSearchParams(location.search);
    const openLayers = (Q.get('open') || '').split(',').map((s) => s.trim());
    const state = {
      id: parseInt(Q.get('id'), 10) || 1,
      mode: ['jian', 'fan', 'baihua', 'dual'].indexOf(Q.get('mode')) >= 0 ? Q.get('mode') : 'dual',
      notes: openLayers.indexOf('notes') >= 0, appr: openLayers.indexOf('appr') >= 0,
      varr: openLayers.indexOf('varr') >= 0, rel: openLayers.indexOf('rel') >= 0,
      vol: null, kw: ''
    };
    let curNotes = [];       // 当前篇注疏（供夹注点按调用）
    state.id = Math.min(items.length, Math.max(1, state.id));
    const volCache = {};
    const rdCache = {};
    const getVol = async (n) => { if (!volCache[n]) volCache[n] = await J('text/vol' + String(n).padStart(2, '0') + '.json'); return volCache[n]; };
    const volNoOf = (id) => { const o = amap[id]; const i = V.findIndex((v) => v.id === o.v); return i + 1; };
    const getReader = async (id) => { const k = String(id).padStart(3, '0'); if (!rdCache[k]) rdCache[k] = await J('reader/' + k + '.json').catch(() => null); return rdCache[k]; };

    const volItems = (vid) => items.filter((o) => o.v === vid);
    const chapOpts = V.map((v) =>
      `<optgroup label="${esc(v.name + ' · ' + v.category)}">` +
      volItems(v.id).map((o) => `<option value="${o.id}">${String(o.id).padStart(3, '0')}　${esc(o.t)}</option>`).join('') +
      `</optgroup>`).join('');
    const tab = (mode, label) => `<button class="rd-tab" data-mode="${mode}">${esc(label)}</button>`;

    mount(`
      ${sec('版本阅读', 'Reader')}
      <p class="section-note">十二卷 222 篇分层阅读：正文可在简体、繁体、白话、简白对照间切换。原文中带细点的字词即注疏词条，鼠标悬停出释义，点按即跳到该篇注疏条目。全书注疏 ${esc(String((SITE && SITE.stats && SITE.stats.reader_notes) || 5884))} 条，按字词、名物、典章、句法四类分色，可逐篇检索与筛选；另有篇旨评析、简繁异文校勘与本体关系。正文按卷外置于 <code>data/text/</code>，注疏与译文外置于 <code>data/reader/</code>，注疏索引外置于 <code>data/gloss/</code>，全部按需读取。</p>

      <div class="card rd-layers">
        <div class="rd-line">
          <span class="rd-grp">正文（单选）</span>
          <div class="rd-tabs" id="rd-modes">
            ${tab('jian', '简体')}${tab('fan', '繁体')}${tab('baihua', '白话')}${tab('dual', '简白对照')}
          </div>
        </div>
        <div class="rd-line">
          <span class="rd-grp study">学习层 · 面向初学者</span>
          <div class="rd-tabs">
            <button class="rd-tab" data-layer="notes">注疏</button>
            <button class="rd-tab" data-layer="appr">篇旨评析</button>
          </div>
        </div>
        <div class="rd-line">
          <span class="rd-grp research">研究层 · 面向研究者</span>
          <div class="rd-tabs">
            <button class="rd-tab" data-layer="varr">简繁异文校勘</button>
            <button class="rd-tab" data-layer="rel">本体关系</button>
            <button class="rd-tab" disabled title="二吴评点库建设中，敬请期待">二吴夹批眉批</button>
            <button class="rd-tab" disabled title="历代汇评建设中，敬请期待">历代汇评</button>
          </div>
        </div>
      </div>

      <div class="card rd-find">
        <div class="rd-findrow">
          <div class="rd-search"><input id="rd-kw" type="search" placeholder="全书检索：篇名 / 作者 / 出处 / 正文 / 注疏"></div>
          <label class="rd-jump">全书书目：
            <select id="rd-jump"><option value="">— 选择卷·篇，直接跳转 —</option>${chapOpts}</select>
          </label>
        </div>
        <div class="rd-result" id="rd-result"></div>
        <div class="rd-result-list" id="rd-hits" style="display:none"></div>
        <div class="rd-vols" id="rd-vols">
          ${V.map((v) => `<button class="rd-vol" data-v="${esc(v.id)}">${esc(v.name)}<small> ${v.category}</small>（${volItems(v.id).length}）</button>`).join('')}
        </div>
      </div>

      <div class="card rd-body">
        <div class="rd-navrow">
          <button id="rd-prev">‹ 上一篇</button>
          <span class="rd-pos" id="rd-pos"></span>
          <span style="display:flex;gap:8px">
            <button id="rd-next">下一篇 ›</button>
          </span>
        </div>
        <div class="rd-title" id="rd-title"></div>
        <div class="rd-src" id="rd-src"></div>
        <div id="rd-content"><div class="rd-loading">正在读取正文…</div></div>
      </div>
      </section>`);

    const paras = (s) => String(s || '').split('\n').map((p) => p.trim()).filter(Boolean)
      .map((p) => `<p class="rd-p">${esc(p)}</p>`).join('');

    async function getTextItem(id) {
      const n = volNoOf(id);
      const vol = await getVol(n);
      return vol.items.find((o) => o.id === id);
    }

    // 正文命中检索：懒加载全部 12 卷并缓存
    let fullPromise = null;
    const loadAll = () => {
      if (!fullPromise) fullPromise = Promise.all(V.map((_, i) => getVol(i + 1)));
      return fullPromise;
    };
    // 注疏检索：按卷懒加载注疏索引
    let glossPromise = null;
    const loadGlossAll = () => {
      if (!glossPromise) glossPromise = Promise.all(V.map((_, i) => J('gloss/vol' + String(i + 1).padStart(2, '0') + '.json')));
      return glossPromise;
    };

    async function render() {
      const meta = amap[state.id];
      $('#rd-title').textContent = meta.t;
      $('#rd-src').textContent = `${meta.src || ''}　·　${meta.a || ''}`;
      $('#rd-pos').textContent = `第 ${state.id} / ${items.length} 篇`;
      $('#rd-jump').value = String(state.id);
      $$('#rd-modes .rd-tab').forEach((b) => b.classList.toggle('on', b.dataset.mode === state.mode));
      $$('.rd-tab[data-layer]').forEach((b) => {
        const L = b.dataset.layer;
        b.classList.toggle('on', !!state[L]);
      });
      $('#rd-vols').querySelectorAll('.rd-vol').forEach((b) =>
        b.classList.toggle('on', state.vol && volItems(b.dataset.v).some((o) => o.id === state.id)));

      const it = await getTextItem(state.id);
      const rd = await getReader(state.id);
      curNotes = (rd && rd.notes) || [];
      const parasG = (s) => String(s || '').split('\n').map((p) => p.trim()).filter(Boolean)
        .map((p) => `<p class="rd-p">${glossify(p, curNotes)}</p>`).join('');
      const trs = (rd && rd.translation && rd.translation.length) ? rd.translation.join('\n') : '本篇白话译文待补。';
      let html = '<div class="rd-work">';
      if (state.mode === 'dual') {
        html += `<div class="rd-cols dual">
          <div class="pane"><h5>简体 · 通行本</h5>${parasG(it.qq)}</div>
          <div class="pane baihua"><h5>白话译文</h5>${paras(trs)}</div>
        </div>`;
      } else if (state.mode === 'jian') {
        html += `<div class="rd-cols"><div class="pane"><h5>简体 · 通行本</h5>${parasG(it.qq)}</div></div>`;
      } else if (state.mode === 'fan') {
        html += `<div class="rd-cols"><div class="pane trad"><h5>繁体 · 古腾堡本</h5>${paras(it.gw)}</div></div>`;
      } else {
        html += `<div class="rd-cols"><div class="pane baihua"><h5>白话译文</h5>${paras(trs)}</div></div>`;
      }
      html += '</div>';

      if (state.notes) {
        const notes = curNotes;
        const cnt = {};
        notes.forEach((n) => { const k = n.k || '字义'; cnt[k] = (cnt[k] || 0) + 1; });
        html += `<hr class="rd-divider"><div class="rd-block">
          <div class="gl-head">
            <h4>注疏 · ${notes.length} 条</h4>
            <div class="gl-tools">
              <input class="gl-q" id="gl-q" type="search" placeholder="本篇注疏检索（词条 / 释义）">
              <span class="gl-cnt" id="gl-cnt"></span>
            </div>
          </div>
          <div class="gl-chips" id="gl-chips">
            <button class="gl-chip on" data-k="" style="--c:var(--dian)">全部 ${notes.length}</button>
            ${KTYPES.filter((k) => cnt[k]).map((k) => `<button class="gl-chip" data-k="${k}" style="--c:${kcol(k)}">${esc(k)} ${cnt[k]}</button>`).join('')}
          </div>
          <div class="gl-list" id="gl-list">${notes.length
            ? notes.map((n, i) => noteItem(n, i)).join('')
            : '<p class="rd-loading">本篇注疏待补。</p>'}</div>
        </div>`;
      }
      if (state.appr) {
        html += `<hr class="rd-divider"><div class="rd-block"><h4>篇旨评析</h4>
          <div class="rd-appr">${esc(rd && rd.appreciation ? rd.appreciation.join('\n\n') : '本篇评析待补。')}</div></div>`;
      }
      if (state.varr) {
        html += `<hr class="rd-divider"><div class="rd-block"><h4>简繁异文校勘</h4><div id="rd-varbox"><div class="rd-loading">点此展开逐字异文 <button class="rd-vartab" id="rd-varbtn">加载 ${meta.t} 异文</button></div></div></div>`;
      }
      if (state.rel) {
        const eo = E.find((x) => String(x.id) === String(state.id)) || {};
        const a = byId(A)[eo.a], s = byId(S)[eo.s], g = byId(G)[eo.g], en = byId(ER)[eo.e], v = byId(V)[eo.v];
        html += `<hr class="rd-divider"><div class="rd-block"><h4>本体关系</h4>
          <div class="grid g4" style="margin-top:8px">
            <div class="card"><h3>作者</h3><p>${esc(a ? a.name : '')}${a && a.dynasty ? '（' + esc(a.dynasty) + '）' : ''}</p></div>
            <div class="card"><h3>典籍出处</h3><p>${esc(s ? s.name : '')}</p></div>
            <div class="card"><h3>文体</h3><p>${esc(g ? g.name : '')}</p></div>
            <div class="card"><h3>卷次 · 时代</h3><p>${esc(v ? v.name : '')} · ${esc(en ? en.name : '')}</p></div>
          </div>
          <div class="rd-ent" id="rd-ent"><p class="rd-loading">人物与地点标引加载中…</p></div>
          <p class="section-note" style="margin-top:12px">三元组：<code>gggz:Essay_${eo.id} gggz:derivesFrom gggz:${esc(eo.s)}</code>；<code>gggz:Essay_${eo.id} gggz:hasGenre gggz:${esc(eo.g)}</code>；<code>gggz:Essay_${eo.id} gggz:writtenBy gggz:${esc(eo.a)}</code>。</p>
        </div>`;
      }
      $('#rd-content').innerHTML = html;

      // 注疏：类型筛选、本篇检索
      const chips = $('#gl-chips');
      if (chips) {
        let gk = '', gq = '';
        const applyFl = () => {
          let n = 0;
          $$('#gl-list .gl-item').forEach((el) => {
            const ok = (!gk || el.dataset.k === gk) && (!gq || el.dataset.s.includes(gq));
            el.style.display = ok ? '' : 'none'; if (ok) n += 1;
          });
          const c = $('#gl-cnt'); if (c) c.innerHTML = `显示 <b>${n}</b> 条`;
        };
        applyFl();
        chips.addEventListener('click', (e) => {
          const b = e.target.closest('.gl-chip'); if (!b) return;
          gk = b.dataset.k;
          $$('.gl-chip', chips).forEach((x) => x.classList.toggle('on', x === b));
          applyFl();
        });
        $('#gl-q').addEventListener('input', (e) => { gq = e.target.value.trim().toLowerCase(); applyFl(); });
      }

      // 夹注：悬停出释义，点按跳到注疏条目
      let tip = $('#gl-tip');
      if (!tip) { tip = document.createElement('div'); tip.id = 'gl-tip'; document.body.appendChild(tip); }
      const showTip = (el) => {
        const n = curNotes[+el.dataset.i]; if (!n) return;
        tip.innerHTML = (n.t ? `<b>${esc(n.t)}</b>` : '')
          + `<i style="background:${kcol(n.k)}">${esc(n.k || '字义')}</i>${esc(n.g || '')}`;
        tip.style.display = 'block';
        const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
        let left = Math.min(Math.max(8, r.left), window.innerWidth - w - 8);
        let top = r.top - h - 10;
        if (top < 8) top = r.bottom + 10;
        tip.style.left = left + 'px'; tip.style.top = top + 'px';
      };
      const hideTip = () => { tip.style.display = 'none'; };
      const content = $('#rd-content');
      content.addEventListener('mouseover', (e) => { const g = e.target.closest('.gl'); if (g) showTip(g); });
      content.addEventListener('mouseout', (e) => { if (e.target.closest('.gl')) hideTip(); });
      window.addEventListener('scroll', hideTip, { passive: true });
      content.addEventListener('click', async (e) => {
        const g = e.target.closest('.gl'); if (!g) return;
        hideTip();
        const i = +g.dataset.i;
        if (!state.notes) { state.notes = true; await render(); }
        const item = $('#gln-' + i); if (!item) return;
        item.scrollIntoView({ block: 'center', behavior: 'smooth' });
        $$('#gl-list .gl-item').forEach((x) => x.classList.remove('hl'));
        item.classList.add('hl');
        setTimeout(() => item.classList.remove('hl'), 2800);
      });

      const eb = $('#rd-ent');
      if (eb) {
        const eo3 = E.find((x) => String(x.id) === String(state.id)) || {};
        const vnum = String(eo3.v || 'v1').replace(/\D/g, '') || '1';
        J('entities/v' + vnum + '.json').then((d) => {
          const rec = (d.essays || []).find((x) => x.id === state.id);
          if (!rec) { eb.innerHTML = ''; return; }
          const chip = (x) => `<span class="chip" title="${esc((x.k || '') + '：' + (x.g || ''))}">${esc(x.n)}</span>`;
          eb.innerHTML = `<h5 style="margin-top:16px">本篇人物 · ${rec.p.length}</h5>
            <div class="chips">${rec.p.length ? rec.p.map(chip).join('') : '<span class="rd-loading">本篇未标引人物。</span>'}</div>
            <h5 style="margin-top:14px">本篇地点 · ${rec.l.length}</h5>
            <div class="chips">${rec.l.length ? rec.l.map(chip).join('') : '<span class="rd-loading">本篇未标引地点。</span>'}</div>`;
        }).catch(() => { eb.innerHTML = ''; });
      }

      const vb = $('#rd-varbtn');
      if (vb) vb.onclick = async () => {
        const vr = await J('variants/' + String(state.id).padStart(3, '0') + '.json').catch(() => null);
        const box = $('#rd-varbox');
        if (!vr || !vr.diffs || !vr.diffs.length) { box.innerHTML = '<p class="rd-loading">本篇无异文记录。</p>'; return; }
        box.innerHTML = `<p class="rd-result">简体通行本与繁体古腾堡本对校，共 <b>${vr.diffs.length}</b> 处。</p>
          <table><thead><tr><th>类型</th><th>简体本</th><th>繁体本</th><th>上下文</th></tr></thead><tbody>
          ${vr.diffs.map((d) => `<tr><td>${esc(d.type)}</td><td>${esc(d.qq || '—')}</td><td>${esc(d.gw || '—')}</td><td style="font-family:var(--serif);color:var(--ink-3)">${esc(d.ctx || '')}</td></tr>`).join('')}
          </tbody></table>`;
      };
    }

    function go(id) {
      state.id = Math.min(items.length, Math.max(1, id));
      history.replaceState(null, '', 'read.html?id=' + state.id);
      render(); window.scrollTo({ top: 0 });
    }

    $('#rd-prev').onclick = () => go(state.id - 1);
    $('#rd-next').onclick = () => go(state.id + 1);
    $('#rd-jump').onchange = (e) => { if (e.target.value) go(+e.target.value); };
    $('#rd-modes').onclick = (e) => { const b = e.target.closest('.rd-tab'); if (!b) return; state.mode = b.dataset.mode; render(); };
    $$('.rd-tab[data-layer]').forEach((b) => b.onclick = () => { state[b.dataset.layer] = !state[b.dataset.layer]; render(); });

    // 卷标签云：点卷即在检索区列出该卷篇目
    $('#rd-vols').onclick = (e) => {
      const b = e.target.closest('.rd-vol'); if (!b) return;
      const vid = b.dataset.v;
      if (state.vol === vid) { state.vol = null; $('#rd-hits').style.display = 'none'; $('#rd-result').textContent = ''; render(); return; }
      state.vol = vid;
      const list = volItems(vid);
      const vn = V.find((x) => x.id === vid);
      $('#rd-result').innerHTML = `${esc(vn.name)} · ${esc(vn.category)}，共 <b>${list.length}</b> 篇，点篇目名跳转：`;
      $('#rd-hits').innerHTML = list.map((o) =>
        `<button class="rd-hit" data-id="${o.id}"><span class="hmeta">${String(o.id).padStart(3, '0')}</span><span>${esc(o.t)}</span><span class="hsnip">${esc(o.a || '')} · ${esc(o.src || '')}</span></button>`).join('');
      $('#rd-hits').style.display = 'flex';
      render();
    };

    // 实时检索：先匹配轻量索引（篇名/作者/出处），输入正文词时懒加载全书
    let searchTimer = null;
    $('#rd-kw').oninput = (e) => {
      clearTimeout(searchTimer);
      const kw = e.target.value.trim(); state.kw = kw;
      if (!kw) { $('#rd-hits').style.display = 'none'; $('#rd-result').textContent = ''; return; }
      $('#rd-result').innerHTML = '正在检索…';
      searchTimer = setTimeout(async () => {
        const q = kw.toLowerCase();
        const light = items.filter((o) =>
          o.t.toLowerCase().includes(q) || (o.a || '').toLowerCase().includes(q) || (o.src || '').toLowerCase().includes(q));
        let hits = light.map((o) => ({ o, snip: (o.a || '') + ' · ' + (o.src || '') }));
        // 轻量未命中或可能在正文中：加载全书正文再匹配（仅前 60 条）
        if (hits.length < 30) {
          const vols = await loadAll();
          const seen = new Set(hits.map((h) => h.o.id));
          for (const vol of vols) for (const it of vol.items) {
            if (seen.has(it.id)) continue;
            const body = (it.qq || '');
            const at = body.toLowerCase().indexOf(q);
            if (at >= 0) { hits.push({ o: { id: it.id, t: it.t, a: it.a, src: it.src, v: '' }, snip: '…' + body.slice(Math.max(0, at - 12), at + kw.length + 16) + '…' }); seen.add(it.id); }
            if (hits.length >= 60) break;
          }
        }
        // 注疏检索：命中释义或词条
        if (hits.length < 60) {
          const gv = await loadGlossAll();
          const seenG = new Set(hits.map((h) => h.o.id));
          for (const g of gv) for (const nt of g.items) {
            if (seenG.has(nt.id)) continue;
            const hay = ((nt.t || '') + ' ' + (nt.g || '')).toLowerCase();
            if (hay.indexOf(q) >= 0) {
              const o = amap[nt.id] || {};
              hits.push({ o: { id: nt.id, t: o.t || '', a: o.a || '', src: o.src || '', v: '' },
                snip: '注疏 · ' + (nt.t ? nt.t + '：' : '') + (nt.g || '') });
              seenG.add(nt.id);
            }
            if (hits.length >= 60) break;
          }
        }
        hits.sort((x, y) => x.o.id - y.o.id);
        $('#rd-result').innerHTML = `“${esc(kw)}” 命中 <b>${hits.length}</b>${hits.length >= 60 ? '（仅显示前 60 条）' : ''} 篇`;
        $('#rd-hits').innerHTML = hits.length ? hits.map((h) =>
          `<button class="rd-hit" data-id="${h.o.id}"><span class="hmeta">${String(h.o.id).padStart(3, '0')}</span><span>${esc(h.o.t)}</span><span class="hsnip">${esc(h.snip || '')}</span></button>`).join('')
          : '<div class="rd-loading" style="border:none">未找到匹配篇目</div>';
        $('#rd-hits').style.display = 'flex';
      }, 220);
    };
    $('#rd-hits').addEventListener('click', (e) => {
      const b = e.target.closest('.rd-hit'); if (!b) return;
      state.vol = null; go(+b.dataset.id);
    });

    render();
  }

  /* ================= 关于 ================= */
  function about() {
    mount(`
      ${sec('关于本站', 'About')}
        <div class="card"><h3>数据来源与版权</h3>
          <p>《古文观止》正文属公版。本站简体正文以通行本（现代标点）为底本，繁体正文取自 Project Gutenberg 公版电子书（#25225）；注疏、白话译文与篇旨评析为本站自撰，不取用任何现代整理本的注释译文原文。</p></div>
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
    [E, V, A, S, G, ER, ED, ON, REL, VERS, VAR, ENT] = await Promise.all([
      J('essays.json'), J('volumes.json'), J('authors.json'), J('sources.json'),
      J('genres.json'), J('eras.json'), J('editions.json'), J('ontology.json'),
      J('relations.json').catch(() => ({ edges: [] })), J('versions.json').catch(() => []),
      J('variants/index.json').catch(() => ({ items: [], stats: {} })),
      J('entities/index.json').catch(() => null)
    ]);
    const views = { home, ontology, graph, volumes, essays, essay, authors, sources, topics, commentary, research, editions, facsimile, read, about };
    await (views[PAGE] || home)();
    buildSubnav();
  }
  boot().catch((err) => mount(`<div class="card"><h3>数据加载失败</h3><p>${esc(err.message)}。请通过本地服务器访问（如 <code>python3 -m http.server</code>），不要直接双击打开 HTML 文件。</p></div>`));
})();
