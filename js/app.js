/**
 * ============================================================
 *   WorkBuddy 功能站点导航 —— 交互逻辑
 *   数据来自 data/sites.js 的 window.NAV_DATA
 * ============================================================
 */
(function () {
  'use strict';

  var data = window.NAV_DATA;

  /* ---------- DOM 工具：查询结果先判空 ---------- */
  function byId(id) {
    return document.getElementById(id);
  }

  var els = {
    brandName: byId('brandName'),
    brandTagline: byId('brandTagline'),
    siteCount: byId('siteCount'),
    introLine: byId('introLine'),
    introStats: byId('introStats'),
    introUpdated: byId('introUpdated'),
    aboutText: byId('aboutText'),
    themeToggle: byId('themeToggle'),
    themeIcon: byId('themeIcon'),
    searchForm: byId('searchForm'),
    searchInput: byId('searchInput'),
    clearSearch: byId('clearSearch'),
    statusFilters: byId('statusFilters'),
    sourceFilters: byId('sourceFilters'),
    categoryFilters: byId('categoryFilters'),
    resultInfo: byId('resultInfo'),
    resetFilters: byId('resetFilters'),
    cardsGrid: byId('cardsGrid'),
    emptyState: byId('emptyState'),
    emptyReset: byId('emptyReset'),
    changelogCount: byId('changelogCount'),
    changelogList: byId('changelogList')
  };

  // 缺少数据时给出明确提示，而不是静默白屏
  if (!data || !Array.isArray(data.sites)) {
    if (els.cardsGrid) {
      els.cardsGrid.textContent = '数据加载失败：请确认 data/sites.js 存在且格式正确。';
    }
    return;
  }

  var STATUS_LABEL = {
    online: '正常访问',
    maintenance: '维护中',
    offline: '已下线'
  };
  var SOURCE_LABEL = {
    workbuddy: 'WorkBuddy',
    github: 'GitHub',
    other: '其他'
  };
  var HEALTH_LABEL = {
    ok: '链接正常',
    fail: '链接异常',
    unchecked: '未检查'
  };

  // 默认只展示上线站点；维护中/已下线可通过筛选查看
  var state = {
    keyword: '',
    status: 'online',
    source: 'all',
    category: 'all'
  };

  /* ---------- 主题 ---------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (els.themeIcon) {
      els.themeIcon.textContent = theme === 'dark' ? '☀' : '☾';
    }
    if (els.themeToggle) {
      els.themeToggle.setAttribute('aria-label', theme === 'dark' ? '切换到浅色主题' : '切换到深色主题');
    }
  }

  function initTheme() {
    var saved = null;
    try {
      saved = window.localStorage.getItem('nav-theme');
    } catch (err) {
      saved = null; // 隐私模式下 localStorage 可能不可用，静默降级
    }
    applyTheme(saved === 'light' || saved === 'dark' ? saved : 'light');
  }

  if (els.themeToggle) {
    els.themeToggle.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        window.localStorage.setItem('nav-theme', next);
      } catch (err) {
        // 存储失败不影响本次切换
      }
    });
  }

  /* ---------- 品牌信息 ---------- */
  function initBrand() {
    if (data.brand && typeof data.brand === 'object') {
      if (els.brandName && data.brand.name) {
        els.brandName.textContent = data.brand.name;
        document.title = data.brand.name;
      }
      if (els.brandTagline && data.brand.tagline) {
        els.brandTagline.textContent = data.brand.tagline;
      }
    }
    var total = data.sites.length;
    var onlineCount = data.sites.filter(function (s) {
      return s.status === 'online';
    }).length;
    if (els.siteCount) {
      els.siteCount.textContent = total + ' 个站点 · ' + onlineCount + ' 个可用';
    }
    if (els.introStats) {
      els.introStats.textContent = '已收录 ' + total + ' 个工具，其中 ' + onlineCount + ' 个可直接使用';
    }
    if (els.introUpdated) {
      // 取所有站点 updated 的最大值作为「最近更新」，只有站点都没填时才回退到 changelog。
      // 这样字段始终反映真实内容变更，而不是维护动作（如清理示例站点）。
      var dates = data.sites
        .map(function (s) { return s && typeof s.updated === 'string' ? s.updated : ''; })
        .filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d); });
      dates.sort();
      var latestDate = dates.length > 0 ? dates[dates.length - 1] : '';
      if (!latestDate) {
        var logs = Array.isArray(data.changelog) ? data.changelog : [];
        latestDate = logs.length > 0 && logs[0].date ? logs[0].date : '—';
      }
      els.introUpdated.textContent = latestDate;
      els.introUpdated.setAttribute('datetime', latestDate === '—' ? '' : latestDate);
    }
    if (els.aboutText) {
      var about = data.brand && typeof data.brand.about === 'string' && data.brand.about.trim() !== ''
        ? data.brand.about
        : '本站汇总 小草兔斯基 对外发布的功能型网站，所有站点信息由维护者统一更新。若发现链接失效，请联系维护者：907162145@qq.com';
      els.aboutText.textContent = about;
    }
  }

  /* ---------- 筛选条 ---------- */
  function makeChip(label, value, count, group) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'filter-chip';
    btn.textContent = label;
    btn.setAttribute('data-value', value);
    btn.setAttribute('data-group', group);
    btn.setAttribute('aria-pressed', 'false');

    if (typeof count === 'number') {
      var span = document.createElement('span');
      span.className = 'chip-count';
      span.textContent = String(count);
      btn.appendChild(span);
    }
    return btn;
  }

  function uniqueValues(key) {
    var result = [];
    data.sites.forEach(function (site) {
      var value = site[key];
      if (typeof value === 'string' && value !== '' && result.indexOf(value) === -1) {
        result.push(value);
      }
    });
    return result;
  }

  function renderFilterGroup(container, group, options) {
    if (!container) {
      return;
    }
    container.replaceChildren();
    options.forEach(function (option) {
      container.appendChild(makeChip(option.label, option.value, option.count, group));
    });
  }

  function initFilters() {
    var statuses = ['online', 'maintenance', 'offline'];
    var statusOptions = [{ label: '全部', value: 'all' }];
    statuses.forEach(function (key) {
      var count = data.sites.filter(function (s) { return s.status === key; }).length;
      statusOptions.push({
        label: STATUS_LABEL[key] || key,
        value: key,
        count: count
      });
    });
    renderFilterGroup(els.statusFilters, 'status', statusOptions);

    var sources = uniqueValues('source');
    var sourceOptions = [{ label: '全部', value: 'all' }];
    sources.forEach(function (key) {
      sourceOptions.push({
        label: SOURCE_LABEL[key] || key,
        value: key,
        count: data.sites.filter(function (s) { return s.source === key; }).length
      });
    });
    // 固定来源顺序：WorkBuddy → GitHub → 其他
    var order = ['workbuddy', 'github', 'other'];
    sourceOptions.sort(function (a, b) {
      if (a.value === 'all') { return -1; }
      if (b.value === 'all') { return 1; }
      return order.indexOf(a.value) - order.indexOf(b.value);
    });
    renderFilterGroup(els.sourceFilters, 'source', sourceOptions);

    var categories = uniqueValues('category');
    var categoryOptions = [{ label: '全部', value: 'all' }];
    categories.forEach(function (name) {
      categoryOptions.push({
        label: name,
        value: name,
        count: data.sites.filter(function (s) { return s.category === name; }).length
      });
    });
    renderFilterGroup(els.categoryFilters, 'category', categoryOptions);
  }

  function bindFilterGroup(container) {
    if (!container) {
      return;
    }
    container.addEventListener('click', function (event) {
      var target = event.target;
      if (!target || typeof target.closest !== 'function') {
        return;
      }
      var chip = target.closest('.filter-chip');
      if (!chip) {
        return;
      }
      var group = chip.getAttribute('data-group');
      var value = chip.getAttribute('data-value');
      if (group === 'status' || group === 'source' || group === 'category') {
        state[group] = value;
        syncHash();
        render();
      }
    });
  }

  function updateChipStates() {
    ['status', 'source', 'category'].forEach(function (group) {
      var container = group === 'status' ? els.statusFilters :
        group === 'source' ? els.sourceFilters : els.categoryFilters;
      if (!container) {
        return;
      }
      Array.prototype.forEach.call(container.querySelectorAll('.filter-chip'), function (chip) {
        chip.setAttribute('aria-pressed', chip.getAttribute('data-value') === state[group] ? 'true' : 'false');
      });
    });
  }

  /* ---------- 搜索 ---------- */
  function matchesKeyword(site, keyword) {
    if (keyword === '') {
      return true;
    }
    var terms = keyword.toLowerCase().split(/\s+/).filter(function (term) {
      return term !== '';
    });
    if (terms.length === 0) {
      return true;
    }

    var sourceText = SOURCE_LABEL[site.source] || site.source || '';
    var statusText = STATUS_LABEL[site.status] || site.status || '';
    var tagText = Array.isArray(site.tags) ? site.tags.join(' ') : '';
    var haystack = [site.name, site.desc, site.category, sourceText, statusText, tagText, site.note]
      .filter(function (part) { return typeof part === 'string'; })
      .join(' ')
      .toLowerCase();

    // 多个关键词取 AND，全部命中才算匹配
    return terms.every(function (term) {
      return haystack.indexOf(term) !== -1;
    });
  }

  function getVisibleSites() {
    return data.sites.filter(function (site) {
      if (state.status !== 'all' && site.status !== state.status) {
        return false;
      }
      if (state.source !== 'all' && site.source !== state.source) {
        return false;
      }
      if (state.category !== 'all' && site.category !== state.category) {
        return false;
      }
      return matchesKeyword(site, state.keyword);
    });
  }

  /* ---------- 卡片渲染（全部用 textContent，避免 HTML 注入） ---------- */
  /* ---------- 站点图标：域名 favicon + 首字母兜底 ---------- */
  // 从 URL 提取主机名，去掉 www. 前缀；无效 URL 返回空串
  function getHostname(url) {
    if (typeof url !== 'string' || url.indexOf('http') !== 0) {
      return '';
    }
    try {
      var host = new URL(url).hostname.toLowerCase();
      return host.indexOf('www.') === 0 ? host.slice(4) : host;
    } catch (err) {
      return '';
    }
  }

  // 图标加载失败时，用站点名首字符生成占位图标（不依赖外部服务）
  function showFaviconFallback(holder, name) {
    if (!holder) {
      return;
    }
    holder.replaceChildren();
    var letter = document.createElement('span');
    letter.className = 'favicon-letter';
    var text = (name || '?').trim();
    letter.textContent = text.charAt(0).toUpperCase() || '?';
    holder.appendChild(letter);
  }

  function makeFavicon(site) {
    var holder = document.createElement('span');
    holder.className = 'card-favicon';
    holder.setAttribute('aria-hidden', 'true');

    var host = getHostname(site.url);
    if (host === '') {
      showFaviconFallback(holder, site.name);
      return holder;
    }

    var img = document.createElement('img');
    img.className = 'favicon-img';
    img.alt = '';
    img.loading = 'lazy';
    img.width = 20;
    img.height = 20;
    img.referrerPolicy = 'no-referrer';
    // 出错时立即替换为占位，避免显示破图
    img.addEventListener('error', function () {
      showFaviconFallback(holder, site.name);
    });
    // DuckDuckGo 图标服务：按域名取站点真实 favicon，无需 key
    img.src = 'https://icons.duckduckgo.com/ip3/' + encodeURIComponent(host) + '.ico';
    holder.appendChild(img);
    return holder;
  }

  function makeBadge(text, variant) {
    var span = document.createElement('span');
    span.className = 'badge badge-' + variant;
    if (variant === 'online' || variant === 'maintenance' || variant === 'offline') {
      var dot = document.createElement('span');
      dot.className = 'dot';
      dot.setAttribute('aria-hidden', 'true');
      span.appendChild(dot);
    }
    span.appendChild(document.createTextNode(text));
    return span;
  }

  function makeCard(site) {
    var card = document.createElement('article');
    card.className = 'card';
    if (site.status === 'offline') {
      card.classList.add('is-offline');
    }
    if (site.health && site.health.status === 'fail') {
      card.classList.add('has-health-fail');
    }

    // 顶部：标题 + 徽章
    var top = document.createElement('div');
    top.className = 'card-top';
    var titleWrap = document.createElement('div');
    titleWrap.className = 'card-title-wrap';

    // 站点图标：真实 favicon 或首字母占位
    titleWrap.appendChild(makeFavicon(site));

    var title = document.createElement('h2');
    title.className = 'card-title';
    var titleLink = document.createElement('a');
    titleLink.textContent = site.name || '未命名站点';
    if (site.status !== 'offline' && typeof site.url === 'string' && site.url !== '') {
      titleLink.href = site.url;
      titleLink.target = '_blank';
      titleLink.rel = 'noopener noreferrer';
    }
    title.appendChild(titleLink);
    titleWrap.appendChild(title);

    if (site.featured === true) {
      var featured = document.createElement('span');
      featured.className = 'featured-badge';
      featured.textContent = '推荐';
      titleWrap.appendChild(featured);
    }
    top.appendChild(titleWrap);
    card.appendChild(top);

    var badges = document.createElement('div');
    badges.className = 'card-badges';
    badges.appendChild(makeBadge(STATUS_LABEL[site.status] || site.status, site.status));
    badges.appendChild(makeBadge(SOURCE_LABEL[site.source] || site.source || '其他', site.source || 'other'));
    if (site.category) {
      var catBadge = document.createElement('span');
      catBadge.className = 'badge badge-other';
      catBadge.textContent = site.category;
      badges.appendChild(catBadge);
    }
    // 健康状态徽章：仅在有 health 字段时显示，兼容旧数据
    if (site.health && typeof site.health === 'object' && site.health.status) {
      var h = site.health.status;
      var healthBadge = document.createElement('span');
      healthBadge.className = 'badge badge-health badge-health-' + h;
      healthBadge.textContent = HEALTH_LABEL[h] || h;
      if (site.health.detail) {
        healthBadge.title = site.health.detail;
      }
      badges.appendChild(healthBadge);
    }
    card.appendChild(badges);

    // 描述
    var desc = document.createElement('p');
    desc.className = 'card-desc';
    desc.textContent = site.desc || '';
    card.appendChild(desc);

    // 关键词标签：便于访客扫读判断是否相关
    if (Array.isArray(site.tags) && site.tags.length > 0) {
      var tags = document.createElement('div');
      tags.className = 'card-tags';
      site.tags.forEach(function (tag) {
        var chip = document.createElement('span');
        chip.className = 'card-tag';
        chip.textContent = String(tag);
        tags.appendChild(chip);
      });
      card.appendChild(tags);
    }

    // 备注（维护中 / 已下线时显示）
    if (site.note && site.status !== 'online') {
      var note = document.createElement('div');
      note.className = 'card-note';
      note.textContent = site.note;
      card.appendChild(note);
    }

    // 底部：日期 + 访问按钮
    var footer = document.createElement('div');
    footer.className = 'card-footer';
    var meta = document.createElement('span');
    meta.className = 'card-meta';
    meta.textContent = site.updated ? '更新于 ' + site.updated : '—';
    footer.appendChild(meta);

    var link = document.createElement('a');
    link.className = 'card-link';
    if (site.status === 'offline') {
      link.classList.add('is-disabled');
      link.textContent = '已下线';
      link.setAttribute('aria-label', site.name + ' 已下线');
    } else {
      link.href = site.url || '#';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = '访问站点 ↗';
      link.setAttribute('aria-label', '在新窗口打开 ' + site.name);
    }
    footer.appendChild(link);
    card.appendChild(footer);

    return card;
  }

  /* ---------- URL hash 同步：便于分享筛选后的视图 ---------- */
  function syncHash() {
    var parts = [];
    if (state.keyword !== '') {
      parts.push('q=' + encodeURIComponent(state.keyword));
    }
    if (state.status !== 'online') {
      parts.push('status=' + encodeURIComponent(state.status));
    }
    if (state.source !== 'all') {
      parts.push('source=' + encodeURIComponent(state.source));
    }
    if (state.category !== 'all') {
      parts.push('category=' + encodeURIComponent(state.category));
    }
    var hash = parts.length > 0 ? '#' + parts.join('&') : '';
    if (window.location.hash !== hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search + hash);
    }
  }

  function readHash() {
    var hash = window.location.hash.replace(/^#/, '');
    if (hash === '') {
      return;
    }
    var params = new URLSearchParams(hash);
    var q = params.get('q');
    var status = params.get('status');
    var source = params.get('source');
    var category = params.get('category');

    if (q !== null) { state.keyword = q; }
    if (status !== null && ['all', 'online', 'maintenance', 'offline'].indexOf(status) !== -1) {
      state.status = status;
    }
    if (source !== null) { state.source = source; }
    if (category !== null) { state.category = category; }

    if (els.searchInput) {
      els.searchInput.value = state.keyword;
    }
  }

  /* ---------- 主渲染 ---------- */
  function render() {
    var visible = getVisibleSites();

    // 置顶优先，其余保持数据文件中的顺序
    visible.sort(function (a, b) {
      var aTop = a.featured === true ? 1 : 0;
      var bTop = b.featured === true ? 1 : 0;
      return bTop - aTop;
    });

    if (els.cardsGrid) {
      els.cardsGrid.replaceChildren();
      visible.forEach(function (site) {
        els.cardsGrid.appendChild(makeCard(site));
      });
    }

    if (els.resultInfo) {
      els.resultInfo.textContent = '显示 ' + visible.length + ' / ' + data.sites.length + ' 个站点';
    }

    if (els.emptyState) {
      els.emptyState.hidden = visible.length !== 0;
    }

    var hasFilter = state.keyword !== '' || state.status !== 'online' ||
      state.source !== 'all' || state.category !== 'all';
    if (els.resetFilters) {
      els.resetFilters.hidden = !hasFilter;
    }
    if (els.clearSearch) {
      els.clearSearch.hidden = state.keyword === '';
    }

    updateChipStates();
  }

  function resetAll() {
    state.keyword = '';
    state.status = 'online';
    state.source = 'all';
    state.category = 'all';
    if (els.searchInput) {
      els.searchInput.value = '';
      els.searchInput.focus();
    }
    syncHash();
    render();
  }

  /* ---------- 事件绑定 ---------- */
  if (els.searchForm) {
    els.searchForm.addEventListener('submit', function (event) {
      event.preventDefault();
    });
  }

  if (els.searchInput) {
    els.searchInput.addEventListener('input', function () {
      state.keyword = els.searchInput.value.trim();
      syncHash();
      render();
    });
  }

  if (els.clearSearch) {
    els.clearSearch.addEventListener('click', function () {
      state.keyword = '';
      if (els.searchInput) {
        els.searchInput.value = '';
        els.searchInput.focus();
      }
      syncHash();
      render();
    });
  }

  if (els.resetFilters) {
    els.resetFilters.addEventListener('click', resetAll);
  }
  if (els.emptyReset) {
    els.emptyReset.addEventListener('click', resetAll);
  }

  bindFilterGroup(els.statusFilters);
  bindFilterGroup(els.sourceFilters);
  bindFilterGroup(els.categoryFilters);

  // 按 / 快速聚焦搜索框（输入框内不拦截）
  document.addEventListener('keydown', function (event) {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    var tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') {
      return;
    }
    if (els.searchInput) {
      event.preventDefault();
      els.searchInput.focus();
    }
  });

  /* ---------- 变更记录 ---------- */
  function initChangelog() {
    var logs = Array.isArray(data.changelog) ? data.changelog : [];
    if (els.changelogCount) {
      els.changelogCount.textContent = '(' + logs.length + ')';
    }
    if (!els.changelogList) {
      return;
    }
    els.changelogList.replaceChildren();
    logs.forEach(function (item) {
      var li = document.createElement('li');
      if (item.date) {
        var time = document.createElement('time');
        time.textContent = item.date;
        li.appendChild(time);
      }
      li.appendChild(document.createTextNode(item.text || ''));
      els.changelogList.appendChild(li);
    });
  }

  /* ---------- 启动 ---------- */
  initTheme();
  initBrand();
  initFilters();
  initChangelog();
  readHash();
  render();
})();
