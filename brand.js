/* DW公众号排版助手 · 本地增强层
 * 不改动原应用逻辑，只在页面上叠加快捷功能与品牌界面。
 */
(function () {
  'use strict';

  var SNIP_KEY = 'leping.snippets.v1';
  var THEME_KEY = 'leping.theme.v1';
  var savedRange = null;
  var statTimer = null;

  var L = function () { return Array.prototype.join.call(arguments, '\n'); };

  var DEFAULT_SNIPPETS = [
    { id: 'd1', cat: '常用结构', name: '开头摘要', text: L(':::intro', '一句话说清楚这篇文章要解决什么问题。', ':::', '') },
    { id: 'd2', cat: '常用结构', name: '目录条', text: L('', '[LP_TOC]', '') },
    { id: 'd3', cat: '常用结构', name: '章节标题', text: L('## 01 小标题', '') },
    { id: 'd4', cat: '常用结构', name: '任务清单', text: L('- [x] 已完成的事项', '- [ ] 待办的事项', '') },
    { id: 'd5', cat: '常用结构', name: '分隔线', text: L('', '---', '') },
    { id: 'd6', cat: '常用结构', name: '表格模板', text: L('| 项目 | 说明 |', '| --- | --- |', '| 项目一 | 说明一 |', '| 项目二 | 说明二 |', '') },
    { id: 'd7', cat: '常用结构', name: '图片占位', text: L('![图片说明](https://example.com/image.jpg)', '') },
    { id: 'd8', cat: '常用结构', name: '代码块', text: L('```js', '// 在这里写代码', '```', '') },
    { id: 'd9', cat: '常用结构', name: '脚注', text: L('这里有一处需要解释的概念[^1]。', '', '[^1]: 脚注内容写在文末。', '') },
    { id: 'd10', cat: '强调容器', name: '金句', text: L(':::highlight', '把最关键的一句话放在这里。', ':::', '') },
    { id: 'd11', cat: '强调容器', name: '提示', text: L('::: tip', '一条补充提示。', ':::', '') },
    { id: 'd12', cat: '强调容器', name: '笔记', text: L('::: note', '一段背景信息。', ':::', '') },
    { id: 'd13', cat: '强调容器', name: '警告', text: L('::: warning', '这里需要特别注意。', ':::', '') },
    { id: 'd14', cat: '强调容器', name: '危险', text: L('::: danger', '高风险操作，请谨慎。', ':::', '') },
    { id: 'd15', cat: '强调容器', name: '独白', text: L('::: say', '写给读者的一段心里话。', ':::', '') },
    { id: 'd16', cat: '强调容器', name: '多角色对话', text: L(':::chat', '作者: 第一个问题？', '读者: 一个简单的回答。', '作者: 那关键点是什么？', '读者: 结论放在这里。', ':::', '') },
    { id: 'd17', cat: '公众号转化', name: '结尾引导关注', text: L('---', '', '如果这篇文章对你有帮助，欢迎点个「在看」。', '关注「乐平」，我们会继续写更多实用内容。', '') },
    { id: 'd18', cat: '公众号转化', name: '阅读原文引导', text: L('点击下方「阅读原文」，查看完整资料与延伸阅读。', '') },
    { id: 'd19', cat: '公众号转化', name: '二维码占位', text: L('> 扫码关注「乐平」  ', '> ![二维码](https://example.com/qrcode.png)', '') },
    { id: 'd20', cat: '公众号转化', name: '版权声明', text: L('> 本文由「乐平」整理，转载请注明出处。', '') },
    { id: 'd21', cat: '公众号转化', name: '免责声明', text: L('> 本文仅为个人观点，仅供参考，不构成任何建议。', '') },
    { id: 'd22', cat: '公众号转化', name: '商务联系', text: L('商务合作 / 内容纠错，请在公众号后台留言。', '') },
    { id: 'd23', cat: '常用结构', name: '阶段进度条', text: L('', '[LP_PROGRESS:从公测到全量，分四步走|每一步进展都会在公众号同步|路线]', '', '') },
    { id: 'd24', cat: '常用结构', name: '导语框 + 目录条（组合）', text: L('[LP_META:企业新闻 · 公司动态]', '[LP_ABSTRACT:近日，公司召开年度工作会议，回顾一年来的工作成果，分析面临的机遇与挑战。]', '[LP_TOC]', '') },
    { id: 'd25', cat: '常用结构', name: '导语摘要框', text: L('', '[LP_ABSTRACT:一句话说清楚这篇文章要讲什么。]', '', '') },
    { id: 'd26', cat: '常用结构', name: '目录条', text: L('', '[LP_TOC]', '', '') },
    { id: 'd27', cat: '常用结构', name: '分类副标题', text: L('', '[LP_META:企业新闻 · 公司动态]', '', '') },
    { id: 'd28', cat: '复刻模块', name: '金句摘录框（白卡片）', text: L('', '[LP_QUOTE:少年强则国强。——梁启超《少年中国说》|Young people need to be different]', '', '') },
    { id: 'd29', cat: '复刻模块', name: '企业朱红组合', text: L('[LP_META:企业新闻 · 公司动态]', '[LP_ABSTRACT:近日，公司召开年度工作会议，回顾一年来的工作成果，分析面临的机遇与挑战，部署新一年的重点任务。]', '[LP_TOC]', '', '## 回望过去一年', '', '过去一年，我们围绕核心业务稳步推进，在多个方向取得了阶段性成果。', '', '## 明确新一年目标', '', '新的一年，将继续把精力放在最重要的事情上。', '') },
    { id: 'd30', cat: '复刻模块', name: '青春橙组合', text: L('[LP_META:青春 · 成长]', '[LP_ABSTRACT:青春需要目标，也需要好的习惯。坚持读书，保持运动，学会规划时间，照顾好自己的身体和情绪。]', '[LP_TOC]', '', '## 做更好的自己', '', '青春需要目标，也需要好的习惯。', '', '[LP_QUOTE:少年强则国强。——梁启超《少年中国说》|This is Youth Day]', '', '## 保持热爱', '', '把每一件小事做好，就是最好的成长。', '') }
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function val(id) {
    var el = document.getElementById(id);
    return el ? el.value : '';
  }

  function getCM() { return document.querySelector('.cm-content'); }

  function getMarkdown() {
    // CodeMirror 只渲染视口内的 .cm-line，直接读 DOM 只能拿到「当前屏幕上那几行」，
    // 滚动或语法高亮重绘时内容会变，导致字数/段落忽大忽小，导出与文字处理也会丢内容。
    // 应用状态里的 markdown 才是完整且权威的文档。
    var st = window.LPDocStore;
    if (st && typeof st.markdown === 'string') return st.markdown;
    var cm = getCM();
    if (!cm) return '';
    var lines = cm.querySelectorAll('.cm-line');
    if (!lines.length) return cm.textContent.replace(/\u200b/g, '');
    return Array.prototype.map.call(lines, function (el) {
      return el.textContent.replace(/\u200b/g, '');
    }).join('\n');
  }

  function restoreSelection() {
    var cm = getCM();
    if (!cm) return false;
    cm.focus();
    var sel = window.getSelection();
    if (savedRange && cm.contains(savedRange.startContainer)) {
      sel.removeAllRanges();
      sel.addRange(savedRange);
      return true;
    }
    if (sel.rangeCount && cm.contains(sel.anchorNode)) return true;
    var r = document.createRange();
    r.selectNodeContents(cm);
    r.collapse(false);
    sel.removeAllRanges();
    sel.addRange(r);
    return true;
  }

  function insertText(text) {
    if (!restoreSelection()) return;
    var ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch (e) { ok = false; }
    if (!ok) {
      var cm = getCM();
      cm.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'insertText', data: text }));
    }
    savedRange = null;
    scheduleStats();
  }

  function replaceAll(text) {
    var cm = getCM();
    if (!cm) { toast('编辑器还没准备好'); return; }
    cm.focus();
    var sel = window.getSelection();
    var r = document.createRange();
    r.selectNodeContents(cm);
    sel.removeAllRanges();
    sel.addRange(r);
    var ok = false;
    try { ok = document.execCommand('insertText', false, text); } catch (e) { ok = false; }
    if (!ok) {
      cm.dispatchEvent(new InputEvent('beforeinput', { bubbles: true, cancelable: true, inputType: 'insertText', data: text }));
    }
    scheduleStats();
  }

  // 字数 / 段落 / 阅读时长一律以「最终公众号正文」为准：
  // LPDocStore.html 就是「复制」按钮写进剪贴板的那份 HTML（摘要框、目录、
  // 章节条、随章进度、金句、提示框、作者栏等模块都在里面），
  // 与粘贴进公众号后台后的成品一致；Markdown 源只用于编辑，不再参与统计。
  function articleHTML() {
    var st = window.LPDocStore;
    return st && typeof st.html === 'string' ? st.html : '';
  }

  function statRoot(html) {
    var doc = new DOMParser().parseFromString('<div id="lp-stat-root">' + html + '</div>', 'text/html');
    var root = doc.getElementById('lp-stat-root');
    if (!root) return null;
    root.querySelectorAll('script, style, noscript').forEach(function (el) { el.remove(); });
    // 复制时站外链接会被改写成「文字（URL）」，统计里补上这部分文字，
    // 数字才和真正粘贴到公众号后台的内容对得上。
    root.querySelectorAll('a[href]').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#' || /^(mailto:|tel:)/i.test(href)) return;
      var keep = false;
      try {
        keep = /(^|\.)mp\.weixin\.qq\.com$/i.test(new URL(href, 'https://placeholder.invalid').host);
      } catch (e) { keep = true; }
      if (!keep) a.appendChild(doc.createTextNode(' ( ' + href + ' )'));
    });
    return root;
  }

  function computeStats() {
    var html = articleHTML();
    if (!html) return null;               // 成品正文还没生成，先不覆盖占位符
    var root = statRoot(html);
    if (!root) return null;

    // 字数：成品正文里所有可见文字。中文按字，英文单词 / 数字串按 1 计，标点不计。
    // 逐文本节点拼接并留空格，避免相邻块的英文被连成一个词。
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var parts = [], node;
    while ((node = walker.nextNode())) parts.push(node.nodeValue || '');
    var text = parts.join(' ').replace(/[|·▸◆●•…]/g, ' ');
    var cn = (text.match(/[\u3400-\u9fff]/g) || []).length;
    var en = (text.match(/[A-Za-z0-9]+/g) || []).length;
    var chars = cn + en;

    // 段落：成品正文的自然段（p / li / 标题 / 引用）加上承载正文的模块
    // （摘要框、提示框、金句框、作者栏）；目录、进度条、章节条是导航装饰，不算段落。
    var cand = Array.prototype.slice.call(root.querySelectorAll(
      'p, li, h1, h2, h3, h4, h5, h6, blockquote, ' +
      '.lp-abs-body, .lp-notice-box, .lp-quote-text, .lp-author-bar'
    )).filter(function (el) {
      var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      return t && /[\u3400-\u9fffA-Za-z0-9]/.test(t);
    });
    // 模块容器与其内部 p 会同时命中，只保留外层，避免一段被数两次。
    var paras = cand.filter(function (el) {
      return !cand.some(function (o) { return o !== el && o.contains(el); });
    }).length;

    return { chars: chars, paras: paras, mins: Math.max(1, Math.ceil(chars / 350)) };
  }

  function updateStats() {
    var s = computeStats();
    if (!s) return;                       // 成品正文还没生成，保留上一次的数字
    document.querySelectorAll('[data-lp-stat]').forEach(function (el) {
      var k = el.getAttribute('data-lp-stat');
      if (s[k] != null) el.textContent = s[k];
    });
  }

  function scheduleStats() {
    clearTimeout(statTimer);
    statTimer = setTimeout(updateStats, 200);
  }

  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'lp-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('is-out'); }, 1800);
    setTimeout(function () { t.remove(); }, 2300);
  }

  function stamp() {
    var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
  }

  function downloadMD() {
    var md = getMarkdown();
    if (!md.trim()) { toast('还没有内容可导出'); return; }
    var blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = '乐平排版-' + stamp() + '.md';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast('Markdown 已导出');
  }

  function copyMD() {
    var md = getMarkdown();
    if (!md.trim()) { toast('还没有内容可复制'); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(md).then(function () { toast('Markdown 源码已复制'); }, fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = md;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); toast('Markdown 源码已复制'); }
      catch (e) { toast('复制失败，请手动选择'); }
      ta.remove();
    }
  }

  function ensureFileInput() {
    var input = document.querySelector('#lp-file-input');
    if (input) return input;
    input = document.createElement('input');
    input.type = 'file';
    input.id = 'lp-file-input';
    input.accept = '.md,.markdown,.txt';
    input.style.display = 'none';
    input.addEventListener('change', function () {
      var file = input.files && input.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        replaceAll(String(reader.result || ''));
        toast('已导入 ' + file.name);
      };
      reader.readAsText(file, 'UTF-8');
      input.value = '';
    });
    document.body.appendChild(input);
    return input;
  }

  /* ---------- 主题 ---------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-lp-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    document.querySelectorAll('[data-lp-theme-label]').forEach(function (el) {
      el.textContent = theme === 'dark' ? '暗色' : '浅色';
    });
  }

  function toggleTheme() {
    var cur = document.documentElement.getAttribute('data-lp-theme') || 'light';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  }

  /* ---------- 片段库 ---------- */
  function loadCustom() {
    try {
      var v = JSON.parse(localStorage.getItem(SNIP_KEY) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }

  function saveCustom(arr) {
    try { localStorage.setItem(SNIP_KEY, JSON.stringify(arr)); } catch (e) { toast('本地存储不可用'); }
  }

  function allSnippets() {
    return DEFAULT_SNIPPETS.concat(loadCustom().map(function (s) {
      return { id: s.id, cat: '我的片段', name: s.name, text: s.text, custom: true };
    }));
  }

  function renderSnippets() {
    var list = document.querySelector('.lp-snippet-list');
    if (!list) return;
    var items = allSnippets();
    var cats = [];
    items.forEach(function (s) { if (cats.indexOf(s.cat) < 0) cats.push(s.cat); });
    list.innerHTML = cats.map(function (cat) {
      var group = items.filter(function (s) { return s.cat === cat; });
      return '<div class="lp-snip-group"><div class="lp-snip-cat">' + esc(cat) + '</div>' +
        group.map(function (s) {
          var idx = items.indexOf(s);
          return '<div class="lp-snip-item">' +
            '<button type="button" class="lp-snip-insert" data-lp-snip="' + idx + '">' +
            '<span>' + esc(s.name) + '</span><small>' + esc(s.text.split('\n')[0].slice(0, 34)) + '</small></button>' +
            (s.custom ? '<button type="button" class="lp-snip-del" data-lp-del="' + esc(s.id) + '" title="删除">×</button>' : '') +
            '</div>';
        }).join('') + '</div>';
    }).join('');
  }

  function ensureDrawer() {
    var drawer = document.querySelector('.lp-drawer');
    if (drawer) return drawer;
    drawer = document.createElement('div');
    drawer.className = 'lp-drawer';
    drawer.innerHTML =
      '<div class="lp-drawer-mask" data-lp-close></div>' +
      '<aside class="lp-drawer-panel">' +
      '<div class="lp-drawer-head"><div><strong>片段库</strong><span>公众号常用结构，一键插入</span></div>' +
      '<button type="button" class="lp-drawer-close" data-lp-close aria-label="关闭">×</button></div>' +
      '<div class="lp-snippet-list"></div>' +
      '<div class="lp-snippet-add">' +
      '<div class="lp-add-title">＋ 添加我的片段</div>' +
      '<input id="lp-snip-name" type="text" placeholder="片段名称，例如：开头引导" />' +
      '<textarea id="lp-snip-body" rows="3" placeholder="粘贴 Markdown 内容……"></textarea>' +
      '<button type="button" id="lp-snip-save">保存到我的片段</button>' +
      '</div></aside>';
    document.body.appendChild(drawer);
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('[data-lp-close]')) { closeDrawer(); return; }
      var ins = e.target.closest('[data-lp-snip]');
      if (ins) {
        var s = allSnippets()[Number(ins.getAttribute('data-lp-snip'))];
        if (s) { closeDrawer(); insertText(s.text); toast('已插入：' + s.name); }
        return;
      }
      var del = e.target.closest('[data-lp-del]');
      if (del) {
        var id = del.getAttribute('data-lp-del');
        saveCustom(loadCustom().filter(function (x) { return x.id !== id; }));
        renderSnippets();
        toast('已删除');
        return;
      }
      if (e.target.id === 'lp-snip-save') {
        var name = (document.querySelector('#lp-snip-name').value || '').trim();
        var body = document.querySelector('#lp-snip-body').value;
        if (!name || !body.trim()) { toast('名称和内容都要填'); return; }
        var arr = loadCustom();
        arr.push({ id: 'c' + Date.now(), name: name, text: body });
        saveCustom(arr);
        document.querySelector('#lp-snip-name').value = '';
        document.querySelector('#lp-snip-body').value = '';
        renderSnippets();
        toast('已保存到我的片段');
      }
    });
    renderSnippets();
    return drawer;
  }

  function openDrawer() {
    var d = ensureDrawer();
    renderSnippets();
    requestAnimationFrame(function () { d.classList.add('is-open'); });
  }

  function closeDrawer() {
    document.querySelectorAll('.lp-drawer.is-open').forEach(function (d) { d.classList.remove('is-open'); });
  }

  /* ---------- 文字处理 ---------- */
  function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function makeRegex() {
    var find = val('lp-find');
    if (!find) { toast('先填查找内容'); return null; }
    var flags = document.getElementById('lp-case').checked ? 'g' : 'gi';
    try {
      return document.getElementById('lp-regex').checked ? new RegExp(find, flags) : new RegExp(escapeRegex(find), flags);
    } catch (e) {
      toast('正则写错了：' + e.message);
      return null;
    }
  }

  function doReplace(countOnly) {
    var re = makeRegex();
    if (!re) return;
    var md = getMarkdown();
    var matches = md.match(re);
    var n = matches ? matches.length : 0;
    if (!n) { setToolResult('没有找到匹配内容'); return; }
    if (countOnly) { setToolResult('找到 ' + n + ' 处匹配'); return; }
    var replacement = val('lp-replace');
    replaceAll(md.replace(re, replacement));
    setToolResult('已替换 ' + n + ' 处');
  }

  function setToolResult(msg) {
    var el = document.getElementById('lp-tool-result');
    if (el) el.textContent = msg;
  }

  function applyClean(kind) {
    var md = getMarkdown();
    var out = md;
    if (kind === 'toHalf') {
      var map = { '，': ',', '。': '.', '；': ';', '：': ':', '？': '?', '！': '!', '（': '(', '）': ')', '【': '[', '】': ']', '“': '"', '”': '"', '‘': "'", '’': "'", '、': ', ' };
      out = md.replace(/[，。；：？！（）【】“”‘’、]/g, function (c) { return map[c]; });
    } else if (kind === 'toFull') {
      var map2 = { ',': '，', '.': '。', ';': '；', ':': '：', '?': '？', '!': '！', '(': '（', ')': '）', '[': '【', ']': '】', '"': '“', "'": '‘' };
      out = md.replace(/[,.;:?!()\[\]"']/g, function (c) { return map2[c]; });
    } else if (kind === 'trimEnd') {
      out = md.replace(/[ \t]+$/gm, '');
    } else if (kind === 'squeezeBlank') {
      out = md.replace(/\n{3,}/g, '\n\n');
    } else if (kind === 'noBlank') {
      out = md.replace(/^\s*$\n?/gm, '');
    } else if (kind === 'cjkSpace') {
      out = md.replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g, '$1 $2').replace(/([A-Za-z0-9])([\u4e00-\u9fff])/g, '$1 $2');
    } else if (kind === 'boldKeyword') {
      var kw = val('lp-keyword').trim();
      if (!kw) { toast('先填关键词'); return; }
      var re = new RegExp(escapeRegex(kw), 'g');
      var count = (md.match(re) || []).length;
      if (!count) { setToolResult('没有找到关键词'); return; }
      out = md.replace(re, '**' + kw + '**');
      setToolResult('已加粗 ' + count + ' 处');
    } else if (kind === 'imageToText') {
      out = md.replace(/!\[([^\]]*)\]\([^)]*\)/g, '（图片：$1）');
    }
    if (out === md) { setToolResult('没有需要修改的内容'); return; }
    replaceAll(out);
    if (kind !== 'boldKeyword') setToolResult('处理完成');
  }

  function renderOutline() {
    var box = document.getElementById('lp-outline');
    if (!box) return;
    var lines = getMarkdown().split('\n');
    var items = [];
    lines.forEach(function (line, i) {
      var m = line.match(/^(#{2,3})\s+(.+)$/);
      if (m) items.push({ level: m[1].length, text: m[2], line: i + 1 });
    });
    if (!items.length) { box.innerHTML = '<div class="lp-outline-empty">还没有 H2 / H3 标题</div>'; return; }
    box.innerHTML = items.map(function (it) {
      return '<div class="lp-outline-item' + (it.level === 3 ? ' is-sub' : '') + '"><span>' + esc(it.text) + '</span><small>L' + it.line + '</small></div>';
    }).join('');
  }

  function ensureToolsDrawer() {
    var d = document.getElementById('lp-tools-drawer');
    if (d) return d;
    d = document.createElement('div');
    d.id = 'lp-tools-drawer';
    d.className = 'lp-drawer lp-tools';
    d.innerHTML =
      '<div class="lp-drawer-mask" data-lp-close></div>' +
      '<aside class="lp-drawer-panel">' +
      '<div class="lp-drawer-head"><div><strong>文字处理</strong><span>替换、清洗、结构检查</span></div>' +
      '<button type="button" class="lp-drawer-close" data-lp-close aria-label="关闭">×</button></div>' +
      '<div class="lp-tools-tabs">' +
      '<button type="button" data-lp-tab="replace" class="is-active">查找替换</button>' +
      '<button type="button" data-lp-tab="clean">文本清洗</button>' +
      '<button type="button" data-lp-tab="outline">文章大纲</button>' +
      '</div>' +
      '<div class="lp-tools-body">' +
      '<section data-lp-panel="replace" class="is-active">' +
      '<label>查找内容</label><input id="lp-find" type="text" placeholder="要查找的文字" />' +
      '<label>替换为</label><input id="lp-replace" type="text" placeholder="留空则删除" />' +
      '<div class="lp-tool-checks"><label><input id="lp-regex" type="checkbox" /> 正则表达式</label><label><input id="lp-case" type="checkbox" /> 区分大小写</label></div>' +
      '<div class="lp-tool-actions"><button type="button" id="lp-count">统计匹配</button><button type="button" id="lp-replace-all" class="lp-primary">全部替换</button></div>' +
      '<div id="lp-tool-result" class="lp-tool-result">提示：留空“替换为”即可批量删除。</div>' +
      '</section>' +
      '<section data-lp-panel="clean">' +
      '<div class="lp-clean-grid">' +
      '<button type="button" data-lp-clean="toHalf">全角标点 → 半角</button>' +
      '<button type="button" data-lp-clean="toFull">半角标点 → 全角</button>' +
      '<button type="button" data-lp-clean="trimEnd">删除行尾空格</button>' +
      '<button type="button" data-lp-clean="squeezeBlank">合并连续空行</button>' +
      '<button type="button" data-lp-clean="noBlank">删除所有空行</button>' +
      '<button type="button" data-lp-clean="cjkSpace">中英混排加空格</button>' +
      '<button type="button" data-lp-clean="imageToText">图片转文字占位</button>' +
      '</div>' +
      '<label>批量加粗关键词</label>' +
      '<div class="lp-inline"><input id="lp-keyword" type="text" placeholder="输入关键词" /><button type="button" data-lp-clean="boldKeyword">加粗</button></div>' +
      '<div class="lp-tool-result">清洗操作直接作用于整篇 Markdown，处理前建议先导出备份。</div>' +
      '</section>' +
      '<section data-lp-panel="outline">' +
      '<div id="lp-outline" class="lp-outline"></div>' +
      '<button type="button" id="lp-copy-outline" class="lp-outline-copy">复制大纲文字</button>' +
      '</section>' +
      '</div></aside>';
    document.body.appendChild(d);

    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-lp-close]')) { closeDrawer(); return; }
      var tab = e.target.closest('[data-lp-tab]');
      if (tab) {
        d.querySelectorAll('[data-lp-tab]').forEach(function (b) { b.classList.toggle('is-active', b === tab); });
        d.querySelectorAll('[data-lp-panel]').forEach(function (p) { p.classList.toggle('is-active', p.getAttribute('data-lp-panel') === tab.getAttribute('data-lp-tab')); });
        if (tab.getAttribute('data-lp-tab') === 'outline') renderOutline();
        return;
      }
      if (e.target.id === 'lp-count') { doReplace(true); return; }
      if (e.target.id === 'lp-replace-all') { doReplace(false); return; }
      var clean = e.target.closest('[data-lp-clean]');
      if (clean) { applyClean(clean.getAttribute('data-lp-clean')); return; }
      if (e.target.id === 'lp-copy-outline') {
        var text = getMarkdown().split('\n').filter(function (l) { return /^#{2,3}\s+/.test(l); }).map(function (l) { return l.replace(/^#+\s+/, ''); }).join('\n');
        if (!text) { toast('还没有大纲'); return; }
        navigator.clipboard.writeText(text).then(function () { toast('大纲已复制'); }, function () { toast('复制失败'); });
      }
    });
    return d;
  }

  function openTools() {
    var d = ensureToolsDrawer();
    renderOutline();
    requestAnimationFrame(function () { d.classList.add('is-open'); });
  }

  /* ---------- 公众号正文模板 ---------- */
  function tplAPI() { return window.LPArticleTemplates; }

  function templateLabel() {
    var api = tplAPI();
    if (!api) return '正文模板';
    var t = api.current(), c = api.config();
    var d = api.densities().filter(function (x) { return x.id === c.density; })[0];
    return t.name + (d ? ' · ' + d.label : '');
  }

  function refreshTemplateLabel() {
    var label = templateLabel();
    document.querySelectorAll('[data-lp-template-label]').forEach(function (el) { el.textContent = label; });
  }

  function miniTemplate(t) {
    var sw = (t.swatch || []).map(function (c) {
      return '<i style="background:' + c + '"></i>';
    }).join('');
    return '<span class="lp-tpl-mini" style="background:' + t.bg + ';color:' + t.text + ';border-color:' + t.border + '">' +
      '<b style="background:' + t.accent + '"></b>' +
      '<em style="background:' + t.text + '"></em>' +
      '<em style="background:' + t.muted + '"></em>' +
      '</span><span class="lp-tpl-swatches">' + sw + '</span>';
  }

  function renderTemplates() {
    var api = tplAPI(), box = document.querySelector('#lp-tpl-list');
    if (!api || !box) return;
    var c = api.config();
    box.innerHTML = api.list().map(function (t) {
      return '<button type="button" class="lp-tpl-card' + (t.id === c.id ? ' is-active' : '') + '" data-lp-template="' + t.id + '">' +
        miniTemplate(t) +
        '<span class="lp-tpl-copy"><strong>' + esc(t.name) + '<small>' + esc(t.tag) + '</small></strong>' +
        '<span>' + esc(t.desc) + '</span></span></button>';
    }).join('');
    document.querySelectorAll('[data-lp-density]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-lp-density') === c.density);
    });
    var picker = document.getElementById('lp-tpl-accent');
    if (picker) picker.value = c.accent || api.current().accent;
    var status = document.getElementById('lp-tpl-status');
    if (status) status.textContent = '当前：' + templateLabel() + (c.accent ? ' · 自定义强调色' : '');
    refreshTemplateLabel();
  }

  function ensureTemplateDrawer() {
    var d = document.getElementById('lp-tpl-drawer');
    if (d) return d;
    var api = tplAPI();
    if (!api) { toast('模板组件未加载'); return null; }
    d = document.createElement('div');
    d.id = 'lp-tpl-drawer';
    d.className = 'lp-drawer lp-templates';
    d.innerHTML =
      '<div class="lp-drawer-mask" data-lp-close></div>' +
      '<aside class="lp-drawer-panel">' +
      '<div class="lp-drawer-head"><div><strong>公众号正文模板</strong><span>决定粘贴到微信后读者看到的版式与配色</span></div>' +
      '<button type="button" class="lp-drawer-close" data-lp-close aria-label="关闭">×</button></div>' +
      '<div class="lp-tpl-note">模板会覆盖正文、标题、引用、表格、金句、目录与代码块的样式；选择后立即刷新预览，并随「复制」一起带入公众号。</div>' +
      '<div id="lp-tpl-list" class="lp-tpl-list"></div>' +
      '<div class="lp-tpl-controls">' +
      '<div class="lp-tpl-control-title">段落密度</div>' +
      '<div class="lp-tpl-density">' + api.densities().map(function (x) {
        return '<button type="button" data-lp-density="' + x.id + '">' + esc(x.label) + '</button>';
      }).join('') + '</div>' +
      '<div class="lp-tpl-control-title">强调色 <small>不选则使用模板原配色</small></div>' +
      '<div class="lp-tpl-color"><input id="lp-tpl-accent" type="color" /><button type="button" id="lp-tpl-color-reset">恢复模板配色</button></div>' +
      '<div id="lp-tpl-status" class="lp-tpl-status"></div>' +
      '</div></aside>';
    document.body.appendChild(d);

    d.addEventListener('click', function (e) {
      if (e.target.closest('[data-lp-close]')) { closeDrawer(); return; }
      var card = e.target.closest('[data-lp-template]');
      if (card) {
        api.set({ id: card.getAttribute('data-lp-template') });
        renderTemplates();
        toast('正文模板已切换：' + api.current().name);
        return;
      }
      var den = e.target.closest('[data-lp-density]');
      if (den) {
        api.set({ density: den.getAttribute('data-lp-density') });
        renderTemplates();
        return;
      }
      if (e.target.id === 'lp-tpl-color-reset') {
        api.set({ accent: '' });
        renderTemplates();
        toast('已恢复模板配色');
      }
    });
    var picker = d.querySelector('#lp-tpl-accent');
    picker.addEventListener('change', function () {
      api.set({ accent: picker.value });
      renderTemplates();
      toast('强调色已更新');
    });
    renderTemplates();
    return d;
  }

  function openTemplates() {
    var d = ensureTemplateDrawer();
    if (!d) return;
    renderTemplates();
    requestAnimationFrame(function () { d.classList.add('is-open'); });
  }

  /* ---------- 设置面板（整体重制） ---------- */
  var settingsObserver = null;
  function docStore() { return window.LPDocStore; }

  /* 配置方案：把当前整套排版设置存成具名方案，可一键恢复 / 导出 / 导入 */
  var PRESET_KEY = 'leping.settingPresets.v1';
  function loadPresets() {
    try {
      var a = JSON.parse(localStorage.getItem(PRESET_KEY) || '[]');
      return Array.isArray(a) ? a : [];
    } catch (e) { return []; }
  }
  function storePresets(arr) {
    try { localStorage.setItem(PRESET_KEY, JSON.stringify(arr)); return true; }
    catch (e) { toast('本地存储不可用，方案未保存'); return false; }
  }
  function newPresetId() {
    return 'p' + Date.now() + Math.random().toString(36).slice(2, 6);
  }
  function snapshotPreset() {
    var api = tplAPI(), bl = blocksAPI(), pg = progressAPI(), st = docStore();
    var emoji = '';
    try { emoji = localStorage.getItem('leping.authorEmoji.v1') || ''; } catch (e) {}
    return {
      tpl: api ? api.config() : null,
      blocks: bl ? bl.config() : null,
      progress: pg ? pg.config() : null,
      doc: st ? {
        codeTheme: st.codeTheme, author: st.author, avatar: st.avatar,
        includeReadingTime: st.includeReadingTime, theme: st.theme,
        fontWeight: st.fontWeight, headingStyle: st.headingStyle
      } : null,
      uiTheme: document.documentElement.getAttribute('data-lp-theme') || 'light',
      emoji: emoji
    };
  }
  function applyPresetData(d) {
    if (!d || typeof d !== 'object') return false;
    var api = tplAPI(), bl = blocksAPI(), pg = progressAPI(), st = docStore();
    if (api && d.tpl) api.set(d.tpl);
    if (bl && d.blocks) bl.set(d.blocks);
    if (pg && d.progress) pg.set(d.progress);
    if (st && d.doc) Object.keys(d.doc).forEach(function (k) { st[k] = d.doc[k]; });
    if (d.uiTheme && typeof applyTheme === 'function') applyTheme(d.uiTheme);
    if (typeof d.emoji === 'string') {
      try { localStorage.setItem('leping.authorEmoji.v1', d.emoji); } catch (e) {}
    }
    document.dispatchEvent(new CustomEvent('leping-template-change'));
    return true;
  }
  function renderPresets(panel) {
    var box = panel.querySelector('#lp-preset-list');
    if (!box) return;
    var arr = loadPresets();
    if (!arr.length) {
      box.innerHTML = '<p class="lp-preset-empty">还没有保存的方案。调好下面的设置后，填个名字点「保存当前设置」。</p>';
      return;
    }
    var api = tplAPI();
    box.innerHTML = arr.map(function (p) {
      var tplName = '';
      try {
        var t = api && api.list().filter(function (x) {
          return x.id === (p.data && p.data.tpl && p.data.tpl.id);
        })[0];
        tplName = t ? t.name : '';
      } catch (e) {}
      return '<div class="lp-preset-item" data-preset-id="' + esc(p.id) + '">' +
        '<div class="lp-preset-meta"><strong>' + esc(p.name) + '</strong><small>' +
        esc(p.savedAt || '') + (tplName ? ' · ' + esc(tplName) : '') + '</small></div>' +
        '<div class="lp-preset-acts">' +
        '<button type="button" data-lp-preset-act="apply">应用</button>' +
        '<button type="button" data-lp-preset-act="rename">重命名</button>' +
        '<button type="button" class="is-danger" data-lp-preset-act="delete">删除</button>' +
        '</div></div>';
    }).join('');
  }

  function seg(key, opts) {
    return '<div class="lp-set-seg">' + opts.map(function (o) {
      return '<button type="button" data-lp-seg="' + key + '" data-lp-value="' + esc(o.id) + '">' + esc(o.label) + '</button>';
    }).join('') + '</div>';
  }

  function settingsHTML() {
    var api = tplAPI(), bl = blocksAPI();
    if (!api) return '';
    var tplOpts = api.list().map(function (t) {
      return '<option value="' + t.id + '">' + esc(t.name) + ' · ' + esc(t.tag) + '</option>';
    }).join('');
    var codeOpts = api.options.codeTheme.map(function (o) {
      return '<option value="' + o.id + '">' + esc(o.label) + '</option>';
    }).join('');
    var O = bl ? bl.options : { palette: [], abstractStyle: [], tocStyle: [], sectionStyle: [], quoteStyle: [], noticeType: [], progressStyle: [] };
    var sel = function (id, opts) {
      return '<select id="' + id + '">' + opts.map(function (o) {
        return '<option value="' + esc(o.id) + '">' + esc(o.label) + '</option>';
      }).join('') + '</select>';
    };
    var sw = function (id, label, small) {
      return '<div class="lp-set-switch"><label for="' + id + '">' + label +
        '<small>' + small + '</small></label><input id="' + id + '" type="checkbox" /></div>';
    };
    return '<div class="lp-set-head"><strong>排版设置</strong><span>每一项独立可选 · 决定粘贴到公众号后的最终版式</span></div>' +
      '<div class="lp-set-body">' +

      '<section class="lp-set-group"><h4>正文模板（整体）</h4>' +
      '<label>版式</label><select id="lp-set-template">' + tplOpts + '</select>' +
      '<button type="button" class="lp-set-link" data-lp-set-act="openTemplates">打开模板库（含配色预览）→</button>' +
      '<label>强调色</label><div class="lp-set-color"><input id="lp-set-accent" type="color" /><button type="button" data-lp-set-act="accentReset">恢复模板原色</button></div>' +
      '<label>段落密度</label>' + seg('density', api.densities()) +
      '</section>' +

      '<section class="lp-set-group"><h4>文字与段落</h4>' +
      '<label>正文字号</label>' + seg('fontSize', api.options.fontSize) +
      '<label>首行缩进</label>' + seg('indent', api.options.indent) +
      '<label>段落对齐</label>' + seg('paraAlign', api.options.paraAlign) +
      '<label>标题对齐</label>' + seg('titleAlign', api.options.titleAlign) +
      '</section>' +

      '<section class="lp-set-group"><h4>图片与代码</h4>' +
      '<label>图片圆角</label>' + seg('imageRadius', api.options.imageRadius) +
      '<label>代码高亮主题</label><select id="lp-set-code-theme">' + codeOpts + '</select>' +
      '<p class="lp-set-tip">12 套语法高亮主题，代码块底色仍由正文模板决定。</p>' +
      '</section>' +

      '<section class="lp-set-group"><h4>文末提示框</h4>' +
      '<p class="lp-set-tip">固定在作者栏上方，类型自动匹配图标与提示色；内容会随复制进入公众号。</p>' +
      sw('lp-set-notice', '显示文末提示框', '关闭后不显示，不影响作者栏') +
      '<label>提示类型</label>' + sel('lp-set-notice-type', O.noticeType) +
      '<label>提示文字</label><textarea id="lp-set-notice-text" rows="3" placeholder="例如：本文内容仅代表个人观点，仅供参考。"></textarea>' +
      '</section>' +

      '<section class="lp-set-group"><h4>文末作者栏</h4>' +
      '<p class="lp-set-tip">左正圆 Emoji 头像 + 右侧文字，颜色跟随正文模板；固定在文章最底部，无阅读时长。</p>' +
      sw('lp-set-reading-time', '显示文末作者栏', '头像 + 作者名横向一行，固定在正文末尾') +
      '<label>作者 / 简介（支持换行）</label><textarea id="lp-set-author" rows="3" placeholder="电我 | Markdown 格式轻松转成公众号排版"></textarea>' +
      '<label>头像 URL（可选，留空用随机 Emoji）</label><input id="lp-set-avatar" type="text" placeholder="留空 = 随机 Emoji 头像" />' +
      '<div class="lp-set-emoji-row"><button type="button" class="lp-set-btn" data-lp-set-act="rerollEmoji">🎲 换一个 Emoji</button><span id="lp-set-emoji-now" class="lp-set-emoji-now"></span></div>' +
      '<p class="lp-set-tip">默认随机挑一枚 Emoji 做正圆头像，并自动记住，预览与复制保持一致；点「换一个 Emoji」可重新随机。也可填 http(s) 图床链接用自定义图片，留空或本地路径都用 Emoji。</p>' +
      '</section>' +

      '<section class="lp-set-group"><h4>模块配色</h4>' +
      '<label>配色方案</label>' + sel('lp-set-palette', O.palette) +
      '<p class="lp-set-tip">决定下方摘要框 / 目录条 / 章节条 / 摘录框 / 进度条的颜色。默认独立配色；选「随模板」则跟随上方正文模板。含参考图复刻的「企业朱红」「青春橙」。</p>' +
      '</section>' +

      '<section class="lp-set-group"><h4>开头导语</h4>' +
      '<p class="lp-set-tip">文章标题下方的分类副标题与导语摘要框，两部分可分别开关。</p>' +
      sw('lp-set-meta', '分类副标题', '标题下方的「企业新闻 · 公司动态」') +
      '<label>副标题文字</label><input id="lp-set-meta-text" type="text" placeholder="例如：企业新闻 · 公司动态" />' +
      sw('lp-set-abs', '启用导语摘要框', ':::intro 或首段自动变成导语框') +
      '<label>导语框样式</label>' + sel('lp-set-abstract-style', O.abstractStyle) +
      sw('lp-set-deco', '导语框 ||| 角饰', '仅「虚线 + 角饰」样式下有效') +
      '<p class="lp-set-tip">摘要文字已移到左栏编辑区顶部的「自定义摘要」，写文章时可随时修改；填写后优先于正文里的 :::intro / [LP_ABSTRACT:...]，留空才自动读取正文开头。</p>' +
      '</section>' +

      '<section class="lp-set-group"><h4>目录条</h4>' +
      '<p class="lp-set-tip">在正文任意位置插入目录标记，即可生成带 01 / 02 编号的章节目录，可单独选择样式。</p>' +
      sw('lp-set-toc', '全文目录条', '在正文插入目录标记即可生成章节目录') +
      '<label>目录条样式</label>' + sel('lp-set-toc-style', O.tocStyle) +
      '<button type="button" class="lp-set-link" data-lp-set-act="insertCombo">插入「副标题 + 导语框 + 目录条」组合 →</button>' +
      '</section>' +

      '<section class="lp-set-group"><h4>章节条</h4>' +
      '<p class="lp-set-tip">8 种章节条样式始终生效；「章节编号条」只控制章节条上的 01 / 02 编号，关闭时仍按所选样式显示章节条。</p>' +
      sw('lp-set-section', '章节编号条', '开启：章节条显示 01 / 02 编号；关闭：仍按下方样式显示章节条，只是不显示编号') +
      sw('lp-set-hide-number', '关闭序号', '一次性隐藏章节条、目录条、进度条里的 01 / 02、LAYER 02 / 05、第 02 / 05 章等章节序号；版式与进度图形照常保留') +
      '<label>章节条样式</label>' + sel('lp-set-section-style', O.sectionStyle) +
      '</section>' +

      '<section class="lp-set-group"><h4>正文摘录框（金句卡片）</h4>' +
      '<p class="lp-set-tip">放在正文中间的金句卡片，与上方「开头导语」是两个独立模块，互不冲突、可同时开启。</p>' +
      sw('lp-set-quote', '启用摘录框', ':::highlight 或 [LP_QUOTE] 变成摘录卡片') +
      '<label>摘录卡片样式</label>' + sel('lp-set-quote-style', O.quoteStyle) +
      sw('lp-set-quote-auto', '自动升级 :::highlight', '金句容器自动变成摘录框') +
      '<button type="button" class="lp-set-link" data-lp-set-act="insertQuote">在光标处插入金句卡片 →</button>' +
      '</section>' +

      '<section class="lp-set-group"><h4>阅读进度条（跟着章节）</h4>' +
      '<p class="lp-set-tip">6 种进度条样式可单独选择；进度仍按章节递增，第 N 章点亮 N 段。</p>' +
      sw('lp-set-progress', '每个章节前插入进度条', '第 N 章显示 LAYER 0N / 0M，亮 N 段，进度随章节推进') +
      '<label>进度条样式</label>' + sel('lp-set-progress-style', O.progressStyle) +
      sw('lp-set-progress-label', '显示 LAYER 标签', '进度条上方的章节标记与章节名') +
      sw('lp-set-progress-top', '顶部全文导览卡片', '额外在文章开头放一张总览卡片（默认关）') +
      '<button type="button" class="lp-set-link" data-lp-set-act="insertProgress">在光标处插入「阶段进度条」→</button>' +
      '<p class="lp-set-tip">微信正文不支持脚本，复制出去的是静态卡片；配色取自上面的「模块配色」。</p>' +
      '</section>' +

      '<section class="lp-set-group"><h4>配置方案（保存 / 恢复当前设置）</h4>' +
      '<p class="lp-set-tip">把当前这一整套设置保存为命名方案，以后一键恢复；也可导出 JSON 文件备份或导入别人的方案。</p>' +
      '<label>方案名称</label><input id="lp-preset-name" type="text" placeholder="例如：企业朱红 · 正式发布版" maxlength="40" />' +
      '<button type="button" class="lp-set-btn" data-lp-set-act="savePreset">保存当前设置</button>' +
      '<div id="lp-preset-list" class="lp-preset-list"></div>' +
      '<div class="lp-preset-row">' +
      '<button type="button" class="lp-set-btn" data-lp-set-act="exportPreset">导出方案（JSON）</button>' +
      '<button type="button" class="lp-set-btn" data-lp-set-act="importPreset">导入方案</button>' +
      '</div><input id="lp-preset-file" type="file" accept="application/json,.json" hidden />' +
      '</section>' +

      '<section class="lp-set-group"><h4>维护</h4>' +
      '<button type="button" class="lp-set-btn" data-lp-set-act="reset">恢复默认设置</button>' +
      '<button type="button" class="lp-set-btn is-danger" data-lp-set-act="clear">清空本地存储</button>' +
      '<div class="lp-set-note">公众号会把非 mp.weixin.qq.com 的外链自动改写为「文字（URL）」；文章图片需先上传图床，再用 Markdown 引用。清空存储会删除当前文章、自定义片段和全部设置，不可撤销。</div>' +
      '</section></div>';
  }

  function syncSettings(panel) {
    var api = tplAPI(), st = docStore();
    if (!api || !panel) return;
    var setVal = function (sel, v) { var e = panel.querySelector(sel); if (e) e.value = v == null ? '' : v; };
    var setChk = function (sel, v) { var e = panel.querySelector(sel); if (e) e.checked = !!v; };
    var c = api.config();
    setVal('#lp-set-template', c.id);
    setVal('#lp-set-accent', c.accent || api.current().accent);
    ['density', 'fontSize', 'indent', 'paraAlign', 'titleAlign', 'imageRadius'].forEach(function (k) {
      panel.querySelectorAll('[data-lp-seg="' + k + '"]').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-lp-value') === c[k]);
      });
    });
    if (st) {
      setVal('#lp-set-code-theme', st.codeTheme);
      setVal('#lp-set-author', st.author || '');
      setVal('#lp-set-avatar', st.avatar || '');
      setChk('#lp-set-reading-time', st.includeReadingTime);
    }
    var pg = progressAPI();
    if (pg) {
      var pc = pg.config();
      setChk('#lp-set-progress-label', pc.label);
      setVal('#lp-set-progress-style', pc.style);
    }
    var bl = blocksAPI();
    if (bl) {
      var bc = bl.config();
      [['lp-set-abs', 'abstract'], ['lp-set-deco', 'deco'], ['lp-set-meta', 'meta'],
       ['lp-set-toc', 'toc'], ['lp-set-section', 'sectionBar'], ['lp-set-hide-number', 'hideNumber'],
       ['lp-set-quote', 'quote'], ['lp-set-quote-auto', 'quoteAuto'],
       ['lp-set-notice', 'notice'], ['lp-set-progress', 'progress'], ['lp-set-progress-top', 'progressTop']].forEach(function (pair) {
        setChk('#' + pair[0], bc[pair[1]]);
      });
      setVal('#lp-set-palette', bc.palette);
      setVal('#lp-set-abstract-style', bc.abstractStyle);
      setVal('#lp-set-toc-style', bc.tocStyle);
      setVal('#lp-set-section-style', bc.sectionStyle);
      setVal('#lp-set-quote-style', bc.quoteStyle);
      setVal('#lp-set-notice-type', bc.noticeType);
      setVal('#lp-set-notice-text', bc.noticeText || '');
      setVal('#lp-set-meta-text', bc.metaText || '');
      var emNow = panel.querySelector('#lp-set-emoji-now');
      if (emNow && bl.currentEmoji) emNow.textContent = bl.currentEmoji();
    }
    renderPresets(panel);
  }

  function bindSettings(panel) {
    var api = tplAPI();
    var BOOL_MAP = {
      'lp-set-abs': 'abstract', 'lp-set-deco': 'deco', 'lp-set-meta': 'meta',
      'lp-set-toc': 'toc', 'lp-set-section': 'sectionBar', 'lp-set-hide-number': 'hideNumber',
      'lp-set-quote': 'quote', 'lp-set-quote-auto': 'quoteAuto',
      'lp-set-notice': 'notice', 'lp-set-progress': 'progress', 'lp-set-progress-top': 'progressTop'
    };
    var SEL_MAP = {
      'lp-set-palette': 'palette', 'lp-set-abstract-style': 'abstractStyle',
      'lp-set-toc-style': 'tocStyle', 'lp-set-section-style': 'sectionStyle',
      'lp-set-quote-style': 'quoteStyle', 'lp-set-notice-type': 'noticeType'
    };
    panel.addEventListener('change', function (e) {
      var t = e.target, id = t.id, st = docStore(), bl = blocksAPI(), pg = progressAPI();
      if (id === 'lp-preset-file' && t.files && t.files[0]) {
        var fr = new FileReader();
        fr.onload = function () {
          var incoming;
          try {
            var obj = JSON.parse(String(fr.result || ''));
            incoming = Array.isArray(obj) ? obj : (obj && Array.isArray(obj.presets) ? obj.presets : null);
          } catch (err) { incoming = null; }
          if (!incoming || !incoming.length) { toast('文件格式不正确'); t.value = ''; return; }
          var cur = loadPresets(), added = 0;
          incoming.forEach(function (p) {
            if (!p || !p.data || typeof p.data !== 'object') return;
            cur.unshift({
              id: newPresetId(),
              name: String(p.name || '导入的方案').slice(0, 40),
              savedAt: String(p.savedAt || new Date().toLocaleString('zh-CN', { hour12: false })),
              data: p.data
            });
            added++;
          });
          if (cur.length > 30) cur.length = 30;
          if (added && storePresets(cur)) { renderPresets(panel); toast('已导入 ' + added + ' 个方案'); }
          else if (!added) toast('文件里没有有效方案');
          t.value = '';
        };
        fr.readAsText(t.files[0]);
        return;
      }
      if (id === 'lp-set-template') api.set({ id: t.value });
      else if (id === 'lp-set-accent') api.set({ accent: t.value });
      else if (id === 'lp-set-code-theme' && st) st.codeTheme = t.value;
      else if (id === 'lp-set-author' && st) st.author = t.value;
      else if (id === 'lp-set-avatar' && st) st.avatar = t.value;
      else if (id === 'lp-set-reading-time' && st) st.includeReadingTime = t.checked;
      else if (id === 'lp-set-meta-text' && bl) bl.set({ metaText: t.value });
      else if (id === 'lp-set-notice-text' && bl) bl.set({ noticeText: t.value });
      else if (id === 'lp-set-progress-style') {
        if (pg) pg.set({ style: t.value });
        if (bl) bl.set({ progressStyle: t.value });
      }
      else if (id === 'lp-set-progress-label' && pg) pg.set({ label: t.checked });
      else if (BOOL_MAP[id] && bl) { var b = {}; b[BOOL_MAP[id]] = t.checked; bl.set(b); }
      else if (SEL_MAP[id] && bl) { var b2 = {}; b2[SEL_MAP[id]] = t.value; bl.set(b2); }
      syncSettings(panel);
      refreshTemplateLabel();
    });
    panel.addEventListener('click', function (e) {
      var pa = e.target.closest('[data-lp-preset-act]');
      if (pa) {
        var item = pa.closest('[data-preset-id]');
        var pid = item && item.getAttribute('data-preset-id');
        var act2 = pa.getAttribute('data-lp-preset-act');
        var arr = loadPresets();
        var idx = -1;
        arr.forEach(function (p, i) { if (p.id === pid) idx = i; });
        if (idx < 0) return;
        if (act2 === 'apply') {
          if (!confirm('应用方案「' + arr[idx].name + '」？\n\n当前所有排版设置会被这套方案替换，文章内容不会丢失。')) return;
          if (applyPresetData(arr[idx].data)) {
            syncSettings(panel); refreshTemplateLabel(); toast('已应用方案：' + arr[idx].name);
          }
        } else if (act2 === 'rename') {
          var nn = prompt('新的方案名称：', arr[idx].name);
          if (nn == null || !nn.trim()) return;
          arr[idx].name = nn.trim().slice(0, 40);
          if (storePresets(arr)) { renderPresets(panel); toast('已重命名'); }
        } else if (act2 === 'delete') {
          if (!confirm('删除方案「' + arr[idx].name + '」？')) return;
          arr.splice(idx, 1);
          if (storePresets(arr)) { renderPresets(panel); toast('已删除方案'); }
        }
        return;
      }
      var s = e.target.closest('[data-lp-seg]');
      if (s) {
        var key = s.getAttribute('data-lp-seg'), v = s.getAttribute('data-lp-value');
        var patch = {}; patch[key] = v; api.set(patch);
        syncSettings(panel);
        refreshTemplateLabel();
        return;
      }
      var act = e.target.closest('[data-lp-set-act]');
      if (!act) return;
      var a = act.getAttribute('data-lp-set-act'), st = docStore();
      if (a === 'openTemplates') { openTemplates(); return; }
      if (a === 'savePreset') {
        var nm = val('lp-preset-name').trim() || ('方案 ' + new Date().toLocaleString('zh-CN', { hour12: false }));
        var arr2 = loadPresets();
        arr2.unshift({
          id: newPresetId(), name: nm.slice(0, 40),
          savedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
          data: snapshotPreset()
        });
        if (arr2.length > 30) arr2.length = 30;
        if (storePresets(arr2)) {
          var ni = panel.querySelector('#lp-preset-name'); if (ni) ni.value = '';
          renderPresets(panel); toast('已保存设置方案：' + nm);
        }
        return;
      }
      if (a === 'exportPreset') {
        var all = loadPresets();
        if (!all.length) { toast('还没有保存的方案'); return; }
        var payload = JSON.stringify({
          app: 'DW公众号排版助手', type: 'lp-setting-presets', version: 1,
          exportedAt: new Date().toISOString(), presets: all
        }, null, 2);
        try {
          var blob = new Blob([payload], { type: 'application/json' });
          var url = URL.createObjectURL(blob);
          var link = document.createElement('a');
          link.href = url;
          link.download = '排版设置方案-' + new Date().toISOString().slice(0, 10) + '.json';
          document.body.appendChild(link); link.click(); link.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
          toast('已导出 ' + all.length + ' 个方案');
        } catch (err) { toast('导出失败'); }
        return;
      }
      if (a === 'importPreset') {
        var fi = panel.querySelector('#lp-preset-file');
        if (fi) fi.click();
        return;
      }
      if (a === 'rerollEmoji') {
        var bl3 = blocksAPI();
        if (bl3 && bl3.emojiAvatar) {
          var em = bl3.emojiAvatar(true);
          var now = panel.querySelector('#lp-set-emoji-now');
          if (now) now.textContent = em;
          document.dispatchEvent(new CustomEvent('leping-template-change'));
          toast('已换一个 Emoji 头像：' + em);
        }
        return;
      }
      if (a === 'insertProgress') {
        if (progressAPI()) { insertText('\n' + progressAPI().markerText() + '\n\n'); toast('已插入阶段进度条'); }
        return;
      }
      if (a === 'insertQuote') {
        insertText('\n[LP_QUOTE:少年强则国强。——梁启超《少年中国说》|Young people need to be different]\n\n');
        toast('已插入金句卡片');
        return;
      }
      if (a === 'insertCombo') {
        if (blocksAPI()) { insertText('\n' + blocksAPI().comboText() + '\n'); toast('已插入导语框与目录条组合'); }
        return;
      }
      if (a === 'accentReset') { api.set({ accent: '' }); toast('已恢复模板原色'); }
      else if (a === 'reset') {
        if (!confirm('恢复所有排版设置为默认值？文章内容不会丢失。')) return;
        api.reset();
        if (progressAPI()) progressAPI().reset();
        if (blocksAPI()) {
          blocksAPI().reset();
          if (blocksAPI().emojiAvatar) blocksAPI().emojiAvatar(true);
        }
        if (st) {
          st.codeTheme = 'github-dark'; st.author = '电我 | Markdown 格式轻松转成公众号排版'; st.avatar = '';
          st.includeReadingTime = true; st.theme = 'default'; st.fontWeight = 'regular'; st.headingStyle = 'none';
        }
        document.dispatchEvent(new CustomEvent('leping-template-change'));
        toast('已恢复默认设置');
      } else if (a === 'clear') {
        if (!confirm('确定清空本地存储吗？\n\n这会删除当前文章、自定义片段和全部设置，不可撤销。')) return;
        ['dianwo.doc.v1', 'leping.articleTemplate.v3', 'leping.articleTemplate.v2',
         'leping.readingProgress.v1', 'leping.articleBlocks.v3', 'leping.articleBlocks.v2', 'leping.articleBlocks.v1',
         'leping.snippets.v1', 'leping.theme.v1', 'leping.authorEmoji.v1',
         'leping.settingPresets.v1'].forEach(function (k) {
          try { localStorage.removeItem(k); } catch (err) {}
        });
        location.reload();
        return;
      }
      syncSettings(panel);
      refreshTemplateLabel();
    });
  }

  function ensureSettingsPanel() {
    var aside = document.querySelector('.settings-sidebar');
    if (!aside) return;
    var panel = aside.querySelector('.lp-settings-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.className = 'lp-settings-panel';
      panel.innerHTML = settingsHTML();
      aside.appendChild(panel);
      bindSettings(panel);
    }
    // 原设置组件是懒加载的；若 Vue 重绘时移除了我们的面板，自动补回
    if (!settingsObserver) {
      settingsObserver = new MutationObserver(function () {
        var a = document.querySelector('.settings-sidebar');
        if (!a) return;
        var p = a.querySelector('.lp-settings-panel');
        if (!p) {
          p = document.createElement('div');
          p.className = 'lp-settings-panel';
          p.innerHTML = settingsHTML();
          a.appendChild(p);
          bindSettings(p);
        }
        syncSettings(p);
      });
      settingsObserver.observe(aside, { childList: true });
    }
    syncSettings(panel);
  }

  /* ---------- 正文模块 ----------
   * 摘要框 / 目录条 / 章节条 / 摘录框 / 章节进度条全部写进公众号正文 HTML，
   * 由 article-blocks.js 与 reading-progress.js 生成并经内联化后一起复制走；
   * 每一项都能在设置里手动选，编辑器界面不再注入任何浮动进度条。
   */
  function progressAPI() { return window.LPReadingProgress; }
  function blocksAPI() { return window.LPArticleBlocks; }

  document.addEventListener('leping-progress-change', function () {
    var p = document.querySelector('.lp-settings-panel');
    if (p) syncSettings(p);
  });

  // 摘要文字可能在设置方案里被恢复，也可能在这里直接输入；统一回填输入框。
  document.addEventListener('leping-blocks-change', syncAbstractField);

  /* ---------- 注入界面 ---------- */
  function injectLogo() {
    var header = document.querySelector('#app header');
    if (!header || header.querySelector('.lp-brand-logo')) return;
    var holder = header.querySelector(':scope > div');
    if (!holder) return;
    var mascot = header.querySelector('.mascot');
    if (mascot) mascot.style.display = 'none';
    var logo = document.createElement('img');
    logo.className = 'lp-brand-logo';
    logo.src = './dianwo-logo.jpg';
    logo.alt = 'DW公众号排版助手';
    holder.appendChild(logo);
  }

  function injectHeaderStats() {
    var header = document.querySelector('#app header');
    var section = document.querySelector('.editor-pane section');
    if (!header || !section) return;
    var stats = document.querySelector('.lp-header-stats');
    if (!stats) {
      stats = document.createElement('div');
      stats.className = 'lp-header-stats';
      var theme = document.documentElement.getAttribute('data-lp-theme') || 'light';
      stats.innerHTML =
        '<span>字数 <b data-lp-stat="chars">—</b></span>' +
        '<i></i>' +
        '<span>段落 <b data-lp-stat="paras">—</b></span>' +
        '<i></i>' +
        '<span>约 <b data-lp-stat="mins">—</b> 分钟</span>' +
        '<i></i>' +
        '<button type="button" class="lp-theme-toggle" data-lp-act="theme" title="切换工具外观明暗">◐ <span data-lp-theme-label>' + (theme === 'dark' ? '暗色' : '浅色') + '</span></button>';
      bindQuick(stats);
    }
    var titleBar = section.querySelector(':scope > div');
    if (!titleBar) return;
    var oldCount = titleBar.querySelector(':scope > span.text-xs.text-muted-foreground');
    if (oldCount) oldCount.style.display = 'none';
    if (stats.parentElement !== titleBar) titleBar.appendChild(stats);
  }

  /* ---------- 标题栏「Markdown 语法」链接 + 悬停速查 ---------- */
  var SYNTAX_ROWS = [
    ['# 标题', '一级标题'],
    ['## 章节', '二级标题（自动成章节）'],
    ['**粗体**', '加粗'],
    ['*斜体*', '斜体'],
    ['~~删除线~~', '删除线'],
    ['> 引用', '引用块'],
    ['- 列表', '无序列表'],
    ['1. 列表', '有序列表'],
    ['[文字](链接)', '超链接'],
    ['![说明](图片)', '插入图片（粘贴图片网址会自动生成）'],
    ['`行内代码`', '等宽代码'],
    ['``` 代码块 ```', '围栏代码块'],
    ['---', '分隔线'],
    ['[TOC]', '自动目录'],
    ['::: tip ... :::', '提示 / 警示框']
  ];

  var mdPop = null, mdHideTimer = null;

  function syntaxPopHTML() {
    return '<div class="lp-md-pop-head">Markdown 语法速查</div>' +
      '<table class="lp-md-pop-table"><tbody>' +
      SYNTAX_ROWS.map(function (r) {
        return '<tr><td><code>' + esc(r[0]) + '</code></td><td>' + esc(r[1]) + '</td></tr>';
      }).join('') +
      '</tbody></table>' +
      '<a class="lp-md-pop-more" href="#">查看「帮助」中的完整 Markdown 语法 →</a>';
  }

  function ensureSyntaxPop() {
    if (mdPop) return mdPop;
    mdPop = document.createElement('div');
    mdPop.className = 'lp-md-pop';
    mdPop.innerHTML = syntaxPopHTML();
    document.body.appendChild(mdPop);
    mdPop.addEventListener('mouseenter', function () { clearTimeout(mdHideTimer); });
    mdPop.addEventListener('mouseleave', function () { hideSyntaxPop(); });
    mdPop.querySelector('.lp-md-pop-more').addEventListener('click', function (e) {
      e.preventDefault();
      openHelpSyntax();
    });
    return mdPop;
  }

  function showSyntaxPop(anchor) {
    var pop = ensureSyntaxPop();
    clearTimeout(mdHideTimer);
    var r = anchor.getBoundingClientRect();
    var w = pop.offsetWidth || 300;
    var left = Math.min(Math.max(10, r.left), Math.max(10, window.innerWidth - w - 12));
    var top = r.bottom + 8;
    if (top + pop.offsetHeight > window.innerHeight - 10) {
      top = Math.max(10, r.top - pop.offsetHeight - 8);
    }
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
    pop.classList.add('is-open');
  }

  function hideSyntaxPop(immediate) {
    clearTimeout(mdHideTimer);
    if (immediate) { if (mdPop) mdPop.classList.remove('is-open'); return; }
    mdHideTimer = setTimeout(function () {
      if (mdPop) mdPop.classList.remove('is-open');
    }, 180);
  }

  function findSyntaxHeading() {
    return Array.prototype.filter.call(document.querySelectorAll('h3'), function (x) {
      return (x.textContent || '').trim() === '支持的语法';
    })[0] || null;
  }

  function locateHelpSyntax() {
    var h = findSyntaxHeading();
    if (!h) return false;
    h.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var sec = h.parentElement;
    if (sec) {
      sec.classList.remove('lp-syntax-flash');
      void sec.offsetWidth;
      sec.classList.add('lp-syntax-flash');
      setTimeout(function () { sec.classList.remove('lp-syntax-flash'); }, 1900);
    }
    return true;
  }

  function openHelpSyntax() {
    hideSyntaxPop(true);
    var h = findSyntaxHeading();
    var dialog = h && h.closest('[data-state]');
    var visible = !!dialog && dialog.getAttribute('data-state') === 'open';
    if (!visible) {
      var btn = Array.prototype.filter.call(document.querySelectorAll('#app header nav button'), function (b) {
        return (b.textContent || '').trim() === '帮助';
      })[0];
      if (btn) btn.click();
    }
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (locateHelpSyntax() || tries >= 15) clearInterval(timer);
    }, 120);
  }

  function injectMarkdownSyntax() {
    var section = document.querySelector('.editor-pane section');
    if (!section) return;
    var titleBar = section.querySelector(':scope > div');
    var labelBox = titleBar && titleBar.querySelector(':scope > div');
    if (!labelBox || labelBox.querySelector('.lp-md-syntax')) return;
    var link = document.createElement('a');
    link.className = 'lp-md-syntax';
    link.href = '#markdown-syntax';
    link.textContent = 'Markdown 语法';
    link.setAttribute('title', '悬停查看语法速查，点击打开「帮助」中的 Markdown 语法');
    link.setAttribute('aria-label', 'Markdown 语法，点击查看帮助中的完整语法');
    link.addEventListener('mouseenter', function () { showSyntaxPop(link); });
    link.addEventListener('mouseleave', function () { hideSyntaxPop(); });
    link.addEventListener('focus', function () { showSyntaxPop(link); });
    link.addEventListener('blur', function () { hideSyntaxPop(); });
    link.addEventListener('click', function (e) { e.preventDefault(); openHelpSyntax(); });
    labelBox.appendChild(link);
  }

  function moveSettingsToPreview() {
    var header = document.querySelector('#app header');
    var nav = header && header.querySelector('nav');
    if (!nav) return;
    var settings = document.querySelector('button[data-lp-settings]') || header.querySelector('.lucide-settings');
    if (settings && settings.tagName === 'svg') settings = settings.closest('button');
    if (settings) {
      settings.setAttribute('data-lp-settings', '1');
      if (settings.parentElement !== nav) nav.appendChild(settings);
    }
    var theme = document.querySelector('.lp-theme-toggle');
    if (theme) {
      var stats = theme.closest('.lp-header-stats');
      if (theme.parentElement !== nav) nav.appendChild(theme);
      bindQuick(theme);
      if (stats) {
        var dividers = stats.querySelectorAll('i');
        if (dividers.length) dividers[dividers.length - 1].style.display = 'none';
      }
    }
    var buttons = Array.prototype.slice.call(nav.querySelectorAll('button'));
    function byLabel(text) {
      return buttons.filter(function (b) { return (b.textContent || '').trim() === text; })[0] || null;
    }
    var order = [settings, byLabel('关于'), byLabel('帮助'), theme].filter(Boolean);
    var current = buttons.filter(function (b) { return order.indexOf(b) !== -1; });
    var same = current.length === order.length && current.every(function (b, i) { return b === order[i]; });
    if (!same) order.forEach(function (b) { nav.appendChild(b); });
  }

  function bindQuick(bar) {
    if (bar.dataset.lpBound) return;
    bar.dataset.lpBound = '1';
    bar.addEventListener('click', function (e) {
      var clone = e.target.closest('[data-lp-clone]');
      if (clone) {
        var original = bar._lpOriginals && bar._lpOriginals[Number(clone.getAttribute('data-lp-clone'))];
        if (original) original.click();
        return;
      }
      var btn = e.target.closest('[data-lp-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-lp-act');
      if (act === 'import') ensureFileInput().click();
      else if (act === 'export') downloadMD();
      else if (act === 'copy') copyMD();
      else if (act === 'templates') openTemplates();
      else if (act === 'tools') openTools();
      else if (act === 'theme') toggleTheme();
      else if (act === 'toc') insertText(L('', '[LP_TOC]', ''));
      else if (act === 'hr') insertText(L('', '---', ''));
      else if (act === 'clear') {
        if (confirm('确定清空当前文章吗？此操作不可撤销。')) { replaceAll(''); toast('已清空'); }
      }
    });
  }

  function toolbarIcon(name) {
    if (name === 'tools') return '<span class="lp-tool-letter" aria-hidden="true">T</span>';
    var paths = {
      import: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14a2 2 0 0 0 2-2v-3"/><path d="M3 16v3a2 2 0 0 0 2 2"/>',
      export: '<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M5 21h14a2 2 0 0 0 2-2v-3"/><path d="M3 16v3a2 2 0 0 0 2 2"/>',
      copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
      template: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
      snippets: '<path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
      tools: '<path d="M14.7 6.3a4 4 0 0 0-5-5L12 3.6 9.6 6 7.3 3.7a4 4 0 0 0 5 5L20 16.4 16.4 20 8.3 11.9a4 4 0 0 0-5-5L6 9.4 3.6 12 1.3 9.7a4 4 0 0 0 5 5L13 21.4 18.4 16 10.3 7.9"/>',
      toc: '<path d="M4 6h16M4 12h12M4 18h8"/><path d="M18 10v8"/><path d="m15 15 3 3 3-3"/>',
      hr: '<path d="M3 12h18"/><path d="M7 8h10M7 16h10"/>',
      clear: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/>'
    };
    return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || '') + '</svg>';
  }

  function quickIconButton(act, label, icon, cls) {
    return '<button type="button" data-lp-act="' + act + '" class="' + (cls || '') + '" title="' + label + '" aria-label="' + label + '">' + toolbarIcon(icon) + '</button>';
  }

  function injectQuickBar() {
    if (document.querySelector('.lp-quickbar')) return;
    var ep = document.querySelector('.editor-pane section > div');
    if (!ep) return;
    var bar = document.createElement('div');
    bar.className = 'lp-quickbar';
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', '文档工具');
    bar.innerHTML =
      quickIconButton('import', '导入 Markdown 文件', 'import') +
      quickIconButton('export', '导出 Markdown 文件', 'export') +
      quickIconButton('copy', '复制 Markdown 源码', 'copy') +
      '<span class="lp-quick-sep"></span>' +
      quickIconButton('templates', '公众号正文模板', 'template', 'lp-primary') +
      quickIconButton('tools', '文字处理', 'tools') +
      '<span class="lp-quick-sep"></span>' +
      quickIconButton('toc', '插入目录', 'toc') +
      quickIconButton('hr', '插入分隔线', 'hr') +
      quickIconButton('clear', '清空当前文章', 'clear', 'lp-danger');
    mergeOriginalTools(bar);
    ep.insertAdjacentElement('afterend', bar);
    bindQuick(bar);
  }

  /* ---------- 编辑区顶部「自定义摘要」输入 ----------
   * 摘要文字从设置面板移到这里，写文章时直接改，实时写入模块配置。
   * 留空时 article-blocks 会自动读取正文里的 :::intro 或第一段。
   */
  function syncAbstractField() {
    var input = document.querySelector('#lp-abstract-input');
    if (!input) return;
    var bl = blocksAPI();
    var val = bl ? (bl.config().abstractText || '') : '';
    if (input.value !== val) input.value = val;
  }

  function injectAbstractField() {
    if (document.querySelector('.lp-abstract-bar')) return;
    var bar = document.querySelector('.lp-quickbar');
    if (!bar || !bar.parentElement) return;
    var box = document.createElement('div');
    box.className = 'lp-abstract-bar';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', '自定义摘要');
    box.innerHTML =
      '<label class="lp-abs-label" for="lp-abstract-input">自定义摘要</label>' +
      '<input id="lp-abstract-input" type="text" maxlength="400" ' +
      'placeholder="留空 = 自动读取正文 :::intro 或第一段" ' +
      'title="直接输入导语摘要；留空则自动提取正文开头" />' +
      '<button type="button" class="lp-abs-clear" title="清空摘要，恢复自动提取" aria-label="清空摘要">清空</button>';
    var input = box.querySelector('#lp-abstract-input');
    input.addEventListener('input', function () {
      var bl = blocksAPI();
      if (bl) bl.set({ abstractText: input.value });
    });
    box.querySelector('.lp-abs-clear').addEventListener('click', function () {
      var bl = blocksAPI();
      if (bl) bl.set({ abstractText: '' });
      input.value = '';
      input.focus();
    });
    bar.insertAdjacentElement('afterend', box);
    syncAbstractField();
  }

  /* ---------- 编辑区顶部「图片网址」快捷插入 ----------
   * 粘贴图片直链，回车或点按钮即可在编辑器原光标处插入 Markdown 图片。
   * 图片说明可选：留空则 alt 为空，不写「图片」，也不插入任何换行或空行。
   */
  function insertImageFromBar() {
    var input = document.querySelector('#lp-image-url');
    if (!input) return;
    var url = input.value.trim();
    if (!url) { toast('请先粘贴图片网址'); input.focus(); return; }
    var altInput = document.querySelector('#lp-image-alt');
    var alt = altInput ? altInput.value.trim() : '';
    alt = alt.replace(/\\/g, '\\\\').replace(/\]/g, '\\]');
    // 地址里带空格或括号时用尖括号包裹，避免 Markdown 语法被截断
    var target = /[\s()]/.test(url) ? '<' + url.replace(/>/g, '%3E') + '>' : url;
    insertText('![' + alt + '](' + target + ')');
    input.value = '';
    toast('已插入图片');
  }

  /* ---------- 编辑区粘贴自动转图片代码 ----------
   * 在编辑区直接粘贴图片网址、带图片的富文本或截图时，自动生成 ![](url) 插入光标处。
   * 截图没有网络图床，转 data URL 仅供本地预览，并提示发布前替换为图片网址。
   */
  function isImageURL(s) {
    s = (s || '').trim();
    if (/^data:image\//i.test(s)) return true;
    if (!/^https?:\/\//i.test(s)) return false;
    if (/\s/.test(s)) return false;
    if (/\.(png|jpe?g|gif|webp|bmp|svg|avif|tiff?)(?:[?#]|$)/i.test(s)) return true;
    if (/wx_fmt=|mmbiz\.qpic\.cn|mmqpic|qpic\.cn|\/image\/|\/img\/|pic\.|photo/i.test(s)) return true;
    return false;
  }

  function imgSrcFromHTML(html) {
    if (!html) return '';
    var m = html.match(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i);
    return m ? m[1] : '';
  }

  function insertImageMarkdown(url) {
    url = (url || '').trim();
    if (!url) return;
    var target = /[\s()]/.test(url) ? '<' + url.replace(/>/g, '%3E') + '>' : url;
    // paste 事件分发期间 execCommand 不生效，放到下一个事件循环再插入
    setTimeout(function () { insertText('![](' + target + ')'); }, 0);
  }

  function handlePasteImage(e) {
    var cm = getCM();
    if (!cm) return;
    var dt = e.clipboardData;
    if (!dt) return;
    // 粘贴发生在光标处，先把当前 selection 记为插入点
    var sel = window.getSelection();
    if (sel && sel.rangeCount && cm.contains(sel.anchorNode)) {
      savedRange = sel.getRangeAt(0).cloneRange();
    }

    // 1) 截图 / 图片文件：本地无图床，转 data URL 仅供预览
    var file = null;
    if (dt.files && dt.files.length) {
      for (var i = 0; i < dt.files.length; i++) {
        if (/^image\//.test(dt.files[i].type)) { file = dt.files[i]; break; }
      }
    }
    if (!file && dt.items && dt.items.length) {
      for (var j = 0; j < dt.items.length; j++) {
        if (dt.items[j].kind === 'file' && /^image\//.test(dt.items[j].type)) {
          file = dt.items[j].getAsFile();
          break;
        }
      }
    }
    if (file) {
      e.preventDefault();
      e.stopPropagation();
      if (file.size > 2 * 1024 * 1024) {
        toast('图片超过 2MB，请先上传图床再粘贴图片网址');
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        insertImageMarkdown(String(reader.result || ''));
        toast('已插入本地图片，发布公众号前请换成图片网址');
      };
      reader.readAsDataURL(file);
      return;
    }

    // 2) 从网页 / 公众号复制的带图富文本：提取 img src
    var src = imgSrcFromHTML(dt.getData('text/html') || '');
    if (src && isImageURL(src)) {
      e.preventDefault();
      e.stopPropagation();
      insertImageMarkdown(src);
      toast('已自动插入图片');
      return;
    }

    // 3) 纯文本图片网址
    var text = (dt.getData('text/plain') || '').trim();
    if (isImageURL(text)) {
      e.preventDefault();
      e.stopPropagation();
      insertImageMarkdown(text);
      toast('已自动插入图片');
    }
  }

  function bindPasteImage() {
    if (document.__lpPasteBound) return;
    document.__lpPasteBound = true;
    // 绑在 document 上做委托：CodeMirror 会重建 .cm-content 节点，直接绑会被丢掉
    document.addEventListener('paste', function (e) {
      var target = e.target && e.target.closest ? e.target.closest('.cm-content') : null;
      if (!target) return;
      handlePasteImage(e);
    }, true);
  }

  function injectImageField() {
    if (document.querySelector('.lp-image-bar')) return;
    var abs = document.querySelector('.lp-abstract-bar');
    if (!abs || !abs.parentElement) return;
    var box = document.createElement('div');
    box.className = 'lp-image-bar';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', '图片网址');
    box.innerHTML =
      '<label class="lp-img-label" for="lp-image-url">图片网址</label>' +
      '<input id="lp-image-url" type="text" ' +
      'placeholder="粘贴图片地址，回车插入到光标处" ' +
      'title="支持 mmbiz.qpic.cn 等图片直链" />' +
      '<input id="lp-image-alt" class="lp-img-alt" type="text" maxlength="60" ' +
      'placeholder="图片说明（可选）" title="图片说明，留空则不显示文字" />' +
      '<button type="button" class="lp-img-insert" title="在光标处插入图片" aria-label="在光标处插入图片">插入图片</button>';
    box.querySelector('#lp-image-url').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); insertImageFromBar(); }
    });
    box.querySelector('.lp-img-insert').addEventListener('click', insertImageFromBar);
    abs.insertAdjacentElement('afterend', box);
  }

  function mergeOriginalTools(bar) {
    // 克隆原 Vue 工具栏的图标到统一工具条；隐藏原行，点击克隆按钮时触发原按钮，
    // 这样保留原有命令与 tooltip 逻辑，不让 Vue 的虚拟 DOM 节点错位。
    var badges = document.querySelectorAll('.editor-pane [data-slot="badge"]');
    var basicRow = null, specialRow = null;
    Array.prototype.forEach.call(badges, function (badge) {
      var text = (badge.textContent || '').trim();
      if (text === '基础格式') basicRow = badge.parentElement;
      if (text === '专有格式') specialRow = badge.parentElement;
    });
    if (!specialRow) {
      var firstSpecial = document.querySelector('.editor-pane button[aria-label="摘要段"]');
      if (firstSpecial) specialRow = firstSpecial.closest('.border-t.border-border') || firstSpecial.parentElement;
    }
    bar._lpOriginals = [];
    function appendRow(row) {
      if (!row) return;
      var buttons = row.querySelectorAll('button');
      if (!buttons.length) return;
      bar.insertAdjacentHTML('beforeend', '<span class="lp-quick-sep"></span>');
      Array.prototype.forEach.call(buttons, function (original) {
        var svg = original.querySelector('svg');
        var label = original.getAttribute('aria-label') || original.getAttribute('title') || '格式工具';
        var clone = document.createElement('button');
        clone.type = 'button';
        clone.className = 'lp-merged-tool';
        clone.title = label;
        clone.setAttribute('aria-label', label);
        clone.setAttribute('data-lp-clone', String(bar._lpOriginals.length));
        if (svg) clone.innerHTML = svg.outerHTML;
        bar._lpOriginals.push(original);
        bar.appendChild(clone);
      });
      var badge = row.querySelector('[data-slot="badge"]');
      if (badge) badge.textContent = '';
      row.style.display = 'none';
    }
    appendRow(basicRow);
    appendRow(specialRow);
  }

  function injectStatusBar() {
    if (document.querySelector('.lp-statusbar')) return;
    var sec = document.querySelector('.editor-pane section');
    if (!sec) return;
    var st = document.createElement('div');
    st.className = 'lp-statusbar';
    st.innerHTML = '<span>本地离线 · 自动保存 · 正文模板：<b data-lp-template-label>加载中</b></span><span>Markdown 写作 · 公众号成稿</span>';
    sec.appendChild(st);
  }

  function injectAll() {
    injectLogo();
    injectHeaderStats();
    injectMarkdownSyntax();
    moveSettingsToPreview();
    injectQuickBar();
    injectAbstractField();
    injectImageField();
    injectStatusBar();
    ensureSettingsPanel();
    refreshTemplateLabel();
    updateStats();
  }

  document.addEventListener('leping-template-change', function () {
    refreshTemplateLabel();
    syncAbstractField();
    var p = document.querySelector('.lp-settings-panel');
    if (p) syncSettings(p);
    var list = document.querySelector('#lp-tpl-list');
    if (list && document.querySelector('#lp-tpl-drawer.is-open')) renderTemplates();
  });

  document.addEventListener('mousedown', function (e) {
    var btn = e.target.closest('[data-lp-snip], [data-lp-act], [data-lp-clone], .lp-image-bar');
    if (!btn) return;
    var cm = getCM();
    var sel = window.getSelection();
    if (cm && sel.rangeCount && cm.contains(sel.anchorNode)) savedRange = sel.getRangeAt(0).cloneRange();
  }, true);

  function waitFor(selector, cb, timeout) {
    var start = Date.now();
    (function check() {
      var el = document.querySelector(selector);
      if (el) return cb(el);
      if (Date.now() - start > (timeout || 12000)) return;
      setTimeout(check, 100);
    })();
  }

  function init() {
    var saved = 'light';
    try { saved = localStorage.getItem(THEME_KEY) || 'light'; } catch (e) {}
    applyTheme(saved === 'dark' ? 'dark' : 'light');

    // 可选深链：?lpTpl=tech&lpDensity=compact，方便直接预览指定正文模板
    var m = location.search.match(/[?&]lpTpl=([a-z]+)/i);
    var dm = location.search.match(/[?&]lpDensity=(loose|normal|compact)/i);
    if (m && tplAPI()) {
      var patch = { id: m[1].toLowerCase() };
      if (dm) patch.density = dm[1];
      tplAPI().set(patch);
    }

    // 统计以成品正文为准：轮询不依赖 CodeMirror 是否挂载，页面脚本一执行就开始，
    // 成品 HTML 生成或变化后立刻刷新，避免首屏（尤其线上首次加载较慢时）长时间显示占位符。
    function statSig() {
      var st = window.LPDocStore || {};
      return (st.markdown || '') + '\u0000' + (st.html || '');
    }
    var lastSig = '';
    setInterval(function () {
      var sig = statSig();
      if (sig !== lastSig) { lastSig = sig; scheduleStats(); }
    }, 250);

    if (/[?&]lpTplDrawer=1/.test(location.search)) setTimeout(openTemplates, 1600);
    if (/[?&]lpSettings=1/.test(location.search)) {
      setTimeout(function () {
        var b = document.querySelector('[data-lp-settings]') || Array.prototype.find.call(document.querySelectorAll('#app header button'), function (x) {
          return /设置/.test(x.textContent || '');
        });
        if (b) b.click();
        ensureSettingsPanel();
      }, 1700);
    }

    waitFor('.editor-pane section', function () {
      injectAll();
      // 编辑器挂载后再刷一次；不监听 .cm-content 的 DOM 重绘，
      // 否则视口虚拟化与语法高亮会让数字在没改内容时自己跳。
      waitFor('.cm-content', function () { updateStats(); bindPasteImage(); });
      var appMo = new MutationObserver(function () { injectAll(); });
      var app = document.querySelector('#app');
      if (app) appMo.observe(app, { childList: true });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
