/* The Client Score. 7 questions, a score out of 10, one path, one ticket. */
(function () {
  var C = window.MC, app = document.getElementById("app"), LSUB = "mc_lead_sub_" + C.leadCampaign;
  var track = window.track || function () {};

  /* k is the area the answer scores. The first answer is worth 2, the second 1, the last 0. */
  var Q = [
    { q: "How many new clients did you get in the last 3 months?", k: "now", o: ["3 or more", "1 or 2", "None yet"] },
    { q: "Can you say what you sell, and who it is for, in one sentence?", k: "clear", o: ["Yes, easily", "Kind of", "No, I ramble"] },
    { q: "Would a stranger on your LinkedIn know what you sell?", k: "profile", o: ["Yes, in seconds", "Maybe", "No"] },
    { q: "How often do you post about your work?", k: "post", o: ["Every week", "Once in a while", "Almost never"] },
    { q: "In the last 2 weeks, how many people did you offer your service to?", k: "ask", o: ["5 or more", "1 to 4", "Nobody"] },
    { q: "Where do you send people who want to see your work?", k: "home", o: ["My website or portfolio", "I send photos or files", "I have nowhere to send them"] },
    { q: "How do you like to learn?", k: "learn", o: ["Live, then lessons I can keep watching", "Just the live class"] }
  ];

  var P = {
    clear: { name: "Get Clear", why: "People cannot buy what they do not understand. Your next client needs to get it in one sentence.",
      steps: ["Pick one type of person you help best.", "Pick one result you give them.", "Say it to 3 people today and ask what they think you sell."],
      t: "Your one sentence", copy: "I help [who] get [result] with [what you do]." },
    ask: { name: "Start Asking", why: "You have something good, but too few people have been asked. Clients often start with one simple message.",
      steps: ["Write down 20 people who already know you.", "Message 3 of them today.", "Follow up with a kind note after 3 days."],
      t: "Send this today", copy: "Hi [name], I hope you are well. I now help [who] with [what you do]. Do you know anyone who needs this right now?" },
    seen: { name: "Get Seen", why: "You are good at what you do, but people cannot see it. Your profile and your posts need to do the talking.",
      steps: ["Change your LinkedIn headline today.", "Post one result you got for someone.", "Comment on 5 posts from people you want to work with."],
      t: "Your new headline", copy: "I help [who] get [result] | [your skill] | Message me to work together" },
    home: { name: "Show Your Work", why: "People are interested, but they have no place to check you out. That is where you lose them.",
      steps: ["Choose your 3 best pieces of work.", "Write one line about the result of each one.", "Put them on one page you can send to anyone."],
      t: "Paste this into ChatGPT or Claude", copy: "Write a simple one page website for my business. I help [who] get [result]. My 3 best projects are [list them]. End with a button to message me on WhatsApp." },
    grow: { name: "Get More", why: "You have the basics. Now you need a plan that keeps clients coming every month.",
      steps: ["Ask your last 3 clients for a testimonial.", "Ask each one for one introduction.", "Share one client result every week."],
      t: "Send this to a past client", copy: "Hi [name], I loved working with you. Do you know one person who needs the same result? I would be happy to help them too." }
  };

  /* What each weak answer costs them, how the masterclass fixes it, and what they take home.
     pain[0] is for the middle answer, pain[1] is for the lowest answer. */
  var FIX = {
    clear: { pain: ["People are not sure what you sell.", "People do not understand what you sell."], day: 2, fix: "We write your offer together.", get: "One clear offer people want to buy" },
    ask: { pain: ["Too few people know you want clients.", "Nobody knows you are looking for clients."], day: 2, fix: "We write your message and your list.", get: "A ready message and 20 people to send it to" },
    profile: { pain: ["Your LinkedIn does not sell you well.", "Your LinkedIn hides what you do."], day: 1, fix: "We rewrite your profile with AI.", get: "A LinkedIn profile that attracts clients" },
    post: { pain: ["You do not post enough to be remembered.", "People forget you because you do not post."], day: 1, fix: "I give you my V.I.B.E. framework and we create your posts with AI.", get: "30 days of LinkedIn content" },
    home: { pain: ["Photos and files do not sell your work for you.", "People have nowhere to see your work."], day: 2, fix: "We start your website with AI.", get: "Your own website draft" },
    now: { pain: ["You have no plan that brings clients every month.", "You have no plan that brings clients every month."], day: 2, fix: "We build your plan step by step.", get: "Your 90 day visibility and income plan" }
  };
  function gaps() {
    var l = ["clear", "ask", "profile", "post", "home"].map(function (k, n) { return { k: k, p: pts(k), n: n }; }).filter(function (x) { return x.p < 2; });
    l.sort(function (x, y) { return x.p - y.p || x.n - y.n; });
    l = l.slice(0, 3); if (!l.length) l = [{ k: "now", p: 1 }];
    return l.map(function (x) { var f = FIX[x.k]; return { k: x.k, pain: f.pain[x.p === 0 ? 1 : 0], day: f.day, fix: f.fix, get: f.get }; });
  }

  var ans = [], i = -1;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function put(html) {
    app.innerHTML = html; window.scrollTo(0, 0);
    var h = app.querySelector("h1"); if (h && i >= 0) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function pts(k) { for (var n = 0; n < Q.length; n++) if (Q[n].k === k) return 2 - ans[n]; return 0; }

  function result() {
    var s = pts("clear") + pts("profile") + pts("post") + pts("ask") + pts("home");
    /* the weakest area decides the path; on a tie, the one closest to a first client wins */
    var a = [["clear", pts("clear")], ["ask", pts("ask")], ["seen", (pts("profile") + pts("post")) / 2], ["home", pts("home")]], best = a[0];
    a.forEach(function (x) { if (x[1] < best[1]) best = x; });
    return { score: s, path: s >= 9 ? "grow" : best[0], ticket: ans[6] === 0 ? "golden" : "basic" };
  }

  function intro() {
    put('<div class="qcard intro"><div><p class="kicker">Free 60 second quiz</p><h1>How soon can you get your next client?</h1><p class="sub">Answer 7 quick questions. See what is blocking you and how to fix it.</p><button class="btn btn-blue btn-lg" id="go">Start the quiz</button></div><img src="/pop27.jpg" alt="Gloria Norvor smiling" width="760" height="950"></div>');
    document.getElementById("go").onclick = function () { track("quiz_start"); i = 0; ask(); };
  }

  function ask() {
    var q = Q[i];
    put('<div class="bar" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="7" aria-valuenow="' + (i + 1) + '"><i style="width:' + ((i + 1) / Q.length * 100) + '%"></i></div><div class="qcard"><p class="kicker">Question ' + (i + 1) + " of " + Q.length + "</p><h1>" + esc(q.q) + '</h1><div class="opts">' +
      q.o.map(function (o, n) { return '<button type="button" data-n="' + n + '">' + esc(o) + "</button>"; }).join("") + "</div>" + '<button type="button" class="back">Back</button></div>');
    var done = false;
    app.querySelectorAll(".opts button").forEach(function (b) {
      b.onclick = function () { if (done) return; done = true; b.classList.add("on"); ans[i] = +b.dataset.n; setTimeout(function () { i++; if (i < Q.length) ask(); else score(); }, 180); };
    });
    app.querySelector(".back").onclick = function () { i--; if (i < 0) intro(); else ask(); };
  }

  function soon(s) { return s >= 8 ? "Very soon" : s >= 5 ? "Soon" : "Not yet"; }
  function line(s) {
    if (s >= 9) return "You are ready. Now you need a plan that keeps clients coming.";
    if (s >= 8) return "You are ready. One small gap is slowing you down.";
    if (s >= 5) return "You are close. Fix these gaps first.";
    return "Clients cannot find you yet. The good news is that you can fix it.";
  }
  function badge(r) { return '<div class="score"><b><span>' + r.score + '<small>out of 10</small></span></b><p><strong>' + soon(r.score) + "</strong>" + line(r.score) + "</p></div>"; }

  function score() {
    var r = result(), p = P[r.path];
    track("quiz_complete", { score: r.score, path: r.path, ticket: r.ticket });
    put('<div class="qcard">' + badge(r) + '<h1>What is blocking you</h1><ul class="pains">' + gaps().map(function (g) { return "<li>" + g.pain + "</li>"; }).join("") + '</ul><p class="sub" style="margin-bottom:10px">Your path is <span class="path">' + p.name + '</span></p><p class="sub" style="font-weight:700;margin-bottom:0">Where should I send your free toolkit? Your fix opens right after this.</p><form id="f" novalidate><input name="name" autocomplete="name" aria-label="Your name" placeholder="Your name"><input name="email" type="email" autocomplete="email" aria-label="Your email" placeholder="Your best email"><input name="phone" type="tel" autocomplete="tel" aria-label="Your WhatsApp number" placeholder="WhatsApp, e.g. +233 24 000 0000"><p class="err" id="e" role="alert" style="margin:0"></p><button class="btn btn-blue btn-block btn-lg" id="s">Show me how to fix it</button></form><p class="fine2">You will get emails from Gloria. Unsubscribe at any time.</p></div>');
    document.getElementById("f").onsubmit = function (ev) {
      ev.preventDefault();
      var f = ev.target, d = { name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim() }, e = document.getElementById("e");
      if (d.name.length < 2) { e.textContent = "Please enter your name."; f.name.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) { e.textContent = "Please enter a valid email address."; f.email.focus(); return; }
      if (d.phone.replace(/\D/g, "").length < 9) { e.textContent = "Please enter your WhatsApp number with country code."; f.phone.focus(); return; }
      document.getElementById("s").disabled = true;
      save(d); try { sessionStorage.setItem("mc_quiz", JSON.stringify(d)); localStorage.setItem(LSUB, String(Date.now())); } catch (x) {}
      track("quiz_signup", { path: r.path });
      plan(r, d);
    };
  }

  /* Saves them in Kit on the toolkit form, which emails the free toolkit */
  function save(d) {
    var url = "https://app.kit.com/forms/" + C.kitFormId + "/subscriptions";
    function mk(ph) { var fd = new FormData(); fd.append("email_address", d.email); fd.append("first_name", d.name.split(/\s+/)[0]); if (ph) fd.append("fields[phone_number]", d.phone); return fd; }
    fetch(url, { method: "POST", body: mk(true), headers: { Accept: "application/json" }, keepalive: true })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (x) { if (x && x.status && x.status !== "success") throw new Error("kit"); })
      .catch(function () { fetch(url, { method: "POST", body: mk(false), mode: "no-cors", keepalive: true }).catch(function () {}); });
  }

  function price(k) {
    var n = Date.now(), ph = null;
    for (var j = 0; j < C.phases.length; j++) if (n < Date.parse(C.phases[j].to)) { ph = C.phases[j]; break; }
    if (!ph) return "";
    var cur = ""; try { cur = localStorage.getItem("mc_cur") || ""; } catch (x) {}
    var tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (x) {}
    return cur === "GHS" || (!cur && tz === "Africa/Accra") ? "GHS " + ph.ghs[k].toLocaleString("en-US") : "GHS " + ph.ghs[k].toLocaleString("en-US") + ", about $" + ph.usd[k];
  }

  function plan(r, d) {
    var p = P[r.path], g = r.ticket === "golden", pr = price(r.ticket);
    put('<div class="qcard">' + badge(r) + "<h1>" + esc(d.name.split(/\s+/)[0]) + ', here is your <span class="path">' + p.name + '</span> path</h1><ol class="steps3">' + p.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + '</ol><div class="copy"><h2>' + p.t + '</h2><p id="ct">' + esc(p.copy) + '</p><button class="btn btn-white btn-sm" id="cp">Copy</button></div><p class="fine2">Your free toolkit is on its way to your email.</p></div>' +
      '<section class="fixes"><h2>How the masterclass fixes this</h2>' + gaps().map(function (x) { return '<div class="fx"><p class="no">' + x.pain + '</p><p class="yes"><b>Day ' + x.day + "</b> " + x.fix + '</p><p class="get"><span>You leave with</span>' + x.get + "</p></div>"; }).join("") + "</section>" +
      '<div class="pack"><p class="kicker" style="color:var(--yellow);font-size:15px">Do it live with me</p><h2>Your best ticket is ' + (g ? "Golden" : "Basic") + "</h2><ul class=\"gets\">" + gaps().map(function (x) { return x.get; }).concat(gaps()[0].k === "now" ? [] : [FIX.now.get], ["2 days live with me, plus the recordings"], g ? ["90 days of the LinkedIn Visibility Course"] : []).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
      (pr ? '<p class="pr">' + pr + '</p><a class="btn btn-yellow btn-lg btn-block" id="buy" href="/?buy=' + r.ticket + '#tickets">Get my ' + (g ? "Golden" : "Basic") + ' ticket</a><a class="alt" href="/#tickets">See both tickets</a>' : '<a class="btn btn-yellow btn-lg btn-block" href="/#tickets">See the masterclass</a>') + "</div>");
    document.getElementById("cp").onclick = function (e) {
      var b = e.target; if (navigator.clipboard) navigator.clipboard.writeText(p.copy).then(function () { b.textContent = "Copied"; });
    };
    var bb = document.getElementById("buy"); if (bb) bb.addEventListener("click", function () { track("quiz_get_ticket", { ticket: r.ticket, path: r.path }); });
  }
  intro();
})();
