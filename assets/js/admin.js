/* =========================================================
   admin.js — অ্যাডমিন প্যানেল
   Firebase কনফিগ থাকলে ভোটার/নোটিশ ম্যানেজ ও বাল্ক ইমপোর্ট কাজ করবে।
   ========================================================= */
(function () {
  "use strict";

  var unlocked = false;

  document.addEventListener("DOMContentLoaded", function () {
    hydrateIcons(document);
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.href = "https://wa.me/" + SITE.contact.whatsappIntl + "?text=" + encodeURIComponent(SITE.contact.whatsappMessage);
    });

    // গেট
    var gate = document.getElementById("gateCard");
    var content = document.getElementById("adminContent");
    var saved = sessionStorage.getItem("tepa_admin_ok");
    if (saved === "1") { unlock(); } else {
      gate.style.display = "block";
      content.style.display = "none";
      document.getElementById("gateForm").addEventListener("submit", function (e) {
        e.preventDefault();
        var v = document.getElementById("gateCode").value.trim();
        if (v === SITE.adminPasscode) {
          sessionStorage.setItem("tepa_admin_ok", "1");
          unlock();
        } else {
          window.showToast("কোড সঠিক নয়।", "warn");
        }
      });
    }
  });

  function unlock() {
    unlocked = true;
    document.getElementById("gateCard").style.display = "none";
    document.getElementById("adminContent").style.display = "block";
    initAdmin();
  }

  async function initAdmin() {
    // স্ট্যাটাস
    var st = DB.status();
    var badge = document.getElementById("fbBadge");
    if (st.enabled) {
      badge.className = "source-strip ok";
      badge.innerHTML = icon("check", "", 16) + "<span>Firebase সংযুক্ত: " + escHtml(window.FIREBASE_CONFIG.projectId) + "</span>";
    } else {
      badge.innerHTML = icon("info", "", 16) + "<span>Firebase কনফিগ করা হয়নি — assets/js/firebase-config.js ফাইলে apiKey ও projectId বসান। এখন নমুনা ডেটা ব্যবহৃত হচ্ছে এবং সেভ কাজ করবে না।</span>";
    }

    refreshCounts();

    // ট্যাব
    document.querySelectorAll(".tab-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll(".tab-btn").forEach(function (o) { o.classList.remove("active"); });
        b.classList.add("active");
        document.querySelectorAll(".tab-pane").forEach(function (p) { p.classList.remove("active"); });
        document.getElementById(b.getAttribute("data-tab")).classList.add("active");
        if (b.getAttribute("data-tab") === "paneNotices") loadNotices();
        if (b.getAttribute("data-tab") === "paneVols") loadVolunteers();
        if (b.getAttribute("data-tab") === "paneVoters") loadVoterTable();
      });
    });

    // ভোটার ফর্ম
    var wardSel = document.getElementById("aWard");
    for (var i = 1; i <= 9; i++) {
      var o = document.createElement("option");
      o.value = String(i); o.textContent = toBn(i) + " নং ওয়ার্ড";
      wardSel.appendChild(o);
    }
    var vilSel = document.getElementById("aVillage");
    SITE.villages.forEach(function (v) {
      var o = document.createElement("option");
      o.value = v; o.textContent = v;
      vilSel.appendChild(o);
    });
    var cenSel = document.getElementById("aCenter");
    for (var c = 1; c <= 12; c++) {
      var o2 = document.createElement("option");
      o2.value = "ভোটকেন্দ্র ০" + toBn(c < 10 ? c : c);
      o2.textContent = "ভোটকেন্দ্র ০" + toBn(c);
      cenSel.appendChild(o2);
    }

    document.getElementById("voterForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      if (!DB.isFirebase()) { window.showToast("আগে Firebase কনফিগ করুন।", "warn"); return; }
      var f = e.target;
      var voter = {
        serial: parseInt(f.serial.value, 10),
        name: f.name.value.trim(),
        father: f.father.value.trim(),
        gender: f.gender.value,
        ward: parseInt(f.ward.value, 10),
        village: f.village.value,
        center: f.center.value,
        booth: f.booth.value.trim()
      };
      if (!voter.serial || !voter.name) { window.showToast("সিরিয়াল ও নাম আবশ্যক।", "warn"); return; }
      var btn = f.querySelector("button[type=submit]");
      btn.disabled = true;
      try {
        await DB.saveVoter(voter);
        window.showToast("ভোটার সংরক্ষিত হয়েছে।", "ok");
        f.reset();
        loadVoterTable();
        refreshCounts();
      } catch (err) {
        window.showToast("সংরক্ষণ ব্যর্থ: " + err.message, "warn");
      }
      btn.disabled = false;
    });

    // বাল্ক ইমপোর্ট
    document.getElementById("importBtn").addEventListener("click", async function () {
      if (!DB.isFirebase()) { window.showToast("আগে Firebase কনফিগ করুন।", "warn"); return; }
      var txt = document.getElementById("jsonBox").value.trim();
      if (!txt) { window.showToast("JSON ডেটা পেস্ট করুন।", "warn"); return; }
      try {
        var rows = JSON.parse(txt);
        if (!Array.isArray(rows)) throw new Error("অ্যারে (array) ফরম্যাটে JSON দিন");
        var ok = rows.every(function (r) { return r.serial && r.name && r.ward; });
        if (!ok) throw new Error("প্রতিটি রো-তে serial, name ও ward থাকতে হবে");
        if (!confirm(rows.length + " জন ভোটার ইমপোর্ট হবে। চালিয়ে যাবেন?")) return;
        var btn = this;
        btn.disabled = true;
        var done = await DB.importVoters(rows);
        window.showToast(toBn(done) + " জন ভোটার ইমপোর্ট সম্পন্ন।", "ok");
        refreshCounts();
        loadVoterTable();
        btn.disabled = false;
      } catch (err) {
        window.showToast("ইমপোর্ট ব্যর্থ: " + err.message, "warn");
      }
    });
    document.getElementById("loadSampleBtn").addEventListener("click", function () {
      document.getElementById("jsonBox").value = JSON.stringify(SITE.sampleVoters.slice(0, 5), null, 2);
    });
    document.getElementById("fileImport").addEventListener("change", function (e) {
      var f = e.target.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function (ev) { document.getElementById("jsonBox").value = ev.target.result; };
      r.readAsText(f);
    });

    // এক্সপোর্ট
    document.getElementById("exportBtn").addEventListener("click", async function () {
      var res = await DB.getVoters();
      var blob = new Blob([JSON.stringify(res.rows, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.download = "tepa-voters-export.json";
      a.href = URL.createObjectURL(blob);
      document.body.appendChild(a);
      a.click();
      a.remove();
    });

    // নোটিশ ফর্ম
    document.getElementById("noticeForm").addEventListener("submit", async function (e) {
      e.preventDefault();
      if (!DB.isFirebase()) { window.showToast("আগে Firebase কনফিগ করুন।", "warn"); return; }
      var f = e.target;
      var n = { title: f.ntitle.value.trim(), body: f.nbody.value.trim(), date: f.ndate.value.trim() || "সাম্প্রতিক", link: f.nlink.value.trim() };
      if (!n.title) { window.showToast("নোটিশের শিরোনাম দিন।", "warn"); return; }
      try {
        await DB.saveNotice(n);
        window.showToast("নোটিশ সংরক্ষিত হয়েছে।", "ok");
        f.reset();
        loadNotices();
        refreshCounts();
      } catch (err) {
        window.showToast("সংরক্ষণ ব্যর্থ: " + err.message, "warn");
      }
    });

    // ডিফল্ট ট্যাব লোড
    loadVoterTable();
  }

  async function refreshCounts() {
    try {
      var c = await DB.counts();
      document.getElementById("stVoters").textContent = toBn(c.voters);
      document.getElementById("stNotices").textContent = toBn(c.notices);
      document.getElementById("stVols").textContent = toBn(c.volunteers);
    } catch (e) {}
  }

  async function loadVoterTable() {
    var res = await DB.getVoters();
    var tb = document.getElementById("voterTbody");
    tb.innerHTML = res.rows.slice(0, 60).map(function (v) {
      return "<tr>" +
        "<td>" + escHtml(v.serial) + "</td><td>" + escHtml(v.name) + "</td><td>" + escHtml(v.father || "") + "</td>" +
        "<td>" + escHtml(toBn(v.ward)) + "</td><td>" + escHtml(v.village || "") + "</td><td>" + escHtml(v.center || "") + "</td>" +
        "<td><div class='row-actions'>" +
        (DB.isFirebase() ? "<button class='icon-btn danger' title='মুছুন' data-del='" + v.id + "'>" + icon("trash", "", 16) + "</button>" : "<span class='chip'>নমুনা</span>") +
        "</div></td></tr>";
    }).join("");
    hydrateIcons(tb);
    tb.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", async function () {
        if (!confirm("ভোটার মুছে ফেলবেন?")) return;
        await DB.deleteVoter(b.getAttribute("data-del"));
        window.showToast("মুছে ফেলা হয়েছে।", "ok");
        loadVoterTable();
        refreshCounts();
      });
    });
  }

  async function loadNotices() {
    if (!DB.isFirebase()) return;
    var res = await DB.getNotices();
    var tb = document.getElementById("noticeTbody");
    tb.innerHTML = res.rows.map(function (n) {
      return "<tr><td>" + escHtml(n.title) + "</td><td>" + escHtml(n.date || "") + "</td>" +
        "<td><button class='icon-btn danger' data-deln='" + n.id + "'>" + icon("trash", "", 16) + "</button></td></tr>";
    }).join("");
    hydrateIcons(tb);
    tb.querySelectorAll("[data-deln]").forEach(function (b) {
      b.addEventListener("click", async function () {
        if (!confirm("নোটিশ মুছবেন?")) return;
        await DB.deleteNotice(b.getAttribute("data-deln"));
        window.showToast("মুছে ফেলা হয়েছে।", "ok");
        loadNotices();
        refreshCounts();
      });
    });
  }

  async function loadVolunteers() {
    var rows = await DB.getVolunteers();
    var tb = document.getElementById("volTbody");
    if (!rows.length) {
      tb.innerHTML = "<tr><td colspan='5'>কোনো সমর্থক নিবন্ধন নেই (Firebase সংযুক্ত হলে এখানে দেখা যাবে)।</td></tr>";
      return;
    }
    tb.innerHTML = rows.map(function (v) {
      return "<tr><td>" + escHtml(v.name) + "</td><td>" + escHtml(v.phone) + "</td><td>" + escHtml(v.ward || "") + "</td><td>" + escHtml(v.village || "") + "</td><td>" + escHtml(v.message || "") + "</td></tr>";
    }).join("");
  }
})();
