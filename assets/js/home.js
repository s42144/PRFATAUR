/* =========================================================
   home.js — হোমপেজের ডাইনামিক কনটেন্ট (টাইমলাইন, অঙ্গীকার, FAQ, ফর্ম)
   ========================================================= */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var S = window.SITE;

    /* ---------- টাইমলাইন ---------- */
    var tl = document.getElementById("timeline");
    if (tl) {
      tl.innerHTML = S.candidate.timeline.map(function (t) {
        return "<div class='tl-item'>" +
          "<span class='tl-year'>" + t.year + "</span>" +
          "<h4>" + icon(t.icon, "", 18) + " " + escHtml(t.title) + "</h4>" +
          "<p>" + escHtml(t.detail) + "</p></div>";
      }).join("");
    }

    /* ---------- সামাজিক অবদান ---------- */
    var cg = document.getElementById("contribGrid");
    if (cg) {
      cg.innerHTML = S.socialContributions.map(function (c) {
        return "<div class='contrib-card'>" +
          "<span class='contrib-ic'>" + icon(c.icon, "", 24) + "</span>" +
          "<h4>" + escHtml(c.title) + "</h4><p>" + escHtml(c.text) + "</p></div>";
      }).join("");
    }

    /* ---------- অঙ্গীকারনামা ---------- */
    var pg = document.getElementById("promiseGrid");
    if (pg) {
      pg.innerHTML = S.promises.map(function (p) {
        return "<div class='promise-card'>" +
          "<span class='promise-ic'>" + icon(p.icon, "", 26) + "</span>" +
          "<h4>" + escHtml(p.title) + "</h4><p>" + escHtml(p.text) + "</p></div>";
      }).join("");
    }

    /* ---------- FAQ ---------- */
    var fl = document.getElementById("faqList");
    if (fl) {
      fl.innerHTML = S.faq.map(function (f) {
        return "<div class='faq-item'>" +
          "<button class='faq-q' aria-expanded='false'>" + icon("info", "", 18) +
          "<span>" + escHtml(f.q) + "</span>" +
          "<span class='chev'>" + icon("chevdown", "", 18) + "</span></button>" +
          "<div class='faq-a'><p>" + escHtml(f.a) + "</p></div></div>";
      }).join("");
      fl.querySelectorAll(".faq-q").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var item = btn.closest(".faq-item");
          var open = item.classList.toggle("open");
          btn.setAttribute("aria-expanded", open ? "true" : "false");
        });
      });
    }

    /* ---------- প্রতিবেশী ইউনিয়ন ---------- */
    var nb = document.getElementById("nbGrid");
    if (nb) {
      var n = S.union.neighbors;
      nb.innerHTML =
        nbCard("north", "উত্তরে", n.north) +
        nbCard("south", "দক্ষিণে", n.south) +
        nbCard("east", "পূর্বে", n.east) +
        nbCard("west", "পশ্চিমে", n.west);
    }
    function nbCard(ic, lbl, txt) {
      return "<div class='nb-card'><b>" + icon(ic === "east" ? "flag" : "pin", "", 15) + " " + lbl + "</b>" + escHtml(txt) + "</div>";
    }

    /* ---------- ফর্মের ড্রপডাউন ---------- */
    var wardSel = document.getElementById("vWard");
    var vilSel = document.getElementById("vVillage");
    if (wardSel) {
      for (var i = 1; i <= 9; i++) {
        var o = document.createElement("option");
        o.value = String(i);
        o.textContent = toBn(i) + " নং ওয়ার্ড";
        wardSel.appendChild(o);
      }
    }
    if (vilSel) {
      S.villages.forEach(function (v) {
        var o = document.createElement("option");
        o.value = v; o.textContent = v;
        vilSel.appendChild(o);
      });
    }

    /* ---------- নির্বাচনের তারিখ / কাউন্টডাউন ---------- */
    var dm = document.getElementById("voteDateMain");
    var side = document.getElementById("dateSide");
    if (S.election.votingDate) {
      var d = new Date(S.election.votingDate);
      if (dm) dm.textContent = "ভোটদানের তারিখ: " + bnDate(d);
      if (side && !isNaN(d.getTime())) {
        side.innerHTML = "<div class='countdown'>" +
          cdBox("cdDays", "দিন") + cdBox("cdHours", "ঘণ্টা") + cdBox("cdMin", "মিনিট") +
          "</div>";
        setInterval(tick, 1000);
        tick();
      }
    }
    function cdBox(id, lbl) {
      return "<div class='cd-box'><div class='cd-num' id='" + id + "'>০</div><div class='cd-lbl'>" + lbl + "</div></div>";
    }
    function tick() {
      var d = new Date(S.election.votingDate);
      var diff = d - new Date();
      if (diff < 0) diff = 0;
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor(diff % 86400000 / 3600000);
      var mins = Math.floor(diff % 3600000 / 60000);
      var e1 = document.getElementById("cdDays");
      var e2 = document.getElementById("cdHours");
      var e3 = document.getElementById("cdMin");
      if (e1) e1.textContent = toBn(days);
      if (e2) e2.textContent = toBn(hours);
      if (e3) e3.textContent = toBn(mins);
    }

    /* ---------- সব হোয়াটসঅ্যাপ লিংক ---------- */
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.href = "https://wa.me/" + S.contact.whatsappIntl + "?text=" + encodeURIComponent(S.contact.whatsappMessage);
    });
  });
})();
