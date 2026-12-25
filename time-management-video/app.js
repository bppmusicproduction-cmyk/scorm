(function () {
  "use strict";
  var L = window.LESSON, Q = L.quiz, $ = function (i) { return document.getElementById(i); };
  var v = $("v"), panel = $("panel"), stage = $("stage"), bar = $("bar"), track = $("track");

  /* ---------- SCORM 1.2 ---------- */
  var api = null, on = false, t0 = Date.now(), finished = false;
  function find(w) { var n = 0; try { while (w && !w.API && w.parent && w.parent !== w && n++ < 12) w = w.parent; return (w && w.API) || null; } catch (e) { return null; } }
  api = find(window); if (!api) { try { if (window.opener) api = find(window.opener); } catch (e) {} }
  if (api) { try { on = String(api.LMSInitialize("")) === "true"; } catch (e) {} }
  function get(k) { try { return on ? String(api.LMSGetValue(k) || "") : ""; } catch (e) { return ""; } }
  function set(k, x) { try { if (on) api.LMSSetValue(k, String(x)); } catch (e) {} }
  function commit() { try { if (on) api.LMSCommit(""); } catch (e) {} }
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function hms(ms) { var s = Math.floor(ms / 1000), h = Math.floor(s / 3600); return ("000" + h).slice(-4) + ":" + p2(Math.floor(s % 3600 / 60)) + ":" + p2(s % 60); }
  function clock() { var d = new Date(); return p2(d.getHours()) + ":" + p2(d.getMinutes()) + ":" + p2(d.getSeconds()); }

  /* ---------- state: score per question (0 = not answered), last position, best score ---------- */
  var zero = function () { return Q.map(function () { return 0; }); }, st = { a: zero(), n: zero(), t: 0, best: -1 };
  try { var o = JSON.parse(on ? get("cmi.suspend_data") : localStorage.getItem("tm-video") || "null"); if (o && o.a && o.a.length === Q.length) { st = o; st.n = st.n || zero(); } } catch (e) {}
  if (on) { var ls = get("cmi.core.lesson_status"); if (!ls || ls === "not attempted") set("cmi.core.lesson_status", "incomplete"); commit(); }
  function save() { var d = JSON.stringify(st); if (on) { set("cmi.suspend_data", d); set("cmi.core.lesson_location", Math.round(st.t)); commit(); } else { try { localStorage.setItem("tm-video", d); } catch (e) {} } }
  function finish() { if (finished) return; finished = true; if (!ended()) st.t = open < 0 ? v.currentTime : st.t; save(); set("cmi.core.session_time", hms(Date.now() - t0)); set("cmi.core.exit", st.best >= 0 ? "" : "suspend"); commit(); try { if (on) api.LMSFinish(""); } catch (e) {} }
  window.addEventListener("pagehide", finish);
  function ended() { return showing === "end"; }

  /* ---------- video ---------- */
  var open = -1, showing = "", IC = { play: '<path d="M7 4v16l13-8z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', on: '<path d="M4 9v6h4l5 4V5L8 9zM17 9q2 3 0 6M19.5 6.5q4 5.5 0 11"/>', off: '<path d="M4 9v6h4l5 4V5L8 9zM17 10l5 5M22 10l-5 5"/>' };
  function icon(b, n) { b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + "</svg>"; }
  function limit() { for (var i = 0; i < Q.length; i++) if (!st.a[i]) return Q[i].at; return Infinity; }
  function mm(s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ":" + p2(s % 60); }
  function dur() { return v.duration || 105.5; }
  function ui() { var p = v.currentTime / dur() * 100; $("fill").style.width = p + "%"; $("time").textContent = mm(v.currentTime) + " / " + mm(dur()); track.setAttribute("aria-valuemax", Math.round(dur())); track.setAttribute("aria-valuenow", Math.round(v.currentTime)); track.setAttribute("aria-valuetext", mm(v.currentTime)); }
  var marks = Q.map(function (q, i) { var m = document.createElement("span"); m.className = "mk"; m.title = "Kuis " + (i + 1); track.appendChild(m); return m; });
  function drawMarks() { marks.forEach(function (m, i) { m.style.left = Q[i].at / dur() * 100 + "%"; m.classList.toggle("done", !!st.a[i]); }); }
  function check() { if (open >= 0 || showing) return; for (var i = 0; i < Q.length; i++) if (!st.a[i] && v.currentTime >= Q[i].at) { v.pause(); v.currentTime = Q[i].at; quiz(i); return; } }
  function loop() { ui(); check(); if (!v.paused) requestAnimationFrame(loop); }
  function play() { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function toggle() { if (showing) return; v.paused ? play() : v.pause(); }
  function seek(t) { v.currentTime = Math.max(0, Math.min(t, limit(), dur() - .1)); ui(); }
  v.addEventListener("play", function () { $("big").hidden = true; icon($("play"), "pause"); $("play").setAttribute("aria-label", "Jeda"); loop(); });
  v.addEventListener("pause", function () { icon($("play"), "play"); $("play").setAttribute("aria-label", "Putar"); if (!showing) { $("big").hidden = false; st.t = v.currentTime; save(); } });
  v.addEventListener("timeupdate", function () { ui(); check(); });
  v.addEventListener("ended", end);
  v.addEventListener("loadedmetadata", function () { if (st.t > 1 && st.t < dur() - 1) seek(st.t); drawMarks(); ui(); });
  v.onclick = $("big").onclick = $("play").onclick = toggle;
  $("mute").onclick = function () { v.muted = !v.muted; icon(this, v.muted ? "off" : "on"); this.setAttribute("aria-label", v.muted ? "Nyalakan suara" : "Matikan suara"); };
  $("full").onclick = function () { var a = $("app"); if (document.fullscreenElement) document.exitFullscreen(); else if (a.requestFullscreen) a.requestFullscreen().catch(function () {}); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); };
  function at(e) { var r = track.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * dur()); }
  track.addEventListener("pointerdown", function (e) { track.setPointerCapture(e.pointerId); at(e); });
  track.addEventListener("pointermove", function (e) { if (track.hasPointerCapture(e.pointerId)) at(e); });
  document.addEventListener("keydown", function (e) {
    if (showing) return;
    if (e.key === "ArrowRight") seek(v.currentTime + 5); else if (e.key === "ArrowLeft") seek(v.currentTime - 5);
    else if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); toggle(); }
  });

  /* ---------- panel ---------- */
  function E(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function show(kind, node) { showing = kind; stage.inert = bar.inert = true; panel.innerHTML = ""; panel.appendChild(node); panel.hidden = false; panel.scrollTop = 0; var h = panel.querySelector("h1"); h.tabIndex = -1; h.style.outline = "none"; h.focus(); }
  function hide() { showing = ""; open = -1; panel.hidden = true; stage.inert = bar.inert = false; $("play").focus(); }
  function btn(t, f, alt) { var b = E("button", "btn" + (alt ? " alt" : ""), t); b.onclick = f; return b; }

  function quiz(i) {
    open = i; st.t = Q[i].at; save();
    var q = Q[i], tries = st.n[i], began = Date.now(), startAt = clock(), box = E("div", "in " + q.type), top = E("div", "top"), img = E("img"), tx = E("div");
    img.src = "assets/m-idea.webp"; img.alt = "";
    var h = E("h1", "", q.q); h.id = "qt";
    tx.appendChild(E("small", "", "Kuis " + (i + 1) + " dari " + Q.length)); tx.appendChild(h); tx.appendChild(E("p", "hint", q.hint));
    top.appendChild(img); top.appendChild(tx); box.appendChild(top);
    var body = E("div"), fb = E("div"), act = E("div", "act"); fb.setAttribute("role", "status");
    box.appendChild(body); box.appendChild(fb); box.appendChild(act);
    var ck = btn("Periksa jawaban", function () {
      var r = part.grade(); st.n[i] = ++tries; save(); log(i, r, began, startAt, tries);
      if (r.ok) win(tries === 1 ? 100 : tries === 2 ? 70 : 50);
      else { say(false, "Belum tepat, coba lagi.", q.no); act.innerHTML = ""; act.appendChild(ck); act.appendChild(btn("Tonton ulang bagian ini", function () { v.currentTime = q.from; hide(); play(); }, 1)); if (tries >= 2) act.appendChild(btn("Lihat jawaban", function () { part.reveal(); win(20, 1); }, 1)); ck.disabled = true; }
    });
    ck.disabled = true; act.appendChild(ck);
    function say(ok, a, b) { fb.className = "fb " + (ok ? "ok" : "no"); fb.innerHTML = ""; fb.appendChild(E("b", "", a)); fb.appendChild(E("span", "", b)); fb.scrollIntoView({ block: "nearest" }); }
    function win(s, shown) {
      st.a[i] = s; drawMarks(); save(); part.lock(); img.src = "assets/m-" + (shown ? "strong" : s === 100 ? "great" : "thumbs") + ".webp";
      say(true, shown ? "Ini jawabannya." : "Tepat!", q.ok); act.innerHTML = "";
      var n = btn("Lanjut menonton", function () { hide(); play(); }); act.appendChild(n); n.focus(); act.scrollIntoView({ block: "nearest" });
    }
    var part = (q.type === "drag" ? drag : choice)(q, body, function (ready) { ck.disabled = !ready; });
    show("quiz", box);
  }
  function log(i, r, began, startAt, tries) {
    var n = parseInt(get("cmi.interactions._count"), 10) || 0, k = "cmi.interactions." + n + ".", q = Q[i];
    set(k + "id", q.id + "_" + (n + 1)); set(k + "time", startAt); set(k + "type", q.type === "drag" ? "matching" : "choice");
    set(k + "correct_responses.0.pattern", r.key); set(k + "student_response", r.res); set(k + "result", r.ok ? "correct" : "wrong"); set(k + "latency", hms(Date.now() - began)); commit();
  }

  function choice(q, body, ready) {
    var many = q.type === "many", list = shuffle(q.opts.map(function (o, i) { return { t: o[0], c: !!o[1], id: "abcdef"[i], s: false }; })), locked = false;
    body.setAttribute("role", many ? "group" : "radiogroup"); body.setAttribute("aria-labelledby", "qt");
    function paint() { list.forEach(function (x) { x.e.setAttribute("aria-checked", x.s); }); ready(list.some(function (x) { return x.s; })); }
    list.forEach(function (x) {
      var b = x.e = E("button", "opt"); b.setAttribute("role", many ? "checkbox" : "radio");
      b.innerHTML = '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5 9-11"/></svg></i>'; b.appendChild(E("span", "", x.t));
      b.onclick = function () { if (locked) return; list.forEach(function (y) { y.e.classList.remove("no"); if (!many) y.s = false; }); x.s = many ? !x.s : true; paint(); };
      body.appendChild(b);
    });
    paint();
    var ids = function (f) { return list.filter(f).map(function (x) { return x.id; }).sort().join(","); };
    return {
      grade: function () { var ok = list.every(function (x) { return x.s === x.c; }); if (!many) list.forEach(function (x) { if (x.s && !x.c) x.e.classList.add("no"); }); return { ok: ok, res: ids(function (x) { return x.s; }), key: ids(function (x) { return x.c; }) }; },
      reveal: function () { list.forEach(function (x) { x.s = x.c; }); paint(); },
      lock: function () { locked = true; list.forEach(function (x) { x.e.classList.remove("no"); if (x.c) x.e.classList.add("ok"); x.e.setAttribute("aria-disabled", "true"); }); }
    };
  }

  function drag(q, body, ready) {
    var bank = E("div", "bank"), sel = null, locked = false, slots = [];
    var words = shuffle(q.lines.map(function (l) { return l[1]; }).concat(q.extra || []).map(function (t, i) { return [t, "abcdef"[i]]; })).map(function (p) { var t = p[0];
      var w = E("button", "w", t); w.setAttribute("aria-label", "Kata: " + t); w._t = t; w._id = p[1]; hold(w); bank.appendChild(w); return w; });
    body.appendChild(bank);
    q.lines.forEach(function (l) {
      var r = E("div", "ln"), s = E("div", "slot"); s._k = l[1]; s.tabIndex = 0; s.setAttribute("role", "button"); s.setAttribute("aria-label", "Kotak jawaban untuk: " + l[0]);
      s.onclick = function () { if (sel && !locked) put(sel, s); }; s.onkeydown = function (e) { if (e.target === s && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); s.onclick(); } };
      r.appendChild(E("span", "", l[0])); r.appendChild(s); body.appendChild(r); slots.push(s);
    });
    function pick(w) { if (sel) sel.classList.remove("sel"); sel = w; if (w) w.classList.add("sel"); slots.forEach(function (s) { s.classList.toggle("arm", !!w); }); }
    function state() { slots.forEach(function (s) { s.classList.toggle("full", !!s.firstChild); }); ready(slots.every(function (s) { return s.firstChild; })); }
    function put(w, s) { if (s !== bank && s.firstChild && s.firstChild !== w) bank.appendChild(s.firstChild); s.appendChild(w); pick(null); state(); }
    function under(x, y) { var e = document.elementFromPoint(x, y); return e && (e.closest(".slot") || e.closest(".bank")); }
    function hold(w) {
      var g = null, moved = false;
      w.addEventListener("pointerdown", function (e) { if (locked || e.button) return; moved = false; g = { x: e.clientX, y: e.clientY, r: w.getBoundingClientRect() }; w.setPointerCapture(e.pointerId); });
      w.addEventListener("pointermove", function (e) {
        if (!g) return; var dx = e.clientX - g.x, dy = e.clientY - g.y;
        if (!moved && Math.abs(dx) + Math.abs(dy) < 7) return;
        if (!moved) { moved = true; pick(null); w.classList.add("drag"); w.style.width = g.r.width + "px"; }
        w.style.left = g.r.left + dx + "px"; w.style.top = g.r.top + dy + "px";
        var u = under(e.clientX, e.clientY); slots.forEach(function (s) { s.classList.toggle("over", s === u); });
      });
      function drop(e) { if (!g) return; g = null; if (!moved) return; w.classList.remove("drag"); w.style.cssText = ""; slots.forEach(function (s) { s.classList.remove("over"); }); var u = e.type === "pointerup" && under(e.clientX, e.clientY); if (u) put(w, u); }
      w.addEventListener("pointerup", drop); w.addEventListener("pointercancel", drop);
      w.addEventListener("click", function (e) { e.stopPropagation(); if (locked || moved) { moved = false; return; } var s = w.parentNode; if (s !== bank && sel && sel !== w) put(sel, s); else if (s !== bank) put(w, bank); else pick(sel === w ? null : w); });
    }
    state();
    return {
      grade: function () {
        var res = slots.map(function (s, i) { return (i + 1) + "." + s.firstChild._id; }).join(","), ok = true;
        var key = slots.map(function (s, i) { return (i + 1) + "." + words.filter(function (w) { return w._t === s._k; })[0]._id; }).join(",");
        slots.forEach(function (s) { if (s.firstChild._t === s._k) s.classList.add("ok"); else { ok = false; s.classList.remove("ok"); bank.appendChild(s.firstChild); } });
        state(); return { ok: ok, res: res, key: key };
      },
      reveal: function () { slots.forEach(function (s) { var w = words.filter(function (x) { return x._t === s._k; })[0]; if (s.firstChild !== w) put(w, s); }); },
      lock: function () { locked = true; pick(null); slots.forEach(function (s) { s.classList.add("ok"); s.tabIndex = -1; }); bank.hidden = true; }
    };
  }

  /* ---------- result ---------- */
  function end() {
    var sc = Math.round(st.a.reduce(function (x, y) { return x + y; }, 0) / Q.length), pass;
    if (sc > st.best) st.best = sc; pass = st.best >= L.pass; st.t = 0;
    set("cmi.core.score.min", 0); set("cmi.core.score.max", 100); set("cmi.core.score.raw", st.best); set("cmi.core.lesson_status", pass ? "passed" : "failed"); save();
    var b = E("div", "in end"), im = E("img"), h = E("h1", "", sc >= L.pass ? "Mantap, Anda lulus!" : "Sedikit lagi. Coba ulangi kuisnya."), ul = E("ul", "res"); h.id = "qt";
    im.src = "assets/m-" + (sc >= L.pass ? "great" : "hello") + ".webp"; im.alt = ""; b.appendChild(im); b.appendChild(h); b.appendChild(E("div", "score", String(sc))); b.appendChild(E("p", "", "Nilai lulus " + L.pass + ". Nilai terbaik Anda " + st.best + "."));
    ["Seret kata", "Pilihan tunggal", "Pilihan ganda kompleks"].forEach(function (n, i) { var li = E("li", "", n), a = st.a[i]; li.appendChild(E("span", "", a === 100 ? "Tepat di percobaan pertama" : a > 20 ? "Tepat setelah mencoba lagi" : "Jawaban ditampilkan")); ul.appendChild(li); });
    b.appendChild(ul); var ac = E("div", "act");
    ac.appendChild(btn("Ulangi dari awal", function () { st.a = zero(); st.n = zero(); save(); drawMarks(); hide(); v.currentTime = 0; play(); }));
    var x = btn("Selesai", function () { finish(); x.textContent = "Tersimpan. Jendela ini boleh ditutup."; x.disabled = true; }, 1); ac.appendChild(x);
    b.appendChild(ac); show("end", b);
  }
  icon($("play"), "play"); icon($("mute"), "on"); drawMarks(); ui();
})();
