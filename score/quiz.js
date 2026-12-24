/* The First Client Score. 7 questions, a score out of 10, one path, one ticket. */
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
      t: "Your one sentence", copy: "I help [who] get [result] with [what you do].", fix: "On Day 2 we build your offer together, live." },
    ask: { name: "Start Asking", why: "You have something good, but too few people have been asked. Clients often start with one simple message.",
      steps: ["Write down 20 people who already know you.", "Message 3 of them today.", "Follow up with a kind note after 3 days."],
      t: "Send this today", copy: "Hi [name], I hope you are well. I now help [who] with [what you do]. Do you know anyone who needs this right now?", fix: "On Day 2 you write your outreach message and your list of 20 people, live." },
    seen: { name: "Get Seen", why: "You are good at what you do, but people cannot see it. Your profile and your posts need to do the talking.",
      steps: ["Change your LinkedIn headline today.", "Post one result you got for someone.", "Comment on 5 posts from people you want to work with."],
      t: "Your new headline", copy: "I help [who] get [result] | [your skill] | Message me to work together", fix: "On Day 1 you rewrite your profile and create 30 days of content with AI, live." },
    home: { name: "Show Your Work", why: "People are interested, but they have no place to check you out. That is where you lose them.",
      steps: ["Choose your 3 best pieces of work.", "Write one line about the result of each one.", "Put them on one page you can send to anyone."],
      t: "Paste this into ChatGPT or Claude", copy: "Write a simple one page website for my business. I help [who] get [result]. My 3 best projects are [list them]. End with a button to message me on WhatsApp.", fix: "On Day 2 you start your website with AI, live." },
    grow: { name: "Get More", why: "You have the basics. Now you need a plan that keeps clients coming every month.",
      steps: ["Ask your last 3 clients for a testimonial.", "Ask each one for one introduction.", "Share one client result every week."],
      t: "Send this to a past client", copy: "Hi [name], I loved working with you. Do you know one person who needs the same result? I would be happy to help them too.", fix: "On Day 2 you build your 90 day visibility and income plan, live." }
  };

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
    put('<div class="qcard intro"><div><p class="kicker">Free 60 second quiz</p><h1>What is your First Client Score?</h1><p class="sub">Answer 7 quick questions. Get your score and your path to your first client.</p><button class="btn btn-blue btn-lg" id="go">Start the quiz</button></div><img src="/pop27.jpg" alt="Gloria Norvor smiling" width="760" height="950"></div>');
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

  function line(s) {
    var none = ans[0] === 2;
    if (s >= 9) return none ? "You are very ready. Now go and get that first client." : "You are doing great. Let us get you more.";
    if (s >= 6) return none ? "You are closer than you think. One gap is in the way." : "You are getting there. One gap is slowing you down.";
    if (s >= 3) return "You have a start, but clients are missing you.";
    return "Right now you are invisible to clients. The good news is that you can fix it.";
  }
  function badge(r) { return '<div class="score"><b><span>' + r.score + '<small>out of 10</small></span></b><p>' + line(r.score) + "</p></div>"; }

  function score() {
    var r = result(), p = P[r.path];
    track("quiz_complete", { score: r.score, path: r.path, ticket: r.ticket });
    put('<div class="qcard">' + badge(r) + '<h1>Your path is <span class="path">' + p.name + '</span></h1><p class="sub">' + p.why + '</p><p class="sub" style="font-weight:700;margin-bottom:0">Where should I send your free toolkit? Your 3 steps open right after this.</p><form id="f" novalidate><input name="name" autocomplete="name" aria-label="Your name" placeholder="Your name"><input name="email" type="email" autocomplete="email" aria-label="Your email" placeholder="Your best email"><input name="phone" type="tel" autocomplete="tel" aria-label="Your WhatsApp number" placeholder="WhatsApp, e.g. +233 24 000 0000"><p class="err" id="e" role="alert" style="margin:0"></p><button class="btn btn-blue btn-block btn-lg" id="s">Show my 3 steps</button></form><p class="fine2">You will get emails from Gloria. Unsubscribe at any time.</p></div>');
    document.getElementById("f").onsubmit = function (ev) {
      ev.preventDefault();
      var f = ev.target, d = { name: f.name.value.trim(), email: f.email.value.trim(), phone: f.phone.value.trim() }, e = document.getElementById("e");
      if (d.name.length < 2) { e.textContent = "Please enter your name."; f.name.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) { e.textContent = "Please enter a valid email address."; f.email.focus(); return; }
      if (d.phone.replace(/\D/g, "").length < 9) { e.textContent = "Please enter your WhatsApp number with country code."; f.phone.focus(); return; }
      document.getElementById("s").disabled = true;
      save(d); try { sessionStorage.setItem("mc_quiz", JSON.stringify(d)); localStorage.setItem(LSUB, "1"); } catch (x) {}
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
      '<div class="pack"><p class="kicker" style="color:var(--yellow);font-size:15px">Do it live with me</p><h2>Your best ticket is ' + (g ? "Golden" : "Basic") + "</h2><p>" + p.fix + " " + (g ? "You also get 90 days of the LinkedIn Visibility Course, so you can keep learning after the 2 days." : "You get 2 days live with me on January 30 and 31, plus the recordings.") + "</p>" +
      (pr ? '<p class="pr">' + pr + '</p><a class="btn btn-yellow btn-lg btn-block" id="buy" href="/?buy=' + r.ticket + '#tickets">Get my ' + (g ? "Golden" : "Basic") + ' ticket</a><a class="alt" href="/#tickets">See both tickets</a>' : '<a class="btn btn-yellow btn-lg btn-block" href="/#tickets">See the masterclass</a>') + "</div>");
    document.getElementById("cp").onclick = function (e) {
      var b = e.target; if (navigator.clipboard) navigator.clipboard.writeText(p.copy).then(function () { b.textContent = "Copied"; });
    };
    var bb = document.getElementById("buy"); if (bb) bb.addEventListener("click", function () { track("quiz_get_ticket", { ticket: r.ticket, path: r.path }); });
  }
  intro();
})();
