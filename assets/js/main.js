(function () {
  var doc = document.documentElement;
  doc.classList.add("js");
  var S = window.SITE || {};
  var isSet = function (v) { return v && v.charAt(0) !== "["; };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- 1. Config Links ----
  document.querySelectorAll('[data-link="booking"]').forEach(function (a) {
    if (isSet(S.booking)) { a.href = S.booking; a.target = "_blank"; a.rel = "noopener"; }
    else { a.href = a.getAttribute("data-fallback") || "#contact"; }
  });
  document.querySelectorAll('[data-link="email"]').forEach(function (a) {
    if (isSet(S.email)) {
      a.href = "mailto:" + S.email;
      if (a.hasAttribute("data-show")) a.textContent = S.email;
    } else {
      a.href = a.getAttribute("data-fallback") || "#brief";
      if (a.hasAttribute("data-show")) a.textContent = "Send via Email Brief";
    }
  });
  document.querySelectorAll('[data-link="linkedin"]').forEach(function (a) {
    if (isSet(S.linkedin)) {
      a.href = S.linkedin; a.target = "_blank"; a.rel = "noopener";
    } else {
      a.href = a.getAttribute("data-fallback") || "#contact";
    }
  });

  // ---- 2. Light / Dark Theme Toggle ----
  var themeBtn = document.getElementById("themeBtn");
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  function applyTheme(t) {
    if (t === "dark") doc.setAttribute("data-theme", "dark");
    else doc.removeAttribute("data-theme");
    if (metaTheme) metaTheme.setAttribute("content", t === "dark" ? "#101014" : "#FAFAF9");
    try { localStorage.setItem("meck-theme", t); } catch (e) {}
  }
  try {
    var savedTheme = localStorage.getItem("meck-theme");
    if (savedTheme === "dark") applyTheme("dark");
  } catch (e) {}
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var isDark = doc.getAttribute("data-theme") === "dark";
      applyTheme(isDark ? "light" : "dark");
    });
  }

  // ---- 3. Header, Mobile Drawer & Smooth Anchor Animations ----
  var hdr = document.getElementById("hdr");
  var menuBtn = document.getElementById("menuBtn");
  var mnav = document.getElementById("mnav");
  if (menuBtn && mnav) {
    menuBtn.addEventListener("click", function () {
      var open = mnav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      mnav.setAttribute("aria-hidden", open ? "false" : "true");
    });
    mnav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mnav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        mnav.setAttribute("aria-hidden", "true");
      });
    });
  }

  // Flash + trigger animations on anchor click
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (ev) {
      var id = link.getAttribute("href");
      if (!id || id === "#") return;
      var target = document.querySelector(id);
      if (!target) return;
      ev.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      target.classList.remove("section-flash");
      void target.offsetWidth;
      target.classList.add("section-flash");
      target.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
      target.querySelectorAll("[data-progress-track]").forEach(function (tr) {
        var line = tr.querySelector(".steps, .how-row") || tr;
        line.style.setProperty("--fill", "1");
      });
      var filterTarget = link.getAttribute("data-filter-target");
      if (filterTarget) applyCaseFilter(filterTarget);
      if (id === "#chat-demo") runWalkthrough(true);
    });
  });

  // ---- 4. Scroll Listener: Header, Floating Indicator, Hero & Journey ----
  var heroSection = document.getElementById("top");
  var heroLaptop = document.getElementById("heroLaptop");
  var heroRot = document.getElementById("heroRot");
  var heroSubs = [
    "I build the machine behind your business: Meta Ads, GoHighLevel, AI-built CRMs & operations that don't leak.",
    "One builder: $25K+ Meta spend in 9 months, 300+ motivated-seller leads, <$60 CPL, ~5x ROAS.",
    "Zero-downtime GoHighLevel migrations, n8n county scrapers, and production-hardened AI systems."
  ];
  var lastSubIdx = 0;

  var journey = document.getElementById("journey");
  var jBeats = journey ? Array.prototype.slice.call(journey.querySelectorAll(".j-beat")) : [];
  var jScenes = journey ? Array.prototype.slice.call(journey.querySelectorAll(".j-scene")) : [];
  var jProgBar = document.getElementById("jProgBar");

  var scrollInd = document.getElementById("scrollInd");
  var scrollIndTxt = document.getElementById("scrollIndTxt");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (hdr) hdr.classList.toggle("scrolled", y > 10);

    // Floating scroll indicator
    if (scrollInd && scrollIndTxt) {
      var nearBottom = (window.innerHeight + y) >= (document.documentElement.scrollHeight - 280);
      if (nearBottom) {
        scrollIndTxt.textContent = "Back to top";
        scrollInd.setAttribute("href", "#top");
      } else {
        scrollIndTxt.textContent = "Scroll down";
        scrollInd.setAttribute("href", "#journey");
      }
    }

    // Hero pinned sequence
    if (heroSection && heroLaptop && window.innerWidth > 900 && !reduceMotion) {
      var hRect = heroSection.getBoundingClientRect();
      var hSpan = Math.max(1, heroSection.offsetHeight - window.innerHeight);
      var hp = Math.min(1, Math.max(0, -hRect.top / hSpan));

      heroLaptop.classList.toggle("state-exec", hp >= 0.25 && hp < 0.86);
      heroLaptop.classList.toggle("state-outro", hp >= 0.86);

      var subIdx = hp < 0.3 ? 0 : hp < 0.7 ? 1 : 2;
      if (subIdx !== lastSubIdx && heroRot) {
        lastSubIdx = subIdx;
        heroRot.innerHTML = "<span>" + heroSubs[subIdx] + "</span>";
      }
    } else if (heroLaptop) {
      heroLaptop.classList.remove("state-outro");
    }

    // 7-beat journey pinned sequence
    if (journey && jBeats.length && window.innerWidth > 900 && !reduceMotion) {
      var rect = journey.getBoundingClientRect();
      var span = Math.max(1, journey.offsetHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, -rect.top / span));
      if (jProgBar) jProgBar.style.width = (p * 100).toFixed(1) + "%";
      var idx = Math.min(jBeats.length - 1, Math.floor(p * jBeats.length));
      jBeats.forEach(function (b, i) { b.classList.toggle("active", i === idx); });
      jScenes.forEach(function (s, i) { s.classList.toggle("active", i === idx); });
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Hero initial auto-typing
  var heroTyped = document.getElementById("heroTyped");
  var heroPrompt = '"Meck, connect our Meta ads, county scraper & GoHighLevel CRM — zero leaks."';
  if (heroTyped) {
    var hi = 0;
    (function typeHero() {
      if (hi <= heroPrompt.length) {
        heroTyped.textContent = heroPrompt.slice(0, hi++);
        setTimeout(typeHero, reduceMotion ? 0 : 28);
      }
    })();
  }

  // Hero quick audit form -> scrolls to #contact and pre-populates
  var heroQuickForm = document.getElementById("heroQuickForm");
  if (heroQuickForm) {
    heroQuickForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var emailVal = (document.getElementById("heroEmail") || {}).value || "";
      var contact = document.getElementById("contact");
      var msg = document.getElementById("message");
      if (msg && emailVal) {
        msg.value = "Audit request from: " + emailVal + "\n\nWhat we need help with: ";
      }
      if (contact) contact.scrollIntoView({ behavior: "smooth" });
    });
  }

  // ---- 5. Reveal & Progress Track IntersectionObserver ----
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        if (e.target.hasAttribute("data-progress-track")) {
          var trackEl = e.target.querySelector(".steps, .how-row") || e.target;
          trackEl.style.setProperty("--fill", "1");
        }
        io.unobserve(e.target);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -30px 0px" });
    reveals.forEach(function (el) {
      var d = el.getAttribute("data-delay");
      if (d) el.style.transitionDelay = d + "ms";
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
    document.querySelectorAll("[data-progress-track]").forEach(function (t) {
      var trackEl = t.querySelector(".steps, .how-row") || t;
      trackEl.style.setProperty("--fill", "1");
    });
  }

  // ---- 6. Interactive AI Operator Command Lab (#voice) ----
  var CMDS = {
    ghl: {
      prompt: '"Meck, migrate our Podio & spreadsheet leads into GoHighLevel without dropping active deals."',
      voice: "Migrating to GoHighLevel without breaking your live pipeline. I audit active stages, map clean tag prefixes, test triggers on five records, and cut over with zero lost follow-ups.",
      steps: [
        "Auditing active stages, fields & legacy tags",
        "Designing clean source/status/intent tag taxonomy",
        "Importing historical & active records in batches",
        "Rebuilding workflows, calendars & AI booking bots",
        "Testing edge cases on dummy records first",
        "Live cutover + dead-lead reactivation drip"
      ],
      result: "Full business migrated into one structured GoHighLevel sub-account with zero downtime and active pipelines intact."
    },
    meta: {
      prompt: '"Meck, our Meta leads are expensive and nobody is answering. Fix the funnel."',
      voice: "I diagnose whether the leak is CTR on the creative, friction on the landing page, or weak form intent. Over nine months I managed over twenty-five thousand dollars to pull three hundred plus motivated seller leads under sixty dollars.",
      steps: [
        "Separating CTR, landing page & form friction",
        "Rewriting ad creatives & hooks for seller intent",
        "Aligning form fields & landing page promise",
        "Wiring instant Meta webhook straight to CRM",
        "Setting up comment & DM inbox conversion flow",
        "Tracking cost-per-deal rather than vanity clicks"
      ],
      result: "Proven playbook: $25K+ ad spend managed in 9 months -> 300+ motivated-seller leads at <$60 CPL, ~5x ROAS, 6 closed deals."
    },
    scrape: {
      prompt: '"Meck, automate pulling daily foreclosure leads and skip the ones already listed."',
      voice: "Running the daily n8n foreclosure scraper across four New Jersey counties. Active on-market properties are trashed automatically, and qualified deals are scored and cached.",
      steps: [
        "Pulling daily county foreclosure schedules via n8n",
        "Filtering out active-on-market MLS listings",
        "Checking database to skip duplicate paid valuations",
        "Scoring deals by price-to-value & auction days",
        "Routing ranked leads to the Dialing Workspace",
        "Sending daily alert if any county page changes"
      ],
      result: "Live across Burlington, Camden, Gloucester & Salem counties—sales reps start every morning with ranked, qualified records."
    },
    vibe: {
      prompt: '"Meck, our AI-built CRM lags on every click and burns Supabase/API bandwidth."',
      voice: "Single-prompt AI apps fail when every click refreshes the whole app. I fix global state, eliminate duplicate queries, and harden the backend in safe stages.",
      steps: [
        "Auditing network tab for redundant API calls",
        "Isolating global state from local component renders",
        "Adding query caching & Postgres indexing",
        "Decoupling heavy scrapers from UI requests",
        "Testing concurrent edits & slow-network states",
        "Shipping backend refactor in safe staged phases"
      ],
      result: "Fast, stable production CRM with drastically lower CPU/bandwidth consumption and zero disruption to daily users."
    },
    bot: {
      prompt: '"Meck, build an AI bot in GoHighLevel that qualifies sellers and handles reschedules."',
      voice: "Deploying a structured GoHighLevel seller bot with strict guardrails, natural tone, calendar booking, and two-way appointment reminders.",
      steps: [
        "Writing strict prompt guardrails & seller qualification rules",
        "Connecting GHL custom fields for property timeline",
        "Handling schedule changes & slot negotiation",
        "Booking directly onto acquisition rep calendars",
        "Firing 24-hour and 2-hour confirmation reminders",
        "Alerting reps if a seller goes unconfirmed"
      ],
      result: "Sellers get answered in seconds, qualified naturally, booked onto calendars, and reminded automatically."
    },
    resimpli: {
      prompt: '"Meck, stop sending the same generic REsimpli drip to every type of seller."',
      voice: "Splitting REsimpli drips by scenario. Foreclosure countdown leads get urgent, helpful touches while standard absentee leads follow a long-term nurture track.",
      steps: [
        "Segmenting foreclosure vs. standard motivated leads",
        "Building urgency-matched SMS & ringless sequences",
        "Configuring missed-call auto-text triggers",
        "Adding status-based exit & dead-lead resurrection",
        "Syncing disposition tags with KPI dashboards",
        "Verifying compliance & quiet-hours windows"
      ],
      result: "Higher contact rates and zero awkward messages—every follow-up matches the seller's real situation."
    },
    api: {
      prompt: '"Meck, push qualified leads from our custom CRM into GoHighLevel automatically."',
      voice: "Bridging your custom CRM to GoHighLevel via webhook and API with rate-limit queuing, tag routing, and retry protection.",
      steps: [
        "Mapping custom CRM schema to GHL custom fields",
        "Adding rate-limit buffer & retry queue for bursts",
        "Authenticating GHL API v2 webhook payload",
        "Applying source & intent tags on contact creation",
        "Triggering downstream pipeline & bot workflows",
        "Logging webhook status for full visibility"
      ],
      result: "One click in the custom dialing workspace pushes the qualified seller straight into GoHighLevel with full context."
    },
    ops: {
      prompt: '"Meck, tasks keep sitting in pending and nobody follows up on missed appointments."',
      voice: "Operations fail silently on approval bottlenecks and missing ownership. I replace manual chasing with one-page SOPs, decision rules, and automated exception alerts.",
      steps: [
        "Identifying pending-approval & handoff bottlenecks",
        "Replacing vague goals with daily measurable inputs",
        "Setting 15-minute untouched-lead escalation alerts",
        "Building 1-page SOPs + 3-minute Loom guides",
        "Wiring Power BI / Sheets weekly KPI scorecards",
        "Defining candidate hiring scorecards for ownership"
      ],
      result: "Teams execute without micromanagement, missed leads surface automatically, and owners step out of daily firefighting."
    }
  };

  var voiceEnabled = true;
  var voiceAudioBtn = document.getElementById("voiceAudioBtn");
  var voiceAudioLbl = document.getElementById("voiceAudioLbl");
  var currentAudio = null;

  if (voiceAudioBtn) {
    voiceAudioBtn.addEventListener("click", function () {
      voiceEnabled = !voiceEnabled;
      voiceAudioBtn.setAttribute("aria-pressed", voiceEnabled ? "true" : "false");
      if (voiceAudioLbl) {
        voiceAudioLbl.textContent = voiceEnabled ? "Voice narration: On" : "Voice narration: Off (click to enable)";
      }
      if (!voiceEnabled) {
        stopSpeech();
        if (voiceWave) voiceWave.classList.remove("on");
      } else {
        var actPill = document.querySelector(".cmd-pill.active");
        if (actPill) {
          var k = actPill.getAttribute("data-cmd");
          if (CMDS[k]) speakClip(k, CMDS[k].voice);
        }
      }
    });
  }

  function stopSpeech() {
    if (currentAudio) { currentAudio.pause(); currentAudio = null; }
    if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }

  var VOICE_FILES = {
    ghl: "assets/media/voice-ghl.mp3",
    meta: "assets/media/voice-meta.mp3",
    scrape: "assets/media/voice-scrape.mp3",
    vibe: "assets/media/voice-vibe.mp3",
    bot: "assets/media/voice-bot.mp3",
    resimpli: "assets/media/voice-resimpli.mp3",
    api: "assets/media/voice-api.mp3",
    ops: "assets/media/voice-ops.mp3"
  };
  function speakClip(key, text) {
    if (!voiceEnabled) return;
    stopSpeech();
    if (VOICE_FILES[key]) {
      var audio = new Audio(VOICE_FILES[key]);
      currentAudio = audio;
      if (voiceWave) voiceWave.classList.add("on");
      audio.addEventListener("ended", function () {
        if (currentAudio === audio) currentAudio = null;
        if (voiceWave) voiceWave.classList.remove("on");
      });
      audio.play().catch(function () {});
      return;
    }
    if ("speechSynthesis" in window) {
      var u = new SpeechSynthesisUtterance(text);
      u.rate = 1.03;
      u.pitch = 1.0;
      window.speechSynthesis.speak(u);
    }
  }

  var cmdTimer = null;
  var cmdPromptText = document.getElementById("cmdPromptText");
  var cmdPipe = document.getElementById("cmdPipe");
  var cmdResult = document.getElementById("cmdResult");
  var cmdResultText = document.getElementById("cmdResultText");
  var cmdStatus = document.getElementById("cmdStatus");
  var voiceWave = document.getElementById("voiceWave");

  function runCommand(key, shouldSpeak) {
    var data = CMDS[key];
    if (!data || !cmdPipe) return;
    if (cmdTimer) clearInterval(cmdTimer);
    document.querySelectorAll(".cmd-pill").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-cmd") === key);
    });

    if (cmdResult) cmdResult.classList.remove("show");
    if (cmdStatus) cmdStatus.textContent = "EXECUTING WORKFLOW…";
    if (voiceWave) voiceWave.classList.add("on");
    if (cmdPromptText) cmdPromptText.textContent = data.prompt;
    if (cmdResultText) cmdResultText.textContent = data.result;

    var lis = Array.prototype.slice.call(cmdPipe.querySelectorAll("li"));
    lis.forEach(function (li, i) {
      li.classList.remove("act", "done");
      var dt = li.querySelector(".dt");
      if (dt) dt.textContent = data.steps[i] || "";
    });

    if (shouldSpeak) speakClip(key, data.voice);

    var step = 0;
    lis[0].classList.add("act");
    cmdTimer = setInterval(function () {
      if (step < lis.length) {
        lis[step].classList.remove("act");
        lis[step].classList.add("done");
      }
      step++;
      if (step < lis.length) {
        lis[step].classList.add("act");
      } else {
        clearInterval(cmdTimer);
        if (cmdResult) cmdResult.classList.add("show");
        if (cmdStatus) cmdStatus.textContent = "WORKFLOW DEPLOYED · READY";
        if (voiceWave && (!currentAudio || currentAudio.paused)) voiceWave.classList.remove("on");
      }
    }, reduceMotion ? 60 : 420);
  }

  document.querySelectorAll(".cmd-pill").forEach(function (btn) {
    btn.addEventListener("click", function () {
      runCommand(btn.getAttribute("data-cmd"), true);
    });
  });
  runCommand("ghl", false);

  // ---- 7. Automated Live CRM Walkthrough (#chat-demo) ----
  var walkTimer = null;
  var walkSim = document.getElementById("walkSim");
  var simCursor = document.getElementById("simCursor");
  var simPill = document.getElementById("simPill");
  var simDialBox = document.getElementById("simDialBox");
  var simApiBox = document.getElementById("simApiBox");
  var simBotBox = document.getElementById("simBotBox");
  var walkStepEls = Array.prototype.slice.call(document.querySelectorAll("#walkSteps .walk-step"));
  var walkRows = Array.prototype.slice.call(document.querySelectorAll("[data-wrow]"));

  function runWalkthrough(force) {
    if (!walkSim || (walkTimer && !force)) return;
    if (walkTimer) clearTimeout(walkTimer);

    var scenes = [
      { left: "80px", top: "92px", pill: "Step 1: Pulling 4 NJ counties via n8n…", dial: "Standby…", api: "Waiting for disposition…", bot: "Idle", trash: false, hl: 0 },
      { left: "120px", top: "160px", pill: "Step 2: Active MLS listing auto-trashed", dial: "Filtering queue…", api: "Skipped active listing", bot: "Idle", trash: true, hl: 1 },
      { left: "130px", top: "225px", pill: "Step 3: Qualified deal scored (Auction 19d)", dial: "319 Elm Rd queued", api: "Ratio verified", bot: "Idle", trash: true, hl: 2 },
      { left: "340px", top: "98px", pill: "Step 4: Rep dialing in built-in Workspace", dial: "Connected · 319 Elm Rd (Motivated)", api: "Ready to sync…", bot: "Idle", trash: true, hl: 2 },
      { left: "355px", top: "178px", pill: "Step 5: Pushed to GoHighLevel via API", dial: "Logged disposition: Hot Seller", api: "200 OK · Tag: intent:foreclosure", bot: "Triggered!", trash: true, hl: 2 },
      { left: "355px", top: "256px", pill: "Step 6: GHL bot & calendar reminder live", dial: "Next lead ready", api: "Synced to GHL pipeline", bot: "Appointment booked · Reminders armed", trash: true, hl: 2 }
    ];

    var idx = 0;
    function nextScene() {
      var s = scenes[idx];
      walkStepEls.forEach(function (el, i) {
        el.classList.toggle("active", i === idx);
        el.classList.toggle("done", i < idx);
      });
      walkRows.forEach(function (r, i) {
        r.classList.toggle("hl", i === s.hl);
        if (i === 1) r.classList.toggle("trashed", s.trash);
      });
      if (simCursor) { simCursor.style.left = s.left; simCursor.style.top = s.top; }
      if (simPill) simPill.textContent = s.pill;
      if (simDialBox) simDialBox.innerHTML = "<strong>Active Call Queue</strong><br><span style='color:#cbd5e1'>" + s.dial + "</span>";
      if (simApiBox) simApiBox.innerHTML = "<strong>GoHighLevel Webhook</strong><br><span style='color:#52d391'>" + s.api + "</span>";
      if (simBotBox) simBotBox.innerHTML = "<strong>AI Seller Bot & Calendar</strong><br><span style='color:#93a0ff'>" + s.bot + "</span>";

      idx++;
      if (idx < scenes.length) {
        walkTimer = setTimeout(nextScene, reduceMotion ? 200 : 1450);
      } else {
        walkTimer = null;
      }
    }
    nextScene();
  }

  var replayWalkBtn = document.getElementById("replayWalkBtn");
  if (replayWalkBtn) replayWalkBtn.addEventListener("click", function () { runWalkthrough(true); });
  if (walkSim && "IntersectionObserver" in window) {
    var wIo = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        runWalkthrough(true);
        wIo.disconnect();
      }
    }, { threshold: 0.35 });
    wIo.observe(walkSim);
  } else {
    runWalkthrough(true);
  }

  // ---- 8. Interactive SVG Ecosystem Hub (#ecosystem) ----
  var ECO_DATA = [
    { label: "GoHighLevel", tag: "DOMAIN 01", title: "GoHighLevel & Migrations", desc: "Full business migrations into GHL without breaking active leads or losing history.", items: [["Sub-account & pipeline architecture", "Zero-drop cutover"], ["Tag taxonomy & workflow routing", "Collision-free"], ["Custom-coded funnels & AI bots", "Codex + GHL"]], chips: ["GoHighLevel", "Domains & DNS", "AI Bots", "Custom Funnels"] },
    { label: "Meta Ads", tag: "DOMAIN 02", title: "Meta Lead Generation", desc: "Motivated-seller acquisition engineered from creative hook to CRM booking.", items: [["$25K+ spend managed in 9 months", "300+ seller leads"], ["<$60 CPL · ~5x ROAS · 6 closed deals", "Real estate proof"], ["CTR vs. landing page vs. form audits", "Meta Certified 2024"]], chips: ["Meta Ads Manager", "Copywriting", "Canva", "Inbox Management"] },
    { label: "n8n Scrapers", tag: "DOMAIN 03", title: "n8n & County Scraping", desc: "Automated daily data pipelines pulling and scoring off-market leads.", items: [["4 NJ counties scraped every day", "Live schedule"], ["Active-on-market filtering & scoring", "Deal ratio"], ["Duplicate valuation skip logic", "Budget saved"]], chips: ["n8n", "Zapier", "Valuation APIs", "Webhooks"] },
    { label: "Custom CRMs", tag: "DOMAIN 04", title: "AI-Assisted Custom CRMs", desc: "Purpose-built software when spreadsheets and generic CRMs fall short.", items: [["Auth, role dashboards & lead filters", "Team ready"], ["Integrated built-in dialing workspace", "No tab hopping"], ["Direct API bridge into GoHighLevel", "2-way sync"]], chips: ["Supabase", "Render", "Codex", "REST APIs"] },
    { label: "Backend Ops", tag: "DOMAIN 05", title: "Vibe-Code Hardening", desc: "Turning fragile single-prompt AI prototypes into lean, stable production apps.", items: [["Global state replaces full refreshes", "Instant UI"], ["Eliminate redundant API/DB queries", "Lower bandwidth"], ["Multi-stage production rollouts", "Zero downtime"]], chips: ["Global State", "Postgres", "Query Optimization", "CPU Tuning"] },
    { label: "REsimpli", tag: "DOMAIN 06", title: "REsimpli Drip Systems", desc: "Scenario-matched follow-up engines tailored to lead urgency and status.", items: [["Foreclosure vs. standard seller drips", "Targeted tone"], ["Missed-call & dead-lead resurrection", "Automated"], ["Clean exit rules & pipeline sync", "No spam"]], chips: ["REsimpli", "Podio", "SMS Sequences", "Lead Statuses"] },
    { label: "Dialers & Data", tag: "DOMAIN 07", title: "Outbound Dialing & Lists", desc: "High-speed outbound workflows wired directly to clean qualification queues.", items: [["Cold-calling team & disposition ops", "Daily tracking"], ["List stacking & skip-trace enrichment", "Clean queues"], ["No manual CSV shuffling for callers", "One workspace"]], chips: ["BatchDialer", "ReadyMode", "BatchLeads", "InvestorBase"] },
    { label: "Power BI", tag: "DOMAIN 08", title: "Power BI & KPI Dashboards", desc: "One source of truth connecting ad spend, dialer activity, and closed deals.", items: [["Real-time CPL, contact & show rates", "Executive view"], ["Automated exception & aging-lead flags", "Accountability"], ["Weekly forecast & trend tracking", "Risk control"]], chips: ["Power BI", "Google Sheets", "KPI Tracking", "Attribution"] },
    { label: "SOPs & Team", tag: "DOMAIN 09", title: "Operations & Risk Mitigation", desc: "6+ years eliminating silent operational losses across US teams.", items: [["Clear approval thresholds & ownership", "No bottlenecks"], ["1-page SOPs + short Loom guides", "Actually used"], ["Candidate vetting & ops scorecards", "6+ yrs exp"]], chips: ["SOP Systems", "Team Management", "Hiring Criteria", "Risk Audits"] },
    { label: "AI Bots", tag: "DOMAIN 10", title: "Conversational AI & Booking", desc: "Helpful AI assistants that qualify, book, and confirm without robotic friction.", items: [["Prompted with strict business guardrails", "On-brand"], ["Calendar booking + reschedule handling", "2-way SMS"], ["Dual-side appointment reminders", "Higher show rate"]], chips: ["GHL AI", "Calendar Sync", "Prompt Engineering", "Follow-up"] }
  ];

  var ecoSvg = document.getElementById("ecoSvg");
  var ecoTitle = document.getElementById("ecoTitle");
  var ecoDesc = document.getElementById("ecoDesc");
  var ecoTag = document.getElementById("ecoTag");
  var ecoList = document.getElementById("ecoList");
  var ecoChips = document.getElementById("ecoChips");

  function selectEco(idx) {
    var d = ECO_DATA[idx];
    if (!d) return;
    if (ecoTag) ecoTag.textContent = d.tag;
    if (ecoTitle) ecoTitle.textContent = d.title;
    if (ecoDesc) ecoDesc.textContent = d.desc;
    if (ecoList) {
      ecoList.innerHTML = d.items.map(function (it) {
        return "<li><span>" + it[0] + "</span><span class='mono muted' style='font-size:12px'>" + it[1] + "</span></li>";
      }).join("");
    }
    if (ecoChips) {
      ecoChips.innerHTML = d.chips.map(function (c) { return "<b>" + c + "</b>"; }).join("");
    }
    if (ecoSvg) {
      ecoSvg.querySelectorAll(".node").forEach(function (n, i) { n.classList.toggle("sel", i === idx); });
      ecoSvg.querySelectorAll(".link").forEach(function (l, i) { l.classList.toggle("sel", i === idx); });
    }
  }

  if (ecoSvg) {
    var cx = 320, cy = 230, rx = 232, ry = 172;
    var svgHtml = "<defs></defs>";
    ECO_DATA.forEach(function (d, i) {
      var ang = (-Math.PI / 2) + (i * 2 * Math.PI / ECO_DATA.length);
      var nx = cx + rx * Math.cos(ang);
      var ny = cy + ry * Math.sin(ang);
      var mx = (cx + nx) / 2 + (ny - cy) * 0.14;
      var my = (cy + ny) / 2 - (nx - cx) * 0.14;
      var pid = "ecoPath" + i;
      svgHtml += "<path id='" + pid + "' class='link" + (i === 0 ? " sel" : "") + "' d='M" + nx.toFixed(1) + " " + ny.toFixed(1) + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + cx + " " + cy + "'/>";
      if (!reduceMotion) {
        svgHtml += "<circle class='dot' r='3.5'><animateMotion dur='" + (3.2 + (i % 4) * 0.5) + "s' begin='-" + (i * 0.4) + "s' repeatCount='indefinite'><mpath href='#" + pid + "'/></animateMotion></circle>";
      }
    });
    // Center Hub
    svgHtml += "<circle cx='" + cx + "' cy='" + cy + "' r='44' fill='var(--accent)'/>";
    svgHtml += "<text x='" + cx + "' y='" + (cy + 4) + "' text-anchor='middle' fill='#fff' font-size='13' font-weight='700' font-family='JetBrains Mono,monospace'>MECK.</text>";
    // Outer Pill Nodes (guaranteed fit for all labels)
    var pw = 108, ph = 36;
    ECO_DATA.forEach(function (d, i) {
      var ang = (-Math.PI / 2) + (i * 2 * Math.PI / ECO_DATA.length);
      var nx = cx + rx * Math.cos(ang);
      var ny = cy + ry * Math.sin(ang);
      svgHtml += "<g class='node" + (i === 0 ? " sel" : "") + "' tabindex='0' role='button' aria-label='" + d.label + "' data-eco='" + i + "'>";
      svgHtml += "<rect class='ring' x='" + (nx - pw / 2).toFixed(1) + "' y='" + (ny - ph / 2).toFixed(1) + "' width='" + pw + "' height='" + ph + "' rx='18'/>";
      svgHtml += "<text x='" + nx.toFixed(1) + "' y='" + (ny + 4).toFixed(1) + "'>" + d.label + "</text>";
      svgHtml += "</g>";
    });
    ecoSvg.innerHTML = svgHtml;
    ecoSvg.querySelectorAll(".node").forEach(function (node) {
      var idx = parseInt(node.getAttribute("data-eco"), 10);
      node.addEventListener("click", function () { selectEco(idx); });
      node.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectEco(idx); } });
    });
    selectEco(0);
  }

  // ---- 9. Before / With Meck Diagnostics Tabs (#diagnostics) ----
  var DIAGS = {
    vibe: {
      badTitle: "Single-prompt AI app collapsing under real users",
      badDesc: "Works in a 1-person demo, then freezes or spikes API costs when a real sales team uses it.",
      badList: ["One click triggers full-app re-renders", "10+ duplicate database/API calls per action", "No global state management or query caching", "High CPU & runaway Supabase bandwidth"],
      goodTitle: "Multi-stage production stabilization",
      goodDesc: "Refactored cleanly in controlled stages without taking the team offline.",
      goodList: ["Clean global state isolates UI updates", "Duplicate & uncached API lookups eliminated", "Indexed Postgres queries & lean payloads", "Staged rollout with real load verification"]
    },
    ghl: {
      badTitle: "Botched CRM migration that drops live leads",
      badDesc: "Dumping a CSV into GoHighLevel breaks tags, fires old sequences, and loses lead history.",
      badList: ["Contacts imported without source or stage history", "Colliding tags fire contradictory SMS drips", "Unverified domains & broken form mappings", "Sales reps lose trust and revert to spreadsheets"],
      goodTitle: "Zero-downtime GoHighLevel migration",
      goodDesc: "Data, logic, funnels, bots, and calendars rebuilt as one tested transition.",
      goodList: ["Prefix-based tag taxonomy (source / intent / seq)", "Batch imports tested on dummy records first", "Custom Codex funnels + verified domains & forms", "Dead-lead reactivation drip pays for the switch"]
    },
    meta: {
      badTitle: "Meta campaign blamed for a broken funnel",
      badDesc: "Turning off ads blindly because deals aren't closing—without diagnosing where the drop happens.",
      badList: ["Weak creative hook causes low CTR & high CPM", "Landing page mismatches the ad promise", "Slow/manual follow-up lets hot leads go cold", "Comments & DMs sit unanswered for days"],
      goodTitle: "Full-loop Meta acquisition & diagnostics",
      goodDesc: "Proven across $25K+ spend in 9 months (300+ seller leads, <$60 CPL, ~5x ROAS).",
      goodList: ["Pinpoint CTR vs. landing page vs. form friction", "Scroll-stopping creatives & direct-response copy", "Instant CRM webhook + AI SMS in under 60 seconds", "Active inbox & comment management turning DMs into calls"]
    },
    team: {
      badTitle: "Approval bottlenecks & silent team leaks",
      badDesc: "Founders stuck approving every small task while leads go untouched and appointments no-show.",
      badList: ["Tasks pile up in 'pending' waiting on the owner", "Missed follow-ups with zero accountability alerts", "14-page Google Doc SOPs nobody ever opens", "Hiring based on resumes instead of ownership habits"],
      goodTitle: "Systems, SOPs & exception-only ops",
      goodDesc: "6+ years of real operational pattern-spotting turned into repeatable execution.",
      goodList: ["Clear decision rules eliminate approval queues", "Automated 15-min untouched-lead & no-show alerts", "1-page trigger SOPs + 3-min Loom walkthroughs", "Power BI KPI dashboards showing true bottleneck"]
    }
  };

  function selectDiag(key) {
    var d = DIAGS[key];
    if (!d) return;
    document.querySelectorAll(".acc-tab").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-diag") === key);
    });
    document.getElementById("diagBadTitle").textContent = d.badTitle;
    document.getElementById("diagBadDesc").textContent = d.badDesc;
    document.getElementById("diagBadList").innerHTML = d.badList.map(function (x) { return "<li>" + x + "</li>"; }).join("");
    document.getElementById("diagGoodTitle").textContent = d.goodTitle;
    document.getElementById("diagGoodDesc").textContent = d.goodDesc;
    document.getElementById("diagGoodList").innerHTML = d.goodList.map(function (x) { return "<li>" + x + "</li>"; }).join("");
  }
  document.querySelectorAll(".acc-tab").forEach(function (btn) {
    btn.addEventListener("click", function () { selectDiag(btn.getAttribute("data-diag")); });
  });
  selectDiag("vibe");

  // ---- 10. Case Study Filters (#cases) ----
  function applyCaseFilter(cat) {
    document.querySelectorAll(".cf-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-filter") === cat);
    });
    document.querySelectorAll(".case-card").forEach(function (c) {
      var show = cat === "all" || c.getAttribute("data-cat") === cat;
      c.classList.toggle("hidden", !show);
      if (show) c.classList.add("in");
    });
  }
  document.querySelectorAll(".cf-btn").forEach(function (btn) {
    btn.addEventListener("click", function () { applyCaseFilter(btn.getAttribute("data-filter")); });
  });

  // ---- 11. Cycling Capability Ticker (#ticker) ----
  var tickerWord = document.getElementById("tickerWord");
  var tickerPills = Array.prototype.slice.call(document.querySelectorAll(".cap-pill"));
  var tickerIdx = 0;
  function setTickerWord(idx) {
    if (!tickerWord || !tickerPills.length) return;
    tickerIdx = idx % tickerPills.length;
    var nextText = tickerPills[tickerIdx].getAttribute("data-word");
    tickerPills.forEach(function (p, i) { p.classList.toggle("active", i === tickerIdx); });
    if (reduceMotion) {
      tickerWord.textContent = nextText;
      return;
    }
    tickerWord.classList.add("swap-out");
    setTimeout(function () {
      tickerWord.textContent = nextText;
      tickerWord.classList.remove("swap-out");
      tickerWord.classList.add("swap-in");
      void tickerWord.offsetWidth;
      tickerWord.classList.remove("swap-in");
    }, 220);
  }
  tickerPills.forEach(function (p, i) {
    p.addEventListener("click", function () { setTickerWord(i); });
  });
  if (!reduceMotion && tickerPills.length) {
    setInterval(function () { setTickerWord(tickerIdx + 1); }, 2800);
  }

  // ---- 12. Film Showcase (#film) ----
  var filmBox = document.getElementById("filmBox");
  var filmVideo = document.getElementById("filmVideo");
  var filmPoster = document.getElementById("filmPoster");
  var filmPlayBtn = document.getElementById("filmPlayBtn");
  var filmBar = document.getElementById("filmBar");
  var filmProgress = document.getElementById("filmProgress");
  var filmTime = document.getElementById("filmTime");
  if (filmVideo && filmPlayBtn) {
    if (filmBox) filmBox.classList.add("has-video");
    function startFilm() {
      if (filmPoster) filmPoster.style.display = "none";
      if (filmBar) filmBar.style.display = "none";
      filmVideo.play();
    }
    filmPlayBtn.addEventListener("click", startFilm);
    if (filmPoster) {
      filmPoster.addEventListener("click", function (ev) {
        if (ev.target !== filmPlayBtn && !filmPlayBtn.contains(ev.target)) startFilm();
      });
    }
    filmVideo.addEventListener("timeupdate", function () {
      if (!filmVideo.duration) return;
      if (filmProgress) filmProgress.style.width = ((filmVideo.currentTime / filmVideo.duration) * 100).toFixed(1) + "%";
      if (filmTime) {
        var cur = Math.floor(filmVideo.currentTime);
        var tot = Math.round(filmVideo.duration);
        filmTime.textContent = "0:" + (cur < 10 ? "0" : "") + cur + " / 0:" + (tot < 10 ? "0" : "") + tot;
      }
    });
  }

  // ---- 13. Contact Brief Form ----
  var form = document.getElementById("brief");
  if (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var f = new FormData(form);
      var leaks = f.getAll("leak").join(", ") || "Not sure yet";
      var body =
        "Name: " + (f.get("name") || "") + "\n" +
        "Company: " + (f.get("business") || "") + "\n" +
        "Current Stack/Site: " + (f.get("site") || "") + "\n" +
        "Leaks: " + leaks + "\n\n" +
        (f.get("message") || "");
      var subject = "Growth Ops / AI System Inquiry: " + (f.get("business") || f.get("name") || "New Project");
      var note = document.getElementById("form-note");
      if (!isSet(S.email)) {
        if (note) note.textContent = "Email link isn't set in config.js yet—add your email in assets/js/config.js or share your brief directly on LinkedIn / booking link.";
        return;
      }
      window.location.href = "mailto:" + S.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      if (note) note.textContent = "Opening your email app with the system brief filled in…";
    });
  }

  var yEl = document.getElementById("year");
  if (yEl) yEl.textContent = new Date().getFullYear();
})();

