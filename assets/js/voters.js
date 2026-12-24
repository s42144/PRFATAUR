/* =========================================================
   voters.js — ভোটার ডিরেক্টরি: অনুসন্ধান, ফিল্টার, স্লিপ
   ========================================================= */
(function () {
  "use strict";

  var ALL = [];
  var SRC = "sample";
  var state = { q: "", ward: "", village: "", center: "", page: 1, perPage: 12 };

  document.addEventListener("DOMContentLoaded", function () {
    initFilters();
    load();
    wireEvents();
  });

  function initFilters() {
    var wardSel = document.getElementById("fWard");
    if (wardSel) {
      for (var i = 1; i <= 9; i++) {
        var o = document.createElement("option");
        o.value = String(i);
        o.textContent = toBn(i) + " নং ওয়ার্ড";
        wardSel.appendChild(o);
      }
      // URL প্যারামিটার (?ward=3)
      var p = new URLSearchParams(location.search).get("ward");
      if (p) { wardSel.value = p; state.ward = p; }
    }
    var vil = document.getElementById("fVillage");
    if (vil) SITE.villages.forEach(function (v) {
      var o = document.createElement("option");
      o.value = v; o.textContent = v;
      vil.appendChild(o);
    });
    var cen = document.getElementById("fCenter");
    if (cen) {} // ডেটা লোডের পরে পূরণ হবে
    // হোয়াটসঅ্যাপ লিংক
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.href = "https://wa.me/" + SITE.contact.whatsappIntl + "?text=" + encodeURIComponent(SITE.contact.whatsappMessage);
    });
  }

  function load() {
    DB.getVoters().then(function (res) {
      ALL = res.rows;
      SRC = res.source;
      var badge = document.getElementById("srcBadge");
      if (badge) {
        if (SRC === "firebase") {
          badge.classList.add("ok");
          badge.innerHTML = icon("check", "", 16) + "<span>Firebase ডাটাবেস সংযুক্ত — প্রকৃত ভোটার তালিকা</span>";
        } else {
          badge.innerHTML = icon("info", "", 16) + "<span>নমুনা ডেটা দেখানো হচ্ছে — Firebase কনফিগ করলেই প্রকৃত তালিকা চলে আসবে</span>";
        }
      }
      fillCenters();
      render();
    });
  }

  function fillCenters() {
    var cen = document.getElementById("fCenter");
    if (!cen) return;
    var centers = [];
    ALL.forEach(function (v) { if (centers.indexOf(v.center) < 0) centers.push(v.center); });
    centers.forEach(function (c) {
      var o = document.createElement("option");
      o.value = c; o.textContent = c;
      cen.appendChild(o);
    });
  }

  function filtered() {
    var q = state.q.trim();
    return ALL.filter(function (v) {
      if (state.ward && String(v.ward) !== state.ward) return false;
      if (state.village && v.village !== state.village) return false;
      if (state.center && v.center !== state.center) return false;
      if (q) {
        var hay = (v.name + " " + v.father + " " + v.serial + " " + v.village + " " + (v.phone || "")).toLowerCase();
        if (hay.indexOf(q.toLowerCase()) < 0) return false;
      }
      return true;
    });
  }

  function render() {
    var rows = filtered();
    var pages = Math.max(1, Math.ceil(rows.length / state.perPage));
    if (state.page > pages) state.page = pages;
    var slice = rows.slice((state.page - 1) * state.perPage, state.page * state.perPage);

    // পরিসংখ্যান
    var male = rows.filter(function (v) { return v.gender === "পুরুষ"; }).length;
    var female = rows.filter(function (v) { return v.gender === "মহিলা"; }).length;
    setStat("vsTotal", rows.length);
    setStat("vsMale", male);
    setStat("vsFemale", female);
    setStat("vsWards", unique(rows.map(function (v) { return v.ward; })).length);

    // গ্রিড
    var grid = document.getElementById("voterGrid");
    if (!slice.length) {
      grid.innerHTML = "<div class='empty-state'>" + icon("search", "", 40) +
        "<h3>কোনো ভোটার পাওয়া যায়নি</h3><p>অনুসন্ধান বা ফিল্টার বদলে আবার চেষ্টা করুন।</p></div>";
    } else {
      grid.innerHTML = slice.map(function (v, i) {
        var init = (v.name || "ভ").trim().charAt(0);
        var fcls = v.gender === "মহিলা" ? " f" : "";
        return "<article class='voter-card" + fcls + "' style='animation-delay:" + (i * 0.04) + "s'>" +
          "<span class='vc-serial'>সিরিয়াল " + toBn(v.serial) + "</span>" +
          "<div class='vc-top'>" +
            "<span class='vc-avatar'>" + escHtml(init) + "</span>" +
            "<div><div class='vc-name'>" + escHtml(v.name) + "</div>" +
            "<div class='vc-father'>" + icon("user", "", 14) + (v.gender === "মহিলা" ? "পিতা/স্বামী: " : "পিতা: ") + escHtml(v.father) + "</div></div>" +
          "</div>" +
          "<div class='vc-meta'>" +
            mini("vote", toBn(v.ward) + " নং ওয়ার্ড") +
            mini("pin", v.village) +
            mini("idcard", v.center) +
            mini("list", v.booth) +
            mini("users", v.gender) +
          "</div>" +
          "<div class='vc-actions'>" +
            "<button class='btn btn-outline btn-sm' data-detail='" + v.serial + "'>" + icon("idcard", "", 16) + " বিস্তারিত</button>" +
            "<button class='btn btn-primary btn-sm' data-slip='" + v.serial + "'>" + icon("printer", "", 16) + " স্লিপ</button>" +
          "</div>" +
        "</article>";
      }).join("");
      hydrateIcons(grid);
      grid.querySelectorAll("[data-detail]").forEach(function (b) {
        b.addEventListener("click", function () { openDetail(parseInt(b.getAttribute("data-detail"), 10)); });
      });
      grid.querySelectorAll("[data-slip]").forEach(function (b) {
        b.addEventListener("click", function () { openSlip(parseInt(b.getAttribute("data-slip"), 10)); });
      });
    }
    renderPager(pages);
  }

  function mini(ic, txt) {
    return "<span class='mini'>" + icon(ic, "", 13) + escHtml(txt) + "</span>";
  }

  function setStat(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = toBn(val);
  }

  function unique(arr) {
    var out = [];
    arr.forEach(function (a) { if (out.indexOf(a) < 0) out.push(a); });
    return out;
  }

  function renderPager(pages) {
    var pager = document.getElementById("pager");
    if (!pager) return;
    var html = "<button data-p='prev'" + (state.page <= 1 ? " disabled" : "") + ">" + icon("chevright", "", 16) + "</button>";
    var start = Math.max(1, state.page - 2);
    var end = Math.min(pages, start + 4);
    if (end - start < 4) start = Math.max(1, end - 4);
    for (var p = start; p <= end; p++) {
      html += "<button data-p='" + p + "'" + (p === state.page ? " class='active'" : "") + ">" + toBn(p) + "</button>";
    }
    html += "<button data-p='next'" + (state.page >= pages ? " disabled" : "") + ">" + icon("chevdown", "", 16) + "</button>";
    pager.innerHTML = html;
    hydrateIcons(pager);
    pager.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        var p = b.getAttribute("data-p");
        if (p === "prev") state.page--;
        else if (p === "next") state.page++;
        else state.page = parseInt(p, 10);
        render();
        window.scrollTo({ top: document.getElementById("voterStats").offsetTop - 90, behavior: "smooth" });
      });
    });
  }

  /* ---------- বিস্তারিত মোডাল ---------- */
  function findVoter(serial) {
    return ALL.find(function (v) { return v.serial === serial; });
  }

  function openModal(bodyHtml) {
    var back = document.getElementById("modalBack");
    var body = document.getElementById("modalBody");
    body.innerHTML = bodyHtml;
    back.classList.add("open");
    document.body.style.overflow = "hidden";
    body.querySelector(".modal-close") && body.querySelector(".modal-close").addEventListener("click", closeModal);
    back.onclick = function (e) { if (e.target === back) closeModal(); };
  }
  function closeModal() {
    document.getElementById("modalBack").classList.remove("open");
    document.body.style.overflow = "";
  }

  function openDetail(serial) {
    var v = findVoter(serial);
    if (!v) return;
    openModal(
      "<div class='modal-head'><h3>" + icon("idcard", "", 20) + " ভোটার বিস্তারিত</h3>" +
      "<button class='modal-close' aria-label='বন্ধ'>" + icon("close", "", 18) + "</button></div>" +
      "<div class='modal-body'>" +
        "<div class='slip-body' style='padding:0'>" +
          srowHtml("নাম", v.name) +
          srowHtml(v.gender === "মহিলা" ? "পিতা/স্বামী" : "পিতা", v.father) +
          srowHtml("ভোটার সিরিয়াল", toBn(v.serial)) +
          srowHtml("ওয়ার্ড", toBn(v.ward) + " নং") +
          srowHtml("গ্রাম", v.village) +
          srowHtml("লিঙ্গ", v.gender) +
          srowHtml("ভোটকেন্দ্র", v.center) +
          srowHtml("বুথ", v.booth) +
        "</div>" +
        "<div class='slip-actions'>" +
          "<button class='btn btn-primary' id='mdSlip'>" + icon("printer", "", 17) + " ভোটার স্লিপ দেখুন</button>" +
          "<button class='btn btn-wa' id='mdWa'>" + icon("whatsapp", "", 17) + " তথ্য ভুল থাকলে জানান</button>" +
        "</div>" +
      "</div>"
    );
    document.getElementById("mdSlip").addEventListener("click", function () { openSlip(serial); });
    document.getElementById("mdWa").addEventListener("click", function () {
      var text = "ভোটার তথ্য সংশোধনের আবেদন:\nসিরিয়াল: " + v.serial + "\nনাম: " + v.name + "\nওয়ার্ড: " + v.ward + "\nগ্রাম: " + v.village;
      window.open("https://wa.me/" + SITE.contact.whatsappIntl + "?text=" + encodeURIComponent(text), "_blank");
    });
  }

  function srowHtml(label, val) {
    return "<div class='slip-row'><b>" + label + "</b><span>" + escHtml(val == null ? "—" : val) + "</span></div>";
  }

  function openSlip(serial) {
    var v = findVoter(serial);
    if (!v) return;
    openModal(
      "<div class='modal-head'><h3>" + icon("printer", "", 20) + " ভোটার স্লিপ — সিরিয়াল " + toBn(v.serial) + "</h3>" +
      "<button class='modal-close' aria-label='বন্ধ'>" + icon("close", "", 18) + "</button></div>" +
      "<div class='modal-body'><div class='slip-preview-wrap'>" + SlipGen.html(v) + "</div>" +
      "<div class='slip-actions'>" +
        "<button class='btn btn-primary' id='spPrint'>" + icon("printer", "", 17) + " প্রিন্ট করুন</button>" +
        "<button class='btn btn-gold' id='spDown'>" + icon("download", "", 17) + " ছবি ডাউনলোড (PNG)</button>" +
        "<button class='btn btn-red' id='spBulk'>" + icon("list", "", 17) + " সব ফিল্টার করা স্লিপ প্রিন্ট</button>" +
      "</div></div>"
    );
    document.getElementById("spPrint").addEventListener("click", function () { SlipGen.print(v); });
    document.getElementById("spDown").addEventListener("click", function () {
      var b = this;
      b.disabled = true;
      SlipGen.download(v).finally(function () { b.disabled = false; });
    });
    document.getElementById("spBulk").addEventListener("click", function () { bulkPrint(); });
  }

  /* ---------- বাল্ক প্রিন্ট ---------- */
  function bulkPrint() {
    var rows = filtered();
    if (!rows.length) { window.showToast("প্রিন্টের জন্য কোনো ভোটার নেই।", "warn"); return; }
    if (rows.length > 200 && !confirm("প্রায় " + rows.length + "টি স্লিপ প্রিন্ট হবে। চালিয়ে যাবেন?")) return;
    var area = document.querySelector(".print-area");
    if (!area) {
      area = document.createElement("div");
      area.className = "print-area";
      document.body.appendChild(area);
    }
    area.innerHTML = rows.map(function (v) { return SlipGen.html(v); }).join("");
    document.body.classList.add("printing");
    var cleanup = function () {
      document.body.classList.remove("printing");
      area.innerHTML = "";
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    setTimeout(cleanup, 2000);
  }

  /* ---------- ফিল্টার ইভেন্ট ---------- */
  function wireEvents() {
    var q = document.getElementById("fSearch");
    var ward = document.getElementById("fWard");
    var vil = document.getElementById("fVillage");
    var cen = document.getElementById("fCenter");
    var per = document.getElementById("fPer");
    var debounce = null;

    q.addEventListener("input", function () {
      clearTimeout(debounce);
      debounce = setTimeout(function () {
        state.q = q.value;
        state.page = 1;
        render();
      }, 220);
    });
    [ward, vil, cen].forEach(function (sel) {
      sel && sel.addEventListener("change", function () {
        state.ward = ward.value;
        state.village = vil.value;
        state.center = cen.value;
        state.page = 1;
        render();
      });
    });
    per && per.addEventListener("change", function () {
      state.perPage = parseInt(per.value, 10);
      state.page = 1;
      render();
    });
    var bulkBtn = document.getElementById("bulkBtn");
    bulkBtn && bulkBtn.addEventListener("click", bulkPrint);
    var resetBtn = document.getElementById("resetBtn");
    resetBtn && resetBtn.addEventListener("click", function () {
      state = { q: "", ward: "", village: "", center: "", page: 1, perPage: state.perPage };
      q.value = ""; ward.value = ""; vil.value = ""; cen.value = "";
      render();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeModal();
    });
  }
})();
