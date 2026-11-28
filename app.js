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
    basic: { name: "Basic Ticket", sub: "Build your future.",
      items: ["Live masterclass over 3 days", "Lifetime recordings", "Masterclass workbooks and resources", "Six AI assistant templates", "30 day accountability group"] },
    golden: { name: "Golden Ticket", sub: "Build your future and accelerate your growth.", ribbon: "Best value",
      items: ["Full access to the LinkedIn Visibility Course", "Additional LinkedIn growth and monetisation training"], more: "Everything in Basic, plus:" },
    diamond: { name: "Diamond Ticket", sub: "Build your future with personalised guidance.", ribbon: "Only 10 spots",
      items: ["A private one hour coaching session with Gloria Norvor", "Personalised brand and business strategy", "Direct feedback on your 2027 roadmap"], more: "Everything in Golden, plus:" }
  };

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
    $("#tickets-grid").innerHTML = ["basic", "golden", "diamond"].map(function (k) {
      var t = T[k], price = amount(ph, k, cur), was = nx ? amount(nx, k, cur) : 0;
      var out = soldAll || (k === "diamond" && C.diamondLeft <= 0);
      var seatNote = "";
      if (k === "diamond") seatNote = C.diamondLeft <= 0 ? "Sold out" : (C.diamondLeft < C.diamondTotal ? "Only " + C.diamondLeft + " of " + C.diamondTotal + " left" : "Only " + C.diamondTotal + " spots available");
      var alt = "";
      if (cur === "NGN") alt = C.chargeInNaira ? "Charged in naira" : "Approx. value. Charged as " + fmt(ph.usd[k], "USD");
      var btn = closed ? '<a class="btn btn-blue btn-block" target="_blank" rel="noopener" href="https://wa.me/' + C.supportWhatsApp + '?text=' + encodeURIComponent("Hi, I would like to join the next masterclass waitlist") + '">Registration closed. Join the waitlist</a>'
        : out ? '<button class="btn btn-block" disabled>Sold out</button>'
        : '<button class="btn ' + (k === "diamond" ? "btn-yellow" : "btn-blue") + ' btn-block" data-buy="' + k + '">Get the ' + t.name.replace(" Ticket", "") + ' ticket</button>';
      return '<article class="tk ' + (k === "golden" ? "gold" : k === "diamond" ? "dia" : "") + '">' +
        (t.ribbon ? '<span class="rib">' + t.ribbon + '</span>' : '') +
        '<h3>' + t.name + '</h3><p class="sub">' + t.sub + '</p>' +
        '<div class="was">' + (was ? fmt(was, cur) + ' from ' + startLabel(nx.f) : '&nbsp;') + '</div>' +
        '<div class="now">' + fmt(price, cur) + '</div><div class="alt">' + (alt || '&nbsp;') + '</div>' +
        '<ul>' + (t.more ? '<li class="more">' + t.more + '</li>' : '') + t.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
        '<div class="left">' + (seatNote || '&nbsp;') + '</div>' + btn + '</article>';
    }).join("");

    $("#curNote").textContent = cur === "NGN" && !C.chargeInNaira ? "Naira amounts are a guide based on today's rate. Nigerian payments are charged in US dollars by Paystack." : "";

    /* hero chips and sticky */
    var bp = fmt(amount(ph, "basic", cur), cur);
    $("#heroPrice").textContent = bp;
    $("#heroSeats").textContent = left >= C.seatsTotal ? C.seatsTotal + " seats" : left + " seats left";
    $("#stickyPrice").textContent = closed ? "Registration closed" : "Basic from " + bp;
    var fs = left >= C.seatsTotal ? "Only " + C.seatsTotal + " seats in total. Diamond is limited to " + C.diamondTotal + "." : left + " of " + C.seatsTotal + " seats left.";
    $("#finalSeats").textContent = closed ? "" : fs;

    $("#phaseName").textContent = closed ? "Registration closed" : ph.name;
    $("#phaseSub").textContent = closed ? "" : (nx ? "until the next price increase" : "until registration closes");
    $("#topbarText").textContent = closed ? "Registration for the Dec 2026 masterclass is closed" : ph.name + " prices end in";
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
    var chargeCur = cur === "NGN" ? (C.chargeInNaira ? "NGN" : "USD") : cur;
    var chargeAmt = cur === "NGN" && !C.chargeInNaira ? ph.usd[key] : price;
    sel = { key: key, phase: ph.name, chargeCur: chargeCur, chargeAmt: chargeAmt };
    $("#mPhase").textContent = ph.name + " price";
    $("#mTicket").textContent = T[key].name;
    $("#mPrice").textContent = fmt(chargeAmt, chargeCur);
    $("#mErr").textContent = "";
    $("#mForm").hidden = false; $("#mDone").hidden = true;
    $("#payBtn").disabled = false; $("#payBtn").textContent = "Pay " + fmt(chargeAmt, chargeCur) + " securely";
    modal.hidden = false; document.body.style.overflow = "hidden";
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
    var title = "Build Your 2027 Brand and Business in 3 Days With AI";
    var desc = "Live masterclass with Gloria Norvor on Google Meet. Join the WhatsApp group for the link and updates.";
    $("#doneCal").href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(title) + "&dates=" + s + "/" + en + "&details=" + encodeURIComponent(desc) + "&recur=" + encodeURIComponent("RRULE:FREQ=DAILY;COUNT=3");
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:LVA", "BEGIN:VEVENT", "UID:" + ref + "@lva", "DTSTAMP:" + s, "DTSTART:" + s, "DTEND:" + en, "RRULE:FREQ=DAILY;COUNT=3", "SUMMARY:" + title, "DESCRIPTION:" + desc, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    $("#doneIcs").href = "data:text/calendar;charset=utf8," + encodeURIComponent(ics);
    $("#doneIcs").setAttribute("download", "masterclass.ics");
  }

  function success(ref) {
    $("#mForm").hidden = true; $("#mDone").hidden = false;
    $("#doneWa").href = C.whatsappGroupLink; $("#doneRef").textContent = ref;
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
    var h = PaystackPop.setup({
      key: C.paystackPublicKey, email: email, amount: Math.round(sel.chargeAmt * 100), currency: sel.chargeCur, ref: ref,
      firstname: parts[0], lastname: parts.slice(1).join(" "), phone: phone,
      metadata: { custom_fields: [
        { display_name: "Ticket", variable_name: "ticket", value: T[sel.key].name },
        { display_name: "Price phase", variable_name: "phase", value: sel.phase },
        { display_name: "WhatsApp", variable_name: "whatsapp", value: phone },
        { display_name: "Full name", variable_name: "full_name", value: name }
      ] },
      callback: function (r) { success(r.reference || ref); render(); },
      onClose: function () { /* closed without paying */ }
    });
    h.openIframe();
  });

  function loadPaystack() {
    if (window.PaystackPop || $("#psjs")) return;
    var s = document.createElement("script"); s.id = "psjs"; s.src = "https://js.paystack.co/v1/inline.js"; s.async = true; document.head.appendChild(s);
  }
  loadPaystack();

  /* ---------- links, reveal ---------- */
  $("#footWa").href = "https://wa.me/" + C.supportWhatsApp;
  $("#footMail").href = "mailto:" + C.supportEmail; $("#footMail").textContent = C.supportEmail;
  $("#faqMail").href = "mailto:" + C.supportEmail; $("#faqMail").textContent = C.supportEmail;

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { threshold: .12 });
    $$(".day,.tk,.vault div,.quotes figure,.stats div,.gallery img").forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }

  render();
  setInterval(tick, 1000);
})();
