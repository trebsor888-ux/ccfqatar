// Standalone public website script — plain JS port of the useEffect logic in
// frontend/src/pages/Welcome.tsx (main SGMQ-Connect app). Kept behavior-identical on purpose;
// if you change the animation/carousel logic there, mirror the change here too.

// ---- ONE constant to update once the real subdomain exists ----
// Used only for the Dgroup sign-up form's API calls (the site no longer links into the system).
// Today (no domain yet): the SGMQ-Connect system's Render URL.
// Later, once ccfqatar.org + sgmq-connect.ccfqatar.org are set up, change this to
// "https://sgmq-connect.ccfqatar.org" and nothing else in this file needs to change.
const SGMQ_APP_URL = "https://sgmq-connect.onrender.com";

document.addEventListener("DOMContentLoaded", function () {
  // The SGM logo (#loginLink) used to be a plain link to SGMQ_APP_URL + "/login". Since Oct 2026
  // leaders agreed to keep the system out of public view, so it's only reachable through the
  // staff tap pattern + question below.
  // Every "Join a Dgroup" button points to the GET IN TOUCH WITH US form in the home page's
  // contact section, not the system's /join page. Leaders agreed (Oct 2026) to keep SGMQ-Connect
  // out of public view for now, so the public site no longer links into it for registration.
  // On index.html the form is on the same page; on any other page (dgroup.html) it's a hop back.
  var contactHref = document.getElementById("wlc-join-form") ? "#wlc-join-form" : "index.html#wlc-join-form";
  document.querySelectorAll(".join-link").forEach(function (el) {
    el.href = contactHref;
    el.removeAttribute("target");
  });

  // Staff-only way into SGMQ-Connect (Oct 2026): tap the SGM logo 5 times within 3 seconds and a
  // popup asks the staff question. Only the right answer goes on to the system's login page
  // (where the normal email + password is still required). The question and answer live in the
  // system (Settings > Secret Access, where admins change them and see every attempt), so this
  // file holds neither: it asks /api/secret-access for the question and has the server check
  // the answer.
  (function () {
    var logo = document.getElementById("loginLink");
    if (!logo) return;
    var TAPS = 5, WINDOW_MS = 3000;
    var ACCESS_API = SGMQ_APP_URL + "/api/secret-access";
    var FAIL_MSG = "Classified Resource: Authentication Failed";
    var DOWN_MSG = "Classified Resource: Service unavailable. Try again shortly.";
    // { enabled, question } from the system. enabled:false = Secret Access switched off in
    // Settings (system opened to all members): the taps then go straight to the login page.
    var accessInfo = null, questionReq = null;

    function fetchWithTimeout(url, opts, ms) {
      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, ms) : null;
      opts = opts || {};
      if (ctrl) opts.signal = ctrl.signal;
      return fetch(url, opts).finally(function () { if (timer) clearTimeout(timer); });
    }

    // Asked for on the FIRST tap, so the sleeping Render server is already waking up while the
    // remaining taps happen. A failed request is forgotten so the next popup tries again.
    function loadQuestion() {
      if (accessInfo) return Promise.resolve(accessInfo);
      if (!questionReq) {
        questionReq = fetchWithTimeout(ACCESS_API + "/question", {}, 75000)
          .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
          .then(function (d) { accessInfo = { enabled: d.enabled !== false, question: d.question }; return accessInfo; })
          .catch(function (err) { questionReq = null; throw err; });
      }
      return questionReq;
    }

    var css = document.createElement("style");
    css.textContent =
      "#loginLink { cursor:default; touch-action:manipulation; -webkit-user-select:none; user-select:none; -webkit-tap-highlight-color:transparent; }" +
      "#loginLink img { pointer-events:none; -webkit-user-drag:none; }" +
      ".wlc-sa-backdrop { position:fixed; inset:0; z-index:9999; display:flex; align-items:center; justify-content:center; padding:16px; background:rgba(3,8,11,.72); -webkit-backdrop-filter:blur(8px); backdrop-filter:blur(8px); opacity:0; transition:opacity .25s ease; }" +
      ".wlc-sa-backdrop.show { opacity:1; }" +
      ".wlc-sa-card { position:relative; width:100%; max-width:360px; padding:28px 24px 22px; border-radius:16px; background:rgba(14,26,31,.92); border:1px solid rgba(93,202,165,.28); box-shadow:0 20px 60px rgba(0,0,0,.55); color:#fff; text-align:center; transform:translateY(12px) scale(.97); transition:transform .25s ease; }" +
      ".wlc-sa-backdrop.show .wlc-sa-card { transform:none; }" +
      ".wlc-sa-card.shake { animation:wlcSaShake .4s; }" +
      "@keyframes wlcSaShake { 0%,100%{transform:none} 20%,60%{transform:translateX(-8px)} 40%,80%{transform:translateX(8px)} }" +
      ".wlc-sa-close { position:absolute; top:10px; right:12px; border:none; background:none; color:rgba(255,255,255,.5); font-size:22px; line-height:1; cursor:pointer; padding:4px; }" +
      ".wlc-sa-close:hover { color:#fff; }" +
      ".wlc-sa-logo { height:30px; width:auto; margin:0 auto 14px; display:block; }" +
      ".wlc-sa-q { margin:0 0 16px; font-size:1.25rem; font-weight:700; letter-spacing:.02em; }" +
      ".wlc-sa-q.loading { font-size:.95rem; font-weight:600; color:rgba(255,255,255,.6); }" +
      ".wlc-sa-input:disabled { opacity:.5; }" +
      ".wlc-sa-input { width:100%; box-sizing:border-box; padding:.7rem .85rem; border-radius:10px; border:1px solid rgba(255,255,255,.18); background:rgba(255,255,255,.06); color:#fff; font-size:1rem; font-family:inherit; text-align:center; outline:none; transition:border-color .2s; }" +
      ".wlc-sa-input:focus { border-color:#2FBF71; }" +
      ".wlc-sa-input.bad { border-color:#F87171; }" +
      ".wlc-sa-btn { width:100%; margin-top:12px; padding:.7rem; border:none; border-radius:10px; background:#2FBF71; color:#06140D; font-size:.95rem; font-weight:700; font-family:inherit; cursor:pointer; transition:filter .2s; }" +
      ".wlc-sa-btn:hover { filter:brightness(1.1); }" +
      ".wlc-sa-btn:disabled { opacity:.6; cursor:default; }" +
      ".wlc-sa-msg { min-height:1.2em; margin:12px 0 0; font-size:.82rem; font-weight:600; color:#F87171; }" +
      ".wlc-sa-msg.ok { color:#5DCAA5; }";
    document.head.appendChild(css);

    var taps = [];
    logo.addEventListener("click", function () {
      var now = Date.now();
      taps = taps.filter(function (t) { return now - t < WINDOW_MS; });
      taps.push(now);
      if (taps.length === 1) loadQuestion().catch(function () {});
      if (taps.length >= TAPS) { taps = []; openPopup(); }
    });

    function openPopup() {
      if (document.querySelector(".wlc-sa-backdrop")) return;
      var logoSrc = logo.querySelector("img") ? logo.querySelector("img").getAttribute("src") : "";
      var backdrop = document.createElement("div");
      backdrop.className = "wlc-sa-backdrop";
      backdrop.innerHTML =
        '<form class="wlc-sa-card" role="dialog" aria-modal="true" aria-labelledby="wlcSaQ" autocomplete="off">' +
          '<button type="button" class="wlc-sa-close" aria-label="Close">&times;</button>' +
          (logoSrc ? '<img class="wlc-sa-logo" src="' + logoSrc + '" alt="" />' : "") +
          '<h4 class="wlc-sa-q loading" id="wlcSaQ">Connecting securely…</h4>' +
          '<input class="wlc-sa-input" type="text" maxlength="60" autocapitalize="off" spellcheck="false" aria-label="Your answer" disabled />' +
          '<button type="submit" class="wlc-sa-btn" disabled>Enter</button>' +
          '<p class="wlc-sa-msg" role="alert"></p>' +
        "</form>";
      document.body.appendChild(backdrop);
      var card = backdrop.querySelector(".wlc-sa-card");
      var input = backdrop.querySelector(".wlc-sa-input");
      var btn = backdrop.querySelector(".wlc-sa-btn");
      var msg = backdrop.querySelector(".wlc-sa-msg");
      var qEl = backdrop.querySelector(".wlc-sa-q");
      requestAnimationFrame(function () { backdrop.classList.add("show"); });

      loadQuestion().then(function (info) {
        if (!info.enabled) {
          qEl.textContent = "Opening the login page…";
          window.location.href = SGMQ_APP_URL + "/login";
          return;
        }
        qEl.textContent = info.question;
        qEl.classList.remove("loading");
        input.disabled = false;
        btn.disabled = false;
        input.focus();
      }, function () {
        qEl.textContent = "Unavailable";
        msg.textContent = DOWN_MSG;
      });

      function close() {
        backdrop.classList.remove("show");
        document.removeEventListener("keydown", onKey);
        setTimeout(function () { backdrop.remove(); }, 250);
      }
      function onKey(e) { if (e.key === "Escape") close(); }
      document.addEventListener("keydown", onKey);
      backdrop.querySelector(".wlc-sa-close").addEventListener("click", close);
      backdrop.addEventListener("click", function (e) { if (e.target === backdrop) close(); });
      input.addEventListener("input", function () { input.classList.remove("bad"); msg.textContent = ""; msg.classList.remove("ok"); });

      function fail(text) {
        msg.textContent = typeof text === "string" ? text : FAIL_MSG;
        input.classList.add("bad");
        input.value = "";
        card.classList.remove("shake");
        void card.offsetWidth;
        card.classList.add("shake");
        btn.disabled = false;
        input.focus();
      }

      card.addEventListener("submit", function (e) {
        e.preventDefault();
        if (btn.disabled) return;
        if (!input.value.trim()) { fail(); return; }
        btn.disabled = true;
        msg.classList.remove("ok");
        msg.textContent = "";
        fetchWithTimeout(ACCESS_API + "/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answer: input.value })
        }, 75000)
          .then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (d) { return { status: r.status, data: d }; });
          })
          .then(function (res) {
            if (res.status === 200 && res.data.ok && res.data.ticket) {
              msg.classList.add("ok");
              msg.textContent = "Welcome. Opening the login page…";
              setTimeout(function () {
                window.location.href = SGMQ_APP_URL + "/login?sa=" + encodeURIComponent(res.data.ticket);
              }, 700);
            } else if (res.status === 200) {
              fail();
            } else {
              fail(res.data.error || DOWN_MSG);
            }
          }, function () { fail(DOWN_MSG); });
      });
    }
  })();

  const nav = document.getElementById("wlcNav");

  // Nav scroll-to-glass toggle: this must work on EVERY page that shares this nav bar
  // (index.html's multi-slide hero AND dgroup.html's full-screen video hero), so it lives
  // here unconditionally rather than gated behind hero-slide-specific elements below.
  if (nav) {
    var onScroll = function () {
      const y = window.scrollY || window.pageYOffset;
      if (y > 40) nav.classList.add("scrolled");
      else nav.classList.remove("scrolled");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Home-page-only hero parallax (multi-slide hero with text/logo panels) - not present on
  // dgroup.html's full-screen video hero, so this whole block is skipped there.
  const heroSection = document.querySelector(".wlc-hero");
  const heroMedia = document.getElementById("heroMedia");
  if (nav && heroSection && heroMedia) {
    const heroHeight = heroSection.offsetHeight || window.innerHeight;
    const heroPanels = Array.from(heroSection.querySelectorAll(".wlc-hero-panel"));

    var onHeroScroll = function () {
      const y = window.scrollY || window.pageYOffset;
      const progress = Math.min(y / (heroHeight * 0.9), 1);
      const translate = progress * 60;
      const opacity = 1 - progress;
      heroMedia.style.transform = "translateY(" + translate + "px)";
      heroMedia.style.opacity = String(opacity);
      heroPanels.forEach(function (p) {
        p.style.opacity = String(opacity);
        p.style.transform = "translateY(" + (translate * 0.6) + "px)";
      });
    };
    window.addEventListener("scroll", onHeroScroll, { passive: true });
    onHeroScroll();

    // Clear space below the fixed nav for the hero panels' text/logo, using the nav's *actual*
    // rendered height rather than a guessed percentage - it stays a single row on every screen
    // size now (mobile uses the hamburger overlay below instead of wrapping), but measuring
    // instead of hardcoding keeps this correct even if the nav's height ever changes. See
    // --nav-h usage on .wlc-hero-panel / .wlc-hero-logo3 in index.html's <style>.
    var updateNavHeight = function () {
      heroSection.style.setProperty("--nav-h", nav.getBoundingClientRect().height + "px");
    };
    updateNavHeight();
    var navResizeObs = new ResizeObserver(updateNavHeight);
    navResizeObs.observe(nav);

    let heroSlideIndex = 0;
    const heroSlides = heroMedia.querySelectorAll(".wlc-hero-slide");

    function activateHeroSlide(index) {
      heroPanels.forEach(function (p, i) {
        p.classList.remove("active");
        if (i === index) {
          void p.offsetWidth; // force reflow so the reveal animation restarts every cycle
          p.classList.add("active");
        }
      });
    }
    activateHeroSlide(heroSlideIndex);

    if (heroSlides.length > 1) {
      setInterval(function () {
        heroSlides[heroSlideIndex].classList.remove("active");
        heroSlideIndex = (heroSlideIndex + 1) % heroSlides.length;
        heroSlides[heroSlideIndex].classList.add("active");
        activateHeroSlide(heroSlideIndex);
      }, 6000);
    }
  }

  // Home hero right-side rolling list (Magnific-style). Every 2.4s the list moves up one row;
  // the arrow points at the middle row, and rows further from it fade out. The rows are drawn
  // three times so the roll can loop forever: once it reaches the third copy it snaps back to
  // the same row in the middle copy with no animation, which looks seamless. Pauses on hover,
  // stays still for people who ask for reduced motion, and hides while the centred
  // "Looking for a DGROUP?" logo slide is showing so the two never overlap.
  (function () {
    var list = document.querySelector(".wlc-hero-list");
    var arrow = document.querySelector(".wlc-hero-arrow");
    if (!list || !arrow) return;
    var track = list.querySelector(".wlc-hero-list-track");
    var base = Array.from(track.children);
    var n = base.length;
    [0, 1].forEach(function () { base.forEach(function (a) { var c = a.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c); }); });
    var rows = Array.from(track.children);
    var idx = n; // start in the middle copy
    var rowH = function () { return rows[0].getBoundingClientRect().height; };

    function paint(animate) {
      track.style.transition = animate ? "" : "none";
      // middle of the 7-row window is row 3 (0-based)
      track.style.transform = "translateY(" + (-(idx - 3) * rowH()) + "px)";
      rows.forEach(function (a, i) {
        var d = Math.abs(i - idx);
        a.classList.toggle("on", d === 0);
        a.classList.toggle("near1", d === 1);
        a.classList.toggle("near2", d === 2);
        a.tabIndex = (i >= n && i < 2 * n) ? 0 : -1; // keyboard reaches each row once
      });
      if (!animate) { void track.offsetWidth; track.style.transition = ""; }
    }
    function sizeArrow() {
      list.style.width = "";
      var w = Math.max.apply(null, base.map(function (a) { return a.scrollWidth; }));
      list.style.width = w + "px";
      arrow.style.setProperty("--listw", w + "px");
    }
    function step() {
      idx++;
      paint(true);
      if (idx >= 2 * n) setTimeout(function () { idx -= n; paint(false); }, 850);
    }
    sizeArrow(); paint(false);
    window.addEventListener("resize", function () { sizeArrow(); paint(false); });

    var paused = false;
    list.addEventListener("mouseenter", function () { paused = true; });
    list.addEventListener("mouseleave", function () { paused = false; });
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still) setInterval(function () { if (!paused && !document.hidden) step(); }, 2400);

    var logoPanel = document.querySelector(".wlc-hero-panel-3");
    if (logoPanel) {
      var syncDim = function () {
        var on = logoPanel.classList.contains("active");
        list.classList.toggle("dim", on);
        arrow.classList.toggle("dim", on);
      };
      new MutationObserver(syncDim).observe(logoPanel, { attributes: true, attributeFilter: ["class"] });
      syncDim();
    }
  })();

  // Background music bar (bottom-right). Off by default: "Play music" turns into a slim bar
  // with play/pause, a timeline you can drag, the time, and X (stops and closes it). The song
  // loops and keeps playing while visitors scroll. Nothing downloads until the button is
  // pressed. To change the song: put the MP3 in assets/music/ and change data-src on #wlcMusic
  // in index.html.
  (function () {
    var box = document.getElementById("wlcMusic");
    if (!box) return;
    var audio = box.querySelector("audio");
    var openBtn = box.querySelector(".wlc-music-btn");
    var pp = box.querySelector(".wlc-music-pp");
    var seek = box.querySelector(".wlc-music-seek");
    var time = box.querySelector(".wlc-music-time");
    var closeBtn = box.querySelector(".wlc-music-close");
    var dragging = false;

    var fmt = function (s) {
      if (!isFinite(s) || s < 0) s = 0;
      var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = Math.floor(s % 60);
      var mm = h ? (m < 10 ? "0" : "") + m : String(m);
      return (h ? h + ":" : "") + mm + ":" + (r < 10 ? "0" : "") + r;
    };
    var paint = function () {
      var d = audio.duration, c = audio.currentTime;
      if (!dragging && isFinite(d) && d > 0) seek.value = String(Math.round(c / d * 1000));
      seek.style.setProperty("--p", (seek.value / 10) + "%");
      time.textContent = fmt(dragging && isFinite(d) ? seek.value / 1000 * d : c) + " / " + fmt(d);
    };
    var setPlaying = function (on) {
      box.classList.toggle("playing", on);
      pp.setAttribute("aria-label", on ? "Pause music" : "Play music");
    };
    var start = function () {
      if (!audio.getAttribute("src")) audio.src = box.getAttribute("data-src");
      var p = audio.play();
      if (p && p.catch) p.catch(function () { setPlaying(false); time.textContent = "Music unavailable"; });
    };

    // Auto-play (Dec 2026, Ross): the bar shows when the page opens and we try to start the
    // music. Most browsers block sound until the visitor interacts, so if that's refused the
    // music starts on their first click/tap/key press anywhere on the page instead (scrolling
    // doesn't count - browsers don't allow sound on scroll). Pause or X is remembered on that
    // device (localStorage "wlcMusicOff"), so the music won't auto-start on later visits until
    // they press play again.
    var OFF_KEY = "wlcMusicOff";
    var remember = function (off) {
      try { if (off) localStorage.setItem(OFF_KEY, "1"); else localStorage.removeItem(OFF_KEY); } catch (e) {}
    };
    var wasTurnedOff = function () {
      try { return localStorage.getItem(OFF_KEY) === "1"; } catch (e) { return false; }
    };
    var armed = false;
    var onFirstAction = function (e) {
      disarm();
      if (box.contains(e.target)) return; // they're using the bar itself - let that button decide
      if (box.classList.contains("open") && audio.paused) start();
    };
    var arm = function () {
      if (armed) return;
      armed = true;
      ["click", "touchend", "keydown"].forEach(function (t) { document.addEventListener(t, onFirstAction, true); });
    };
    var disarm = function () {
      if (!armed) return;
      armed = false;
      ["click", "touchend", "keydown"].forEach(function (t) { document.removeEventListener(t, onFirstAction, true); });
    };

    openBtn.addEventListener("click", function () {
      box.classList.add("open");
      remember(false);
      start();
      pp.focus({ preventScroll: true });
    });
    pp.addEventListener("click", function () {
      disarm();
      if (audio.paused) { remember(false); start(); } else { audio.pause(); remember(true); }
    });
    closeBtn.addEventListener("click", function () {
      disarm();
      remember(true);
      audio.pause();
      audio.currentTime = 0;
      box.classList.remove("open");
      paint();
      openBtn.focus({ preventScroll: true });
    });

    if (!wasTurnedOff()) {
      box.classList.add("open");
      audio.preload = "metadata"; // just enough to show 0:00 / 2:16
      audio.src = box.getAttribute("data-src");
      var p = audio.play();
      if (p && p.catch) p.catch(function () { setPlaying(false); arm(); });
    }
    seek.addEventListener("input", function () { dragging = true; paint(); });
    seek.addEventListener("change", function () {
      if (isFinite(audio.duration)) audio.currentTime = seek.value / 1000 * audio.duration;
      dragging = false; paint();
    });
    // Soft loop: fade in over the first 1.5s and out over the last 3s of each pass, so the jump
    // from the end back to the start isn't abrupt. (iPhones ignore volume changes from web
    // pages, so there it simply loops.)
    var fadeId = 0;
    var fade = function () {
      var d = audio.duration, c = audio.currentTime;
      if (isFinite(d) && d > 6) audio.volume = Math.max(0, Math.min(1, c / 1.5, (d - c) / 3));
      fadeId = requestAnimationFrame(fade);
    };
    audio.addEventListener("play", function () { setPlaying(true); cancelAnimationFrame(fadeId); fade(); });
    audio.addEventListener("pause", function () { setPlaying(false); cancelAnimationFrame(fadeId); });
    audio.addEventListener("timeupdate", paint);
    audio.addEventListener("loadedmetadata", paint);
  })();

  // Apple-style full-screen mobile/tablet menu (<=900px): hamburger toggles a full-screen
  // overlay nav, replacing the old approach of letting .wlc-nav-links wrap onto 2-3 rows
  // inline in the nav bar (which ate a lot of vertical space and was the root cause of an
  // earlier hero/nav overlap bug). Locks body scroll while open.
  var burger = document.getElementById("wlcBurger");
  var mobileMenu = document.getElementById("wlcMobileMenu");
  var mobileClose = document.getElementById("wlcMobileClose");
  function closeMobileMenu() {
    if (burger) { burger.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
    if (mobileMenu) mobileMenu.classList.remove("open");
    document.body.style.overflow = "";
  }
  function openMobileMenu() {
    if (burger) { burger.classList.add("open"); burger.setAttribute("aria-expanded", "true"); }
    if (mobileMenu) mobileMenu.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function toggleMobileMenu() {
    if (mobileMenu && mobileMenu.classList.contains("open")) closeMobileMenu();
    else openMobileMenu();
  }
  if (burger) burger.addEventListener("click", toggleMobileMenu);
  if (mobileClose) mobileClose.addEventListener("click", closeMobileMenu);
  if (mobileMenu) mobileMenu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeMobileMenu); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMobileMenu(); });

  // Apple-style disclosure rows inside the mobile overlay (ABOUT/MINISTRIES): tapping the
  // chevron expands a submenu with the same sub-link the desktop mega dropdown shows for that
  // tab, accordion-style (opening one closes any other that was open) - matches apple.com's
  // mobile nav pattern, since hover-based dropdowns don't work on touch.
  var mobileChevrons = mobileMenu ? Array.from(mobileMenu.querySelectorAll(".wlc-mobile-chevron")) : [];
  mobileChevrons.forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var key = btn.getAttribute("data-toggle");
      var submenu = mobileMenu.querySelector('.wlc-mobile-submenu[data-submenu="' + key + '"]');
      var willOpen = !(submenu && submenu.classList.contains("open"));
      mobileMenu.querySelectorAll(".wlc-mobile-submenu.open").forEach(function (el) { el.classList.remove("open"); });
      mobileChevrons.forEach(function (c) { c.classList.remove("open"); c.setAttribute("aria-expanded", "false"); });
      if (willOpen) {
        if (submenu) submenu.classList.add("open");
        btn.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // Dropdown (desktop/tablet hover, >900px): one shared panel whose content swaps per tab via
  // data-active (see .wlc-mega-content CSS). Position is re-centered under whichever tab is
  // currently hovered (activeItem) - was previously a full-width bar flush under the whole nav;
  // floats as a small card centered under that specific tab instead, clamped so it never runs
  // off either edge of the viewport.
  const megaPanel = document.getElementById("wlcMegaPanel");
  if (megaPanel) {
    let megaCloseTimer;
    let megaActiveItem = null;
    const positionMega = function () {
      megaPanel.style.top = nav.getBoundingClientRect().bottom + "px";
      if (!megaActiveItem) return;
      var itemRect = megaActiveItem.getBoundingClientRect();
      var panelWidth = megaPanel.getBoundingClientRect().width;
      var margin = 16;
      var centered = itemRect.left + itemRect.width / 2 - panelWidth / 2;
      var clamped = Math.max(margin, Math.min(centered, window.innerWidth - panelWidth - margin));
      megaPanel.style.left = clamped + "px";
    };
    const closeMegaDelayed = function () {
      clearTimeout(megaCloseTimer);
      megaCloseTimer = setTimeout(function () { megaPanel.classList.remove("open"); }, 200);
    };
    document.querySelectorAll(".wlc-nav-item[data-dropdown]").forEach(function (item) {
      var key = item.getAttribute("data-dropdown") || "";
      var openMega = function () {
        clearTimeout(megaCloseTimer);
        megaActiveItem = item;
        megaPanel.dataset.active = key;
        // data-active swap can change the panel's rendered width - measure/position on the next
        // frame so the width used for centering reflects the content that's about to show.
        requestAnimationFrame(positionMega);
        megaPanel.classList.add("open");
      };
      item.addEventListener("mouseenter", openMega);
      item.addEventListener("mouseleave", closeMegaDelayed);
    });
    megaPanel.addEventListener("mouseenter", function () { clearTimeout(megaCloseTimer); });
    megaPanel.addEventListener("mouseleave", closeMegaDelayed);
    window.addEventListener("scroll", function () { if (megaPanel.classList.contains("open")) positionMega(); }, { passive: true });
    window.addEventListener("resize", function () { if (megaPanel.classList.contains("open")) positionMega(); });
  }

  const revealEls = document.querySelectorAll(".wlc-fullbleed, .wlc-reveal, #wlc-contact");
  const revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add("in-view"); });
  }, { threshold: 0.15 });
  revealEls.forEach(function (el) { revealObs.observe(el); });

  const navLinks = document.querySelectorAll(".wlc-nav-links a, .wlc-mobile-menu a");
  const secIds = ["wlc-home", "wlc-about", "wlc-service", "wlc-resources", "wlc-events", "wlc-ministries", "wlc-contact"];
  const secEls = secIds.map(function (id) { return document.getElementById(id); });
  const navObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        navLinks.forEach(function (a) { a.classList.remove("active"); });
        const matches = document.querySelectorAll('.wlc-nav-links a[data-sec="' + e.target.id + '"], .wlc-mobile-menu a[data-sec="' + e.target.id + '"]');
        matches.forEach(function (m) { m.classList.add("active"); });
      }
    });
  }, { threshold: 0.5 });
  secEls.forEach(function (el) { if (el) navObs.observe(el); });

  // One small interval-driven carousel per photo section (Resources/About/Service/Events).
  // Dec 2026: Service now has 3 slides, so it slides too.
  function startCarousel(containerId, ms) {
    const container = document.getElementById(containerId);
    const slides = container ? container.querySelectorAll(".wlc-slide") : null;
    if (!slides || slides.length < 2) return;
    let idx = 0;
    setInterval(function () {
      slides[idx].classList.remove("active");
      idx = (idx + 1) % slides.length;
      slides[idx].classList.add("active");
    }, ms);
  }
  startCarousel("wlc-resources", 4500);
  startCarousel("wlc-about", 4500);
  startCarousel("wlc-service", 4500);
  startCarousel("wlc-events", 4500);

  // GET IN TOUCH WITH US = Dgroup sign-up (Oct 2026). Posts to SGMQ-Connect, which saves the
  // person as Pending for an admin to complete and a coordinator to contact on WhatsApp. The
  // system's CORS allows this site's origin on this one endpoint only.
  const joinForm = document.getElementById("wlcJoinForm");
  if (joinForm) {
    const SIGNUP_URL = SGMQ_APP_URL + "/api/people/website-signup";
    const formBox = document.getElementById("wlc-join-form");
    const success = document.getElementById("wlcJoinSuccess");
    const statusEl = document.getElementById("wlcJoinStatus");
    const submitBtn = joinForm.querySelector(".wlc-footer-submit");
    const byId = function (id) { return document.getElementById(id); };

    // Render's free tier sleeps the system after ~15 idle minutes and takes 30-60s to wake.
    // Ping it once as soon as a visitor heads for the form, so it's awake by the time they submit.
    var warmed = false;
    const warmUp = function () {
      if (warmed) return;
      warmed = true;
      fetch(SIGNUP_URL, { method: "GET" }).catch(function () {});
    };
    joinForm.addEventListener("focusin", warmUp);
    document.querySelectorAll(".join-link").forEach(function (el) { el.addEventListener("click", warmUp); });
    if ("IntersectionObserver" in window && formBox) {
      const warmObs = new IntersectionObserver(function (entries) {
        if (entries.some(function (en) { return en.isIntersecting; })) { warmUp(); warmObs.disconnect(); }
      }, { rootMargin: "300px" });
      warmObs.observe(formBox);
    }

    // Same-page join buttons: after the smooth scroll, flash the form box and put the cursor in
    // First Name so the visitor can start typing straight away.
    const highlightForm = function () {
      if (!formBox) return;
      formBox.classList.remove("wlc-formbox-flash"); void formBox.offsetWidth; formBox.classList.add("wlc-formbox-flash");
      setTimeout(function () { const f = byId("wlcFirst"); if (f && joinForm.style.display !== "none") f.focus({ preventScroll: true }); }, 700);
    };
    document.querySelectorAll('.join-link[href="#wlc-join-form"]').forEach(function (el) { el.addEventListener("click", highlightForm); });
    if (location.hash === "#wlc-join-form") setTimeout(highlightForm, 400); // arrived from dgroup.html

    const clearError = function (e) { const f = e.target.closest(".wlc-footer-field"); if (f) f.classList.remove("has-error"); };
    joinForm.addEventListener("input", clearError);
    joinForm.addEventListener("change", clearError);

    const validate = function () {
      var ok = true;
      const check = function (id, good) {
        byId(id).closest(".wlc-footer-field").classList.toggle("has-error", !good);
        if (!good) ok = false;
      };
      const phone = byId("wlcPhone").value.trim();
      const digits = phone.replace(/\D/g, "").length;
      check("wlcFirst", byId("wlcFirst").value.trim().length > 0);
      check("wlcLast", byId("wlcLast").value.trim().length > 0);
      check("wlcEmail", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(byId("wlcEmail").value.trim()));
      check("wlcPhone", /^[+\d\s()-]+$/.test(phone) && digits >= 8 && digits <= 15);
      check("wlcGender", !!byId("wlcGender").value);
      check("wlcCivil", !!byId("wlcCivil").value);
      return ok;
    };

    const showStatus = function (msg) { statusEl.textContent = msg; statusEl.classList.toggle("show", !!msg); };
    const UNREACHABLE = "Sorry, we couldn't send your details right now. Please try again in a minute, or email communication@ccfqatar.org.";

    joinForm.addEventListener("submit", function (e) {
      e.preventDefault();
      showStatus("");
      if (!validate()) {
        const bad = joinForm.querySelector(".has-error input, .has-error select");
        if (bad) bad.focus();
        return;
      }
      const payload = {
        first_name: byId("wlcFirst").value.trim(),
        last_name: byId("wlcLast").value.trim(),
        email: byId("wlcEmail").value.trim(),
        phone: byId("wlcPhone").value.trim(),
        gender: byId("wlcGender").value,
        civil_status: byId("wlcCivil").value,
        website: joinForm.elements.website.value,
      };
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
      // If the server was asleep despite the warm-up, the first request can take up to a minute.
      const slowTimer = setTimeout(function () { submitBtn.textContent = "Still sending… please wait"; }, 6000);
      const controller = "AbortController" in window ? new AbortController() : null;
      const abortTimer = controller ? setTimeout(function () { controller.abort(); }, 75000) : null;
      const done = function () {
        clearTimeout(slowTimer); if (abortTimer) clearTimeout(abortTimer);
        submitBtn.disabled = false; submitBtn.textContent = "Submit Request";
      };

      fetch(SIGNUP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined,
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) { return { res: res, data: data }; });
        })
        .then(function (r) {
          done();
          if (!r.res.ok) { showStatus(r.data.error || UNREACHABLE); return; }
          byId("wlcSuccessTitle").textContent = "Thank you, " + payload.first_name + "!";
          joinForm.style.display = "none";
          success.classList.add("show");
        })
        .catch(function () { done(); showStatus(UNREACHABLE); });
    });

    byId("wlcJoinAgain").addEventListener("click", function () {
      joinForm.reset();
      showStatus("");
      success.classList.remove("show");
      joinForm.style.display = "";
    });
  }
});
