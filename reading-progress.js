/* DW公众号排版助手 · 阅读进度条
 *
 * 进度跟着章节走：每个 ## 章节标题上方插入一条 LAYER 0N / 0M 进度条，
 * 第 N 章亮 N 段，是公众号正文内容，复制后静态显示（微信正文不支持脚本）。
 * 顶部「全文导览」卡片变成可选项，由 article-blocks.js 的 progressTop 决定。
 * 所有颜色取自设置里的「模块配色」，与正文模板互不联动。
 */
(function () {
  'use strict';

  var KEY = 'leping.readingProgress.v1';
  var DEFAULTS = { article: false, style: 'segmented', label: true, live: false };
  var STYLES = ['segmented', 'line', 'dots', 'steps', 'percent', 'grid'];

  function config() {
    var out = {}, k;
    for (k in DEFAULTS) out[k] = DEFAULTS[k];
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (saved && typeof saved === 'object') {
        ['article', 'live', 'label'].forEach(function (f) {
          if (typeof saved[f] === 'boolean') out[f] = saved[f];
        });
        if (STYLES.indexOf(saved.style) >= 0) out.style = saved.style;
      }
    } catch (e) {}
    return out;
  }

  function emit() {
    var c = config();
    document.dispatchEvent(new CustomEvent('leping-progress-change', { detail: c }));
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
    try { localStorage.removeItem(KEY); } catch (e) {}
    return emit();
  }

  /** 颜色完全取自「模块配色」设置 */
  function palette() {
    var B = window.LPArticleBlocks;
    if (B && typeof B.palette === 'function') return B.palette();
    return {
      accent: '#C54845', accent2: '#E37A65', soft: '#F5F0EB', border: '#E8E1D8',
      ink: '#26292C', text: '#33363A', muted: '#878B8E', radius: '2px',
      font: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif",
      grad: 'linear-gradient(90deg,#C54845,#E37A65)'
    };
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function stripCode(md) {
    return String(md == null ? '' : md).replace(/```[\s\S]*?```/g, '').replace(/~~~[\s\S]*?~~~/g, '');
  }

  function chapters(md) {
    var clean = stripCode(md), out = [], re = /^##\s+(.+?)\s*#*\s*$/gm, m;
    while ((m = re.exec(clean))) {
      var t = m[1].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*_~]/g, '').trim();
      if (t) out.push(t);
    }
    return out.slice(0, 10);
  }

  function wordCount(md) {
    var s = stripCode(md)
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, '')
      .replace(/[#>*_~`|\-]/g, '');
    var cjk = (s.match(/[\u4e00-\u9fff]/g) || []).length;
    var words = (s.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9]+/g) || []).length;
    return cjk + words;
  }

  function minutes(md) {
    var speed = 550;
    try {
      var api = window.LPArticleTemplates;
      if (api && typeof api.config === 'function') speed = Number(api.config().readingSpeed) || 550;
    } catch (e) {}
    return Math.max(1, Math.ceil(wordCount(md) / speed));
  }

  /** 6 种进度条骨架，颜色直接写进 inline style，保证微信里生效 */
  function bar(n, done, style, p) {
    var wrap = 'display: flex; align-items: center; width: 100%; margin: 12px 0 9px; box-sizing: border-box;';
    var pct = Math.round(done / n * 100);
    var i, parts, st;

    if (style === 'line') {
      var track = 'width: 100%; height: 6px; border-radius: ' + p.radius + '; background-color: ' + p.border + '; overflow: hidden; box-sizing: border-box;';
      var fill = 'width: ' + pct + '%; height: 6px; border-radius: ' + p.radius + '; background-color: ' + p.accent + '; background-image: ' + p.grad + ';';
      return '<section class="lp-pg-bar" style="' + wrap + '">' +
        '<section class="lp-pg-track" style="' + track + '">' +
        '<section class="lp-pg-fill" style="' + fill + '"></section></section></section>';
    }

    if (style === 'dots') {
      parts = [];
      for (i = 0; i < n; i++) {
        var on = i < done;
        st = 'flex-shrink: 0; width: ' + (on ? 12 : 10) + 'px; height: ' + (on ? 12 : 10) + 'px; ' +
          'border-radius: 50%; background-color: ' + (on ? p.accent : p.border) + '; ' +
          (on ? 'box-shadow: 0 0 0 3px ' + p.soft + '; ' : '') + 'box-sizing: border-box;';
        parts.push('<section class="lp-pg-dot' + (on ? ' is-done' : '') + '" style="' + st + '"></section>');
        if (i < n - 1) {
          parts.push('<section class="lp-pg-dot-line" style="flex: 1; height: 1px; margin: 0 4px; background-color: ' + p.border + '; box-sizing: border-box;"></section>');
        }
      }
      return '<section class="lp-pg-bar is-dots" style="' + wrap + '">' + parts.join('') + '</section>';
    }

    if (style === 'steps') {
      parts = [];
      for (i = 0; i < n; i++) {
        var stepOn = i < done;
        st = 'flex-shrink: 0; width: 22px; height: 22px; border-radius: 50%; ' +
          'background-color: ' + (stepOn ? p.accent : p.border) + '; ' +
          'color: ' + (stepOn ? '#FFFFFF' : p.muted) + '; font-family: ' + p.font + '; ' +
          'font-size: 10px; font-weight: 700; line-height: 22px; text-align: center; box-sizing: border-box;';
        parts.push('<section class="lp-pg-step' + (stepOn ? ' is-done' : '') + '" style="' + st + '">' + pad(i + 1) + '</section>');
        if (i < n - 1) {
          var lineOn = i < done - 1;
          parts.push('<section class="lp-pg-step-line' + (lineOn ? ' is-done' : '') + '" style="flex: 1; height: 2px; margin: 0 3px; background-color: ' + (lineOn ? p.accent : p.border) + '; box-sizing: border-box;"></section>');
        }
      }
      return '<section class="lp-pg-bar is-steps" style="' + wrap + '">' + parts.join('') + '</section>';
    }

    if (style === 'percent') {
      var pTrack = 'flex: 1; height: 8px; border: 1px solid ' + p.border + '; border-radius: 999px; background-color: #FFFFFF; overflow: hidden; box-sizing: border-box;';
      var pFill = 'width: ' + pct + '%; height: 100%; background-color: ' + p.accent + '; background-image: ' + p.grad + ';';
      var pNum = 'flex-shrink: 0; min-width: 42px; margin-left: 10px; color: ' + p.accent + '; font-family: ' + p.font + '; font-size: 13px; font-weight: 700; line-height: 1.4; text-align: right;';
      return '<section class="lp-pg-bar is-percent" style="' + wrap + '">' +
        '<section class="lp-pg-track" style="' + pTrack + '"><section class="lp-pg-fill" style="' + pFill + '"></section></section>' +
        '<span class="lp-pg-percent" style="' + pNum + '">' + pct + '%</span></section>';
    }

    if (style === 'grid') {
      parts = [];
      for (i = 0; i < n; i++) {
        var cellOn = i < done;
        st = 'flex: 1; height: 16px; border: 1px solid ' + (cellOn ? p.accent : p.border) + '; ' +
          'border-radius: 2px; background-color: ' + (cellOn ? p.accent : 'transparent') + '; ' +
          'background-image: ' + (cellOn ? p.grad : 'none') + '; box-sizing: border-box;' +
          (i < n - 1 ? ' margin-right: 4px;' : '');
        parts.push('<section class="lp-pg-cell' + (cellOn ? ' is-done' : '') + '" style="' + st + '"></section>');
      }
      return '<section class="lp-pg-bar is-grid" style="' + wrap + '">' + parts.join('') + '</section>';
    }

    parts = [];
    for (i = 0; i < n; i++) {
      st = 'flex: 1; height: 6px; border-radius: ' + p.radius + '; background-color: ' +
        (i < done ? p.accent : p.border) + ';' +
        (i < done ? ' background-image: ' + p.grad + ';' : '') +
        (i < n - 1 ? ' margin-right: 6px;' : '');
      parts.push('<section class="lp-pg-seg' + (i < done ? ' is-done' : '') + '" style="' + st + '"></section>');
    }
    return '<section class="lp-pg-bar" style="' + wrap + '">' + parts.join('') + '</section>';
  }

  function labelStyle(p) {
    return 'margin: 0; color: ' + p.accent + '; font-family: ' + p.font + '; font-size: 12px; font-weight: 700; line-height: 1.5; letter-spacing: 2px; text-align: left;';
  }
  function mutedStyle(p) {
    return 'color: ' + p.muted + '; font-weight: 400; letter-spacing: 1px;';
  }
  function noteStyle(p) {
    return 'margin: 0; color: ' + p.muted + '; font-family: ' + p.font + '; font-size: 12px; font-weight: 400; line-height: 1.6; letter-spacing: 0.3px; text-align: left;';
  }
  function cardStyle() {
    return 'margin: 1.8em 8px 1.1em; padding: 0; box-sizing: border-box;';
  }

  /** 每章一条：LAYER 0N / 0M，第 N 章亮 N 段 —— 进度跟着章节走 */
  function chapterHTML(idx, total, title, style, hideNumber) {
    var c = config(), p = palette();
    var n = Math.max(1, total);          // 段数 = 章节数，进度与 LAYER 分母一致
    var done = Math.min(n, Math.max(1, idx));
    var pct = Math.round(idx / total * 100);
    var noNum = hideNumber === true;     // 设置里的「关闭序号」
    var label;
    if (!c.label) label = '';
    else if (noNum) {
      label = '<section class="lp-pg-label" style="' + labelStyle(p) + '">' +
        '<span class="lp-pg-muted" style="' + mutedStyle(p) + '">' + esc(title || '章节') + '</span></section>';
    } else {
      label = '<section class="lp-pg-label" style="' + labelStyle(p) + '">LAYER ' + pad(idx) + ' / ' + pad(total) +
        ' · <span class="lp-pg-muted" style="' + mutedStyle(p) + '">' + esc(title || '') + '</span></section>';
    }
    // 百分比与剩余章数属于进度数据，不是章节序号，关闭序号时仍保留。
    var note = (noNum ? '' : '第 ' + pad(idx) + ' / ' + pad(total) + ' 章 · ') + '已读 ' + pct + '%' +
      (idx < total ? ' · 还剩 ' + (total - idx) + ' 章' : ' · 全文完');
    return '<section class="lp-progress" data-lp-chapter="' + idx + '" style="' + cardStyle() + '">' +
      label +
      bar(n, done, style || c.style, p) +
      '<section class="lp-pg-note" style="' + noteStyle(p) + '">' + note + '</section>' +
      '</section>';
  }

  /** 顶部「全文导览」卡片（可选，默认不插） */
  function articleHTML(md, hideNumber) {
    var c = config(), p = palette();
    var chs = chapters(md);
    var n = Math.max(1, Math.min(12, chs.length || 4));
    var done = Math.max(1, n - 1);
    var noNum = hideNumber === true;
    var label = c.label
      ? '<section class="lp-pg-label" style="' + labelStyle(p) + '">' +
        (noNum ? '' : 'LAYER ' + pad(1) + ' / ' + pad(n) + ' · ') +
        '<span class="lp-pg-muted" style="' + mutedStyle(p) + '">全文导览</span></section>'
      : '';
    var title = '<section class="lp-pg-title" style="margin: 9px 0 0; color: ' + p.ink + '; font-family: ' + p.font + '; font-size: 20px; font-weight: 700; line-height: 1.45; text-align: left;">' +
      (noNum ? '跟着进度读下去' : '共 ' + n + ' 个章节，跟着进度读下去') + '</section>';
    return '<section class="lp-progress" data-lp-progress="article" style="' + cardStyle() + '">' +
      label + title + bar(n, done, c.style, p) +
      '<section class="lp-pg-note" style="' + noteStyle(p) + '">全文约 ' + wordCount(md).toLocaleString() +
      ' 字 · 预计 ' + minutes(md) + ' 分钟读完</section></section>';
  }

  /** 片段库用的手动「阶段进度条」：3/4 进行中 */
  function snippet(title, note, label) {
    var p = palette(), c = config();
    var t = title || '从公测到全量，分四步走';
    var nt = note || '每一步进展都会在公众号同步';
    var lb = label || '路线';
    return '<section class="lp-progress" data-lp-progress="snippet" style="' + cardStyle() + '">' +
      '<section class="lp-pg-label" style="' + labelStyle(p) + '">LAYER 03 / 04 · <span class="lp-pg-muted" style="' + mutedStyle(p) + '">' + esc(lb) + '</span></section>' +
      '<section class="lp-pg-title" style="margin: 9px 0 0; color: ' + p.ink + '; font-family: ' + p.font + '; font-size: 20px; font-weight: 700; line-height: 1.45; text-align: left;">' + esc(t) + '</section>' +
      bar(4, 3, c.style, p) +
      '<section class="lp-pg-note" style="' + noteStyle(p) + '">' + esc(nt) + '</section>' +
      '</section>';
  }

  var MARKER = 'LP_PROGRESS';
  function snippetFrom(arg) {
    var parts = String(arg || '').split('|');
    return snippet(
      (parts[0] || '').trim() || undefined,
      (parts[1] || '').trim() || undefined,
      (parts[2] || '').trim() || undefined
    );
  }
  function markerText(title, note, label) {
    return '[' + MARKER + ':' + [title || '从公测到全量，分四步走', note || '每一步进展都会在公众号同步', label || '路线'].join('|') + ']';
  }

  /** 供 article-templates.js 的 css() 调用，生成进入复制 HTML 的样式 */
  function css() {
    var p = palette();
    return [
      '/* 乐平 · 章节阅读进度条 */',
      '.wechat-markdown-root .lp-progress { margin: 1.8em 8px 1.1em; padding: 0; box-sizing: border-box; }',
      '.wechat-markdown-root .lp-progress section { text-indent: 0; box-sizing: border-box; }',
      '.wechat-markdown-root .lp-progress .lp-pg-label { margin: 0; color: ' + p.accent + '; font-size: 12px; font-weight: 700; line-height: 1.5; letter-spacing: 2px; text-align: left; }',
      '.wechat-markdown-root .lp-progress .lp-pg-label .lp-pg-muted { color: ' + p.muted + '; font-weight: 400; letter-spacing: 1px; }',
      '.wechat-markdown-root .lp-progress .lp-pg-title { margin: 9px 0 0; color: ' + p.ink + '; font-size: 20px; font-weight: 700; line-height: 1.45; text-align: left; }',
      '.wechat-markdown-root .lp-progress .lp-pg-bar { display: flex; align-items: center; width: 100%; margin: 12px 0 9px; }',
      '.wechat-markdown-root .lp-progress .lp-pg-seg { flex: 1; height: 6px; border-radius: ' + p.radius + '; background-color: ' + p.border + '; }',
      '.wechat-markdown-root .lp-progress .lp-pg-seg.is-done { background-color: ' + p.accent + '; background-image: ' + p.grad + '; }',
      '.wechat-markdown-root .lp-progress .lp-pg-track { width: 100%; height: 6px; border-radius: ' + p.radius + '; background-color: ' + p.border + '; overflow: hidden; }',
      '.wechat-markdown-root .lp-progress .lp-pg-fill { height: 6px; border-radius: ' + p.radius + '; background-color: ' + p.accent + '; background-image: ' + p.grad + '; }',
      '.wechat-markdown-root .lp-progress .lp-pg-dot { flex-shrink: 0; width: 10px; height: 10px; border-radius: 50%; background-color: ' + p.border + '; }',
      '.wechat-markdown-root .lp-progress .lp-pg-dot.is-done { width: 12px; height: 12px; background-color: ' + p.accent + '; box-shadow: 0 0 0 3px ' + p.soft + '; }',
      '.wechat-markdown-root .lp-progress .lp-pg-dot-line { flex: 1; height: 1px; margin: 0 4px; background-color: ' + p.border + '; }',
      '.wechat-markdown-root .lp-progress .lp-pg-step { flex-shrink: 0; width: 22px; height: 22px; border-radius: 50%; background-color: ' + p.border + '; color: ' + p.muted + '; font-size: 10px; font-weight: 700; line-height: 22px; text-align: center; }',
      '.wechat-markdown-root .lp-progress .lp-pg-step.is-done { background-color: ' + p.accent + '; color: #FFFFFF; }',
      '.wechat-markdown-root .lp-progress .lp-pg-step-line { flex: 1; height: 2px; margin: 0 3px; background-color: ' + p.border + '; }',
      '.wechat-markdown-root .lp-progress .lp-pg-step-line.is-done { background-color: ' + p.accent + '; }',
      '.wechat-markdown-root .lp-progress .lp-pg-bar.is-percent .lp-pg-track { flex: 1; height: 8px; border: 1px solid ' + p.border + '; border-radius: 999px; background-color: #FFFFFF; overflow: hidden; }',
      '.wechat-markdown-root .lp-progress .lp-pg-bar.is-percent .lp-pg-fill { height: 100%; background-color: ' + p.accent + '; background-image: ' + p.grad + '; }',
      '.wechat-markdown-root .lp-progress .lp-pg-percent { flex-shrink: 0; min-width: 42px; margin-left: 10px; color: ' + p.accent + '; font-size: 13px; font-weight: 700; text-align: right; }',
      '.wechat-markdown-root .lp-progress .lp-pg-cell { flex: 1; height: 16px; border: 1px solid ' + p.border + '; border-radius: 2px; background-color: transparent; }',
      '.wechat-markdown-root .lp-progress .lp-pg-cell.is-done { border-color: ' + p.accent + '; background-color: ' + p.accent + '; background-image: ' + p.grad + '; }',
      '.wechat-markdown-root .lp-progress .lp-pg-note { margin: 0; color: ' + p.muted + '; font-size: 12px; font-weight: 400; line-height: 1.6; text-align: left; }'
    ].join('\n')
      // 复制进公众号前清掉 flex 声明：正文横排已统一改写成 table，
      // 残留的 flex 规则会被 juice 重新内联，导致微信里再次错位。
      .replace(/display\s*:\s*flex\s*;?/gi, '')
      .replace(/align-items\s*:[^;}]*;?/gi, '')
      .replace(/justify-content\s*:[^;}]*;?/gi, '')
      .replace(/flex-shrink\s*:[^;}]*;?/gi, '')
      .replace(/flex\s*:\s*1\s*;?/gi, '')
      .replace(/gap\s*:[^;}]*;?/gi, '');
  }

  window.LPReadingProgress = {
    key: KEY,
    defaults: DEFAULTS,
    styles: STYLES,
    config: config,
    set: save,
    reset: reset,
    palette: palette,
    chapters: chapters,
    wordCount: wordCount,
    minutes: minutes,
    articleHTML: articleHTML,
    chapterHTML: chapterHTML,
    snippet: snippet,
    snippetFrom: snippetFrom,
    marker: MARKER,
    markerText: markerText,
    css: css
  };
})();
