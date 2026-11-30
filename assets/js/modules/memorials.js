/* ============================================================
   memorials.js — 「緣」緣分記錄（我和別人之間的緣分）
   ------------------------------------------------------------
   「初」記的是自己的第一次；「緣」記的是和別人之間發生的事：
   第一次見面、一段關係的開始、和好、告別、有人離開……
   不一定是開心或傷心，只要值得記住，就收進來 ♡
   欄位：事件名稱 / 和誰 / 發生日期 / 分類 / 想說的話 / 照片
   版面和「初」一樣：統計 → 緣分之樹 → 緣分月曆
   ============================================================ */
window.Lume = window.Lume || {}; window.Lume.modules = window.Lume.modules || {};
(function (L) {
  'use strict';
  const { D, U, icon, Store } = L;
  const col = () => Store.col('memorials');

  /* 分類 + 花朵顏色（開始是暖色，結束是冷色，中間是一起走過的日子） */
  const KINDS = ['初次相遇', '一起的時光', '重要時刻', '和好・重逢', '告別・結束', '離開・思念', '其他'];
  const KIND_COLORS = {
    '初次相遇': '#F2B8C9', '一起的時光': '#C7ACE9', '重要時刻': '#E8C46A', '和好・重逢': '#9FCFB0',
    '告別・結束': '#8CC3D9', '離開・思念': '#A9B4CC', '其他': '#E2D3F0'
  };
  L.MEMORIAL_KINDS = KINDS;

  /* 緣分月曆的狀態 */
  let mcalY = new Date().getFullYear();
  let mcalM = new Date().getMonth();
  let pickDate = '';

  function kindOf(r) {
    const c = String((r && r.kind) || '其他');
    return KINDS.indexOf(c) >= 0 ? c : '其他';
  }
  function titleOf(r) {
    if (!r) return '';
    if (r.title && String(r.title).trim()) return String(r.title).trim();
    const first = String(r.feeling || '').split(/[\n。！？!?]/)[0].trim();
    return first ? (first.length > 22 ? first.slice(0, 22) + '…' : first) : '（沒有標題）';
  }

  /** 距今多久：「已經 3 年 12 天」/「今天」/「還有 5 天」 */
  function sinceText(date) {
    const d = D.parse(date), t = D.parse(D.today());
    if (!d || !t) return '';
    const days = Math.round((t - d) / 86400000);
    if (days === 0) return '就是今天';
    if (days < 0) return '還有 ' + (-days) + ' 天';
    let y = t.getFullYear() - d.getFullYear();
    const anniv = new Date(d.getFullYear() + y, d.getMonth(), d.getDate());
    if (anniv > t) y--;
    if (y <= 0) return '已經 ' + days + ' 天';
    const last = new Date(d.getFullYear() + y, d.getMonth(), d.getDate());
    const rest = Math.round((t - last) / 86400000);
    return '已經 ' + y + ' 年' + (rest ? ' ' + rest + ' 天' : '') + '（共 ' + days + ' 天）';
  }
  /** 今天剛好是週年？ */
  function annivYears(date) {
    const t = D.today();
    if (!date || date.slice(5) !== t.slice(5)) return 0;
    const y = +t.slice(0, 4) - +date.slice(0, 4);
    return y > 0 ? y : 0;
  }

  function mByDate() {
    const m = {};
    col().all().forEach(r => {
      if (!r || !r.date) return;
      (m[r.date] = m[r.date] || []).push(r);
    });
    Object.keys(m).forEach(k => m[k].sort((a, b) => (a.createdAt || '') < (b.createdAt || '') ? -1 : 1));
    return m;
  }

  function stats() {
    const all = col().all();
    const y = String(new Date().getFullYear());
    const mk = D.monthKey(D.today());
    return {
      total: all.length,
      year: all.filter(r => (r.date || '').slice(0, 4) === y).length,
      month: all.filter(r => (r.date || '').slice(0, 7) === mk).length,
      today: all.filter(r => annivYears(r.date)).length
    };
  }

  /* ---------------- 緣分月曆 ---------------- */
  function mcalHTML() {
    const map = mByDate();
    const first = D.firstDow(mcalY, mcalM);
    const total = D.daysInMonth(mcalY, mcalM);
    const today = D.today();
    let cells = '<div class="cal-dow">日</div><div class="cal-dow">一</div><div class="cal-dow">二</div>' +
      '<div class="cal-dow">三</div><div class="cal-dow">四</div><div class="cal-dow">五</div><div class="cal-dow">六</div>';
    for (let i = 0; i < first; i++) cells += '<div class="cal-cell out"></div>';
    let n = 0;
    for (let d = 1; d <= total; d++) {
      const key = mcalY + '-' + D.pad(mcalM + 1) + '-' + D.pad(d);
      const arr = map[key] || [];
      let inner = '<span>' + d + '</span>';
      if (arr.length) {
        n += arr.length;
        const hasPhoto = arr.some(r => (r.images || []).length);
        const c = KIND_COLORS[kindOf(arr[0])];
        inner += '<div class="cal-icos">' +
          '<span class="cal-ico">' + icon('keepsake', 15) + '</span>' +
          (arr.length > 1 ? '<span class="cal-ico tiny">' + arr.length + '</span>' : '') +
          (hasPhoto ? '<span class="cal-ico">' + icon('star', 15) + '</span>' : '') +
          '</div><i class="cal-dot" style="background:' + c + '"></i>';
      }
      cells += '<div class="cal-cell' + (key === today ? ' today' : '') + (arr.length ? ' has' : '') +
        (key === pickDate ? ' sel' : '') + '" data-mdate="' + key + '">' + inner + '</div>';
    }
    return '<div class="cal-head">' +
      '<button class="icon-btn" data-mcal="prev" style="width:32px;height:32px">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><path d="M15 5l-7 7 7 7" stroke="#8E6FC8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<b>' + mcalY + ' 年 ' + (mcalM + 1) + ' 月 · 緣分 ' + n + ' 段</b>' +
      '<button class="icon-btn" data-mcal="next" style="width:32px;height:32px">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none"><path d="M9 5l7 7-7 7" stroke="#8E6FC8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>' +
      '<div class="cal-grid">' + cells + '</div>' +
      '<div class="cal-legend mt8">' +
      '<span class="lg"><span style="width:15px;height:15px;display:inline-block">' + icon('keepsake', 15) + '</span>當天有一段緣分</span>' +
      '<span class="lg"><span style="width:15px;height:15px;display:inline-block">' + icon('star', 15) + '</span>有照片</span>' +
      '<span class="lg">點日期看那天發生了什麼 ♡</span></div>';
  }

  function itemHTML(r, compact) {
    const imgs = r.images || [];
    const ay = annivYears(r.date);
    return '<div class="card ' + (compact ? 'soft' : 'first-card') + '" style="' + (compact ? 'margin:0 0 10px;padding:12px' : '') + '">' +
      '<div class="spread"><div style="display:flex;align-items:flex-start;gap:9px;min-width:0">' +
      '<span class="first-seal" style="' + (compact ? 'width:26px;height:26px;flex:0 0 26px' : '') + '">' + icon('keepsake', compact ? 22 : 30) + '</span>' +
      '<div style="min-width:0"><b style="font-size:' + (compact ? '13.5' : '14.5') + 'px;line-height:1.45;word-break:break-word">' + U.esc(titleOf(r)) + '</b>' +
      '<div class="muted" style="margin-top:3px">' +
      (r.who ? '👥 ' + U.esc(r.who) + ' · ' : '') +
      '📅 ' + U.esc(r.date || '') + ' · <span class="chip" style="background:' + KIND_COLORS[kindOf(r)] + '33">' + U.esc(kindOf(r)) + '</span></div>' +
      '<div class="muted" style="margin-top:3px;font-size:12px">⏳ ' + U.esc(sinceText(r.date)) +
      (ay ? ' · <b style="color:var(--lav-600)">今天是 ' + ay + ' 週年 ♡</b>' : '') + '</div>' +
      '</div></div>' +
      '<div style="display:flex;flex-direction:column;gap:2px;align-items:flex-end;flex:0 0 auto">' +
      L.editBtn(r.id) + '<button class="mini-btn" data-del="' + U.esc(r.id) + '">刪除</button></div></div>' +
      (r.feeling ? '<p style="white-space:pre-wrap;margin:10px 0 0;font-size:13.5px;line-height:1.75">' + L.nl2br(r.feeling) + '</p>' : '') +
      (imgs.length ? '<div class="thumb-row">' + imgs.map(k => '<div class="thumb">' + L.imgTag(k) + '</div>').join('') + '</div>' : '') +
      '</div>';
  }

  function mPreviewHTML() {
    if (!pickDate) {
      return '<div class="muted center mt8" style="padding:14px;font-size:12.5px">' +
        '☁️ 點上面任何一個日期，這裡就會出現那天的緣分 ♡</div>';
    }
    const arr = mByDate()[pickDate] || [];
    if (!arr.length) {
      return '<div class="muted center mt8" style="padding:14px;font-size:12.5px">' +
        D.pretty(pickDate) + ' 星期' + D.weekday(pickDate) + ' 還沒有記下緣分 ♡</div>' +
        '<button class="btn block mt8" data-mnew="' + U.esc(pickDate) + '">🕊 為這天補一段緣分</button>';
    }
    return '<div class="deco-line"></div>' +
      '<div class="spread mb8"><b style="font-size:13.5px">📅 ' + D.pretty(pickDate) + ' 星期' + D.weekday(pickDate) +
      ' · ' + arr.length + ' 段</b>' +
      '<button class="btn soft sm" data-mnew="' + U.esc(pickDate) + '">＋ 再加一段</button></div>' +
      arr.map(r => itemHTML(r, true)).join('');
  }

  function gotoMcal(date) {
    const d = D.parse(date);
    if (!d) return;
    mcalY = d.getFullYear(); mcalM = d.getMonth();
    pickDate = date;
  }

  /* ============================================================
     🌸 緣分之樹：和「初」一樣的樹，但每一段緣分會開成一朵小花
     · 花的位置用固定種子決定，每次打開都在同一個地方
     · 花的顏色依分類：開始是暖色、結束是冷色
     ============================================================ */
  const BRANCHES = [
    [180, 210, 140, 196, 92, 160, 7], [180, 210, 220, 196, 268, 160, 7],
    [180, 182, 150, 150, 118, 104, 6], [180, 182, 210, 150, 242, 104, 6],
    [180, 176, 178, 128, 182, 58, 6],
    [138, 186, 108, 168, 66, 168, 3.5], [222, 186, 252, 168, 294, 168, 3.5],
    [130, 176, 112, 140, 84, 122, 3.5], [230, 176, 248, 140, 276, 122, 3.5],
    [158, 140, 140, 104, 146, 66, 3.5], [202, 140, 220, 104, 214, 66, 3.5],
    [181, 110, 160, 92, 136, 84, 2.6], [181, 100, 202, 84, 226, 80, 2.6]
  ];
  function seeded(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const qpt = (b, t) => { const u = 1 - t; return [u * u * b[0] + 2 * u * t * b[2] + t * t * b[4], u * u * b[1] + 2 * u * t * b[3] + t * t * b[5]]; };
  let SPOTS = null;
  function spots() {
    if (SPOTS) return SPOTS;
    const rnd = seeded(19990214);
    const out = [];
    BRANCHES.forEach((b, bi) => {
      (bi < 5 ? [0.5, 0.72, 0.9, 1] : [0.6, 0.85, 1]).forEach(t => {
        const p = qpt(b, t);
        out.push({ x: p[0] + (rnd() - 0.5) * 10, y: p[1] + (rnd() - 0.5) * 8, r: rnd() * 72, s: 0.85 + rnd() * 0.35 });
      });
    });
    for (let i = 0; i < 160; i++) {
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
      const x = 180 + Math.cos(a) * 116 * rr, y = 112 + Math.sin(a) * 72 * rr;
      if (y > 196) continue;
      out.push({ x: x, y: y, r: rnd() * 72, s: 0.8 + rnd() * 0.4 });
    }
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = out[i]; out[i] = out[j]; out[j] = t; }
    SPOTS = out;
    return out;
  }
  /** 一朵五瓣小花 */
  function blossom(c) {
    let p = '';
    for (let k = 0; k < 5; k++) {
      p += '<ellipse cx="0" cy="-4.6" rx="3.1" ry="4.4" fill="' + c + '" stroke="#ffffff" stroke-width=".7" transform="rotate(' + (k * 72) + ')"/>';
    }
    return p + '<circle r="1.9" fill="#FBE7B5" stroke="#ffffff" stroke-width=".5"/>';
  }

  function treeStage(n) {
    if (!n) return '樹上還沒有花，等你收進第一段緣分 ♡';
    if (n < 5) return '開了 ' + n + ' 朵小花，每一朵都是一個人留下的痕跡 🌸';
    if (n < 15) return n + ' 朵花，開始熱鬧起來了 🌸';
    if (n < 40) return n + ' 朵花，好多人來過你的生命 🌳';
    return '滿樹的花！' + n + ' 段故事，都被你好好記住了 ✨';
  }

  function treeHTML() {
    const recs = col().all().slice().sort((a, b) =>
      ((a.date || '') + (a.createdAt || '')) < ((b.date || '') + (b.createdAt || '')) ? -1 : 1);
    const sp = spots();
    const trunk =
      '<path d="M166 286 C170 250 172 222 174 196 C175 180 176 172 178 160 L184 160 C185 174 186 182 187 196 C189 222 191 250 196 286 Z" fill="#B89A86"/>' +
      '<path d="M176 280 C178 250 179 224 180 200" stroke="#9C7E6B" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M150 288 C164 280 172 282 181 284 C190 282 198 280 212 288" stroke="#B89A86" stroke-width="5" fill="none" stroke-linecap="round"/>';
    const branches = BRANCHES.map(b =>
      '<path d="M' + b[0] + ' ' + b[1] + ' Q' + b[2] + ' ' + b[3] + ' ' + b[4] + ' ' + b[5] + '" stroke="#B89A86" stroke-width="' + b[6] +
      '" fill="none" stroke-linecap="round"/>').join('');
    const newest = recs.length ? recs[recs.length - 1].id : '';
    const flowers = recs.map((r, i) => {
      const s = sp[i % sp.length];
      const lap = Math.floor(i / sp.length);
      const x = s.x + lap * 4.5, y = s.y - lap * 3.5;
      return '<g class="leaf' + (r.id === newest ? ' leaf-new' : '') + '" data-bloom="' + U.esc(r.id) + '" transform="translate(' +
        x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (s.r + lap * 17).toFixed(0) + ') scale(' + s.s.toFixed(2) + ')">' +
        '<title>' + U.esc(titleOf(r) + (r.who ? ' · ' + r.who : '') + ' · ' + (r.date || '')) + '</title>' +
        blossom(KIND_COLORS[kindOf(r)]) + '</g>';
    }).join('');
    const used = {};
    recs.forEach(r => { used[kindOf(r)] = 1; });
    const legend = KINDS.filter(k => used[k]).map(k =>
      '<span class="lg"><i class="leaf-dot" style="background:' + KIND_COLORS[k] + '"></i>' + U.esc(k) + '</span>').join('');
    return '<div class="tree-wrap"><svg class="first-tree" viewBox="0 0 360 296" role="img" aria-label="緣分之樹">' +
      '<ellipse cx="181" cy="289" rx="92" ry="7" fill="#EFEAFB"/>' + trunk + branches + flowers + '</svg></div>' +
      '<div class="center muted" style="font-size:12.5px;margin-top:4px">' + treeStage(recs.length) + '</div>' +
      (legend ? '<div class="cal-legend mt8" style="justify-content:center">' + legend + '</div>' : '') +
      (recs.length ? '<div class="center muted" style="font-size:11px;margin-top:4px">點花朵可以看那一段緣分 ♡</div>' : '');
  }

  function bloomModal(ctx, id) {
    const r = col().find(id);
    if (!r) return;
    const imgs = r.images || [];
    L.modal('🌸 ' + titleOf(r),
      '<div class="muted mb8">' + (r.who ? '👥 ' + U.esc(r.who) + ' · ' : '') + '📅 ' + U.esc(r.date || '') + ' 星期' + D.weekday(r.date || D.today()) +
      ' · <span class="chip">' + U.esc(kindOf(r)) + '</span><br>⏳ ' + U.esc(sinceText(r.date)) + '</div>' +
      (r.feeling ? '<p style="white-space:pre-wrap;margin:0;font-size:13.5px;line-height:1.75">' + L.nl2br(r.feeling) + '</p>' : '') +
      (imgs.length ? '<div class="thumb-row">' + imgs.map(k => '<div class="thumb">' + L.imgTag(k) + '</div>').join('') + '</div>' : '') +
      '<div class="row mt14"><button class="btn ghost" id="me" style="flex:1">✏️ 編輯</button>' +
      '<button class="btn ghost" id="md" style="flex:1;color:var(--danger);border-color:#F0C9CE">刪除</button></div>',
      (body, close) => {
        L.hydrateImages(body);
        body.querySelector('#me').onclick = () => { close(); L.modules.memorials.form(ctx, r); };
        body.querySelector('#md').onclick = () => { close(); L.modules.memorials.askDelete(ctx, r.id); };
      });
  }

  L.modules.memorials = {
    id: 'memorials', name: '緣', icon: 'keepsake',

    render() {
      const st = stats();
      return '' +
        '<div class="card tinted"><h3>' + icon('keepsake') + '「緣」 · 我們之間的緣分</h3>' +
        '<div class="muted" style="line-height:1.8">「初」是我自己的第一次，「緣」是我和別人之間走過的事 ♡<br>' +
        '第一次見面的那天、一段友情的開始或結束、某個人的離開、終於和好的那一刻——' +
        '相遇是緣起，分開也是緣分的一部分。不一定是開心或難過，只要值得記住，就收進來。</div>' +
        '<div class="stats mt14">' + L.stat(st.total, ' 段', '累計緣分') +
        L.stat(st.year, ' 段', '今年留下') + L.stat(st.month, ' 段', '本月新增') + '</div>' +
        '<button class="btn block mt14" id="madd">🕊 記下一段緣分</button></div>' +

        (st.today ? '<div class="sec-title"><h2>🕯 今天的週年</h2><span class="muted">' + st.today + ' 段緣分剛好滿週年</span></div>' +
          '<div class="card" id="manniv">' + col().all().filter(r => annivYears(r.date))
            .sort((a, b) => (a.date || '') < (b.date || '') ? -1 : 1).map(r => itemHTML(r, true)).join('') + '</div>' : '') +

        '<div class="sec-title"><h2>🌸 我們的緣分之樹</h2><span class="muted">每段緣分都是一朵花</span></div>' +
        '<div class="card" id="mtree">' + treeHTML() + '</div>' +

        '<div class="sec-title"><h2>🗓 緣分月曆 · Bond Calendar</h2>' +
        '<span class="muted">點日期看那天發生了什麼 ♡</span></div>' +
        '<div class="card" id="mwrap">' +
        '<div id="mcal">' + mcalHTML() + '</div>' +
        '<div id="mpick">' + mPreviewHTML() + '</div></div>';
    },

    mount(root, ctx) {
      root.querySelector('#madd').onclick = () => this.form(ctx, null);
      L.hydrateImages(root);

      /* 今天的週年：編輯 / 刪除 */
      const an = root.querySelector('#manniv');
      if (an) an.addEventListener('click', e => {
        const ed = e.target.closest ? e.target.closest('[data-edit]') : null;
        if (ed) { this.form(ctx, col().find(ed.dataset.edit)); return; }
        const dl = e.target.closest ? e.target.closest('[data-del]') : null;
        if (dl) this.askDelete(ctx, dl.dataset.del);
      });

      const tree = root.querySelector('#mtree');
      if (tree) tree.addEventListener('click', e => {
        const b = e.target.closest ? e.target.closest('[data-bloom]') : null;
        if (b) bloomModal(ctx, b.getAttribute('data-bloom'));
      });

      const wrap = root.querySelector('#mwrap');
      if (wrap) wrap.addEventListener('click', e => {
        const nav = e.target.closest ? e.target.closest('[data-mcal]') : null;
        if (nav) {
          if (nav.dataset.mcal === 'prev') { mcalM--; if (mcalM < 0) { mcalM = 11; mcalY--; } }
          else { mcalM++; if (mcalM > 11) { mcalM = 0; mcalY++; } }
          const c = root.querySelector('#mcal');
          if (c) c.innerHTML = mcalHTML();
          return;
        }
        const cell = e.target.closest ? e.target.closest('[data-mdate]') : null;
        if (cell && cell.dataset.mdate) {
          pickDate = cell.dataset.mdate;
          const c = root.querySelector('#mcal');
          if (c) c.innerHTML = mcalHTML();
          const p = root.querySelector('#mpick');
          if (p) { p.innerHTML = mPreviewHTML(); L.hydrateImages(p); }
          return;
        }
        const add = e.target.closest ? e.target.closest('[data-mnew]') : null;
        if (add) { this.form(ctx, { date: add.dataset.mnew }); return; }
        const ed = e.target.closest ? e.target.closest('[data-edit]') : null;
        if (ed) { this.form(ctx, col().find(ed.dataset.edit)); return; }
        const dl = e.target.closest ? e.target.closest('[data-del]') : null;
        if (dl) this.askDelete(ctx, dl.dataset.del);
      });
    },

    async askDelete(ctx, id) {
      if (!await L.confirm('刪除這段緣分', '確定刪掉這段緣分的紀錄嗎？（含照片）')) return;
      const r = col().find(id);
      if (r && r.images) r.images.forEach(k => { try { L.IDB.del(k); } catch (e) { } });
      col().remove(id); ctx.refresh();
    },

    /* ---------- 新增 / 編輯 ---------- */
    form(ctx, rec) {
      const r = rec || {};
      const editing = !!(rec && rec.id);
      const keep = (r.images || []).slice();
      const added = [];
      const imgHTML = () => keep.map((k, i) => '<div class="thumb">' + L.imgTag(k) +
        '<span class="x" data-rmold="' + i + '">×</span></div>').join('') +
        added.map((s, i) => '<div class="thumb">' + L.imgTag(s) + '<span class="x" data-rmnew="' + i + '">×</span></div>').join('');
      const date = r.date || D.today();
      const isBack = !editing && date !== D.today();

      L.modal(editing ? '編輯這段緣分' : (isBack ? '🗓 補寫 ' + D.pretty(date) + ' 的緣分' : '記下一段緣分'),
        '<div class="field"><label>發生了什麼 <span class="req">*</span></label>' +
        '<input class="inp" id="m-t" value="' + U.esc(r.title || '') + '" placeholder="例如：和小雨第一次見面"></div>' +
        '<div class="field"><label>和誰</label>' +
        '<input class="inp" id="m-w" value="' + U.esc(r.who || '') + '" placeholder="例如：小雨、阿嬤、大學室友們"></div>' +
        '<div class="grid2">' +
        '<div class="field"><label>日期</label><input class="inp" type="date" id="m-d" value="' + U.esc(date) + '"></div>' +
        '<div class="field"><label>分類</label><select class="inp" id="m-k">' +
        KINDS.map(c => '<option' + (kindOf(r) === c ? ' selected' : '') + '>' + c + '</option>').join('') +
        '</select></div></div>' +
        '<div class="field"><label>想記住的話</label>' +
        '<textarea class="inp" id="m-f" style="min-height:120px;line-height:1.8" placeholder="那天發生了什麼？當時的心情？想對他／她說什麼 ♡">' + U.esc(r.feeling || '') + '</textarea></div>' +
        '<div class="field"><label>照片</label>' +
        '<div class="uploader" id="m-up"><div class="hint">📷 點此上傳照片 / 拍照 ♡</div></div>' +
        '<div class="thumb-row" id="m-th"></div></div>' +
        L.formFooter({ isEdit: editing, okText: editing ? '💾 保存修改' : '🕊 收進我的緣分' }),

        (body, close) => {
          L.bindCancel(body, close);
          const box = body.querySelector('#m-th');
          const paint = () => {
            box.innerHTML = imgHTML();
            box.querySelectorAll('[data-rmold]').forEach(b => b.onclick = () => { keep.splice(+b.dataset.rmold, 1); paint(); });
            box.querySelectorAll('[data-rmnew]').forEach(b => b.onclick = () => { added.splice(+b.dataset.rmnew, 1); paint(); });
            try { L.hydrateImages(box); } catch (e) { }
          };
          paint();
          body.querySelector('#m-up').onclick = async () => {
            const arr = await U.pickImages(1000, 0.7);
            added.push.apply(added, arr); paint();
          };

          let saving = false;
          body.querySelector('#ok').onclick = async () => {
            if (saving) return;
            const t = L.val(body, 'm-t').trim();
            if (!t) return L.toast('幫這段緣分取個名字吧 ♡');
            saving = true;
            const btn = body.querySelector('#ok');
            if (btn) { btn.disabled = true; btn.textContent = '💾 儲存中…'; }
            try {
              const data = {
                title: t,
                who: L.val(body, 'm-w').trim(),
                date: L.val(body, 'm-d') || D.today(),
                kind: L.val(body, 'm-k') || '其他',
                feeling: L.val(body, 'm-f').trim(),
                images: keep.slice()
              };
              let id;
              if (editing) { col().update(rec.id, data); id = rec.id; }
              else { id = col().add(data).id; }
              (r.images || []).forEach(k => { if (keep.indexOf(k) < 0) { try { L.IDB.del(k); } catch (e) { } } });
              gotoMcal(data.date);
              close();
              L.toast(editing ? '已更新 ♡' : '收好了，這段緣分會一直在這裡 ♡');
              ctx.refresh();
              if (added.length) {
                (async () => {
                  try {
                    const keys = await L.IDB.putMany(added, 5000);
                    const rec2 = col().find(id);
                    if (!rec2) return;
                    col().update(id, { images: (rec2.images || []).concat(keys.filter(Boolean)) });
                    if (ctx && ctx.refresh) ctx.refresh();
                  } catch (e) { }
                })();
              }
            } catch (e) {
              saving = false;
              const b2 = body.querySelector('#ok');
              if (b2) { b2.disabled = false; b2.textContent = editing ? '💾 保存修改' : '🕊 收進我的緣分'; }
              L.toast('儲存時出了一點小狀況，再按一次試試 ♡');
            }
          };
        });
    }
  };
})(window.Lume);
