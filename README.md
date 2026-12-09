# 《古文观止》深度本体论站

以本体（ontology）方式组织《古文观止》的知识站点：**十二卷为经，时代为纬，作者、典籍、文体、主题、评点、版本、影印各成一轴**。
页面只保留骨架，全部内容存放于 `data/*.json`，由 `assets/js/app.js` 按需读取渲染——数据与呈现分离，便于检索、追溯与长期维护。

体例参照 yejinlei 数字园林"一册一山河"：多页面 + 数据层 + 渲染内核。

## 目录

```
guwen-guanzhi/
├── index.html          导论·总览（七轴、篇目分布、时代脉络、站点结构）
├── ontology.html       本体架构（七轴七层、16 类实体、对象属性、数据属性、受控词表）
├── graph.html          知识图谱（关系网络，可拖拽缩放）
├── volumes.html        卷次结构（十二卷与 222 篇编次）
├── essays.html         篇目检索（按卷 / 时代 / 文体 / 作者四维筛选）
├── essay.html          精读页（?id=N，白文 + 注释 + 译文 + 篇旨 + 本体关系）
├── authors.html        作者谱系（72 位作者，按时代归组）
├── sources.html        典籍源流（13 部典籍及其所出篇目）
├── topics.html         主题分析（八大主题与所属篇目）
├── commentary.html     评点研究（二吴评注体例、所取诸家、评语示例）
├── editions.html       版本谱系（清刻两支与本站所据正文）
├── facsimile.html      刻本影印区（本站藏影·识文 + 公藏机构入口）
├── read.html           全文阅读（简体通行本 / 繁体古腾堡本对读）
├── about.html          关于本站
├── assets/
│   ├── css/style.css   宣纸朱砂主题
│   ├── js/app.js       渲染内核（多页共用）
│   ├── js/echarts.min.js
│   └── img/favicon.svg
├── data/               全部内容数据（JSON）
│   ├── site.json       站点元信息、统计、七轴、导航
│   ├── ontology.json   本体：七轴七层、类、对象属性、数据属性、受控词表
│   ├── relations.json  实体关系三元组
│   ├── essays.json     222 篇篇目（卷、作者、典籍、时代、文体）
│   ├── volumes.json    十二卷
│   ├── authors.json    作者
│   ├── sources.json    典籍
│   ├── genres.json     文体
│   ├── eras.json       时代
│   ├── editions.json   版本
│   ├── versions.json   本站所据正文版本
│   ├── topics.json     八大主题与所属篇目
│   ├── commentary.json 评点研究
│   ├── facsimile.json  影印区（本地藏影·识文 + 机构入口）
│   ├── texts.json      222 篇正文（简体通行本 + 繁体古腾堡本）
│   └── reader/         逐篇精读数据（index.json + NNN.json：注释、译文、篇旨）
├── facsimile/pages/    刻本影印书影（本地存档）
└── versions/           原始语料（QQ 阅读简体全本、古腾堡繁体全本等）
```

## 本地运行

站点为纯静态，但**必须通过 HTTP 访问**（直接用 `file://` 打开会因浏览器安全策略读不到 JSON）：

```bash
cd guwen-guanzhi
python3 -m http.server 8000
# 打开 http://localhost:8000/
```

## 部署

推送到 GitHub 仓库的 `main` 分支，并在 Settings → Pages 中选择 `main / root` 即可发布。

## 数据与录入进度

- 篇目、卷次、作者、典籍、文体、时代、关系三元组：**已全量**（222 篇 / 72 作者 / 13 典籍 / 18 文体 / 8 时代）。
- 正文：简体通行本（现代标点，主版本）与繁体古腾堡本（对照）**均 222 篇齐全**。
- 逐篇精读（注释、译文、篇旨）：**已全量完成 222 篇**（注释 1240 条，译文、篇旨各 222 篇），逐篇存于 `data/reader/NNN.json`，状态记于 `index.json`。
- 评点研究：二吴评注体例、所取六家、评语示例已整理。
- 影印区：收录本站自公藏取回的书影（国家图书馆藏《重校古文观止善本》六卷书影六幅、善成堂本书影）及页下 VLM-OCR 识文，并列出各公藏机构公开影像入口。

## 版权说明

《古文观止》正文与二吴原评属公版，可直接使用；本站注释、译文、篇旨评析为自撰，不取用任何现代整理本的注释、译文原文。
影印区仅提供各机构公开影像入口，复制转载须遵守影像提供馆的使用条款。
