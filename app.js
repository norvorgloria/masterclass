(function () {
  var C = window.MC;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Preview a date locally only (cannot be used on the live site). */
  var local = /^(localhost|127\.0\.0\.1|)$/.test(location.hostname);
  var fake = null;
  if (local) { var q = new URLSearchParams(location.search).get("date"); if (q) fake = new Date(q).getTime() - Date.now(); }
  function now() { return Date.now() + (fake || 0); }

  var T = {
    basic: { name: "Basic Ticket", sub: "Just the masterclass.",
      items: ["2 days live with Gloria", "Recordings of both days"] },
    golden: { name: "Golden Ticket", sub: "The masterclass and the academy.", ribbon: "Best value",
      items: ["2 days live with Gloria", "Recordings of both days", "90 days of access to the LinkedIn Visibility Course", "10 modules and 50+ videos"],
      why: { GHS: "The course alone is GHS 980 on the academy website. Here you get the live masterclass too.", other: "The course alone is $99 on the academy website. Here you get the live masterclass too." } },
    diamond: { name: "Diamond Ticket", sub: "Everything, with private coaching.", ribbon: "Only 10 spots",
      items: ["A private one hour coaching session with Gloria Norvor"], more: "Everything in Golden, plus:" }
  };
  var KEYS = C.showDiamond ? ["basic", "golden", "diamond"] : ["basic", "golden"];

  /* ---------- currency ---------- */
  var cur = "USD";
  try {
    var tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "");
    if (tz === "Africa/Accra") cur = "GHS"; else if (tz === "Africa/Lagos") cur = "NGN";
    var saved = localStorage.getItem("mc_cur"); if (saved) cur = saved;
  } catch (e) {}

  function nairaFrom(usd) { return Math.round(usd * C.nairaPerDollar / 500) * 500; }
  function fmt(n, c) {
    var s = n.toLocaleString("en-US");
    return (c === "GHS" ? "GHS " : c === "NGN" ? "₦" : "$") + s;
  }
  function amount(ph, key, c) {
    if (c === "GHS") return ph.ghs[key];
    if (c === "USD") return ph.usd[key];
    return nairaFrom(ph.usd[key]);
  }

  /* ---------- phases ---------- */
  var P = C.phases.map(function (p) { return Object.assign({}, p, { f: Date.parse(p.from), t: Date.parse(p.to) }); });
  function phaseIdx() {
    var n = now();
    if (n >= P[P.length - 1].t) return -1;       /* closed */
    for (var i = 0; i < P.length; i++) { if (n < P[i].t) return i; }
    return -1;
  }
  function two(n) { return n < 10 ? "0" + n : "" + n; }
  function cd(ms) {
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return (d > 0 ? d + "d " : "") + two(h) + "h " + two(m) + "m " + two(x) + "s";
  }
  function dateLabel(ts) {
    return new Date(ts - 1).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  }
  function startLabel(ts) { return new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }); }

  /* ---------- render ---------- */
  function render() {
    var i = phaseIdx(), closed = i < 0, ph = closed ? P[P.length - 1] : P[i], nx = (!closed && P[i + 1]) ? P[i + 1] : null;

    $$(".cur button").forEach(function (b) { b.classList.toggle("on", b.dataset.cur === cur); });

    /* phase strip */
    $("#phases").innerHTML = P.map(function (p, k) {
      var cls = closed ? "past" : (k < i ? "past" : k === i ? "now" : "");
      return '<div class="ph ' + cls + '"><b>' + p.name + '</b>' + startLabel(p.f) + ' to ' + dateLabel(p.t) + '<br>Basic ' + fmt(amount(p, "basic", cur), cur) + '</div>';
    }).join("");

    /* seats */
    var left = C.seatsLeft, soldAll = left <= 0;

    /* tickets */
    $("#tickets-grid").innerHTML = KEYS.map(function (k) {
      var t = T[k], price = amount(ph, k, cur), was = nx ? amount(nx, k, cur) : 0;
      var out = soldAll || (k === "diamond" && C.diamondLeft <= 0);
      var seatNote = "";
      if (k === "diamond") seatNote = C.diamondLeft <= 0 ? "Sold out" : (C.diamondLeft < C.diamondTotal ? "Only " + C.diamondLeft + " of " + C.diamondTotal + " left" : "Only " + C.diamondTotal + " spots available");
      var alt = "";
      if (cur !== "GHS") alt = "Approx. value. Charged as " + fmt(ph.ghs[k], "GHS");
      var btn = closed ? '<a class="btn btn-blue btn-block" target="_blank" rel="noopener" href="https://wa.me/' + C.supportWhatsApp + '?text=' + encodeURIComponent("Hi, I would like to join the next masterclass waitlist") + '">Registration closed. Join the waitlist</a>'
        : out ? '<button class="btn btn-block" disabled>Sold out</button>'
        : '<button class="btn ' + (k === "diamond" ? "btn-yellow" : "btn-blue") + ' btn-block" data-buy="' + k + '">Get the ' + t.name.replace(" Ticket", "") + ' ticket</button>';
      return '<article class="tk ' + (k === "golden" ? "gold" : k === "diamond" ? "dia" : "") + '">' +
        (t.ribbon ? '<span class="rib">' + t.ribbon + '</span>' : '') +
        '<h3>' + t.name + '</h3><p class="sub">' + t.sub + '</p>' +
        '<div class="was">' + (was ? fmt(was, cur) + ' from ' + startLabel(nx.f) : '&nbsp;') + '</div>' +
        '<div class="now">' + fmt(price, cur) + '</div><div class="alt">' + (alt || '&nbsp;') + '</div>' +
        '<ul>' + (t.more ? '<li class="more">' + t.more + '</li>' : '') + t.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
        (t.why ? '<p class="why">' + (cur === "GHS" ? t.why.GHS : t.why.other) + '</p>' : '') +
        '<div class="left">' + (seatNote || '&nbsp;') + '</div>' + btn + '</article>';
    }).join("");

    $("#curNote").textContent = cur !== "GHS" ? "Dollar and naira amounts are a guide. Payment is taken in Ghana cedis and your bank converts it, so the final amount on your statement may differ slightly." : "";

    /* hero chips and sticky */
    var bp = fmt(amount(ph, "basic", cur), cur);
    $("#heroPrice").textContent = bp;
    $("#heroSeats").textContent = left >= C.seatsTotal ? C.seatsTotal + " seats" : left + " seats left";
    $("#stickyPrice").textContent = closed ? "Registration closed" : "Basic from " + bp;
    var fs = left >= C.seatsTotal ? "Only " + C.seatsTotal + " seats in total." + (C.showDiamond ? " Diamond is limited to " + C.diamondTotal + "." : "") : left + " of " + C.seatsTotal + " seats left.";
    $("#finalSeats").textContent = closed ? "" : fs;

    $("#phaseName").textContent = closed ? "Registration closed" : ph.name;
    $("#phaseSub").textContent = closed ? "" : (nx ? "until the next price increase" : "until registration closes");
    $("#topbarText").textContent = closed ? "Registration for the Jan 2027 masterclass is closed" : ph.name + " prices end in";
    $("#finalLabel").textContent = closed ? "" : (nx ? "Current price ends in" : "Registration closes in");
    tick();
  }

  function tick() {
    var i = phaseIdx();
    var v = i < 0 ? "" : cd(P[i].t - now());
    ["topbarCd", "phaseCd", "finalCd", "stickyCd"].forEach(function (id) { var e = document.getElementById(id); if (e) e.textContent = v; });
    if (i !== lastIdx) { lastIdx = i; render(); }
  }
  var lastIdx = phaseIdx();

  /* ---------- checkout ---------- */
  var sel = null;
  var modal = $("#modal");
  function openBuy(key) {
    var i = phaseIdx(); if (i < 0) return;
    var ph = P[i], price = amount(ph, key, cur);
    var chargeCur = "GHS", chargeAmt = ph.ghs[key];   /* Paystack Ghana charges in cedis; international cards are converted by the buyer's bank */
    sel = { key: key, phase: ph.name, chargeCur: chargeCur, chargeAmt: chargeAmt };
    $("#mPhase").textContent = ph.name + " price";
    $("#mTicket").textContent = T[key].name;
    $("#mPrice").textContent = fmt(chargeAmt, chargeCur);
    $("#mNote").textContent = cur === "GHS" ? "" : "You pay in Ghana cedis. Your bank converts it to your own currency, about " + fmt(price, cur) + " at today's rate.";
    $("#mErr").textContent = "";
    $("#mForm").hidden = false; $("#mDone").hidden = true;
    $("#payBtn").disabled = false; $("#payBtn").textContent = "Pay " + fmt(chargeAmt, chargeCur) + " securely";
    if (window.track) track("open_checkout"); modal.hidden = false; document.body.style.overflow = "hidden";
    setTimeout(function () { var f = $("#buy input"); if (f) f.focus(); }, 50);
  }
  function closeBuy() { modal.hidden = true; document.body.style.overflow = ""; }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-buy]"); if (b) { openBuy(b.dataset.buy); return; }
    var c = e.target.closest(".cur button"); if (c) { cur = c.dataset.cur; try { localStorage.setItem("mc_cur", cur); } catch (x) {} render(); return; }
    if (e.target.closest("[data-close]")) closeBuy();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeBuy(); });

  function calLinks(ref) {
    var s = C.eventStartUTC.replace(/[-:]/g, "").replace(/\.\d+/, ""), en = C.eventEndUTC.replace(/[-:]/g, "").replace(/\.\d+/, "");
    var title = "Build Your 2027 Brand and Business in 2 Days With AI";
    var desc = "Live masterclass with Gloria Norvor on Google Meet" + (C.meetLink ? ". Meet link: " + C.meetLink : ". Join the WhatsApp group for the link") + ". Updates in the WhatsApp group.";
    $("#doneCal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(title) + "&dates=" + s + "/" + en + "&details=" + encodeURIComponent(desc) + "&location=" + encodeURIComponent(C.meetLink || "Google Meet") + "&recur=" + encodeURIComponent("RRULE:FREQ=DAILY;COUNT=2");
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:LVA", "BEGIN:VEVENT", "UID:" + ref + "@lva", "DTSTAMP:" + s, "DTSTART:" + s, "DTEND:" + en, "RRULE:FREQ=DAILY;COUNT=2", "SUMMARY:" + title, "LOCATION:" + (C.meetLink || "Google Meet"), "DESCRIPTION:" + desc + (C.meetLink ? " Meet link: " + C.meetLink : ""), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    $("#doneIcs").href = "data:text/calendar;charset=utf8," + encodeURIComponent(ics);
    $("#doneIcs").setAttribute("download", "masterclass.ics");
  }

  /* Email alert to the owner (via FormSubmit, no server needed) */
  function notify(subject, fields) {
    if (!C.notifyEmail) return;
    var body = { _subject: subject, _template: "table", _captcha: "false" };
    for (var k in fields) body[k] = fields[k];
    try {
      fetch("https://formsubmit.co/ajax/" + C.notifyEmail, { method: "POST", keepalive: true,
        headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) }).catch(function () {});
    } catch (x) {}
  }

  /* Add every paying buyer to Kit. Two routes: the Kit form (backup) and our relay, which also tags them "Masterclass buyer".
     Failed relay calls are saved on the buyer's phone and retried the next time the site opens. */
  function relayBuyer(b) {
    if (!C.buyerRelayUrl) return;
    try {
      fetch(C.buyerRelayUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b), keepalive: true })
        .then(function (r) { if (!r.ok) throw new Error("relay"); dropPending(b.email); })
        .catch(function () { savePending(b); });
    } catch (x) { savePending(b); }
  }
  function getPending() { try { return JSON.parse(localStorage.getItem("mc_pending_buyers") || "[]"); } catch (x) { return []; } }
  function setPending(l) { try { localStorage.setItem("mc_pending_buyers", JSON.stringify(l)); } catch (x) {} }
  function savePending(b) { var l = getPending().filter(function (p) { return p.email !== b.email; }); l.push(b); setPending(l); }
  function dropPending(email) { setPending(getPending().filter(function (p) { return p.email !== email; })); }
  function retryPending() { getPending().forEach(relayBuyer); }
  retryPending();

  function addBuyerToKit(name, email, phone) {
    relayBuyer({ name: name, email: email, phone: phone });
    if (!C.kitBuyersFormId) return;
    var url = "https://app.kit.com/forms/" + C.kitBuyersFormId + "/subscriptions";
    function mk(withPhone) {
      var fd = new FormData(); fd.append("email_address", email); fd.append("first_name", name.split(/\s+/)[0]);
      if (withPhone) fd.append("fields[phone_number]", phone);
      return fd;
    }
    try {
      fetch(url, { method: "POST", body: mk(true), headers: { Accept: "application/json" }, keepalive: true })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (d) { if (d && d.status && d.status !== "success") throw new Error("kit"); })
        .catch(function () { fetch(url, { method: "POST", body: mk(false), mode: "no-cors", keepalive: true }).catch(function () {}); });
    } catch (x) {}
  }

  function success(ref) {
    $("#mForm").hidden = true; $("#mDone").hidden = false;
    $("#doneWa").href = C.whatsappGroupLink; $("#doneMeet").href = C.meetLink || "#"; $("#doneMeet").hidden = !C.meetLink; $("#doneRef").textContent = ref;
    calLinks(ref);
    C.seatsLeft = Math.max(0, C.seatsLeft - 1);
  }

  $("#buy").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, name = f.name.value.trim(), email = f.email.value.trim(), phone = f.phone.value.trim(), err = $("#mErr");
    if (name.split(/\s+/).length < 2) { err.textContent = "Please enter your first and last name."; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = "Please enter a valid email address."; return; }
    if (phone.replace(/\D/g, "").length < 9) { err.textContent = "Please enter your WhatsApp number with country code."; return; }
    err.textContent = "";
    if (!window.PaystackPop) { err.textContent = "Payment could not load. Check your connection and try again."; loadPaystack(); return; }
    if (/REPLACE/.test(C.paystackPublicKey)) { err.textContent = "Payments are not connected yet. Add your Paystack public key in config.js."; return; }
    var parts = name.split(/\s+/), ref = "LVA" + Date.now() + Math.floor(Math.random() * 1000);
    var codeRaw = (f.code && f.code.value || "").trim();
    $("#payBtn").disabled = true;
    findDiscount(codeRaw).then(function (d) {
      $("#payBtn").disabled = false;
      if (codeRaw && !d) { err.textContent = "That discount code is not valid."; return; }
      var amt = d ? Math.round(sel.chargeAmt * (100 - d.percent)) / 100 : sel.chargeAmt;
      var h = PaystackPop.setup({
        key: C.paystackPublicKey, email: email, amount: Math.round(amt * 100), currency: sel.chargeCur, ref: ref,
        firstname: parts[0], lastname: parts.slice(1).join(" "), phone: phone,
        metadata: { custom_fields: [
          { display_name: "Ticket", variable_name: "ticket", value: T[sel.key].name },
          { display_name: "Price phase", variable_name: "phase", value: sel.phase },
          { display_name: "WhatsApp", variable_name: "whatsapp", value: phone },
          { display_name: "Full name", variable_name: "full_name", value: name },
          { display_name: "Discount", variable_name: "discount", value: d ? d.percent + "% code" : "none" }
        ] },
        callback: function (r) {
          notify("New masterclass payment: " + T[sel.key].name, { Name: name, Email: email, WhatsApp: phone, Ticket: T[sel.key].name, "Price phase": sel.phase, Amount: fmt(amt, sel.chargeCur), Reference: r.reference || ref });
          addBuyerToKit(name, email, phone);
          if (window.track) track("purchase_complete", { ticket: T[sel.key].name });
        success(r.reference || ref); render();
        },
        onClose: function () { /* closed without paying */ }
      });
      h.openIframe();
    });
  });

  /* Discount codes: only a hash of each code is stored on the site, never the code itself */
  function findDiscount(code) {
    if (!code) return Promise.resolve(null);
    if (!(window.crypto && crypto.subtle)) return Promise.resolve(null);
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(code.trim().toUpperCase())).then(function (buf) {
      var hex = Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
      var list = C.discounts || [];
      for (var i = 0; i < list.length; i++) if (list[i].hash === hex) return list[i];
      return null;
    });
  }

  function loadPaystack() {
    if (window.PaystackPop || $("#psjs")) return;
    var s = document.createElement("script"); s.id = "psjs"; s.src = "https://js.paystack.co/v1/inline.js"; s.async = true; document.head.appendChild(s);
  }
  loadPaystack();


  /* ---------- free toolkit popup ---------- */
  (function () {
    var box = $("#lead"); if (!box) return;
    var K = "_" + (C.leadCampaign || "1"), LS = { sub: "mc_lead_sub" + K }, SS = "mc_lead_shown" + K;   /* new campaign name = everyone sees the popup again */
    function get(k, s) { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } }
    function set(k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} }
    var openedAt = Date.now(), lastFocus = null;

    function blocked() {
      if (C.leadPopup === false) return true;
      if (/[?&]lead=1/.test(location.search)) return !!get(SS, true);   /* preview link: ignore saved snooze */
      if (get(LS.sub)) return true;                                   /* already signed up in this launch */
      if (get(SS, true)) return true;                                 /* once per visit */
      return false;
    }
    function busy() {                                                 /* never interrupt checkout or typing */
      if (!modal.hidden) return true;
      var a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return true;
      return false;
    }
    function show(manual) {
      if (!manual && (blocked() || busy())) return false;
      if (!manual) set(SS, "1", true);
      lastFocus = document.activeElement;
      $("#leadForm").hidden = false; $("#leadDone").hidden = true;
      box.hidden = false; document.body.style.overflow = "hidden";
      setTimeout(function () { var f = $("#leadSub input[name=first_name]"); if (f) f.focus(); }, 60);
      return true;
    }
    function hide(snooze) {
      box.hidden = true; document.body.style.overflow = "";
      
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
    }

    /* triggers */
    var fired = false;
    function fire() { if (fired) return; if (show(false)) fired = true; }
    function ready(min) { return Date.now() - openedAt >= min; }
    var fine = window.matchMedia && matchMedia("(hover:hover) and (pointer:fine)").matches;
    var FIRST = (C.leadDelaySeconds || 6) * 1000;

    /* Main trigger: a few seconds after landing (inside the first 10 seconds) on every device.
       If someone is typing or checking out at that moment, it waits and shows as soon as they stop. */
    setTimeout(function () {
      fire();
      var t = setInterval(function () { if (fired || blocked()) { clearInterval(t); return; } fire(); }, 1500);
    }, FIRST);

    /* Safety net for desktop: if it was blocked for any reason, exit intent also works after 10 seconds */
    if (fine) {
      document.addEventListener("mouseout", function (e) {
        if (!e.relatedTarget && e.clientY <= 0 && ready(10000)) fire();
      });
    }
    function scrollPct() {
      var d = document.documentElement, h = d.scrollHeight - innerHeight;
      return h > 0 ? (window.scrollY / h) * 100 : 0;
    }

    /* open and close */
    document.addEventListener("click", function (e) {
      if (e.target.closest("[data-lead]")) { e.preventDefault(); show(true); return; }
      if (e.target.closest("[data-lead-close]")) { hide(!$("#leadDone").hidden ? false : true); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) hide(true); });
    box.addEventListener("keydown", function (e) {            /* keep focus inside the popup */
      if (e.key !== "Tab") return;
      var f = $$("input,button,a[href]", box).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    /* submit to Kit */
    $("#leadSub").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target, em = f.email_address.value.trim(), ph = f.phone.value.trim(), err = $("#leadErr"), btn = $("#leadBtn");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { err.textContent = "Please enter a valid email address."; return; }
      if (ph.replace(/\D/g, "").length < 9) { err.textContent = "Please enter your WhatsApp number with country code."; return; }
      err.textContent = ""; btn.disabled = true; btn.textContent = "Sending...";
      var nm = f.first_name.value.trim(), finished = false;
      function mk(withPhone) {
        var fd = new FormData(); fd.append("email_address", em); if (nm) fd.append("first_name", nm);
        if (withPhone) fd.append("fields[phone_number]", ph);
        return fd;
      }
      function done() {
        if (finished) return; finished = true;
        notify("New free toolkit signup", { Name: nm || "(not given)", Email: em, WhatsApp: ph, Source: "Masterclass site popup" });
        if (window.track) track("toolkit_signup"); set(LS.sub, "1"); $("#leadForm").hidden = true; $("#leadDone").hidden = false;
      }
      function fail() { if (finished) return; btn.disabled = false; btn.textContent = "Send me the toolkit"; err.textContent = "Something went wrong. Please try again."; }
      var url = "https://app.kit.com/forms/" + C.kitFormId + "/subscriptions";
      var ctl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 5000);
      fetch(url, { method: "POST", body: mk(true), headers: { Accept: "application/json" }, signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (d) { clearTimeout(timer); if (d && d.status && d.status !== "success") throw new Error("kit"); done(); })
        .catch(function () {
          clearTimeout(timer);
          /* Retry without the phone field so the email still reaches Kit. The phone is in your alert email either way. */
          fetch(url, { method: "POST", body: mk(false), mode: "no-cors" }).then(done).catch(fail);
          setTimeout(done, 1500);
        });
    });
  })();

  /* ---------- links, reveal ---------- */
  $("#footWa").href = "https://wa.me/" + C.supportWhatsApp;
  $("#footMail").href = "mailto:" + C.supportEmail; $("#footMail").textContent = C.supportEmail;
  $("#faqWa").href = "https://wa.me/" + C.supportWhatsApp;
  $("#faqMail").href = "mailto:" + C.supportEmail; $("#faqMail").textContent = C.supportEmail;

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { threshold: .12 });
    $$(".day,.tk,.vault div,.quotes figure,.stats div,.gallery img").forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }

  render();
  setInterval(tick, 1000);
})();
