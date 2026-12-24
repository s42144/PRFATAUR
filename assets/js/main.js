/* =========================================================
   main.js — সব পাতায় ব্যবহৃত কমন আচরণ
   ========================================================= */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    hydrateIcons(document);

    /* ---------- বছর ---------- */
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = toBn(new Date().getFullYear());
    });

    /* ---------- মোবাইল মেনু ---------- */
    var burger = document.querySelector(".nav-toggle");
    var nav = document.getElementById("siteNav");
    if (burger && nav) {
      burger.addEventListener("click", function () {
        var open = nav.classList.toggle("open");
        burger.classList.toggle("active", open);
        burger.setAttribute("aria-expanded", open ? "true" : "false");
        document.body.classList.toggle("nav-open", open);
      });
      nav.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          nav.classList.remove("open");
          burger.classList.remove("active");
          document.body.classList.remove("nav-open");
        });
      });
    }

    /* ---------- স্ক্রল হেডার ---------- */
    var header = document.querySelector(".site-header");
    var onScroll = function () {
      if (header) header.classList.toggle("scrolled", window.scrollY > 12);
      var top = document.getElementById("toTop");
      if (top) top.classList.toggle("show", window.scrollY > 600);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- ব্যাক টু টপ ---------- */
    var toTop = document.getElementById("toTop");
    if (toTop) toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    /* ---------- রিভিল অ্যানিমেশন ---------- */
    var revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && revealEls.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.12 });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add("in"); });
    }

    /* ---------- কাউন্ট-আপ (বাংলা সংখ্যা) ---------- */
    var counters = document.querySelectorAll("[data-count]");
    if ("IntersectionObserver" in window && counters.length) {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          countUp(en.target);
          co.unobserve(en.target);
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { co.observe(el); });
    } else {
      counters.forEach(countUp);
    }

    /* ---------- FAQ অ্যাকর্ডিয়ন ---------- */
    document.querySelectorAll(".faq-item .faq-q").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.closest(".faq-item");
        var open = item.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });

    /* ---------- হোমের নোটিশ লোড ---------- */
    var noticeWrap = document.getElementById("noticeList");
    if (noticeWrap && window.DB) {
      DB.getNotices().then(function (res) {
        renderNotices(noticeWrap, res.rows.slice(0, 4));
      });
    }

    /* ---------- সমর্থক ফর্ম ---------- */
    var form = document.getElementById("volunteerForm");
    if (form) form.addEventListener("submit", onVolunteerSubmit);

    /* ---------- টিকার ---------- */
    var ticker = document.getElementById("tickerTrack");
    if (ticker && window.SITE) {
      var items = [];
      var date = SITE.election.votingDate;
      items.push(date
        ? "ভোটদানের তারিখ: " + bnDate(new Date(date)) + " — সবাই নিজ নিজ কেন্দ্রে প্রস্তুত থাকুন"
        : "ভোটদানের তফসিল ঘোষিত হলে এখানে দেখানো হবে");
      items.push("৬ নং টেপামধুপুর ইউনিয়ন পরিষদ নির্বাচন — " + SITE.candidate.name + " (" + SITE.candidate.partyShort + " মনোনীত)");
      items.push("পার্টির অফিসিয়াল ফেসবুক পেজ ফলো করুন — সাইটে লিংক দেওয়া আছে");
      items.push("নিজের ছবিতে লাল-সবুজ ফ্রেম বসাতে ফ্রেম স্টুডিও ব্যবহার করুন");
      ticker.innerHTML = items.map(function (t) { return "<span class='tk-item'>" + icon("megaphone", "tk-ic", 16) + t + "</span>"; }).join("");
      ticker.innerHTML += ticker.innerHTML; // লুপের জন্য দ্বিগুণ
    }
  });

  /* ---------- কাউন্ট-আপ ---------- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var dec = el.getAttribute("data-dec") ? parseInt(el.getAttribute("data-dec"), 10) : 0;
    var dur = 1400, t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = target * eased;
      el.textContent = toBn(val.toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ",")) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- নোটিশ রেন্ডার ---------- */
  function renderNotices(wrap, rows) {
    if (!rows || !rows.length) { wrap.innerHTML = "<p class='muted'>কোনো নোটিশ নেই।</p>"; return; }
    wrap.innerHTML = rows.map(function (n, i) {
      var link = n.link
        ? "<a class='notice-link' href='" + n.link + "' target='_blank' rel='noopener'>" + icon("external", "", 15) + " বিস্তারিত</a>"
        : "";
      return "<article class='notice-card reveal in' style='animation-delay:" + (i * 0.08) + "s'>" +
        "<div class='notice-bar'></div>" +
        "<div class='notice-body'><h4>" + esc(n.title) + "</h4><p>" + esc(n.body) + "</p>" +
        "<div class='notice-meta'>" + icon("calendar", "", 14) + "<span>" + esc(n.date || "") + "</span>" + link + "</div></div>" +
        "</article>";
    }).join("");
  }

  /* ---------- সমর্থক ফর্ম ---------- */
  function onVolunteerSubmit(e) {
    e.preventDefault();
    var f = e.target;
    var data = {
      name: f.name.value.trim(),
      phone: f.phone.value.trim(),
      ward: f.ward.value,
      village: (f.village ? f.village.value : ""),
      message: (f.message ? f.message.value.trim() : "")
    };
    if (!data.name || !data.phone) { toast("নাম ও মোবাইল নম্বর দিন।", "warn"); return; }
    var btn = f.querySelector("button[type=submit]");
    var old = btn.innerHTML;
    btn.innerHTML = icon("refresh", "spin", 18) + " পাঠানো হচ্ছে...";
    btn.disabled = true;

    DB.addVolunteer(data).then(function () {
      // WhatsApp-এ সংক্ষিপ্ত বার্তা প্রস্তুত
      var text = "আমি সমর্থন জানাতে চাই।\nনাম: " + data.name +
        "\nমোবাইল: " + data.phone +
        (data.ward ? "\nওয়ার্ড: " + data.ward : "") +
        (data.village ? "\nগ্রাম: " + data.village : "") +
        (data.message ? "\nবার্তা: " + data.message : "");
      var url = "https://wa.me/" + SITE.contact.whatsappIntl + "?text=" + encodeURIComponent(text);
      toast("ধন্যবাদ! আপনার সমর্থন নিবন্ধিত হয়েছে।", "ok");
      f.reset();
      window.open(url, "_blank");
    }).catch(function () {
      toast("সমস্যা হয়েছে — হোয়াটসঅ্যাপে সরাসরি যোগাযোগ করুন।", "warn");
    }).finally(function () {
      btn.innerHTML = old;
      btn.disabled = false;
      hydrateIcons(btn.parentElement);
    });
  }

  /* ---------- টোস্ট ---------- */
  var toastTimer = null;
  function toast(msg, kind) {
    var t = document.createElement("div");
    t.className = "toast " + (kind || "");
    t.innerHTML = icon(kind === "warn" ? "alert" : "check", "", 18) + "<span>" + esc(msg) + "</span>";
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add("show"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove("show");
      setTimeout(function () { t.remove(); }, 400);
    }, 3600);
  }
  window.showToast = toast;

  /* ---------- ইউটিলিটি ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  window.escHtml = esc;

  window.bnDate = function (d) {
    var months = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
    return toBn(d.getDate()) + " " + months[d.getMonth()] + " " + toBn(d.getFullYear());
  };

  window.waLink = function (text) {
    var base = "https://wa.me/" + SITE.contact.whatsappIntl;
    return text ? base + "?text=" + encodeURIComponent(text) : base;
  };
})();
