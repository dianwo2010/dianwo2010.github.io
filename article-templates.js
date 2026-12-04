/* 电我公众号排版助手 · 公众号正文版式模板
 * 这里的样式会进入「复制到公众号」的 HTML，并经原工具内联化，
 * 因此读者在微信里看到的最终正文会随模板改变。
 */
(function () {
  'use strict';

  window.addEventListener('error', function (e) {
    document.documentElement.setAttribute('data-lp-error', String(e.message || 'error'));
  });
  window.addEventListener('unhandledrejection', function (e) {
    document.documentElement.setAttribute('data-lp-error', String(e.reason && e.reason.message || e.reason || 'promise error'));
  });

  var KEY = 'leping.articleTemplate.v3';
  var OLD_KEY = 'leping.articleTemplate.v2';

  var TEMPLATES = [
    {
      id: 'minimal', name: '极简留白', tag: '最百搭',
      desc: '暖白底、细线标题、单一朱红强调色，适合深度长文与随笔。',
      bg: '#FBFAF7', text: '#33363A', title: '#26292C', muted: '#878B8E',
      accent: '#C54845', accent2: '#E37A65', soft: '#F5F0EB', border: '#E8E1D8',
      codeBg: '#F3F0EA', codeText: '#44484C', font: 'sans', radius: '2px',
      swatch: ['#FBFAF7', '#C54845', '#33363A']
    },
    {
      id: 'magazine', name: '杂志书卷', tag: '人文质感',
      desc: '米纸底色、衬线标题、引言式竖线，适合访谈、品牌故事和游记。',
      bg: '#F7F2E8', text: '#3B352D', title: '#2B261F', muted: '#8A7D6C',
      accent: '#8B5A3C', accent2: '#B9875C', soft: '#EFE6D7', border: '#DDD0BC',
      codeBg: '#EDE4D4', codeText: '#4A4136', font: 'serif', radius: '0px',
      swatch: ['#F7F2E8', '#8B5A3C', '#3B352D']
    },
    {
      id: 'business', name: '商务简报', tag: '专业稳重',
      desc: '纯白底、蓝色标题块、紧凑层级，适合企业公告、行业资讯与复盘。',
      bg: '#FFFFFF', text: '#273747', title: '#172B40', muted: '#7A8898',
      accent: '#215D91', accent2: '#4C86B4', soft: '#EEF4F9', border: '#D6E0EA',
      codeBg: '#F2F5F8', codeText: '#2C3E50', font: 'sans', radius: '3px',
      swatch: ['#FFFFFF', '#215D91', '#273747']
    },
    {
      id: 'coral', name: '企业朱红', tag: '会议 / 通报',
      desc: '复刻参考图：朱红大编号、橙黄渐变线、细线摘要框与 // 角饰，适合企业公告与年度复盘。',
      bg: '#FFFFFF', text: '#333333', title: '#1F1F1F', muted: '#9A9A9A',
      accent: '#C0271D', accent2: '#F0A030', soft: '#FFF6F2', border: '#EEDDD6',
      codeBg: '#F7F3F1', codeText: '#3A3A3A', font: 'sans', radius: '2px',
      swatch: ['#FFFFFF', '#C0271D', '#F0A030']
    },
    {
      id: 'youth', name: '青春橙', tag: '成长 / 校园',
      desc: '复刻参考图：橙色圆形编号、浅橙英文副标题、白卡片摘录框，适合青春、教育与人物稿。',
      bg: '#FFFFFF', text: '#333333', title: '#3A3A52', muted: '#A6A6AE',
      accent: '#F5822B', accent2: '#FFBE7E', soft: '#FFF6EC', border: '#F3E2CE',
      codeBg: '#FFF8F0', codeText: '#4A3A2E', font: 'sans', radius: '10px',
      swatch: ['#FFFFFF', '#F5822B', '#FFBE7E']
    },
    {
      id: 'fresh', name: '清爽科普', tag: '干货清单',
      desc: '青绿强调、圆角卡片和清晰编号，适合教程、科普、工具盘点。',
      bg: '#F7FBFA', text: '#29433E', title: '#1C332F', muted: '#7C958F',
      accent: '#14947D', accent2: '#55BFA8', soft: '#E7F5F1', border: '#CDE6DF',
      codeBg: '#EAF4F2', codeText: '#28534A', font: 'sans', radius: '10px',
      swatch: ['#F7FBFA', '#14947D', '#29433E']
    },
    {
      id: 'warm', name: '温柔生活', tag: '低饱和暖色',
      desc: '奶油底、蜜桃色柔和圆角，适合美食、居家、育儿与生活方式。',
      bg: '#FFF9F4', text: '#51443C', title: '#45372F', muted: '#A08D80',
      accent: '#D77B5B', accent2: '#E8A985', soft: '#FDEDE3', border: '#F0DACE',
      codeBg: '#F8ECE4', codeText: '#604C40', font: 'sans', radius: '14px',
      swatch: ['#FFF9F4', '#D77B5B', '#51443C']
    },
    {
      id: 'tech', name: '深夜科技', tag: '深色沉浸',
      desc: '深蓝黑底、冷蓝强调和发光感标题，适合产品发布与技术解读。',
      bg: '#121A23', text: '#DCE6EF', title: '#F1F6FB', muted: '#8A9BAD',
      accent: '#57BFFF', accent2: '#8F77F5', soft: '#1C2835', border: '#304052',
      codeBg: '#0C131B', codeText: '#C8D7E5', font: 'sans', radius: '8px',
      swatch: ['#121A23', '#57BFFF', '#DCE6EF']
    },
    {
      id: 'legacy', name: '原版绿蓝', tag: '保留旧版',
      desc: '使用原工具自带的绿蓝主题、渐变进度条与阅读时间样式。',
      bg: '#FFFFFF', text: '#2B2B2B', title: '#3E3E3E', muted: '#888888',
      accent: '#299480', accent2: '#49C895', soft: '#EEFDF7', border: '#D8EDE7',
      codeBg: '#F3F6F5', codeText: '#333333', font: 'sans', radius: '4px',
      swatch: ['#FFFFFF', '#299480', '#2B2B2B']
    }
  ];

  var DENSITY = {
    loose: { label: '宽松', margin: '1.4em 8px', line: '1.9', section: '2.3em' },
    normal: { label: '标准', margin: '1.1em 8px', line: '1.75', section: '2em' },
    compact: { label: '紧凑', margin: '0.8em 8px', line: '1.62', section: '1.55em' }
  };

  var DEFAULTS = {
    id: 'minimal', accent: '', density: 'normal',
    fontSize: '15', indent: 'none', paraAlign: 'justify',
    titleAlign: 'auto', imageRadius: 'auto', readingSpeed: '550'
  };

  var OPTIONS = {
    fontSize: [
      { id: '14', label: '14px' }, { id: '15', label: '15px' },
      { id: '16', label: '16px' }, { id: '17', label: '17px' }
    ],
    indent: [
      { id: 'none', label: '不缩进' }, { id: '2em', label: '缩进 2 字' }
    ],
    paraAlign: [
      { id: 'justify', label: '两端对齐' }, { id: 'left', label: '左对齐' }
    ],
    titleAlign: [
      { id: 'auto', label: '跟随模板' }, { id: 'center', label: '居中' }, { id: 'left', label: '左对齐' }
    ],
    imageRadius: [
      { id: 'auto', label: '跟随模板' }, { id: '0px', label: '直角' },
      { id: '8px', label: '柔和' }, { id: '16px', label: '大圆角' }
    ],
    readingSpeed: [
      { id: '250', label: '精读 250' }, { id: '350', label: '细读 350' },
      { id: '550', label: '常规 550' }, { id: '800', label: '速读 800' }
    ],
    codeTheme: [
      { id: 'github-light', label: 'GitHub Light' },
      { id: 'github-dark', label: 'GitHub Dark' },
      { id: 'vitesse-light', label: 'Vitesse Light' },
      { id: 'vitesse-dark', label: 'Vitesse Dark' },
      { id: 'nord', label: 'Nord' },
      { id: 'one-dark-pro', label: 'One Dark Pro' },
      { id: 'tokyo-night', label: 'Tokyo Night' },
      { id: 'solarized-light', label: 'Solarized Light' },
      { id: 'solarized-dark', label: 'Solarized Dark' },
      { id: 'dracula', label: 'Dracula' },
      { id: 'min-light', label: 'Min Light' },
      { id: 'github-dark-dimmed', label: 'GitHub Dimmed' }
    ]
  };

  function config() {
    var out = {}, k;
    for (k in DEFAULTS) out[k] = DEFAULTS[k];
    try {
      // v2 → v3 迁移：只搬运用户调过的细项，不改动所选模板。
      var raw = localStorage.getItem(KEY);
      if (!raw) {
        var old = JSON.parse(localStorage.getItem(OLD_KEY) || '{}');
        if (old && typeof old === 'object') {
          Object.keys(old).forEach(function (f) { if (f in DEFAULTS) out[f] = old[f]; });
        }
      }
      var saved = JSON.parse(raw || '{}');
      if (saved && typeof saved === 'object') {
        if (typeof saved.id === 'string') out.id = saved.id;
        if (/^#[0-9a-f]{6}$/i.test(saved.accent || '')) out.accent = saved.accent;
        if (DENSITY[saved.density]) out.density = saved.density;
        ['fontSize', 'indent', 'paraAlign', 'titleAlign', 'imageRadius', 'readingSpeed'].forEach(function (f) {
          var ok = OPTIONS[f].some(function (o) { return o.id === saved[f]; });
          if (ok) out[f] = saved[f];
        });
      }
    } catch (e) {}
    if (!byId(out.id)) out.id = 'minimal';
    return out;
  }

  function byId(id) {
    return TEMPLATES.filter(function (t) { return t.id === id; })[0] || null;
  }

  function active() {
    return config().id !== 'legacy';
  }

  function palette() {
    var c = config(), t = byId(c.id) || TEMPLATES[0];
    var p = {};
    Object.keys(t).forEach(function (k) { p[k] = t[k]; });
    if (c.accent) {
      p.accent = c.accent;
      p.accent2 = c.accent;
    }
    return p;
  }

  function save(next) {
    var c = config();
    Object.keys(next || {}).forEach(function (k) { c[k] = next[k]; });
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    if (typeof document !== 'undefined') {
      document.dispatchEvent(new CustomEvent('leping-template-change', { detail: c }));
    }
    return c;
  }

  function h1CSS(p, d) {
    switch (p.id) {
      case 'coral':
        return 'margin: 1.2em 8px 1.1em; padding: 0; border: 0; border-radius: 0; background-color: transparent; color: ' + p.title + '; font-size: 23px; font-weight: 700; line-height: 1.5; letter-spacing: 0.02em; text-align: left;';
      case 'youth':
        return 'margin: 1.4em 8px 1.3em; padding: 0; border: 0; border-radius: 0; background-color: transparent; color: ' + p.title + '; font-size: 23px; font-weight: 700; line-height: 1.5; letter-spacing: 0.04em; text-align: center;';
      default:
        return 'margin: 1.4em 8px 1.5em; padding: 0 0 0.7em; border-bottom: 1px solid ' + p.border + '; color: ' + p.title + '; font-size: 24px; font-weight: 700; line-height: 1.45; letter-spacing: 0.06em; text-align: center;';
    }
  }

  function h2CSS(p, d) {
    switch (p.id) {
      case 'coral':
        return 'display: block; margin: ' + d.section + ' 8px 1em; padding: 0 0 0.4em; border: 0; border-bottom: 2px solid ' + p.accent2 + '; border-radius: 0; background-color: transparent; color: ' + p.title + '; font-size: 20px; font-weight: 700; line-height: 1.5; letter-spacing: 0.02em; text-align: left;';
      case 'youth':
        return 'display: block; margin: ' + d.section + ' 8px 1em; padding: 0; border: 0; border-radius: 0; background-color: transparent; color: ' + p.title + '; font-size: 20px; font-weight: 700; line-height: 1.5; text-align: center;';
      case 'magazine':
        return 'display: block; margin: ' + d.section + ' 8px 1em; padding: 0 0 0 0.7em; border-left: 4px solid ' + p.accent + '; border-bottom: 0; border-radius: 0; background-color: transparent; color: ' + p.title + '; font-family: Georgia, \'Songti SC\', \'SimSun\', serif; font-size: 20px; font-weight: 700; line-height: 1.5; letter-spacing: 0.04em; text-align: left;';
      case 'business':
        return 'display: table; margin: ' + d.section + ' 8px 1em; padding: 0.45em 0.9em; border: 0; border-radius: 3px; background-color: ' + p.accent + '; color: #FFFFFF; font-size: 18px; font-weight: 700; line-height: 1.5; letter-spacing: 0.03em; text-align: left;';
      case 'fresh':
        return 'display: block; margin: ' + d.section + ' 8px 1em; padding: 0.6em 0.85em; border: 0; border-left: 5px solid ' + p.accent + '; border-radius: ' + p.radius + '; background-color: ' + p.soft + '; color: ' + p.title + '; font-size: 18px; font-weight: 700; line-height: 1.5; text-align: left;';
      case 'warm':
        return 'display: table; margin: ' + d.section + ' auto 1em; padding: 0.55em 1.2em; border: 1px solid ' + p.border + '; border-radius: 999px; background-color: ' + p.soft + '; color: ' + p.accent + '; font-size: 18px; font-weight: 700; line-height: 1.5; text-align: center;';
      case 'tech':
        return 'display: block; margin: ' + d.section + ' 8px 1em; padding: 0.55em 0.85em; border: 0; border-left: 4px solid ' + p.accent + '; border-radius: ' + p.radius + '; background-color: ' + p.soft + '; color: ' + p.title + '; font-size: 18px; font-weight: 700; line-height: 1.5; letter-spacing: 0.02em; text-align: left;';
      default:
        return 'display: block; margin: ' + d.section + ' auto 1.1em; padding: 0 0 0.45em; border: 0; border-bottom: 1px solid ' + p.border + '; border-radius: 0; background-color: transparent; color: ' + p.title + '; font-size: 19px; font-weight: 700; line-height: 1.55; letter-spacing: 0.04em; text-align: center;';
    }
  }

  function css() {
    // 进度条样式在所有模板下都要输出（含 legacy），它会被原工具内联化后带进公众号
    var pg = (typeof window.LPReadingProgress !== 'undefined' && typeof window.LPReadingProgress.css === 'function')
      ? window.LPReadingProgress.css() : '';
    var blocks = (typeof window.LPArticleBlocks !== 'undefined' && typeof window.LPArticleBlocks.css === 'function')
      ? window.LPArticleBlocks.css() : '';
    if (!active()) return [pg, blocks].filter(Boolean).join('\n');
    var c = config(), p = palette(), d = DENSITY[c.density] || DENSITY.normal;
    // 字体名统一用单引号：这段 CSS 会被内联成 style="..." 属性，双引号会截断属性。
    var serif = p.font === 'serif' ? "Georgia, 'Songti SC', 'SimSun', serif" : "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif";
    var out = [
      '/* 乐平正文模板：' + p.name + ' */',
      '.wechat-markdown-root { background-color: ' + p.bg + '; padding: 10px 8px 26px; color: ' + p.text + '; font-family: ' + serif + '; font-size: 15px; font-weight: 400; line-height: ' + d.line + '; letter-spacing: 0.4px; text-align: left; }',
      '.wechat-markdown-root p { margin: ' + d.margin + '; color: ' + p.text + '; font-size: 15px; font-weight: 400; line-height: ' + d.line + '; letter-spacing: 0.4px; text-align: justify; }',
      '.wechat-markdown-root h1 { ' + h1CSS(p, d) + ' font-family: ' + serif + '; }',
      '.wechat-markdown-root h1 strong { color: ' + p.accent + '; font-weight: 700; margin: 0 0.35em; }',
      '.wechat-markdown-root h2 { ' + h2CSS(p, d) + ' }',
      '.wechat-markdown-root h3 { display: block; margin: 1.7em 8px 0.75em; padding: 0 0 0 0.65em; border-left: 3px solid ' + p.accent + '; color: ' + p.title + '; font-size: 17px; font-weight: 700; line-height: 1.5; text-align: left; }',
      '.wechat-markdown-root h4 { display: block; margin: 1.35em 8px 0.6em; color: ' + p.accent + '; font-size: 16px; font-weight: 700; line-height: 1.5; text-align: left; }',
      '.wechat-markdown-root strong { color: ' + p.accent + '; font-weight: 700; }',
      '.wechat-markdown-root em { color: ' + p.text + '; font-style: italic; }',
      '.wechat-markdown-root a { color: ' + p.accent + '; text-decoration: none; border-bottom: 1px solid ' + p.border + '; }',
      '.wechat-markdown-root mark { padding: 0 0.25em; border-radius: 2px; background-color: ' + p.soft + '; color: ' + p.accent + '; }',
      '.wechat-markdown-root ins { color: ' + p.accent + '; text-decoration-color: ' + p.accent + '; text-underline-offset: 3px; }',
      '.wechat-markdown-root s, .wechat-markdown-root del { color: ' + p.muted + '; }',
      '.wechat-markdown-root hr { height: 0; margin: 2em auto; border: 0; border-top: 1px solid ' + p.border + '; }',
      '.wechat-markdown-root blockquote { margin: 1.5em 8px; padding: 0.75em 1em; border: 0; border-left: 4px solid ' + p.accent + '; border-radius: ' + p.radius + '; background-color: ' + p.soft + '; color: ' + p.text + '; font-size: 15px; line-height: ' + d.line + '; text-align: left; }',
      '.wechat-markdown-root blockquote p { margin: 0.35em 0; color: ' + p.text + '; font-size: 15px; line-height: ' + d.line + '; text-align: left; }',
      '.wechat-markdown-root ul, .wechat-markdown-root ol { margin: 1em 8px 1.3em; padding-left: 1.6em; color: ' + p.accent + '; }',
      '.wechat-markdown-root li { margin: 0.35em 0; color: ' + p.text + '; font-size: 15px; line-height: ' + d.line + '; }',
      '.wechat-markdown-root li > section { color: ' + p.text + '; }',
      '.wechat-markdown-root code { padding: 2px 5px; border-radius: 3px; background-color: ' + p.codeBg + '; color: ' + p.accent + '; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 90%; }',
      '.wechat-markdown-root pre { margin: 1.3em 8px; padding: 1em; border: 1px solid ' + p.border + '; border-radius: ' + p.radius + '; background-color: ' + p.codeBg + '; color: ' + p.codeText + '; font-size: 90%; line-height: 1.55; overflow-x: auto; }',
      '.wechat-markdown-root pre code { padding: 0; border: 0; border-radius: 0; background-color: transparent; color: inherit; }',
      '.wechat-markdown-root img { max-width: 100%; height: auto; border-radius: ' + p.radius + '; }',
      '.wechat-markdown-root figure { margin: 1.5em 8px; text-align: center; }',
      '.wechat-markdown-root figcaption { color: ' + p.muted + '; font-size: 13px; line-height: 1.5; text-align: center; }',
      '.wechat-markdown-root table { width: 100%; margin: 1.4em 8px; border-collapse: collapse; font-size: 14px; }',
      '.wechat-markdown-root th { padding: 0.55em 0.7em; border: 1px solid ' + p.border + '; background-color: ' + p.soft + '; color: ' + p.title + '; font-weight: 700; text-align: left; }',
      '.wechat-markdown-root td { padding: 0.55em 0.7em; border: 1px solid ' + p.border + '; color: ' + p.text + '; text-align: left; }',
      '.wechat-markdown-root .container { margin: 1.5em 8px; padding: 0.8em 1em; border: 1px solid ' + p.border + '; border-left: 4px solid ' + p.accent + '; border-radius: ' + p.radius + '; background-color: ' + p.soft + '; box-sizing: border-box; }',
      '.wechat-markdown-root .container p { margin: 0.3em 0; color: ' + p.text + '; font-size: 15px; line-height: ' + d.line + '; text-align: left; }',
      '.wechat-markdown-root .container p.container-label { color: ' + p.accent + '; font-size: 13px; font-weight: 700; letter-spacing: 0.08em; }',
      '.wechat-markdown-root .container p:last-child { margin-bottom: 0; }',
      '.wechat-markdown-root .container-intro { margin: 1.6em 8px 2em; padding: 0.9em 1em; border: 0; border-top: 1px solid ' + p.border + '; border-bottom: 1px solid ' + p.border + '; border-radius: 0; background-color: transparent; box-sizing: border-box; }',
      '.wechat-markdown-root .container-intro p { margin: 0.35em 0; color: ' + p.muted + '; font-size: 15px; line-height: ' + d.line + '; text-align: left; }',
      '.wechat-markdown-root .container-highlight { margin: 1.8em 8px; padding: 1em; border: 1px solid ' + p.border + '; border-radius: ' + p.radius + '; background-color: ' + p.soft + '; box-sizing: border-box; }',
      '.wechat-markdown-root .container-highlight p { margin: 0.35em 0; color: ' + p.accent + '; font-size: 16px; font-weight: 700; line-height: 1.75; text-align: center; }',
      '.wechat-markdown-root .container-highlight .quote-mark { color: ' + p.accent + '; }',
      '.wechat-markdown-root .footnotes { margin: 2em 8px 1em; padding-top: 0.8em; border-top: 1px solid ' + p.border + '; color: ' + p.muted + '; font-size: 13px; }',
      '.wechat-markdown-root .footnotes p { color: ' + p.muted + '; font-size: 13px; line-height: 1.6; }',
      '.wechat-markdown-root .footnote-ref { color: ' + p.accent + '; }',
      '.wechat-markdown-root .article-map { margin: 0 8px 1.8em; padding: 0.9em 1em; border: 1px solid ' + p.border + '; border-radius: ' + p.radius + '; background-color: ' + p.soft + '; }',
      '.wechat-markdown-root .article-map p { color: ' + p.text + '; }',
      '.wechat-markdown-root .article-map__item { margin: 0.6em 0; }',
      '.wechat-markdown-root .article-map__bar-wrap { background-color: ' + p.border + '; }',
      '.wechat-markdown-root .article-map__bar { background-color: ' + p.accent + '; }',
      '.wechat-markdown-root .h2-progress, .wechat-markdown-root .h3-progress { display: none; }',
      '.wechat-markdown-root .h2-progress-title, .wechat-markdown-root .h3-progress-title { display: none; }'
    ].join('\n');

    // 细粒度排版设置：统一替换正文字号，再追加覆盖规则（放在最后以覆盖模板默认值）
    out = out.replace(/font-size: 15px/g, 'font-size: ' + c.fontSize + 'px');
    var extra = [];
    if (c.paraAlign !== 'justify') {
      extra.push('.wechat-markdown-root p { text-align: ' + c.paraAlign + '; }');
    }
    if (c.indent !== 'none') {
      extra.push('.wechat-markdown-root p { text-indent: ' + c.indent + '; }');
      extra.push('.wechat-markdown-root blockquote p, .wechat-markdown-root .container p, .wechat-markdown-root .container-intro p, .wechat-markdown-root .container-highlight p, .wechat-markdown-root .footnotes p, .wechat-markdown-root li, .wechat-markdown-root figcaption { text-indent: 0; }');
    }
    if (c.titleAlign !== 'auto') {
      extra.push('.wechat-markdown-root h1, .wechat-markdown-root h2 { text-align: ' + c.titleAlign + '; }');
    }
    if (c.imageRadius !== 'auto') {
      extra.push('.wechat-markdown-root img { border-radius: ' + c.imageRadius + '; }');
    }
    return out + (extra.length ? '\n' + extra.join('\n') : '') + (pg ? '\n' + pg : '') + (blocks ? '\n' + blocks : '');
  }

  // 页面启动前应用深链，保证首屏转换就使用指定模板
  if (typeof location !== 'undefined') {
    var tm = location.search.match(/[?&]lpTpl=([a-z]+)/i);
    var dm = location.search.match(/[?&]lpDensity=(loose|normal|compact)/i);
    if (tm || dm) {
      var boot = config();
      if (tm && byId(tm[1].toLowerCase())) boot.id = tm[1].toLowerCase();
      if (dm) boot.density = dm[1];
      try { localStorage.setItem(KEY, JSON.stringify(boot)); } catch (e) {}
    }
  }

  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) {}
    document.dispatchEvent(new CustomEvent('leping-template-change', { detail: config() }));
  }

  window.LPArticleTemplates = {
    list: function () { return TEMPLATES.map(function (t) { return Object.assign({}, t); }); },
    densities: function () { return Object.keys(DENSITY).map(function (k) { return { id: k, label: DENSITY[k].label }; }); },
    options: OPTIONS,
    defaults: DEFAULTS,
    config: config,
    current: function () { return byId(config().id) || TEMPLATES[0]; },
    palette: palette,
    active: active,
    css: css,
    set: save,
    reset: reset
  };
})();
