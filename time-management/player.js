/* SCORM 1.2 module player */
(function () {
  "use strict";
  var C = window.COURSE;
  var J = C.journey;
  var JL = {
    quest: { unit: "Stasiun", name: "Mission Map", fin: "Final Challenge", seq: true, desc: "Selesaikan setiap stasiun untuk membuka stasiun berikutnya." },
    story: { unit: "Bab", name: "Story Mode", fin: "Epilog · Post-Test", seq: true, desc: "Ikuti ceritanya, ambil keputusan, dan lihat dampaknya." },
    sim:   { unit: "Lab", name: "Lab Simulator", fin: "Sertifikasi Lab", seq: false, desc: "Kerjakan lab dalam urutan bebas — praktik langsung di layar simulasi." },
    "case":{ unit: "Bukti", name: "Case File", fin: "Tutup Kasus · Post-Test", seq: false, desc: "Buka setiap berkas bukti, analisis, lalu tutup kasusnya." },
    chat:  { unit: "Percakapan", name: "Chat Practice", fin: "Post-Test", seq: true, desc: "Ngobrol dengan coach, pilih respons terbaik, dan latih ungkapannya." },
    studio:{ unit: "Workshop", name: "Studio", fin: "Uji Karya · Post-Test", seq: false, desc: "Bongkar, susun ulang, dan perbaiki contoh nyata di meja kerja." }
  }[J];
  var MASTERY = C.mastery || 80;
  var OKM = ["perfect", "great", "goodjob", "thumbs"];
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function m(n) { return "assets/m-" + n + ".webp"; }
  function av(n) { return "assets/a-" + n + ".webp"; }
  function ic(n) { return "assets/i-" + (n || "learning") + ".png"; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------------- SCORM 1.2 ---------------- */
  var S = { api: null, on: false, t0: Date.now(), fin: false };
  function findAPI(w) { var n = 0; try { while (w && !w.API && w.parent && w.parent !== w && n < 12) { w = w.parent; n++; } return (w && w.API) || null; } catch (e) { return null; } }
  S.init = function () {
    S.api = findAPI(window);
    if (!S.api) { try { if (window.opener) S.api = findAPI(window.opener); } catch (e) {} }
    if (S.api) { try { var r = S.api.LMSInitialize(""); S.on = (r === true || r === "true"); } catch (e) { S.on = false; } }
  };
  S.get = function (k) { if (!S.on) return ""; try { return S.api.LMSGetValue(k) || ""; } catch (e) { return ""; } };
  S.set = function (k, v) { if (!S.on) return; try { S.api.LMSSetValue(k, String(v)); } catch (e) {} };
  S.commit = function () { if (S.on) { try { S.api.LMSCommit(""); } catch (e) {} } };
  function ts(ms) { var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), mi = Math.floor((s % 3600) / 60), se = s % 60; function p(n, l) { n = String(n); while (n.length < l) n = "0" + n; return n; } return p(h, 4) + ":" + p(mi, 2) + ":" + p(se, 2) + ".00"; }
  S.finish = function () {
    if (S.fin) return; S.fin = true;
    save();
    S.set("cmi.core.session_time", ts(Date.now() - S.t0));
    S.set("cmi.core.exit", st.s >= MASTERY ? "" : "suspend");
    S.commit();
    if (S.on) { try { S.api.LMSFinish(""); } catch (e) {} }
  };

  /* ---------------- state ---------------- */
  var N = C.units.length;
  var st = { u: [], r: [], s: -1, n: 0 };
  var LSK = "module-" + C.id;
  function load() {
    var raw = S.on ? S.get("cmi.suspend_data") : (function () { try { return localStorage.getItem(LSK) || ""; } catch (e) { return ""; } })();
    if (raw) { try { var o = JSON.parse(raw); if (o && o.u) st = o; } catch (e) {} }
    for (var i = 0; i < N; i++) { st.u[i] = st.u[i] || 0; st.r[i] = st.r[i] || 0; }
    if (S.on) {
      var ls = S.get("cmi.core.lesson_status");
      if (ls === "not attempted" || ls === "") S.set("cmi.core.lesson_status", "incomplete");
      S.set("cmi.core.score.min", 0); S.set("cmi.core.score.max", 100);
      S.commit();
    }
  }
  function save() {
    var d = JSON.stringify(st);
    if (S.on) { S.set("cmi.suspend_data", d); S.commit(); } else { try { localStorage.setItem(LSK, d); } catch (e) {} }
  }
  function doneCount() { var c = 0; for (var i = 0; i < N; i++) c += st.u[i] ? 1 : 0; return c; }
  function allDone() { return doneCount() === N; }
  function unlocked(i) { return !JL.seq || i === 0 || !!st.u[i - 1] || !!st.u[i]; }
  function progress() {
    var p = Math.round(((doneCount() + (st.s >= MASTERY ? 1 : 0)) / (N + 1)) * 100);
    $(".pbar i").style.width = p + "%"; $(".ptxt").textContent = p + "%";
  }
  function loc(v) { S.set("cmi.core.lesson_location", v); }

  /* ---------------- shell ---------------- */
  var app, mainEl;
  function shell() {
    document.body.className = "j-" + J;
    document.title = C.title;
    app = el("div");
    var top = el("header", "top");
    top.innerHTML = '<img class="lg-a" src="assets/a-hello.webp" alt="">' +
      '<div class="mid"><span class="ttl">' + C.title + '</span><span class="pbar" aria-hidden="true"><i></i></span><span class="ptxt">0%</span></div>' +
      '<span class="lg-m" aria-hidden="true"></span>';
    mainEl = el("main"); mainEl.id = "main"; mainEl.setAttribute("tabindex", "-1");
    app.appendChild(top); app.appendChild(mainEl);
    document.body.appendChild(app);
    if (!S.on) { var pv = el("div", "preview", "Mode pratinjau — tidak terhubung ke LMS. Progres disimpan di browser ini saja."); document.body.appendChild(pv); }
  }
  function view(node) {
    mainEl.innerHTML = ""; node.classList.add("fade"); mainEl.appendChild(node);
    window.scrollTo(0, 0); try { mainEl.focus({ preventScroll: true }); } catch (e) {}
    progress();
  }

  /* ---------------- cover ---------------- */
  function cover() {
    loc("cover");
    var w = el("div");
    var started = doneCount() > 0 || st.s >= 0;
    w.innerHTML =
      '<section class="cover"><div>' +
      '<div class="jbadge"><img class="ico" src="' + ic(C.jicon || "learning") + '" alt=""><div><b>' + JL.name + '</b><br><span>' + JL.desc + '</span></div></div>' +
      '<h1>' + C.title + '</h1><p class="tag">' + C.tagline + '</p>' +
      '<div class="pills"><span class="pill t">' + C.cat + '</span><span class="pill">E-LEARNING · SCORM</span><span class="pill o">' + C.dur + '</span></div>' +
      '<div class="row"><button class="btn dk" id="go">' + (started ? "Lanjutkan belajar →" : "Mulai →") + '</button>' +
      '<span class="hint">' + N + ' ' + JL.unit.toLowerCase() + ' · post-test ' + C.quiz.length + ' soal · lulus ≥ ' + MASTERY + '%</span></div>' +
      '</div><img class="masc" src="' + m(C.mascot || "hello") + '" alt=""></section>' +
      '<section class="obj"><h3><img class="ico" src="' + ic("target") + '" alt=""> Learning Objectives</h3><p class="muted">Setelah menyelesaikan modul ini, Anda mampu:</p><ol>' +
      C.objectives.map(function (o) { return "<li>" + o + "</li>"; }).join("") + "</ol></section>";
    view(w);
    $("#go").onclick = hub;
  }

  /* ---------------- hubs ---------------- */
  function statusTxt(i) { return st.u[i] ? "✓ Selesai" : (unlocked(i) ? "Siap dimulai" : "🔒 Terkunci"); }
  function finalBar(w) {
    var ok = allDone();
    var fb = el("div", "finalbar");
    fb.innerHTML = '<img src="' + m(st.s >= MASTERY ? "great" : "go") + '" alt=""><div class="tx"><small>' + JL.fin.toUpperCase() + '</small><div><b>' +
      (st.s >= MASTERY ? "Lulus — skor terbaik " + st.s + "%" : ok ? "Semua " + JL.unit.toLowerCase() + " selesai. Saatnya post-test!" : "Terbuka setelah semua " + JL.unit.toLowerCase() + " selesai (" + doneCount() + "/" + N + ")") +
      "</b></div></div>";
    var b = el("button", "btn", st.s >= MASTERY ? "Lihat penutup" : "Mulai post-test");
    b.disabled = !ok; b.onclick = function () { st.s >= MASTERY ? endScreen() : quiz(); };
    fb.appendChild(b);
    w.appendChild(fb);
  }
  function hubHead(w, title, sub, masc) {
    var h = el("div", "hubhead");
    h.innerHTML = '<div><div class="ulabel">' + JL.name + '</div><h2>' + (C.hub && C.hub.t || title) + '</h2><p class="muted" style="max-width:60ch">' + (C.hub && C.hub.d || sub) + '</p></div><img class="m" src="' + m(masc) + '" alt="">';
    w.appendChild(h);
  }
  function hub() {
    loc("hub");
    var w = el("div");
    var cur = -1; for (var i = 0; i < N; i++) { if (!st.u[i] && unlocked(i)) { cur = i; break; } }
    if (J === "quest") {
      hubHead(w, "Peta Misi", JL.desc, "go");
      var map = el("div", "map");
      C.units.forEach(function (u, i) {
        var s = el("div", "stn " + (st.u[i] ? "done" : !unlocked(i) ? "lock" : i === cur ? "cur" : ""));
        s.innerHTML = '<div class="node"><img src="' + ic(u.icon) + '" alt=""></div>';
        var b = el("button", "lab", "<small>" + JL.unit + " " + (i + 1) + " · " + statusTxt(i) + "</small><b>" + u.t + "</b>");
        b.onclick = function () { if (unlocked(i)) unit(i); };
        s.appendChild(b);
        if (i === cur) { var g = el("img", "gm"); g.src = m("go"); g.alt = ""; s.appendChild(g); }
        map.appendChild(s);
      });
      w.appendChild(map);
    } else if (J === "story") {
      hubHead(w, "Daftar Bab", JL.desc, C.mascot || "strong");
      var mt = el("div", "row"); mt.style.marginBottom = "16px";
      mt.innerHTML = '<span class="meter"><img src="' + ic("award") + '" alt=""> ' + (C.meter || "Poin") + ': ' + doneCount() * 20 + '</span>';
      w.appendChild(mt);
      var ch = el("div", "chap");
      C.units.forEach(function (u, i) {
        var b = el("button", "chp " + (st.u[i] ? "done" : !unlocked(i) ? "lock" : ""));
        b.innerHTML = '<div class="cv"><small>BAB</small><span>' + (i + 1) + '</span></div><div class="bd"><b>' + u.t + '</b><div class="muted small">' + (u.sub || "") + '</div><div class="st">' + statusTxt(i) + "</div></div>";
        b.onclick = function () { if (unlocked(i)) unit(i); };
        ch.appendChild(b);
      });
      w.appendChild(ch);
    } else if (J === "sim") {
      hubHead(w, "Lab Dashboard", JL.desc, C.mascot || "idea");
      var cs = el("div", "console");
      var pc = Math.round(doneCount() / N * 100);
      cs.innerHTML = '<div class="ring" style="--p:' + pc + '"><span>' + pc + '%</span></div><div><b>' + doneCount() + " dari " + N + " lab selesai</b><div class='small' style='color:#bbb'>" + (C.labnote || "Ikuti instruksi di panel tugas, lalu klik elemen yang tepat di layar simulasi.") + "</div></div>";
      w.appendChild(cs);
      var lb = el("div", "labs");
      C.units.forEach(function (u, i) {
        var b = el("button", "labt " + (st.u[i] ? "done" : ""));
        b.innerHTML = '<div class="lk"><span>LAB ' + (i + 1) + '</span><img class="ico" src="' + ic(u.icon) + '" alt=""></div><b>' + u.t + '</b><div class="muted small">' + (u.sub || "") + '</div><div class="small" style="font-weight:700;color:' + (st.u[i] ? "var(--ok)" : "var(--blue)") + '">' + statusTxt(i) + "</div>";
        b.onclick = function () { unit(i); };
        lb.appendChild(b);
      });
      w.appendChild(lb);
    } else if (J === "case") {
      hubHead(w, "Papan Kasus", JL.desc, C.mascot || "idea");
      if (C.caseBrief) { var cb = el("div", "callout b", "<b>Brief kasus:</b> " + C.caseBrief); cb.style.marginBottom = "18px"; w.appendChild(cb); }
      var bd = el("div", "board");
      C.units.forEach(function (u, i) {
        var b = el("button", "evd");
        b.innerHTML = "<small>BUKTI #" + (i + 1) + "</small><b>" + u.t + '</b><div class="muted small">' + (u.sub || "") + "</div>" + (st.u[i] ? '<span class="stamp">DIANALISIS</span>' : "");
        b.onclick = function () { unit(i); };
        bd.appendChild(b);
      });
      w.appendChild(bd);
    } else if (J === "chat") {
      hubHead(w, "Kotak Pesan", JL.desc, C.mascot || "hello");
      var tl = el("div", "thr");
      C.units.forEach(function (u, i) {
        var b = el("button", "th " + (st.u[i] ? "done" : !unlocked(i) ? "lock" : ""));
        b.innerHTML = '<span class="av"><img src="' + av(u.av || C.coachM || "hello") + '" alt=""></span><span class="mt"><b>' + u.t + "</b><span>" + (u.sub || "") + '</span></span><span class="bd">' + (st.u[i] ? "✓" : unlocked(i) ? "baru" : "🔒") + "</span>";
        b.onclick = function () { if (unlocked(i)) unit(i); };
        tl.appendChild(b);
      });
      w.appendChild(tl);
    } else {
      hubHead(w, "Meja Kerja", JL.desc, C.mascot || "idea");
      var be = el("div", "bench");
      C.units.forEach(function (u, i) {
        var b = el("button", "tool " + (st.u[i] ? "done" : ""));
        b.innerHTML = '<div class="tic"><img src="' + ic(u.icon) + '" alt=""></div><small>WORKSHOP ' + (i + 1) + "</small><b>" + u.t + '</b><div class="muted small">' + (u.sub || "") + '</div><div class="small" style="margin-top:6px;font-weight:700;color:' + (st.u[i] ? "var(--ok)" : "var(--blue)") + '">' + statusTxt(i) + "</div>";
        b.onclick = function () { unit(i); };
        be.appendChild(b);
      });
      w.appendChild(be);
    }
    finalBar(w);
    view(w);
  }

  /* ---------------- unit ---------------- */
  function unit(i) {
    loc("u" + i);
    var u = C.units[i];
    var w = el("div", "uframe-wrap");
    var head = el("div", "uhead");
    var back = el("button", "back", "← " + JL.name); back.onclick = hub;
    head.appendChild(back);
    head.appendChild(el("div", "", '<div class="ulabel">' + JL.unit + " " + (i + 1) + " / " + N + '</div><h2 style="margin:0">' + u.t + "</h2>"));
    var dots = el("div", "dots"); head.appendChild(dots);
    w.appendChild(head);
    var frame = el("div", "uframe"), body;
    if (J === "chat") {
      var cw = el("div", "chatwin");
      cw.innerHTML = '<div class="ch"><img src="' + av(u.av || C.coachM || "hello") + '" alt=""><div><b>' + (u.who || C.coach || "Coach") + '</b><div class="small" style="color:#bbb">' + (u.sub || "online") + "</div></div></div>";
      body = el("div", "cb"); cw.appendChild(body); frame.appendChild(cw);
    } else {
      var cls = { quest: "card", story: "scene", sim: "lab", "case": "dossier", studio: "canvas" }[J];
      var box = el("div", cls);
      if (J === "case") box.appendChild(el("div", "tabl", "BUKTI #" + (i + 1)));
      if (J === "case") box.style.marginTop = "40px";
      body = box; frame.appendChild(box);
    }
    w.appendChild(frame);
    // narrator intro
    if (u.intro) {
      if (J === "chat") body.appendChild(wrapChat(el("div", "", "<p>" + u.intro + "</p>"), u));
      else {
        var nr = el("div", "nar");
        nr.innerHTML = '<img src="' + m(u.m || (J === "story" ? "strong" : "hello")) + '" alt=""><div class="bub"><p>' + u.intro + "</p></div>";
        body.appendChild(nr);
      }
    }
    var B = u.b, total = B.length;
    for (var d = 0; d < total; d++) dots.appendChild(el("i"));
    var shown = 0;
    var nextWrap = el("div", "next");
    var nb = el("button", "btn", "Lanjut ↓");
    var hint = el("span", "hint");
    nextWrap.appendChild(nb); nextWrap.appendChild(hint);
    function setDots() { var ds = dots.children; for (var k = 0; k < ds.length; k++) ds[k].className = k < shown ? "on" : ""; }
    function revealNext(scroll) {
      var b = B[shown];
      var holder = el("div", "blk");
      var ready = false;
      var inner = render(b, function () { ready = true; updBtn(); });
      if (!inner.dataset.req || st.u[i]) ready = true;
      holder.appendChild(J === "chat" ? wrapChat(inner, u, b) : inner);
      if (J === "chat") { holder = holder.firstChild ? holder : holder; }
      body.insertBefore(holder, nextWrap.parentNode === body ? nextWrap : null);
      shown++;
      if (shown > st.r[i]) { st.r[i] = shown; save(); }
      setDots();
      function updBtn() {
        if (!ready) { nb.disabled = true; hint.textContent = inner.dataset.hint || "Selesaikan aktivitas di atas untuk lanjut."; return; }
        nb.disabled = false; hint.textContent = "";
        nb.textContent = shown >= total ? (st.u[i] ? "Kembali ke " + JL.name + " →" : "Selesaikan " + JL.unit.toLowerCase() + " ✓") : "Lanjut ↓";
      }
      updBtn();
      if (scroll) setTimeout(function () { holder.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
    }
    body.appendChild(nextWrap);
    nb.onclick = function () {
      if (shown < total) revealNext(true);
      else {
        var first = !st.u[i];
        st.u[i] = 1; save(); progress();
        if (first) pop(i); else hub();
      }
    };
    view(w);
    var upto = Math.max(1, Math.min(st.r[i] || 1, total));
    // re-entering: show already-reached blocks without gating except last
    for (var k = 0; k < upto; k++) revealNext(false);
  }
  function wrapChat(inner, u, b) {
    var row = el("div", "");
    row.style.display = "contents";
    var a = el("div", "av", '<img src="' + av(u.av || C.coachM || "hello") + '" alt="">');
    var bw = el("div", "bw"); bw.appendChild(inner);
    var holder = el("div", "");
    holder.style.cssText = "display:flex;gap:10px;align-items:flex-start;width:100%";
    holder.appendChild(a); holder.appendChild(bw);
    a.className = "av"; a.style.cssText = "width:36px;height:36px;border-radius:50%;background:var(--teal-s);overflow:hidden;flex:0 0 auto";
    a.firstChild.style.cssText = "width:100%;height:100%;object-fit:cover";
    bw.style.cssText = "flex:1;min-width:0;background:#fff;border-radius:4px 18px 18px 18px;padding:14px;box-shadow:0 1px 4px rgba(0,0,0,.05)";
    return holder;
  }
  function pop(i) {
    var p = el("div", "badge-pop");
    var last = allDone();
    p.innerHTML = '<div class="bx"><img src="' + m(rnd(OKM)) + '" alt=""><div class="ulabel">' + JL.unit + " " + (i + 1) + ' selesai</div><div class="ttl2">' + (C.units[i].win || "Mantap, " + JL.unit.toLowerCase() + " ini tuntas!") + '</div><p class="muted">' +
      (last ? "Semua " + JL.unit.toLowerCase() + " selesai — post-test sudah terbuka." : doneCount() + " dari " + N + " selesai.") + '</p><button class="btn dk">Kembali ke ' + JL.name + "</button></div>";
    document.body.appendChild(p);
    $("button", p).onclick = function () { p.remove(); hub(); };
    $("button", p).focus();
  }

  /* ---------------- blocks ---------------- */
  function hd(b) { return (b.h ? '<div class="bh">' + b.h + "</div>" : "") + (b.s ? '<p class="bs">' + b.s + "</p>" : ""); }
  function fbBox() { return el("div", "fb"); }
  function showFb(box, ok, title, txt) {
    box.className = "fb on " + (ok ? "ok" : "no");
    box.innerHTML = '<img src="' + m(ok ? rnd(OKM) : "idea") + '" alt=""><div><b>' + title + "</b>" + (txt || "") + "</div>";
  }
  var R = {
    p: function (b) { return el("div", "", hd(b) + (b.t ? '<div class="' + (b.c ? "callout " + (b.c === "cy" ? "" : b.c) : "") + '">' + b.t + "</div>" : "")); },
    cards: function (b) {
      var e = el("div", "", hd(b));
      var g = el("div", "grid" + (b.c2 ? " c2" : ""));
      b.it.forEach(function (x, i) { g.appendChild(el("div", "tile" + (b.cy && i === 0 ? " cy" : ""), (x[2] ? '<img class="ico" src="' + ic(x[2]) + '" alt="">' : "") + "<h4>" + x[0] + "</h4><p>" + (x[1] || "") + "</p>")); });
      e.appendChild(g); if (b.n) e.appendChild(el("div", "note", b.n)); return e;
    },
    steps: function (b, ok) {
      var e = el("div", "", hd(b)); var w = el("div", "stp"); var seen = 0;
      e.dataset.req = 1; e.dataset.hint = "Klik setiap langkah untuk membukanya.";
      b.it.forEach(function (x, i) {
        var bt = el("button", "", '<span class="n">' + (b.L ? b.L[i] : i + 1) + '</span><span><b>' + x[0] + '</b><span class="d">' + x[1] + '</span><span class="tap">Klik untuk buka</span></span>');
        bt.onclick = function () { if (!bt.classList.contains("on")) { bt.classList.add("on"); seen++; if (seen === b.it.length) ok(); } };
        w.appendChild(bt);
      });
      e.appendChild(w); if (b.n) e.appendChild(el("div", "note", b.n)); return e;
    },
    flip: function (b, ok) {
      var e = el("div", "", hd(b)); var g = el("div", "grid" + (b.c2 ? " c2" : "")); var seen = 0;
      e.dataset.req = 1; e.dataset.hint = "Balik semua kartu untuk lanjut.";
      b.it.forEach(function (x) {
        var f = el("button", "flip", '<div class="in"><div class="f">' + x[0] + '<small>Klik untuk membalik ↻</small></div><div class="bk">' + x[1] + "</div></div>");
        var once = false;
        f.onclick = function () { f.classList.toggle("on"); if (!once) { once = true; seen++; if (seen === b.it.length) ok(); } };
        if (b.hgt) f.style.minHeight = b.hgt + "px", f.firstChild.style.minHeight = b.hgt + "px";
        g.appendChild(f);
      });
      e.appendChild(g); return e;
    },
    tabs: function (b, ok) {
      var e = el("div", "", hd(b)); var t = el("div", "tabs"); var pn = el("div", "tpane"); var seen = {}, c = 0;
      e.dataset.req = 1; e.dataset.hint = "Buka semua tab untuk lanjut.";
      b.it.forEach(function (x, i) {
        var bt = el("button", "", x[0]);
        bt.onclick = function () {
          [].forEach.call(t.children, function (z) { z.classList.remove("on"); });
          bt.classList.add("on", "seen"); pn.innerHTML = x[1];
          if (!seen[i]) { seen[i] = 1; c++; if (c === b.it.length) ok(); }
        };
        t.appendChild(bt);
      });
      e.appendChild(t); e.appendChild(pn); setTimeout(function () { t.firstChild.click(); }, 0); return e;
    },
    table: function (b) {
      var e = el("div", "", hd(b));
      var h = "<div class='tw'><table class='t'><thead><tr>" + b.hd.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr></thead><tbody>" +
        b.rows.map(function (r) { return "<tr>" + r.map(function (x) { return "<td>" + x + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
      e.innerHTML += h; if (b.n) e.appendChild(el("div", "note", b.n)); return e;
    },
    dd: function (b) {
      var e = el("div", "", hd(b));
      e.appendChild(el("div", "dd", '<div class="y"><h4>✓ ' + (b.yl || "Do") + "</h4><ul>" + b.y.map(function (x) { return "<li>" + x + "</li>"; }).join("") + '</ul></div><div class="x"><h4>✕ ' + (b.xl || "Don't") + "</h4><ul>" + b.x.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div>"));
      return e;
    },
    vs: function (b) {
      var e = el("div", "", hd(b));
      (b.it || [[b.bad, b.good]]).forEach(function (p) {
        var v = el("div", "vs", '<div class="bad"><small>✕ ' + (b.bl || "KURANG TEPAT") + "</small>" + p[0] + '</div><div class="good"><small>✓ ' + (b.gl || "LEBIH BAIK") + "</small>" + p[1] + "</div>");
        v.style.marginBottom = "10px"; e.appendChild(v);
      });
      if (b.n) e.appendChild(el("div", "note", b.n));
      return e;
    },
    key: function (b) {
      return el("div", "key", '<div><div class="kl">Key Message</div><div class="kq">“' + b.q + '”</div><div class="ks">' + (b.s || "") + '</div></div><img src="' + m(b.m || "strong") + '" alt="">');
    },
    quad: function (b) {
      var e = el("div", "", hd(b));
      e.appendChild(el("div", "quad", b.it.map(function (x) { return "<div><small>" + (x[1] || "") + "</small><b>" + x[0] + "</b><p>" + (x[2] || "") + "</p></div>"; }).join("")));
      if (b.n) e.appendChild(el("div", "note", b.n)); return e;
    },
    stat: function (b) { return el("div", "stat", '<div class="v">' + b.v + "</div><div><b>" + b.t + "</b><div class='small' style='color:#ccc'>" + (b.d || "") + "</div></div>"); },
    faq: function (b) {
      var e = el("div", "faq", hd(b));
      b.it.forEach(function (x) { e.appendChild(el("details", "", "<summary>" + x[0] + "</summary><p>" + x[1] + "</p>")); });
      return e;
    },
    check: function (b) {
      var e = el("div", "chk", hd(b));
      b.it.forEach(function (x) { e.appendChild(el("label", "", '<input type="checkbox"><span>' + x + "</span>")); });
      if (b.n) e.appendChild(el("div", "note", b.n)); return e;
    },
    prompt: function (b) {
      var e = el("div", "", hd(b));
      var p = el("div", "prm", '<span class="lbl">' + (b.l || "PROMPT — SALIN & SESUAIKAN") + "</span>");
      p.appendChild(document.createTextNode(b.t));
      var cp = el("button", "cp", "Salin");
      cp.onclick = function () {
        var done = function () { cp.textContent = "Tersalin ✓"; setTimeout(function () { cp.textContent = "Salin"; }, 1600); };
        try { navigator.clipboard.writeText(b.t).then(done, function () { fallbackCopy(b.t); done(); }); } catch (x) { fallbackCopy(b.t); done(); }
      };
      p.appendChild(cp); e.appendChild(p); if (b.n) e.appendChild(el("div", "note", b.n)); return e;
    },
    chat: function (b) {
      var e = el("div", "", hd(b)); var d = el("div", "dlg");
      b.lines.forEach(function (l) { d.appendChild(el("div", "ln" + (l[3] ? " me" : ""), '<span class="who">' + l[0] + '</span><span class="tx">' + l[1] + "</span>" + (l[2] ? '<span class="nt">' + l[2] + "</span>" : ""))); });
      e.appendChild(d); if (b.n) e.appendChild(el("div", "note", b.n)); return e;
    },
    mcq: function (b, ok) {
      var e = el("div", "q"); e.dataset.req = 1; e.dataset.hint = "Pilih jawaban yang tepat untuk lanjut.";
      e.innerHTML = '<div class="qk"><img class="ico" style="width:18px;height:18px" src="' + ic("question") + '" alt="">' + (b.h || "Cek Pemahaman") + '</div><div class="qq">' + b.q + "</div>";
      var os = el("div", "opts"), fb = fbBox(), solved = false;
      shuffle(b.o.map(function (o, i) { return { o: o, i: i }; })).forEach(function (x, pos) {
        var o = x.o, i = x.i;
        var t = Array.isArray(o) ? o[0] : o, of = Array.isArray(o) ? o[1] : "";
        var bt = el("button", "opt", '<span class="lt">' + "ABCDEF"[pos] + "</span><span>" + t + "</span>");
        bt.onclick = function () {
          if (solved) return;
          if (i === b.a) { solved = true; bt.classList.add("ok"); [].forEach.call(os.children, function (z) { z.setAttribute("aria-disabled", "true"); }); showFb(fb, true, b.okt || "Tepat!", " " + (of || b.fb || "")); ok(); }
          else { bt.classList.add("no"); showFb(fb, false, "Belum tepat — coba lagi.", " " + (of || b.hint || "")); }
        };
        os.appendChild(bt);
      });
      e.appendChild(os); e.appendChild(fb); return e;
    },
    pick: function (b, ok) {
      var e = el("div", "q"); e.dataset.req = 1; e.dataset.hint = "Pilih semua yang benar, lalu klik Periksa.";
      e.innerHTML = '<div class="qk">' + (b.h || "Pilih semua yang benar") + '</div><div class="qq">' + b.q + "</div>";
      var os = el("div", "opts"), fb = fbBox(), sel = {}, solved = false;
      b.it.forEach(function (x, i) {
        var bt = el("button", "opt", '<span class="lt">' + "✓" + "</span><span>" + x[0] + "</span>");
        bt.querySelector(".lt").style.color = "transparent";
        bt.onclick = function () { if (solved) return; sel[i] = !sel[i]; bt.classList.toggle("sel", !!sel[i]); bt.classList.remove("ok", "no"); bt.querySelector(".lt").style.color = sel[i] ? "var(--blue)" : "transparent"; };
        os.appendChild(bt);
      });
      var ck = el("button", "btn gh", "Periksa"); ck.style.marginTop = "12px";
      ck.onclick = function () {
        if (solved) return; var wrong = 0;
        b.it.forEach(function (x, i) { var bt = os.children[i]; var s = !!sel[i]; if (s && x[1]) bt.classList.add("ok"); else if (s && !x[1]) { bt.classList.add("no"); wrong++; } else if (!s && x[1]) wrong++; });
        if (!wrong) { solved = true; ck.disabled = true; showFb(fb, true, "Semua tepat!", " " + (b.fb || "")); ok(); }
        else showFb(fb, false, "Masih ada yang terlewat atau keliru.", " " + (b.hint || "Periksa lagi pilihan Anda."));
      };
      e.appendChild(os); e.appendChild(ck); e.appendChild(fb); return e;
    },
    sort: function (b, ok) {
      var e = el("div", "q sortw"); e.dataset.req = 1; e.dataset.hint = "Kelompokkan semua kartu, lalu klik Periksa.";
      e.innerHTML = '<div class="qk">' + (b.h || "Kelompokkan") + '</div><div class="qq">' + b.q + '</div><p class="small muted">Klik kartu, lalu klik kotak tujuannya.</p>';
      var pool = el("div", "pool"), bks = el("div", "bks"), fb = fbBox(), cur = null, solved = false;
      var place = {};
      var items = shuffle(b.it.map(function (x, i) { return { t: x[0], b: x[1], i: i }; }));
      var bel = b.b.map(function (nm, bi) {
        var k = el("button", "bkt", "<b>" + nm + "</b>");
        k.onclick = function () { if (cur && !solved) { place[cur.i] = bi; k.appendChild(cur.e); cur.e.classList.remove("sel", "no"); cur = null; [].forEach.call(bks.children, function (z) { z.classList.remove("arm"); }); } };
        bks.appendChild(k); return k;
      });
      items.forEach(function (it) {
        var c = el("button", "chip", it.t); it.e = c;
        c.onclick = function (ev) { ev.stopPropagation(); if (solved) return; if (cur) cur.e.classList.remove("sel"); cur = it; c.classList.add("sel"); [].forEach.call(bks.children, function (z) { z.classList.add("arm"); }); };
        pool.appendChild(c);
      });
      var ck = el("button", "btn gh", "Periksa"); ck.style.marginTop = "12px";
      ck.onclick = function () {
        if (solved) return;
        if (Object.keys(place).length < items.length) { showFb(fb, false, "Belum semua kartu dikelompokkan.", ""); return; }
        var wrong = 0;
        items.forEach(function (it) { if (place[it.i] === it.b) it.e.classList.add("ok"); else { wrong++; it.e.classList.add("no"); delete place[it.i]; pool.appendChild(it.e); } });
        if (!wrong) { solved = true; ck.disabled = true; showFb(fb, true, "Semua di tempat yang tepat!", " " + (b.fb || "")); ok(); }
        else showFb(fb, false, wrong + " kartu belum tepat", " — kartu merah kembali ke atas. Coba tempatkan lagi.");
      };
      e.appendChild(pool); e.appendChild(bks); e.appendChild(ck); e.appendChild(fb); return e;
    },
    order: function (b, ok) {
      var e = el("div", "q"); e.dataset.req = 1; e.dataset.hint = "Susun urutannya, lalu klik Periksa.";
      e.innerHTML = '<div class="qk">' + (b.h || "Susun urutan") + '</div><div class="qq">' + b.q + "</div>";
      var arr = b.it.map(function (t, i) { return { t: t, i: i }; });
      do { arr = shuffle(arr); } while (arr.every(function (x, k) { return x.i === k; }) && arr.length > 1);
      var list = el("div", "ordl"), fb = fbBox(), solved = false;
      function draw() {
        list.innerHTML = "";
        arr.forEach(function (x, k) {
          var r = el("div", "it", "<b>" + (k + 1) + ".</b><span>" + x.t + "</span>");
          var up = el("button", "", "↑"), dn = el("button", "", "↓");
          up.setAttribute("aria-label", "Naikkan"); dn.setAttribute("aria-label", "Turunkan");
          up.onclick = function () { if (k > 0 && !solved) { var t = arr[k]; arr[k] = arr[k - 1]; arr[k - 1] = t; draw(); } };
          dn.onclick = function () { if (k < arr.length - 1 && !solved) { var t = arr[k]; arr[k] = arr[k + 1]; arr[k + 1] = t; draw(); } };
          r.appendChild(up); r.appendChild(dn); list.appendChild(r);
        });
      }
      draw();
      var ck = el("button", "btn gh", "Periksa");
      ck.onclick = function () {
        if (solved) return; var wrong = 0;
        arr.forEach(function (x, k) { var r = list.children[k]; r.classList.remove("ok", "no"); if (x.i === k) r.classList.add("ok"); else { r.classList.add("no"); wrong++; } });
        if (!wrong) { solved = true; ck.disabled = true; showFb(fb, true, "Urutannya tepat!", " " + (b.fb || "")); ok(); }
        else showFb(fb, false, wrong + " posisi belum tepat.", " Geser yang merah, lalu periksa lagi.");
      };
      e.appendChild(list); e.appendChild(ck); e.appendChild(fb); return e;
    },
    build: function (b, ok) {
      var e = el("div", "q bld"); e.dataset.req = 1; e.dataset.hint = "Pilih bagian terbaik di setiap slot, lalu klik Rakit.";
      e.innerHTML = '<div class="qk"><img class="ico" style="width:18px;height:18px" src="' + ic("practice") + '" alt="">' + (b.h || "Rakit") + '</div><div class="qq">' + b.q + "</div>";
      var sel = {}, solved = false, fb = fbBox(), out = el("div", "out");
      b.sl.forEach(function (s, si) {
        var w = el("div", "slot", "<b>" + s[0] + "</b>");
        var ops = el("div", "opts");
        var opts = shuffle(s[1].map(function (t, i) { return { t: t, i: i }; }));
        opts.forEach(function (o) {
          var bt = el("button", "opt", '<span class="lt">•</span><span>' + o.t + "</span>");
          bt.onclick = function () { if (solved) return; sel[si] = o.i; [].forEach.call(ops.children, function (z) { z.classList.remove("sel", "ok", "no"); }); bt.classList.add("sel"); };
          o.e = bt; ops.appendChild(bt);
        });
        s.opts = opts; w.appendChild(ops); e.appendChild(w);
      });
      var ck = el("button", "btn gh", "Rakit & periksa");
      ck.onclick = function () {
        if (solved) return; var wrong = 0;
        b.sl.forEach(function (s, si) {
          s.opts.forEach(function (o) { o.e.classList.remove("ok", "no"); if (sel[si] === o.i) o.e.classList.add(o.i === s[2] ? "ok" : "no"); });
          if (sel[si] !== s[2]) wrong++;
        });
        if (!wrong) { solved = true; ck.disabled = true; out.textContent = b.out || b.sl.map(function (s) { return s[1][s[2]]; }).join("\n"); out.classList.add("on"); showFb(fb, true, "Hasil rakitan Anda sudah tepat!", " " + (b.fb || "")); ok(); }
        else showFb(fb, false, wrong + " slot belum tepat.", " " + (b.hint || "Pilih opsi yang paling jelas, spesifik, dan sopan."));
      };
      e.appendChild(ck); e.appendChild(fb); e.appendChild(out); return e;
    },
    rp: function (b, ok) {
      var e = el("div", "q"); e.dataset.req = 1; e.dataset.hint = "Selesaikan roleplay untuk lanjut.";
      e.innerHTML = '<div class="qk"><img class="ico" style="width:18px;height:18px" src="' + ic("discuss") + '" alt="">' + (b.h || "Roleplay") + "</div>" + (b.q ? '<div class="qq">' + b.q + "</div>" : "");
      var d = el("div", "dlg"), opts = el("div", "opts"), fb = fbBox(), k = 0;
      opts.style.marginTop = "12px";
      function npc(t) { d.appendChild(el("div", "ln", '<span class="who">' + (b.who || "Lawan bicara") + '</span><span class="tx">' + t + "</span>")); }
      function turn() {
        var T = b.turns[k]; if (T.n) npc(T.n);
        opts.innerHTML = ""; fb.className = "fb";
        shuffle(T.o.map(function (o, i) { return { o: o, i: i }; })).forEach(function (x) {
          var bt = el("button", "opt", '<span class="lt">›</span><span>' + x.o[0] + "</span>");
          bt.onclick = function () {
            if (x.o[1]) {
              d.appendChild(el("div", "ln me", '<span class="who">' + (b.me || "Anda") + '</span><span class="tx">' + x.o[0] + "</span>" + (x.o[2] ? '<span class="nt">' + x.o[2] + "</span>" : "")));
              k++;
              if (k < b.turns.length) turn();
              else { opts.innerHTML = ""; if (b.end) npc(b.end); showFb(fb, true, b.okt || "Roleplay selesai!", " " + (b.fb || "")); ok(); }
            } else { bt.classList.add("no"); showFb(fb, false, "Kurang tepat.", " " + (x.o[2] || "")); }
          };
          opts.appendChild(bt);
        });
      }
      e.appendChild(d); e.appendChild(opts); e.appendChild(fb); turn(); return e;
    },
    phone: function (b, ok) {
      var e = el("div", ""); e.dataset.req = 1; e.dataset.hint = b.wide ? "Selesaikan semua langkah di layar simulasi." : "Selesaikan semua langkah di layar HP.";
      e.innerHTML = hd(b);
      var w = el("div", "simw" + (b.wide ? " wide" : ""));
      var task = el("div", "task", '<div class="qk" style="font-size:11px;font-weight:800;letter-spacing:.12em;color:var(--blue);margin-bottom:8px">TUGAS · ' + (b.app || "SIMULASI") + "</div>");
      var ol = el("ol"); b.steps.forEach(function (s, i) { ol.appendChild(el("li", "", "<i>" + (i + 1) + "</i><span>" + s.i + "</span>")); });
      task.appendChild(ol); var tfb = el("div", "small", ""); tfb.style.marginTop = "10px"; task.appendChild(tfb);
      task.appendChild(el("div", "note", b.note || C.simNote || "Layar tiruan dengan data dummy."));
      var ph = el("div", b.frame || "sfp"); w.appendChild(task); w.appendChild(ph); e.appendChild(w);
      var k = 0, miss = 0, cnt = 0, SC = window[b.reg || "SF_SCREENS"] || {};
      function draw() {
        [].forEach.call(ol.children, function (li, i) { li.className = i < k ? "dn" : i === k ? "cur" : ""; if (i < k) li.firstChild.textContent = "\u2713"; });
        if (k >= b.steps.length) {
          var L = b.steps[b.steps.length - 1];
          ph.innerHTML = b.end ? SC[b.end.s](b.end.o || {}) : SC[L.s](L.o || {});
          ph.appendChild(el("div", "demo", b.demo || "SIMULASI · DATA DUMMY"));
          tfb.innerHTML = '<span style="color:var(--ok);font-weight:700">\u2713 ' + (b.fb || "Simulasi selesai.") + "</span>";
          ok(); return;
        }
        var s = b.steps[k], o = {};
        for (var x in (s.o || {})) o[x] = s.o[x];
        if (s.rep) o.n = cnt;
        ph.innerHTML = SC[s.s](o);
        ph.appendChild(el("div", "demo", b.demo || "SIMULASI · DATA DUMMY"));
        miss = 0;
      }
      ph.addEventListener("click", function (ev) {
        if (k >= b.steps.length) return;
        var h = ev.target.closest("[data-hit]"); if (!h || !ph.contains(h)) return;
        var s = b.steps[k], id = h.getAttribute("data-hit");
        if (!s.rep) { var up = h; while (up && ph.contains(up)) { if (up.getAttribute && up.getAttribute("data-hit") === s.t) { h = up; id = s.t; break; } up = up.parentElement; } }
        var good = s.rep ? /^k\d$/.test(id) : id === s.t;
        if (good) {
          if (s.rep) { cnt++; if (cnt < s.rep) { draw(); return; } cnt = 0; }
          h.classList.remove("hl");
          tfb.innerHTML = '<span style="color:var(--ok);font-weight:700">\u2713 ' + (s.f || "Benar!") + "</span>";
          k++; setTimeout(draw, s.rep ? 250 : 450);
        } else {
          miss++; h.classList.remove("no"); void h.offsetWidth; h.classList.add("no");
          tfb.innerHTML = '<span style="color:var(--bad);font-weight:700">Bukan itu.</span> ' + (s.h || "Baca lagi instruksi langkah ini.") + (miss >= 2 ? " Lihat tanda merah di layar." : "");
          if (miss >= 2) { var tg = ph.querySelector('[data-hit="' + (s.rep ? "k1" : s.t) + '"]'); if (tg) { tg.classList.add("hl"); tg.setAttribute("data-n", k + 1); } }
        }
      });
      draw(); return e;
    },
    sim: function (b, ok) {
      var e = el("div", ""); e.dataset.req = 1; e.dataset.hint = "Selesaikan semua langkah di layar simulasi.";
      e.innerHTML = hd(b);
      var w = el("div", "simw" + (b.dev === "app" ? " app" : ""));
      var task = el("div", "task", '<div class="qk" style="font-size:11px;font-weight:800;letter-spacing:.12em;color:var(--blue);margin-bottom:8px">TUGAS · ' + (b.app || "SIMULASI") + "</div>");
      var ol = el("ol"); b.steps.forEach(function (s, i) { ol.appendChild(el("li", "", "<i>" + (i + 1) + "</i><span>" + s.i + "</span>")); });
      task.appendChild(ol); var tfb = el("div", "small", ""); tfb.style.marginTop = "10px"; task.appendChild(tfb);
      var dev = el("div", b.dev === "app" ? "appw" : "phone");
      if (b.dev === "app") dev.appendChild(el("div", "bar", "<i></i><i></i><i></i>"));
      var scr = el("div", "scr"); dev.appendChild(scr);
      w.appendChild(task); w.appendChild(dev); e.appendChild(w);
      var k = 0;
      function draw() {
        [].forEach.call(ol.children, function (li, i) { li.className = i < k ? "dn" : i === k ? "cur" : ""; if (i < k) li.firstChild.textContent = "✓"; });
        scr.innerHTML = "";
        if (k >= b.steps.length) {
          scr.appendChild(el("div", "sh", b.app || "Selesai"));
          scr.appendChild(el("div", "done", '<img src="' + m("perfect") + '" alt="" style="height:130px"><h3>Simulasi selesai</h3><p class="small">' + (b.fb || "Semua langkah dikerjakan dengan benar.") + "</p>"));
          ok(); return;
        }
        var s = b.steps[k];
        scr.appendChild(el("div", "sh", s.s));
        var sb = el("div", "sb");
        if (s.d) sb.appendChild(el("div", "small muted", s.d));
        s.e.forEach(function (lab, i) {
          var x = el("button", "el", lab);
          x.onclick = function () {
            if (i === s.a) { x.classList.add("ok"); tfb.innerHTML = '<span style="color:var(--ok);font-weight:700">✓ ' + (s.f || "Benar!") + "</span>"; k++; setTimeout(draw, 550); }
            else { x.classList.remove("no"); void x.offsetWidth; x.classList.add("no"); tfb.innerHTML = '<span style="color:var(--bad);font-weight:700">Bukan itu.</span> ' + (s.h || "Baca lagi instruksi langkah ini."); }
          };
          sb.appendChild(x);
        });
        scr.appendChild(sb);
      }
      draw(); return e;
    }
  };
  function fallbackCopy(t) { var ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) {} ta.remove(); }
  function render(b, ok) {
    var f = R[b.k]; if (!f) return el("div", "", "");
    var called = false;
    return f(b, function () { if (!called) { called = true; ok(); } });
  }

  /* ---------------- quiz ---------------- */
  function quiz() {
    loc("quiz");
    var Q = shuffle(C.quiz).map(function (q) { var o = shuffle(q.o.map(function (t, i) { return { t: t, i: i }; })); return { q: q.q, o: o, a: q.a, fb: q.fb }; });
    var k = 0, right = 0;
    function one() {
      var w = el("div");
      w.appendChild(el("div", "qz-h", '<div><div class="ulabel">' + JL.fin + '</div><h2 style="margin:0">Soal ' + (k + 1) + " dari " + Q.length + '</h2></div><img src="' + m("idea") + '" alt="" style="height:90px">'));
      var q = Q[k]; var box = el("div", "q");
      box.innerHTML = '<div class="qq">' + q.q + "</div>";
      var os = el("div", "opts"), fb = fbBox(), nx = el("button", "btn dk", k < Q.length - 1 ? "Soal berikutnya →" : "Lihat hasil →");
      nx.style.marginTop = "14px"; nx.disabled = true;
      q.o.forEach(function (o, i) {
        var bt = el("button", "opt", '<span class="lt">' + "ABCDE"[i] + "</span><span>" + o.t + "</span>");
        bt.onclick = function () {
          if (!nx.disabled) return;
          var good = o.i === q.a; if (good) right++;
          [].forEach.call(os.children, function (z, j) { z.setAttribute("aria-disabled", "true"); if (q.o[j].i === q.a) z.classList.add("ok"); });
          if (!good) bt.classList.add("no");
          showFb(fb, good, good ? "Benar!" : "Belum tepat.", " " + (q.fb || ""));
          nx.disabled = false; nx.focus();
        };
        os.appendChild(bt);
      });
      nx.onclick = function () { k++; if (k < Q.length) one(); else result(Math.round(right / Q.length * 100), right, Q.length); };
      box.appendChild(os); box.appendChild(fb); box.appendChild(nx); w.appendChild(box);
      view(w);
    }
    one();
  }
  function result(pct, r, n) {
    st.n++; if (pct > st.s) st.s = pct;
    var pass = st.s >= MASTERY;
    S.set("cmi.core.score.raw", st.s);
    S.set("cmi.core.lesson_status", pass ? "passed" : "failed");
    save(); progress();
    var w = el("div", "card res");
    w.innerHTML = '<img src="' + m(pct >= MASTERY ? "great" : "idea") + '" alt=""><div class="ulabel" style="margin-top:10px">Hasil Post-Test · Percobaan ' + st.n + '</div><div class="score">' + pct + '%</div><p>' + r + " dari " + n + " jawaban benar · batas lulus " + MASTERY + "%</p>" +
      "<p class='muted'>" + (pct >= MASTERY ? "Selamat, Anda lulus modul ini!" : "Belum mencapai batas lulus. Tinjau lagi materinya, lalu coba lagi — skor terbaik yang dicatat.") + "</p>";
    var row = el("div", "row"); row.style.justifyContent = "center";
    if (pct >= MASTERY) { var b1 = el("button", "btn dk", "Lanjut ke penutup →"); b1.onclick = endScreen; row.appendChild(b1); }
    else { var b2 = el("button", "btn", "Coba lagi"); b2.onclick = quiz; var b3 = el("button", "btn gh", "Tinjau materi"); b3.onclick = hub; row.appendChild(b2); row.appendChild(b3); }
    w.appendChild(row); view(w);
  }
  function endScreen() {
    loc("end");
    var w = el("div");
    w.innerHTML = '<div class="end"><div><div class="ulabel">' + C.title + ' · selesai</div><div class="big">Belajar hari ini,<br>terapkan besok.</div>' +
      '<p class="muted" style="margin-top:12px;max-width:52ch">' + (C.closing || "Terima kasih sudah belajar. Terapkan satu hal dari modul ini minggu ini.") + '</p></div>' +
      '<img src="' + m("thanks") + '" alt="" style="height:260px"></div>' +
      (C.source ? '<p class="note" style="margin-top:14px">' + C.source + "</p>" : "");
    var r = el("div", "row"); r.style.marginTop = "16px";
    var b = el("button", "btn gh", "← Kembali ke " + JL.name); b.onclick = hub; r.appendChild(b);
    var x = el("button", "btn dk", "Keluar modul"); x.onclick = function () { S.finish(); x.textContent = "Progres tersimpan ✓ — Anda dapat menutup jendela ini"; x.disabled = true; };
    r.appendChild(x); w.appendChild(r);
    view(w);
  }

  /* ---------------- boot ---------------- */
  S.init(); load(); shell();
  var lc = S.on ? S.get("cmi.core.lesson_location") : "";
  if (lc && lc !== "cover" && (doneCount() > 0 || st.s >= 0)) hub(); else cover();
  window.addEventListener("pagehide", S.finish);
  window.addEventListener("beforeunload", S.finish);
})();
