/* DW公众号排版助手 · 正文模块（摘要框 / 目录条 / 章节条 / 摘录框）
 *
 * 全部由「排版设置」手动选择：配色、摘要框样式、章节条样式、目录条、
 * 摘录框、进度条样式都彼此独立，互不联动，也不跟随正文模板自动切换。
 * 生成的都是公众号正文 HTML，会经原工具 EP()/MP() 内联化后一起复制。
 *
 * 触发方式：
 *   :::intro          → 摘要框        [TOC] / <!--ARTICLE_MAP--> → 目录条
 *   ## 标题           → 章节条 + 该章进度条（LAYER 0N / 0M）
 *   :::highlight      → 摘录框        [LP_QUOTE:文字|英文]       → 摘录框
 *   [LP_META:...] [LP_ABSTRACT:...] [LP_TOC]
 */
(function () {
  'use strict';

  var KEY = 'leping.articleBlocks.v3';
  var OLD_KEY = 'leping.articleBlocks.v2';

  var DEFAULTS = {
    palette: 'template',      // 默认跟随正文模板；独立配色仍可手动选择
    meta: true, metaText: '',
    abstract: true, abstractStyle: 'dash', abstractText: '', deco: true,
    toc: true, tocStyle: 'card',
    sectionBar: true, sectionStyle: 'block', hideNumber: false,
    quote: true, quoteStyle: 'card', quoteAuto: true,
    notice: true, noticeType: 'declaration', noticeText: '本文内容仅代表个人观点，仅供参考。',
    progress: true, progressStyle: 'segmented', progressTop: false
  };

  /* 8 套模块配色，设置里手动挑 */
  var PALETTES = [
    { id: 'classic', name: '经典朱红', accent: '#C54845', accent2: '#E37A65', soft: '#F5F0EB', border: '#E8E1D8', ink: '#26292C', text: '#33363A', muted: '#878B8E', line: '#C54845', dots: ['#C54845', '#E37A65', '#F0C9BD'], quoteInk: '#3A3A45', grad: 'linear-gradient(90deg,#C54845,#E37A65)' },
    { id: 'blue', name: '简报蓝', accent: '#215D91', accent2: '#4C86B4', soft: '#EEF4F9', border: '#D6E0EA', ink: '#172B40', text: '#273747', muted: '#7A8898', line: '#215D91', dots: ['#215D91', '#4C86B4', '#9CC2DE'], quoteInk: '#1D3A55', grad: 'linear-gradient(90deg,#215D91,#4C86B4)' },
    { id: 'coral', name: '企业朱红', accent: '#C0271D', accent2: '#F0A030', soft: '#FFF6F2', border: '#EEDDD6', ink: '#1F1F1F', text: '#333333', muted: '#9A9A9A', line: '#E0573F', dots: ['#F7D488', '#F0A030', '#D8322B'], quoteInk: '#4A3A3A', grad: 'linear-gradient(90deg,#F7D488,#F0A030 55%,#C0271D)' },
    { id: 'youth', name: '青春橙', accent: '#F5822B', accent2: '#FFBE7E', soft: '#FFF6EC', border: '#F3E2CE', ink: '#3A3A52', text: '#333333', muted: '#A6A6AE', line: '#F3C58E', dots: ['#F5822B', '#F8B265', '#FBDCA8'], quoteInk: '#3F4A6B', grad: 'linear-gradient(90deg,#F5822B,#FFBE7E)' },
    { id: 'green', name: '清爽青绿', accent: '#14947D', accent2: '#55BFA8', soft: '#E7F5F1', border: '#CDE6DF', ink: '#1C332F', text: '#29433E', muted: '#7C958F', line: '#14947D', dots: ['#14947D', '#55BFA8', '#A8DFD2'], quoteInk: '#204A42', grad: 'linear-gradient(90deg,#14947D,#55BFA8)' },
    { id: 'warm', name: '温柔蜜桃', accent: '#D77B5B', accent2: '#E8A985', soft: '#FDEDE3', border: '#F0DACE', ink: '#45372F', text: '#51443C', muted: '#A08D80', line: '#D77B5B', dots: ['#D77B5B', '#E8A985', '#F6D6C2'], quoteInk: '#5A4238', grad: 'linear-gradient(90deg,#D77B5B,#E8A985)' },
    { id: 'ink', name: '深夜冷蓝', accent: '#57BFFF', accent2: '#8F77F5', soft: '#1C2835', border: '#304052', ink: '#F1F6FB', text: '#DCE6EF', muted: '#8A9BAD', line: '#57BFFF', dots: ['#57BFFF', '#8F77F5', '#B9D8FF'], quoteInk: '#DCE6EF', grad: 'linear-gradient(90deg,#57BFFF,#8F77F5)' },
    { id: 'magazine', name: '书卷棕', accent: '#8B5A3C', accent2: '#B9875C', soft: '#EFE6D7', border: '#DDD0BC', ink: '#2B261F', text: '#3B352D', muted: '#8A7D6C', line: '#8B5A3C', dots: ['#8B5A3C', '#B9875C', '#DCC5A6'], quoteInk: '#3B352D', grad: 'linear-gradient(90deg,#8B5A3C,#B9875C)' }
  ];

  // 英文装饰副标题已移除：原文没有实时翻译，不再显示写死的英文文案。
  var EN = { abstract: '', section: '', quote: '' };

  // 默认头像：从 Emoji 池里随机挑一枚，选中的结果存本地，保证预览与复制一致；
  // 设置里点「换一个 Emoji」可重新随机。Emoji 是纯文本，复制进公众号后不依赖图床。
  var EMOJI_POOL = ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🦉','🦄','🐝','🦋','🐙','🐳','🌸','🌻','🍀','🌈','⭐','🌟','✨','⚡','🔥','💡','🎨','📝','🚀','🎯','🧩','🎵','☕','🍵','📚','🔭','🌙','🌞','🍊','🍋','🌵','🍄'];
  var EMOJI_KEY = 'leping.authorEmoji.v1';

  function config() {
    var out = {}, k;
    for (k in DEFAULTS) out[k] = DEFAULTS[k];
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) {
        var old = JSON.parse(localStorage.getItem(OLD_KEY) || '{}');
        if (old && typeof old === 'object') {
          Object.keys(old).forEach(function (f) { if (f in DEFAULTS) out[f] = old[f]; });
          // 旧版默认是经典朱红；升级到 v3 时改为随模板，其余手动设置保留。
          if (old.palette === 'classic') out.palette = 'template';
        }
      }
      var saved = JSON.parse(raw || '{}');
      if (saved && typeof saved === 'object') {
        ['meta', 'abstract', 'deco', 'toc', 'sectionBar', 'hideNumber', 'quote', 'quoteAuto', 'notice', 'progress', 'progressTop'].forEach(function (f) {
          if (typeof saved[f] === 'boolean') out[f] = saved[f];
        });
        ['metaText', 'abstractText', 'noticeText'].forEach(function (f) {
          if (typeof saved[f] === 'string') out[f] = saved[f].slice(0, 400);
        });
        ['palette', 'abstractStyle', 'tocStyle', 'sectionStyle', 'quoteStyle', 'noticeType', 'progressStyle'].forEach(function (f) {
          if (typeof saved[f] === 'string') out[f] = saved[f];
        });
      }
    } catch (e) {}
    if (out.palette !== 'template' && !byPalette(out.palette)) out.palette = 'template';
    ['abstractStyle', 'tocStyle', 'sectionStyle', 'quoteStyle', 'noticeType', 'progressStyle'].forEach(function (f) {
      var ok = OPTIONS[f].some(function (o) { return o.id === out[f]; });
      if (!ok) out[f] = DEFAULTS[f];
    });
    return out;
  }

  function byPalette(id) {
    return PALETTES.filter(function (x) { return x.id === id; })[0] || null;
  }

  function emit() {
    var c = config();
    document.dispatchEvent(new CustomEvent('leping-blocks-change', { detail: c }));
    document.dispatchEvent(new CustomEvent('leping-template-change', { detail: c }));
    return c;
  }

  function save(next) {
    var c = config();
    Object.keys(next || {}).forEach(function (k) { c[k] = next[k]; });
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    return emit();
  }

  function reset() {
    try { localStorage.removeItem(KEY); localStorage.removeItem(OLD_KEY); } catch (e) {}
    return emit();
  }

  function tint(hex, ratio) {
    var h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) return hex || '#E8E1D8';
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    r = Math.round(r + (255 - r) * ratio);
    g = Math.round(g + (255 - g) * ratio);
    b = Math.round(b + (255 - b) * ratio);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(-6).toUpperCase();
  }

  /** 模块配色：默认独立；选「随模板」时实时读取正文模板色 */
  function palette() {
    var c = config();
    if (c.palette === 'template') {
      var tpl = (typeof window.LPArticleTemplates !== 'undefined' && window.LPArticleTemplates.active())
        ? window.LPArticleTemplates.palette() : null;
      if (tpl) {
        return {
          id: 'template', name: '随模板',
          accent: tpl.accent, accent2: tpl.accent2, soft: tpl.soft, border: tpl.border,
          ink: tpl.title, text: tpl.text, muted: tpl.muted, line: tpl.accent,
          dots: [tpl.accent, tpl.accent2, tint(tpl.accent2, 0.55)],
          quoteInk: tpl.text,
          grad: 'linear-gradient(90deg,' + tpl.accent + ',' + tpl.accent2 + ')',
          font: tpl.font === 'serif'
            ? "Georgia, 'Songti SC', 'SimSun', serif"
            : "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif",
          radius: tpl.radius || '2px'
        };
      }
    }
    var p = byPalette(c.palette) || PALETTES[0];
    var o = {};
    Object.keys(p).forEach(function (k) { o[k] = p[k]; });
    o.radius = (p.id === 'youth' || p.id === 'warm') ? '10px' : (p.id === 'ink' ? '8px' : '2px');
    o.font = (p.id === 'magazine')
      ? "Georgia, 'Songti SC', 'SimSun', serif"
      : "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif";
    return o;
  }

  var OPTIONS = {
    palette: [{ id: 'template', label: '随模板' }].concat(PALETTES.map(function (x) { return { id: x.id, label: x.name }; })),
    abstractStyle: [
      { id: 'none', label: '不显示' }, { id: 'dash', label: '虚线 + ||| 角饰' },
      { id: 'frame', label: '细线框 + 三色块 + //' }, { id: 'card', label: '浅底圆角卡片' },
      { id: 'plain', label: '纯文字导语' }
    ],
    tocStyle: [
      { id: 'card', label: '浅底卡片' }, { id: 'list', label: '细线列表' }, { id: 'plain', label: '无边框' },
      { id: 'none', label: '不显示' }
    ],
    sectionStyle: [
      { id: 'none', label: '保留原 H2' }, { id: 'block', label: '深色编号块' },
      { id: 'number', label: '大号数字 + 渐变线' }, { id: 'circle', label: '圆形编号（居中）' },
      { id: 'underline', label: '小标签 + 下划线' }, { id: 'pill', label: '胶囊章节号' },
      { id: 'ribbon', label: '色带标题卡' }, { id: 'side', label: '左侧竖线' }
    ],
    quoteStyle: [
      { id: 'card', label: '白卡片 + 三色块' }, { id: 'soft', label: '浅底卡片' },
      { id: 'line', label: '左侧竖线' }, { id: 'none', label: '不显示' }
    ],
    noticeType: [
      { id: 'tip', label: '提示' }, { id: 'warning', label: '警示' },
      { id: 'declaration', label: '声明' }, { id: 'note', label: '说明' },
      { id: 'danger', label: '危险提醒' }
    ],
    progressStyle: [
      { id: 'segmented', label: '分段条' }, { id: 'line', label: '连续条' },
      { id: 'dots', label: '圆点链' }, { id: 'steps', label: '数字步骤' },
      { id: 'percent', label: '百分比轨道' }, { id: 'grid', label: '方块格' }
    ]
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function stripCode(md) {
    return String(md == null ? '' : md).replace(/```[\s\S]*?```/g, '').replace(/~~~[\s\S]*?~~~/g, '');
  }

  function cleanInline(s) {
    return String(s == null ? '' : s)
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, '')
      .replace(/[*_~`]/g, '')
      .replace(/\s+/g, ' ').trim();
  }

  function plain(html) {
    return String(html == null ? '' : html)
      .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function chapters(md) {
    var clean = stripCode(md), out = [], re = /^##\s+(.+?)\s*#*\s*$/gm, m;
    while ((m = re.exec(clean))) {
      var t = cleanInline(m[1]).replace(/^\s*(?:\d{1,2}|[一二三四五六七八九十]+)\s*[\.、·:：\-]?\s*/, '').trim();
      if (t) out.push(t);
    }
    return out.slice(0, 12);
  }

  function introText(md) {
    var m = stripCode(md).match(/:::\s*intro\s*\n([\s\S]*?)\n\s*:::/i);
    return m ? cleanInline(m[1].replace(/\r?\n/g, ' ')) : '';
  }

  function firstParagraph(md) {
    var lines = stripCode(md).split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i].trim();
      if (!l) continue;
      if (/^(#{1,6}\s|:::|\[LP_|\[TOC\]|>|\||[-*+]\s|!\[|\d+\.\s|---|\*\*\*|~~~|\^)/.test(l)) continue;
      if (/^\[[^\]]+\]:/.test(l)) continue;
      var t = cleanInline(l);
      if (t.length < 8) continue;
      return t.length > 150 ? t.slice(0, 150) + '…' : t;
    }
    return '';
  }

  /* ------------------------------------------------------------------ *
   * 样式表：既写进元素 inline style，也输出成进入复制 HTML 的 CSS 规则
   * ------------------------------------------------------------------ */
  function styles() {
    var p = palette(), f = p.font, S = {};
    var dot = function (c) { return 'display: inline-block; width: 10px; height: 10px; margin-right: 4px; border-radius: 1px; background-color: ' + c + ';'; };

    S['.lp-meta'] = 'margin: 0 8px 1.25em; color: ' + p.muted + '; font-family: ' + f + '; font-size: 13px; font-weight: 400; line-height: 1.6; letter-spacing: 1.2px; text-align: left;';

    /* 摘要框 · 虚线 + ||| */
    S['.lp-abs-dash'] = 'margin: 1.5em 8px 2em; padding: 14px 16px; border-top: 1px dashed ' + p.accent + '; border-bottom: 1px dashed ' + p.accent + '; border-left: 0; border-right: 0; border-radius: ' + p.radius + '; background-color: transparent; box-sizing: border-box;';
    S['.lp-abs-line'] = 'display: flex; align-items: center; gap: 8px; margin: 0 0 12px;';
    S['.lp-abs-line.is-bottom'] = 'margin: 12px 0 0;';
    S['.lp-abs-deco'] = 'color: ' + p.accent + '; font-family: ' + f + '; font-size: 12px; font-weight: 700; line-height: 1; letter-spacing: 2px;';
    S['.lp-abs-rule'] = 'flex: 1; height: 0; border-top: 1px dashed ' + p.border + ';';
    S['.lp-abs-body'] = 'margin: 0; color: ' + p.text + '; font-family: ' + f + '; font-size: 15px; font-weight: 400; line-height: 1.85; letter-spacing: 0.3px; text-align: justify;';

    /* 摘要框 · 细线框 / 卡片 / 纯文字 */
    S['.lp-abs-frame'] = 'margin: 1.5em 8px 2em; padding: 15px 16px 14px; border: 1px solid ' + p.line + '; border-radius: ' + p.radius + '; background-color: #FFFFFF; box-sizing: border-box;';
    S['.lp-abs-card'] = 'margin: 1.5em 8px 2em; padding: 16px 18px; border: 0; border-radius: ' + p.radius + '; background-color: ' + p.soft + '; box-sizing: border-box;';
    S['.lp-abs-plain'] = 'margin: 1.5em 8px 2em; padding: 0; border: 0; background-color: transparent; box-sizing: border-box;';
    S['.lp-abs-top'] = 'display: flex; align-items: center; justify-content: space-between; margin: 0 0 11px;';
    S['.lp-abs-dot-1'] = dot(p.dots[0]);
    S['.lp-abs-dot-2'] = dot(p.dots[1]);
    S['.lp-abs-dot-3'] = dot(p.dots[2]);
    S['.lp-abs-en'] = 'color: ' + p.muted + '; font-family: ' + f + '; font-size: 10px; font-weight: 400; line-height: 1; letter-spacing: 0.6px; text-align: right;';
    S['.lp-abs-slash'] = 'color: ' + p.accent2 + '; font-family: ' + f + '; font-size: 13px; font-weight: 700; line-height: 1; letter-spacing: 1px; text-align: right;';
    S['.lp-abs-hr'] = 'height: 0; margin: 0 0 11px; border-top: 1px solid ' + p.border + ';';
    S['.lp-abs-foot'] = 'display: flex; align-items: center; justify-content: space-between; margin: 10px 0 0;';

    /* 目录条 */
    S['.lp-toc'] = 'margin: 1.6em 8px 2em; padding: 14px 16px; border: 1px solid ' + p.border + '; border-radius: ' + p.radius + '; background-color: ' + p.soft + '; box-sizing: border-box;';
    S['.lp-toc.is-list'] = 'padding: 4px 0; border: 0; border-top: 1px solid ' + p.border + '; border-bottom: 1px solid ' + p.border + '; border-radius: 0; background-color: transparent;';
    S['.lp-toc.is-plain'] = 'padding: 0; border: 0; background-color: transparent;';
    S['.lp-toc-head'] = 'margin: 0 0 10px; color: ' + p.accent + '; font-family: ' + f + '; font-size: 12px; font-weight: 700; line-height: 1.5; letter-spacing: 2px; text-align: left;';
    S['.lp-toc-head span'] = 'color: ' + p.muted + '; font-weight: 400; letter-spacing: 1px;';
    S['.lp-toc-item'] = 'display: flex; align-items: center; gap: 10px; padding: 7px 0; border-bottom: 1px dashed ' + p.border + ';';
    S['.lp-toc-no'] = 'flex-shrink: 0; color: ' + p.accent + '; font-family: ' + f + '; font-size: 13px; font-weight: 700; line-height: 1.5;';
    S['.lp-toc-text'] = 'flex: 1; color: ' + p.text + '; font-family: ' + f + '; font-size: 14px; font-weight: 400; line-height: 1.5; text-align: left;';
    S['.lp-toc-dots'] = 'flex-shrink: 0; color: ' + p.muted + '; font-size: 12px; letter-spacing: 1px;';

    /* 章节条 · 深色编号块 */
    S['.lp-section'] = 'display: flex; align-items: stretch; margin: 2em 8px 1.2em; border: 0; border-radius: ' + p.radius + '; background-color: ' + p.soft + '; overflow: hidden; box-sizing: border-box;';
    S['.lp-section-no'] = 'display: inline-block; flex-shrink: 0; min-width: 50px; padding: 10px 12px; background-color: ' + p.accent + '; color: #FFFFFF; font-family: ' + f + '; font-size: 18px; font-weight: 700; line-height: 1.5; text-align: center;';
    S['.lp-section-arrow'] = 'flex-shrink: 0; padding: 10px 8px 10px 0; color: ' + p.accent + '; font-size: 14px; font-weight: 700; line-height: 1.5;';
    S['.lp-section-text'] = 'flex: 1; padding: 10px 14px; color: ' + p.ink + '; font-family: ' + f + '; font-size: 17px; font-weight: 700; line-height: 1.5; text-align: left;';

    /* 章节条 · 大红数字 + 英文 + 底部渐变线 */
    S['.lp-sec-n'] = 'margin: 2em 8px 1.3em; padding: 0; border: 0; background-color: transparent; box-sizing: border-box;';
    S['.lp-sec-n-row'] = 'display: flex; align-items: flex-end; gap: 12px;';
    S['.lp-sec-n-no'] = 'flex-shrink: 0; color: ' + p.accent + '; font-family: ' + f + '; font-size: 34px; font-weight: 700; line-height: 1; letter-spacing: -1px;';
    S['.lp-sec-n-mid'] = 'flex: 1; padding: 0 0 2px;';
    S['.lp-sec-n-en'] = 'margin: 0 0 2px; color: ' + p.muted + '; font-family: ' + f + '; font-size: 10px; font-weight: 700; line-height: 1.4; letter-spacing: 1.4px; text-align: left;';
    S['.lp-sec-n-title'] = 'margin: 0; color: ' + p.ink + '; font-family: ' + f + '; font-size: 20px; font-weight: 700; line-height: 1.4; text-align: left;';
    S['.lp-sec-n-fade'] = 'flex-shrink: 0; width: 44px; height: 12px; margin: 0 0 5px; border-radius: 1px; background-image: ' + p.grad + ';';
    S['.lp-sec-n-line'] = 'height: 2px; margin: 10px 0 0; border-radius: 1px; background-image: ' + p.grad + ';';

    /* 章节条 · 圆形编号（居中） */
    S['.lp-sec-y'] = 'margin: 2.2em 8px 1.4em; padding: 0; border: 0; background-color: transparent; text-align: center; box-sizing: border-box;';
    S['.lp-sec-y-row'] = 'display: flex; align-items: center; justify-content: center; gap: 10px;';
    S['.lp-sec-y-no'] = 'display: inline-block; width: 34px; height: 34px; border-radius: 50%; background-color: ' + p.accent + '; color: #FFFFFF; font-family: ' + f + '; font-size: 15px; font-weight: 700; line-height: 34px; text-align: center;';
    S['.lp-sec-y-title'] = 'color: ' + p.ink + '; font-family: ' + f + '; font-size: 21px; font-weight: 700; line-height: 1.4; text-align: center;';
    S['.lp-sec-y-en'] = 'margin: 7px 0 0; color: ' + p.accent2 + '; font-family: ' + f + '; font-size: 13px; font-weight: 700; line-height: 1.4; letter-spacing: 1px; text-align: center;';

    /* 章节条 · 小标签 + 下划线 */
    S['.lp-sec-u'] = 'display: flex; align-items: baseline; gap: 10px; margin: 2em 8px 1.2em; padding: 0 0 10px; border: 0; border-bottom: 2px solid ' + p.accent + '; background-color: transparent; box-sizing: border-box;';
    S['.lp-sec-u-no'] = 'display: inline-block; flex-shrink: 0; padding: 3px 8px; border-radius: ' + p.radius + '; background-color: ' + p.accent + '; color: #FFFFFF; font-family: ' + f + '; font-size: 12px; font-weight: 700; line-height: 1.4; letter-spacing: 1px;';
    S['.lp-sec-u-title'] = 'flex: 1; color: ' + p.ink + '; font-family: ' + f + '; font-size: 19px; font-weight: 700; line-height: 1.4; text-align: left;';

    /* 章节条 · 胶囊章节号 */
    S['.lp-sec-p'] = 'margin: 2em 8px 1.2em; padding: 0; border: 0; background-color: transparent; text-align: left; box-sizing: border-box;';
    S['.lp-sec-p-no'] = 'display: inline-block; padding: 5px 14px; border-radius: 999px; background-color: ' + p.accent + '; background-image: ' + p.grad + '; color: #FFFFFF; font-family: ' + f + '; font-size: 12px; font-weight: 700; line-height: 1.4; letter-spacing: 1.5px;';
    S['.lp-sec-p-title'] = 'display: block; margin: 9px 0 0; color: ' + p.ink + '; font-family: ' + f + '; font-size: 20px; font-weight: 700; line-height: 1.4; text-align: left;';

    /* 章节条 · 色带标题卡 */
    S['.lp-sec-r'] = 'margin: 2em 8px 1.2em; padding: 0; border: 1px solid ' + p.border + '; border-radius: ' + p.radius + '; background-color: ' + p.soft + '; overflow: hidden; box-sizing: border-box;';
    S['.lp-sec-r-top'] = 'height: 4px; background-color: ' + p.accent + '; background-image: ' + p.grad + ';';
    S['.lp-sec-r-row'] = 'display: flex; align-items: center; gap: 12px; padding: 12px 14px;';
    S['.lp-sec-r-no'] = 'display: inline-block; flex-shrink: 0; min-width: 34px; padding: 5px 7px; border: 1px solid ' + p.accent + '; border-radius: ' + p.radius + '; color: ' + p.accent + '; font-family: ' + f + '; font-size: 13px; font-weight: 700; line-height: 1.3; text-align: center;';
    S['.lp-sec-r-title'] = 'flex: 1; color: ' + p.ink + '; font-family: ' + f + '; font-size: 18px; font-weight: 700; line-height: 1.4; text-align: left;';

    /* 章节条 · 左侧竖线 */
    S['.lp-sec-s'] = 'margin: 2em 8px 1.2em; padding: 2px 0 2px 14px; border: 0; border-left: 4px solid ' + p.accent + '; background-color: transparent; text-align: left; box-sizing: border-box;';
    S['.lp-sec-s-no'] = 'display: block; color: ' + p.accent2 + '; font-family: ' + f + '; font-size: 12px; font-weight: 700; line-height: 1.4; letter-spacing: 2px;';
    S['.lp-sec-s-title'] = 'display: block; margin: 4px 0 0; color: ' + p.ink + '; font-family: ' + f + '; font-size: 20px; font-weight: 700; line-height: 1.4; text-align: left;';

    /* 摘录框 */
    S['.lp-quote'] = 'margin: 1.8em 8px; padding: 18px 20px 20px; border: 1px solid ' + p.border + '; border-radius: ' + p.radius + '; background-color: #FFFFFF; box-shadow: 0 6px 18px rgba(0,0,0,0.08); box-sizing: border-box;';
    S['.lp-quote.is-soft'] = 'border: 0; border-radius: ' + p.radius + '; background-color: ' + p.soft + '; box-shadow: none;';
    S['.lp-quote.is-line'] = 'padding: 6px 0 6px 16px; border: 0; border-left: 4px solid ' + p.accent + '; border-radius: 0; background-color: transparent; box-shadow: none;';
    S['.lp-quote-top'] = 'display: flex; align-items: center; justify-content: space-between;';
    S['.lp-quote-dot-1'] = dot(p.dots[0]);
    S['.lp-quote-dot-2'] = dot(p.dots[1]);
    S['.lp-quote-dot-3'] = dot(p.dots[2]);
    S['.lp-quote-en'] = 'color: ' + p.muted + '; font-family: ' + f + '; font-size: 10px; font-weight: 400; line-height: 1; letter-spacing: 0.6px; text-align: right;';
    S['.lp-quote-rule'] = 'height: 0; margin: 14px 0 12px; border-top: 1px solid ' + p.border + ';';
    S['.lp-quote-text'] = 'margin: 0; color: ' + p.quoteInk + '; font-family: ' + f + '; font-size: 16px; font-weight: 400; line-height: 1.85; letter-spacing: 0.3px; text-align: left;';

    return S;
  }

  function el(S, key, tag, cls, inner, extra) {
    var st = (S[key] || '') + (extra ? ' ' + extra : '');
    return '<' + tag + ' class="' + cls + '" style="' + st + '">' + inner + '</' + tag + '>';
  }

  /* 公众号编辑器粘贴外部 HTML 时会清掉 flex 相关样式，横排元素会掉位、
     重叠或跑到文字中间。生成正文后统一把 flex 横排改写成 table 单行列
     —— 表格是微信正文原生支持的布局，复制过去不会散架。 */
  function cleanFlexStr(s) {
    return String(s || '')
      .replace(/display\s*:\s*flex\s*;?/gi, '')
      .replace(/align-items\s*:[^;]*;?/gi, '')
      .replace(/justify-content\s*:[^;]*;?/gi, '')
      .replace(/flex-shrink\s*:[^;]*;?/gi, '')
      .replace(/flex\s*:\s*1\s*;?/gi, '')
      .replace(/gap\s*:[^;]*;?/gi, '')
      .replace(/\s{2,}/g, ' ').trim();
  }

  function cleanFlexCss(s) {
    return String(s || '')
      .replace(/display\s*:\s*flex\s*;?/gi, '')
      .replace(/align-items\s*:[^;}]*;?/gi, '')
      .replace(/justify-content\s*:[^;}]*;?/gi, '')
      .replace(/flex-shrink\s*:[^;}]*;?/gi, '')
      .replace(/flex\s*:\s*1\s*;?/gi, '')
      .replace(/gap\s*:[^;}]*;?/gi, '');
  }

  function wechatCompatible(html) {
    if (typeof DOMParser === 'undefined') return html;
    var doc, root;
    try {
      doc = new DOMParser().parseFromString('<div id="lpwx">' + html + '</div>', 'text/html');
      root = doc.getElementById('lpwx');
    } catch (e) { return html; }
    if (!root) return html;

    var boxes = Array.prototype.slice.call(root.querySelectorAll('[style]'))
      .filter(function (e) { return /display\s*:\s*flex/i.test(e.getAttribute('style') || ''); });
    // 逆序：先转内层 flex，再转外层，避免父容器先被替换后子节点失效。
    for (var k = boxes.length - 1; k >= 0; k--) {
      var box = boxes[k];
      if (!box.parentNode) continue;
      var st = box.getAttribute('style') || '';
      var children = Array.prototype.slice.call(box.children);
      if (!children.length) { box.setAttribute('style', cleanFlexStr(st)); continue; }
      var gapM = /gap\s*:\s*([\d.]+)px/i.exec(st);
      var gap = gapM ? parseFloat(gapM[1]) : 0;
      var alignM = /align-items\s*:\s*([^;]+)/i.exec(st);
      var av = alignM ? alignM[1].trim() : 'center';
      var valign = av === 'baseline' ? 'baseline' : (av === 'flex-end' ? 'bottom' : 'middle');
      var justify = /justify-content\s*:\s*space-between/i.test(st);

      var tbl = doc.createElement('table');
      tbl.setAttribute('cellpadding', '0');
      tbl.setAttribute('cellspacing', '0');
      tbl.setAttribute('class', box.getAttribute('class') || '');
      var base = cleanFlexStr(st);
      // 主程序对 <table> 有通用规则（width:100% + margin:1.4em 8px），
      // 「100% 宽 + 左右 margin / padding」会撑出容器、冒出横向滚动条。
      // 统一把左右 margin 归零，只保留上下间距，并让 padding 计入宽度。
      var mM = /(?:^|;)\s*margin\s*:\s*([^;]+)/i.exec(base);
      var marginDecl = ' margin: 0;';
      if (mM) {
        var mp = mM[1].trim().split(/\s+/);
        var mt = mp[0], mb = mp.length >= 3 ? mp[2] : mp[0];
        marginDecl = ' margin: ' + mt + ' 0 ' + mb + ' 0;';
      }
      base = base.replace(/\s*margin(?:-(?:left|right|top|bottom))?\s*:\s*[^;]+;?/gi, ' ');
      tbl.setAttribute('style', (base ? base + '; ' : '') +
        'border-collapse: collapse; border: 0; box-sizing: border-box;' + marginDecl);
      var tbody = doc.createElement('tbody'), tr = doc.createElement('tr');
      children.forEach(function (ch, ci) {
        var cs = ch.getAttribute('style') || '';
        var cleaned = cleanFlexStr(cs);
        var grow = /flex\s*:\s*1/i.test(cs);
        // 等分色块 / 连接线原来靠 flex:1 撑宽并带 margin-right，
        // 改成表格列后必须去掉横向 margin，否则内容撑出容器出现滚动条。
        if (grow) cleaned = cleaned.replace(/margin(?:-(?:left|right|top|bottom))?\s*:\s*[^;]*;?/gi, '');
        var chStyle = cleaned + (grow ? ' width: 100%;' : '') +
          ' display: inline-block; vertical-align: ' + valign + ';';
        ch.setAttribute('style', chStyle);
        // 主程序会给所有 <table>/<td> 内联通用表格样式（padding + 灰色边框），
        // 不覆盖的话目录项、进度条会变成一格一格的方框。
        var tdStyle = 'padding: 0; border: 0; color: inherit; font-size: inherit; ' +
          'text-align: inherit; vertical-align: ' + valign + ';';
        if (grow || children.length === 1) tdStyle += ' width: 100%;';
        if (justify && ci === children.length - 1) tdStyle += ' width: 100%; text-align: right;';
        if (gap && ci < children.length - 1) tdStyle += ' padding-right: ' + Math.round(gap / 2) + 'px;';
        if (gap && ci > 0) tdStyle += ' padding-left: ' + Math.round(gap / 2) + 'px;';
        var td = doc.createElement('td');
        td.setAttribute('style', tdStyle);
        td.appendChild(ch);
        tr.appendChild(td);
      });
      tbody.appendChild(tr); tbl.appendChild(tbody);
      box.parentNode.replaceChild(tbl, box);
    }
    // 兜底：任何残留的 flex 声明都从 inline style 里抹掉。
    Array.prototype.slice.call(root.querySelectorAll('[style]')).forEach(function (e) {
      var s = e.getAttribute('style') || '';
      if (/display\s*:\s*flex|flex\s*:\s*1|flex-shrink|align-items|justify-content|gap\s*:/i.test(s)) {
        e.setAttribute('style', cleanFlexStr(s));
      }
    });
    return root.innerHTML;
  }

  function metaHTML(text, S) {
    return el(S, '.lp-meta', 'section', 'lp-meta', esc(text));
  }

  function dotsHTML(S, prefix) {
    return el(S, '.' + prefix + '-dot-1', 'span', prefix + '-dot', '') +
      el(S, '.' + prefix + '-dot-2', 'span', prefix + '-dot', '') +
      el(S, '.' + prefix + '-dot-3', 'span', prefix + '-dot', '');
  }

  function abstractHTML(text, c, S) {
    var style = c.abstractStyle;
    if (style === 'none') return '';
    var body = el(S, '.lp-abs-body', 'section', 'lp-abs-body', esc(text));
    if (style === 'plain') return el(S, '.lp-abs-plain', 'section', 'lp-abs-plain', body);

    if (style === 'dash') {
      // 公众号编辑器会清掉 flex，原来「||| + 空虚线 span」的横排会错位。
      // 改为纯块级：上下虚线由容器 border 提供，||| 各自单独成行，绝不依赖 flex。
      var d = c.deco ? '|||' : '';
      var pp = palette();
      var deco = 'margin: 0; padding: 0; color: ' + pp.accent + '; font-family: ' + pp.font +
        '; font-size: 12px; font-weight: 700; line-height: 1; letter-spacing: 2px;';
      var top = d ? '<section class="lp-abs-deco-line" style="' + deco +
        ' text-align: left; margin: 0 0 10px;">' + d + '</section>' : '';
      var bottom = d ? '<section class="lp-abs-deco-line" style="' + deco +
        ' text-align: right; margin: 10px 0 0;">' + d + '</section>' : '';
      return el(S, '.lp-abs-dash', 'section', 'lp-abs-dash', top + body + bottom);
    }

    var key = style === 'card' ? '.lp-abs-card' : '.lp-abs-frame';
    var cls = style === 'card' ? 'lp-abs-card' : 'lp-abs-frame';
    var topRow = el(S, '.lp-abs-top', 'section', 'lp-abs-top',
      '<span>' + dotsHTML(S, 'lp-abs') + '</span>');
    var hr = el(S, '.lp-abs-hr', 'section', 'lp-abs-hr', '');
    var foot = el(S, '.lp-abs-foot', 'section', 'lp-abs-foot',
      '<span></span>' + el(S, '.lp-abs-slash', 'span', 'lp-abs-slash', '//'));
    return el(S, key, 'section', cls, topRow + hr + body + (style === 'frame' ? foot : ''));
  }

  function tocHTML(chs, c, S) {
    if (!c.toc || c.tocStyle === 'none' || !chs || !chs.length) return '';
    var cls = 'lp-toc' + (c.tocStyle === 'list' ? ' is-list' : (c.tocStyle === 'plain' ? ' is-plain' : ''));
    var key = '.lp-toc' + (c.tocStyle === 'list' ? '.is-list' : (c.tocStyle === 'plain' ? '.is-plain' : ''));
    var items = chs.map(function (t, i) {
      var last = i === chs.length - 1;
      var extra = last ? 'border-bottom: 0; padding-bottom: 0;' : '';
      return el(S, '.lp-toc-item', 'section', 'lp-toc-item',
        (c.hideNumber ? '' : el(S, '.lp-toc-no', 'span', 'lp-toc-no', pad(i + 1))) +
        el(S, '.lp-toc-text', 'span', 'lp-toc-text', esc(t)) +
        el(S, '.lp-toc-dots', 'span', 'lp-toc-dots', '···'), extra);
    }).join('');
    var head = el(S, '.lp-toc-head', 'section', 'lp-toc-head',
      '目录 <span style="' + (S['.lp-toc-head span'] || '') + '">CONTENTS</span>');
    return el(S, key, 'section', cls, head + items);
  }

  function sectionHTML(no, text, c, S, showNo) {
    // showNo=false：只隐藏数字编号，章节条本身仍按所选样式完整渲染
    // （下划线 / 胶囊 / 色带 / 竖线等版式特征都保留，避免退回统一标题块）。
    var withNo = showNo !== false;
    var num = withNo ? no : null;
    switch (c.sectionStyle) {
      case 'none':
        return '<h2 style="color: ' + palette().ink + '; font-size: 20px; font-weight: 700; line-height: 1.5;">' + esc(text) + '</h2>';
      case 'number':
        return el(S, '.lp-sec-n', 'section', 'lp-sec-n',
          el(S, '.lp-sec-n-row', 'section', 'lp-sec-n-row',
            (num ? el(S, '.lp-sec-n-no', 'span', 'lp-sec-n-no', num) : '') +
            el(S, '.lp-sec-n-mid', 'section', 'lp-sec-n-mid',
              el(S, '.lp-sec-n-title', 'section', 'lp-sec-n-title', esc(text))) +
            el(S, '.lp-sec-n-fade', 'span', 'lp-sec-n-fade', '')) +
          el(S, '.lp-sec-n-line', 'section', 'lp-sec-n-line', ''));
      case 'circle':
        return el(S, '.lp-sec-y', 'section', 'lp-sec-y',
          el(S, '.lp-sec-y-row', 'section', 'lp-sec-y-row',
            (num ? el(S, '.lp-sec-y-no', 'span', 'lp-sec-y-no', num) : '') +
            el(S, '.lp-sec-y-title', 'span', 'lp-sec-y-title', esc(text))));
      case 'underline':
        return el(S, '.lp-sec-u', 'section', 'lp-sec-u',
          (num ? el(S, '.lp-sec-u-no', 'span', 'lp-sec-u-no', num) : '') +
          el(S, '.lp-sec-u-title', 'span', 'lp-sec-u-title', esc(text)));
      case 'pill':
        return el(S, '.lp-sec-p', 'section', 'lp-sec-p',
          el(S, '.lp-sec-p-no', 'span', 'lp-sec-p-no', withNo ? '第 ' + no + ' 章' : '章节') +
          el(S, '.lp-sec-p-title', 'section', 'lp-sec-p-title', esc(text)));
      case 'ribbon':
        return el(S, '.lp-sec-r', 'section', 'lp-sec-r',
          el(S, '.lp-sec-r-top', 'section', 'lp-sec-r-top', '') +
          el(S, '.lp-sec-r-row', 'section', 'lp-sec-r-row',
            (num ? el(S, '.lp-sec-r-no', 'span', 'lp-sec-r-no', num) : '') +
            el(S, '.lp-sec-r-title', 'span', 'lp-sec-r-title', esc(text))));
      case 'side':
        return el(S, '.lp-sec-s', 'section', 'lp-sec-s',
          el(S, '.lp-sec-s-no', 'span', 'lp-sec-s-no', withNo ? '第 ' + no + ' 章' : '章节') +
          el(S, '.lp-sec-s-title', 'span', 'lp-sec-s-title', esc(text)));
      default:
        return el(S, '.lp-section', 'section', 'lp-section',
          (num ? el(S, '.lp-section-no', 'span', 'lp-section-no', num) +
                 el(S, '.lp-section-arrow', 'span', 'lp-section-arrow', '▸') : '') +
          el(S, '.lp-section-text', 'span', 'lp-section-text', esc(text)));
    }
  }

  function quoteHTML(text, c, S) {
    if (!c.quote || c.quoteStyle === 'none' || !text) return '';
    var cls = 'lp-quote' + (c.quoteStyle === 'soft' ? ' is-soft' : (c.quoteStyle === 'line' ? ' is-line' : ''));
    var key = '.lp-quote' + (c.quoteStyle === 'soft' ? '.is-soft' : (c.quoteStyle === 'line' ? '.is-line' : ''));
    var top = el(S, '.lp-quote-top', 'section', 'lp-quote-top',
      '<span>' + dotsHTML(S, 'lp-quote') + '</span>');
    var hr = el(S, '.lp-quote-rule', 'section', 'lp-quote-rule', '');
    var body = el(S, '.lp-quote-text', 'section', 'lp-quote-text', esc(text));
    return el(S, key, 'section', cls, top + hr + body);
  }

  function insertAfterH1(html, frag) {
    if (!frag) return html;
    var m = /<\/h1>/i.exec(html);
    if (m) { var at = m.index + m[0].length; return html.slice(0, at) + frag + html.slice(at); }
    return frag + html;
  }

  function replaceMarker(html, name, builder) {
    var pRe = new RegExp('<p>\\s*\\[' + name + '(?::([^\\]]*))?\\]\\s*<\\/p>', 'g');
    html = html.replace(pRe, function (m, a) { return builder(a || ''); });
    var re = new RegExp('\\[' + name + '(?::([^\\]]*))?\\]', 'g');
    return html.replace(re, function (m, a) { return builder(a || ''); });
  }

  /** 进度条样式以设置面板实际保存的 reading-progress 配置为准 */
  function activeProgressStyle(c) {
    try {
      var pg = window.LPReadingProgress;
      if (pg && typeof pg.config === 'function') {
        var s = pg.config().style;
        if (s) return s;
      }
    } catch (e) {}
    return c.progressStyle;
  }

  /** 主入口：把渲染后的正文 HTML 改造成设置所选的正文模块 */
  function transform(html, md) {
    html = String(html == null ? '' : html);
    md = String(md == null ? '' : md);
    var c = config(), S = styles(), pgStyle = activeProgressStyle(c);
    var chs = chapters(md), total = chs.length;
    var hasIntroBlock = /:::\s*intro/i.test(stripCode(md));
    var hasManualAbstract = /\[LP_ABSTRACT(?::|\])/.test(md);
    var hasManualToc = /\[LP_TOC\]/.test(md);
    var hasManualMeta = /\[LP_META(?::|\])/.test(md);
    var hasManualQuote = /\[LP_QUOTE(?::|\])/.test(md);
    var hasMapSlot = html.indexOf('<!--ARTICLE_MAP-->') >= 0;

    // 1) :::intro → 摘要框
    var introDone = false;
    if (c.abstract && c.abstractStyle !== 'none' && !hasManualAbstract && hasIntroBlock) {
      var it = introText(md) || c.abstractText || firstParagraph(md);
      var re = /<section[^>]*class="[^"]*\bcontainer-intro\b[^"]*"[^>]*>[\s\S]*?<\/section>/i;
      if (it && re.test(html)) {
        var meta = (c.meta && !hasManualMeta && c.metaText) ? metaHTML(c.metaText, S) : '';
        html = html.replace(re, meta + abstractHTML(it, c, S));
        introDone = true;
      }
    }

    // 2) [TOC] 占位符 → 目录条
    var tocDone = false;
    if (hasMapSlot && chs.length && c.toc && c.tocStyle !== 'none') {
      html = html.split('<!--ARTICLE_MAP-->').join(tocHTML(chs, c, S));
      tocDone = true;
    }

    // 3) :::highlight → 摘录框（可关；与手动 [LP_QUOTE] 可共存）
    if (c.quote && c.quoteAuto && c.quoteStyle !== 'none') {
      var hRe = /<section[^>]*class="[^"]*\bcontainer-highlight\b[^"]*"[^>]*>[\s\S]*?<\/section>/gi;
      html = html.replace(hRe, function (m) {
        var t = plain(m).trim();
        return t ? quoteHTML(t, c, S) : m;
      });
    }

    // 4) 手动占位符
    html = replaceMarker(html, 'LP_META', function (a) {
      return c.meta && a.trim() ? metaHTML(a.trim(), S) : '';
    });
    html = replaceMarker(html, 'LP_ABSTRACT', function (a) {
      var t = a.trim() || c.abstractText || firstParagraph(md);
      return c.abstract && t ? abstractHTML(t, c, S) : '';
    });
    html = replaceMarker(html, 'LP_TOC', function () {
      if (!c.toc || !chs.length) return '';
      tocDone = true;
      return tocHTML(chs, c, S);
    });
    html = replaceMarker(html, 'LP_QUOTE', function (a) {
      var parts = String(a || '').split('|');
      // 兼容旧语法 [LP_QUOTE:中文|英文]，现在只取中文，不显示英文副标题。
      return quoteHTML((parts[0] || '').trim(), c, S);
    });

    // 5) 自动补：没有 intro、没有手动标记时，在标题后插入摘要框 + 目录条
    var auto = '';
    if (c.abstract && c.abstractStyle !== 'none' && !hasManualAbstract && !introDone && !hasIntroBlock) {
      var t = c.abstractText || firstParagraph(md);
      if (t) {
        if (c.meta && !hasManualMeta && c.metaText) auto += metaHTML(c.metaText, S);
        auto += abstractHTML(t, c, S);
      }
    }
    if (c.toc && c.tocStyle !== 'none' && !tocDone && chs.length >= 2) auto += tocHTML(chs, c, S);
    if (auto) html = insertAfterH1(html, auto);

    // 6) 顶部总览进度卡片（可选，默认关）
    if (c.progressTop && typeof window.LPReadingProgress !== 'undefined' &&
        typeof window.LPReadingProgress.articleHTML === 'function') {
      var topCard = window.LPReadingProgress.articleHTML(md, c.hideNumber);
      if (topCard) {
        var at = html.indexOf('class="lp-toc"');
        if (at < 0) at = html.indexOf('class="lp-sec');
        if (at >= 0) {
          var st = html.lastIndexOf('<', at);
          html = html.slice(0, st) + topCard + html.slice(st);
        }
      }
    }

    // 7) 每个 H2 → 章节条 + 「LAYER 0N / 0M」章节进度条（进度跟着章节走）
    var idx = 0;
    html = html.replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, function (m, inner) {
      idx++;
      var title = plain(inner).replace(/^\s*(?:\d{1,2}|[一二三四五六七八九十]+)\s*[\.、·:：\-]?\s*/, '').trim();
      var out = '';
      if (c.progress && total >= 1 && typeof window.LPReadingProgress !== 'undefined' &&
          typeof window.LPReadingProgress.chapterHTML === 'function') {
        out += window.LPReadingProgress.chapterHTML(idx, total, title, pgStyle, c.hideNumber);
      }
      // 章节条样式始终生效；sectionBar 只控制章节条上的 01 / 02 编号，
      // hideNumber（设置里的「关闭序号」）再统一关掉目录条、进度条的章节序号。
      // 旧行为：开关一关就保留原 H2（主 JS 的统一标题块），导致下方样式选择完全失效。
      out += title ? sectionHTML(pad(idx), title, c, S, c.sectionBar && !c.hideNumber) : m;
      return out;
    });

    return wechatCompatible(html);
  }

  /** 文末提示框：类型决定图标与提示色，放在作者栏上方 */
  function noticeBar() {
    var c = config();
    if (!c.notice) return '';
    var text = String(c.noticeText || '').trim();
    if (!text) return '';
    var types = {
      tip: { icon: 'i', color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE', label: '提示' },
      warning: { icon: '!', color: '#B45309', bg: '#FFFBEB', border: '#FCD34D', label: '警示' },
      declaration: { icon: '§', color: '#7C3AED', bg: '#F5F3FF', border: '#DDD6FE', label: '声明' },
      note: { icon: 'i', color: '#0F766E', bg: '#F0FDFA', border: '#99F6E4', label: '说明' },
      danger: { icon: '×', color: '#B91C1C', bg: '#FEF2F2', border: '#FECACA', label: '危险提醒' }
    };
    var t = types[c.noticeType] || types.declaration;
    var font = "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif";
    // 图标 + 文字改写成 table 两列：原来用 inline-block + calc(100% - 34px)，
    // 公众号会清掉 calc，导致文字换行错位。表格列宽由浏览器自动分配，最稳。
    return '<section class="lp-notice-box" data-lp-notice="' + esc(c.noticeType) + '" style="margin: 0 8px 18px; padding: 12px 14px; ' +
      'background: ' + t.bg + '; border-left: 3px solid ' + t.color + '; border-radius: 3px; ' +
      'box-sizing: border-box;">' +
      '<table cellpadding="0" cellspacing="0" style="width: 100%; border-collapse: collapse; border: 0; box-sizing: border-box; margin: 0;"><tbody><tr>' +
      '<td style="width: 31px; vertical-align: top; padding: 0; border: 0; color: inherit; font-size: inherit; text-align: inherit;">' +
      '<span style="display: inline-block; width: 22px; height: 22px; border-radius: 50%; ' +
      'background: ' + t.color + '; color: #fff; font-family: Georgia, serif; font-size: 14px; font-weight: 700; ' +
      'line-height: 22px; text-align: center;">' + t.icon + '</span></td>' +
      '<td style="vertical-align: top; padding: 0; border: 0; color: inherit; font-size: inherit; text-align: inherit;">' +
      '<span style="display: block; color: ' + t.color + '; font-family: ' + font + '; ' +
      'font-size: 13px; font-weight: 500; line-height: 1.75; text-align: left; ' +
      'white-space: pre-wrap; word-break: break-word;">' + esc(text) + '</span></td>' +
      '</tr></tbody></table></section>';
  }

  /** 随机 Emoji 头像：首次随机挑一枚并记住，之后沿用；force=true 重新随机 */
  function pickEmoji(force) {
    var cur = '';
    try { cur = localStorage.getItem(EMOJI_KEY) || ''; } catch (e) {}
    if (!force && cur && EMOJI_POOL.indexOf(cur) >= 0) return cur;
    var next = cur;
    for (var i = 0; i < 12 && next === cur; i++) {
      next = EMOJI_POOL[Math.floor(Math.random() * EMOJI_POOL.length)];
    }
    if (next === cur) next = EMOJI_POOL[(EMOJI_POOL.indexOf(cur) + 1) % EMOJI_POOL.length];
    try { localStorage.setItem(EMOJI_KEY, next); } catch (e) {}
    return next;
  }

  /** 文末作者栏：左正圆 Emoji 头像 + 右侧文字，文字颜色跟随正文模板 */
  function authorBar(opts) {
    opts = opts || {};
    var p = palette();
    var name = String(opts.author == null ? '' : opts.author).trim() || '电我 | Markdown 格式轻松转成公众号排版';
    var av = String(opts.avatar == null ? '' : opts.avatar).trim();
    // 主 JS 传入的 accent 来自正文模板 token（h2Dark），已随模板 / 自定义强调色变化。
    var accent = opts.accent || p.accent;
    var font = p.font;
    var emojiFont = "'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
    var lines = name.split(/\r?\n/);
    var first = (lines[0] || name).trim();
    var box = 'display: inline-block; vertical-align: middle; box-sizing: border-box;';
    var avatar;
    // 只有 http(s) 图床 / data 图片能进公众号；其余（留空、本地路径、旧 LOGO 路径）统一用随机 Emoji。
    if (/^https?:\/\//i.test(av) || /^data:image\//i.test(av)) {
      // 固定尺寸正圆容器裁切，避免正文通用 img { height:auto } 把头像拉成椭圆。
      avatar = '<section class="lp-author-avatar" style="' + box +
        ' width: 72px !important; height: 72px !important; max-width: 72px !important; ' +
        'overflow: hidden !important; border-radius: 50% !important; ' +
        'background: ' + p.soft + '; text-align: center; line-height: 1;">' +
        '<img src="' + esc(av) + '" alt="' + esc(first) + '" style="' + box +
        ' display: block; margin: 0 !important; width: 72px !important; height: 72px !important; ' +
        'max-width: none !important; border-radius: 50% !important; ' +
        'object-fit: cover !important; object-position: 50% 50% !important;" /></section>';
    } else {
      // Emoji 是纯文本字符，复制进公众号后不依赖图床，也不会被过滤成空白。
      avatar = '<section class="lp-author-avatar" style="' + box +
        ' width: 72px !important; height: 72px !important; max-width: 72px !important; ' +
        'overflow: hidden !important; border-radius: 50% !important; ' +
        'background: ' + p.soft + '; border: 1px solid ' + p.border + '; ' +
        'font-family: ' + emojiFont + '; font-size: 38px !important; ' +
        'line-height: 70px !important; text-align: center;">' +
        pickEmoji(false) + '</section>';
    }
    var label = '<span style="display: block; color: ' + accent + '; font-family: ' + font +
      '; font-size: 14px; font-weight: 400; line-height: 1.8; letter-spacing: 0.02em; text-align: left;">' +
      lines.map(function (line) {
        return '<span style="display: block;">' + (line.trim() ? esc(line) : '&nbsp;') + '</span>';
      }).join('') + '</span>';
    var nc = config();
    var hasNotice = nc.notice && String(nc.noticeText || '').trim();
    // 头像 + 文字同样改写成 table 两列，避免 inline-block + calc 在公众号里失效。
    return noticeBar() + '<section class="lp-author-bar" style="margin: ' + (hasNotice ? '0' : '2.4em') + ' 8px 0.8em; ' +
      'padding: 18px 0; border-top: 1px solid ' + p.border + '; ' +
      'border-bottom: 1px solid ' + p.border + '; box-sizing: border-box;">' +
      '<table cellpadding="0" cellspacing="0" style="width: 100%; border-collapse: collapse; border: 0; box-sizing: border-box; margin: 0;"><tbody><tr>' +
      '<td style="width: 72px; vertical-align: middle; padding: 0; border: 0; color: inherit; font-size: inherit; text-align: inherit;">' + avatar + '</td>' +
      '<td style="vertical-align: middle; padding: 0 0 0 16px; border: 0; color: inherit; font-size: inherit; text-align: left;">' + label + '</td>' +
      '</tr></tbody></table></section>';
  }

  /** 供 article-templates.js 的 css() 追加，进入复制 HTML */
  function css() {
    var S = styles(), out = ['/* 乐平 · 正文模块（设置所选样式） */'];
    Object.keys(S).forEach(function (k) {
      out.push('.wechat-markdown-root ' + k + ' { ' + S[k] + ' }');
    });
    out.push('.wechat-markdown-root .lp-abs-line.is-bottom { margin: 12px 0 0; }');
    out.push('.wechat-markdown-root .lp-toc-item:last-child { border-bottom: 0; padding-bottom: 0; }');
    out.push('.wechat-markdown-root .lp-author-bar { font-size: 0; }');
    // 复制前清除样式表里的 flex 声明，避免 juice 内联时把它们重新写回元素。
    return cleanFlexCss(out.join('\n'));
  }

  function comboText() {
    return [
      '[LP_META:企业新闻 · 公司动态]',
      '[LP_ABSTRACT:近日，公司召开年度工作会议，回顾一年来的工作成果，分析面临的机遇与挑战。]',
      '[LP_TOC]',
      ''
    ].join('\n');
  }

  window.LPArticleBlocks = {
    key: KEY,
    defaults: DEFAULTS,
    options: OPTIONS,
    palettes: function () {
      var tpl = (typeof window.LPArticleTemplates !== 'undefined' && window.LPArticleTemplates.active())
        ? window.LPArticleTemplates.palette() : null;
      return [{ id: 'template', name: '随模板', accent: tpl ? tpl.accent : '#C54845', accent2: tpl ? tpl.accent2 : '#E37A65' }]
        .concat(PALETTES.map(function (x) { return { id: x.id, name: x.name, accent: x.accent, accent2: x.accent2 }; }));
    },
    config: config,
    set: save,
    reset: reset,
    palette: palette,
    chapters: chapters,
    styles: styles,
    css: css,
    transform: transform,
    noticeBar: noticeBar,
    authorBar: authorBar,
    emojiAvatar: pickEmoji,
    currentEmoji: function () { return pickEmoji(false); },
    comboText: comboText,
    en: EN
  };
})();
