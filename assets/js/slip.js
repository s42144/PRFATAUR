/* =========================================================
   slip.js — ভোটার স্লিপ জেনারেটর
   - HTML স্লিপ (মডাল প্রিভিউ + প্রিন্ট)
   - Canvas স্লিপ (PNG ডাউনলোড)
   ========================================================= */
(function () {
  "use strict";

  var CAND = function () { return window.SITE.candidate; };
  var bn = function (n) { return window.toBn(n); };

  /* ---------------- HTML স্লিপ ---------------- */
  function html(v) {
    var C = CAND();
    return "" +
      "<div class='slip' id='slipPrint'>" +
        "<div class='slip-head'>" +
          "<span class='slip-flag' aria-hidden='true'></span>" +
          "<div class='slip-head-txt'>" +
            "<h3>" + esc(SITE.election.title) + "</h3>" +
            "<p>" + esc(SITE.election.area) + " · " + esc(SITE.union.name) + "</p>" +
          "</div>" +
        "</div>" +
        "<div class='slip-cand'>" +
          "<img src='" + C.photoId + "' alt='পদপ্রার্থী'>" +
          "<div class='slip-cand-info'>" +
            "<h4>" + esc(C.name) + "</h4>" +
            "<p>" + esc(C.role) + " — " + esc(SITE.election.title.replace(" — ", " ")) + "</p>" +
            "<p class='party-line'>" + esc(C.party) + " মনোনীত</p>" +
          "</div>" +
        "</div>" +
        "<div class='slip-body'>" +
          srow("নাম", v.name) +
          srow(v.gender === "মহিলা" ? "পিতা/স্বামী" : "পিতা", v.father) +
          srow("ওয়ার্ড", bn(v.ward) + " নং") +
          srow("গ্রাম", v.village) +
          srow("কেন্দ্র", v.center) +
          srow("বুথ", v.booth) +
          srow("লিঙ্গ", v.gender) +
          "<div class='slip-serial'><b>ভোটার সিরিয়াল নম্বর</b><span class='num'>" + bn(v.serial) + "</span></div>" +
        "</div>" +
        "<div class='slip-foot'>" +
          "ভোটদানের দিন এই স্লিপটি সঙ্গে রাখুন — <b>" + esc(C.name) + " (" + esc(C.partyShort) + ")</b>-কে চেয়ারম্যান পদে ভোট দিন<br>" +
          "স্লিপ প্রশ্নে: হোয়াটসঅ্যাপ ০১৩৩২০১৭১২৪ · লাল-সবুজের প্রেমে, টেপামধুপুরের সেবায়" +
        "</div>" +
      "</div>";
  }

  function srow(label, val) {
    return "<div class='slip-row'><b>" + label + "</b><span>" + esc(val == null ? "—" : val) + "</span></div>";
  }

  function esc(s) { return window.escHtml(s); }

  /* ---------------- প্রিন্ট ---------------- */
  function print(v) {
    var area = document.querySelector(".print-area");
    if (!area) {
      area = document.createElement("div");
      area.className = "print-area";
      document.body.appendChild(area);
    }
    area.innerHTML = html(v);
    document.body.classList.add("printing");
    var cleanup = function () {
      document.body.classList.remove("printing");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    setTimeout(cleanup, 1500);
  }

  /* ---------------- Canvas স্লিপ (PNG) ---------------- */
  function ensureFonts() {
    var list = [
      "700 46px 'Baloo Da 2'",
      "800 44px 'Baloo Da 2'",
      "600 30px 'Hind Siliguri'",
      "700 30px 'Hind Siliguri'",
      "700 26px 'Hind Siliguri'",
      "500 26px 'Hind Siliguri'"
    ];
    return Promise.all(list.map(function (f) { return document.fonts.load(f).catch(function () {}); }))
      .then(function () { return document.fonts.ready; });
  }

  function loadImage(src) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }

  function canvas(v) {
    return ensureFonts().then(function () {
      return loadImage(CAND().photoId);
    }).then(function (photo) {
      var W = 1240, H = 1760;
      var cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      var x = cv.getContext("2d");

      // বেস
      x.fillStyle = "#FFFFFF";
      x.fillRect(0, 0, W, H);

      // বাইরের সোনালি বর্ডার
      x.strokeStyle = "#FFB703";
      x.lineWidth = 10;
      x.strokeRect(18, 18, W - 36, H - 36);
      x.strokeStyle = "#0A4230";
      x.lineWidth = 4;
      x.strokeRect(34, 34, W - 68, H - 68);

      // হেডার ব্যান্ড
      var hy = 50, hh = 190;
      x.fillStyle = "#0A4230";
      x.fillRect(34, hy, W - 68, hh);
      x.fillStyle = "#10764F";
      x.fillRect(34, hy, W - 68, 12);

      // পতাকা আইকন
      x.fillStyle = "#0D5A3F";
      x.fillRect(70, hy + 46, 120, 84);
      x.strokeStyle = "#FFFFFF";
      x.lineWidth = 3;
      x.strokeRect(70, hy + 46, 120, 84);
      x.fillStyle = "#F42A41";
      x.beginPath();
      x.arc(118, hy + 88, 30, 0, Math.PI * 2);
      x.fill();

      // হেডার টেক্সট
      x.fillStyle = "#FFFFFF";
      x.font = "700 40px 'Baloo Da 2', sans-serif";
      x.fillText(SITE.election.title, 230, hy + 78);
      x.fillStyle = "#CBE2D6";
      x.font = "600 27px 'Hind Siliguri', sans-serif";
      x.fillText(SITE.election.area + "  ·  " + SITE.union.name, 230, hy + 128);

      // পদপ্রার্থী ব্লক
      var cy = hy + hh + 26;
      x.fillStyle = "#FDFBF4";
      x.fillRect(54, cy, W - 108, 230);
      x.strokeStyle = "#E7DFC9";
      x.lineWidth = 2;
      x.strokeRect(54, cy, W - 108, 230);

      if (photo) {
        // কভার-ফিট ফটো
        var pw = 150, ph = 180, px = 84, py = cy + 25;
        var scale = Math.max(pw / photo.width, ph / photo.height);
        var sw = pw / scale, sh = ph / scale;
        var sx = (photo.width - sw) / 2, sy2 = 0;
        x.save();
        x.beginPath();
        var r = 10;
        x.moveTo(px + r, py);
        x.arcTo(px + pw, py, px + pw, py + ph, r);
        x.arcTo(px + pw, py + ph, px, py + ph, r);
        x.arcTo(px, py + ph, px, py, r);
        x.arcTo(px, py, px + pw, py, r);
        x.closePath();
        x.clip();
        x.drawImage(photo, sx, sy2, sw, sh, px, py, pw, ph);
        x.restore();
        x.strokeStyle = "#FFB703";
        x.lineWidth = 5;
        x.strokeRect(px, py, pw, ph);
      }

      x.fillStyle = "#14291F";
      x.font = "800 44px 'Baloo Da 2', sans-serif";
      x.fillText(CAND().name, 270, cy + 72);
      x.fillStyle = "#C61E31";
      x.font = "700 29px 'Hind Siliguri', sans-serif";
      x.fillText(CAND().role + " — " + SITE.union.name, 270, cy + 122);
      x.fillStyle = "#0D5A3F";
      x.font = "700 26px 'Hind Siliguri', sans-serif";
      x.fillText(CAND().party + " মনোনীত", 270, cy + 168);

      // ভোটার তথ্য
      var iy = cy + 258;
      var rows = [
        ["নাম", v.name],
        [v.gender === "মহিলা" ? "পিতা/স্বামী" : "পিতা", v.father],
        ["ওয়ার্ড", bn(v.ward) + " নং"],
        ["গ্রাম", v.village],
        ["কেন্দ্র", v.center],
        ["বুথ", v.booth],
        ["লিঙ্গ", v.gender]
      ];
      x.font = "700 28px 'Hind Siliguri', sans-serif";
      rows.forEach(function (row, i) {
        var ry = iy + i * 62;
        x.fillStyle = "#0D5A3F";
        x.fillText(row[0], 84, ry);
        x.fillStyle = "#14291F";
        x.font = "600 28px 'Hind Siliguri', sans-serif";
        x.fillText(String(row[1]), 380, ry);
        x.strokeStyle = "#D8D0B8";
        x.lineWidth = 1.6;
        x.setLineDash([5, 5]);
        x.beginPath();
        x.moveTo(84, ry + 18);
        x.lineTo(W - 84, ry + 18);
        x.stroke();
        x.setLineDash([]);
        x.font = "700 28px 'Hind Siliguri', sans-serif";
      });

      // সিরিয়াল বক্স
      var sy3 = iy + rows.length * 62 + 26;
      x.fillStyle = "#DFF3EA";
      x.fillRect(54, sy3, W - 108, 120);
      x.strokeStyle = "#10764F";
      x.lineWidth = 3;
      x.strokeRect(54, sy3, W - 108, 120);
      x.fillStyle = "#0A4230";
      x.font = "700 30px 'Hind Siliguri', sans-serif";
      x.fillText("ভোটার সিরিয়াল নম্বর", 90, sy3 + 72);
      x.fillStyle = "#C61E31";
      x.font = "800 58px 'Baloo Da 2', sans-serif";
      x.textAlign = "right";
      x.fillText(bn(v.serial), W - 100, sy3 + 86);
      x.textAlign = "left";

      // ফুটার
      var fy = sy3 + 150;
      x.fillStyle = "#5E7168";
      x.font = "600 25px 'Hind Siliguri', sans-serif";
      x.textAlign = "center";
      x.fillText("ভোটদানের দিন এই স্লিপটি সঙ্গে রাখুন — " + CAND().name + " (" + CAND().partyShort + ")-কে চেয়ারম্যান পদে ভোট দিন", W / 2, fy);
      x.fillText("স্লিপ প্রশ্নে: হোয়াটসঅ্যাপ ০১৩৩২০১৭১২৪", W / 2, fy + 44);
      x.fillStyle = "#C61E31";
      x.font = "700 26px 'Hind Siliguri', sans-serif";
      x.fillText("লাল-সবুজের প্রেমে, টেপামধুপুরের সেবায়", W / 2, fy + 92);
      x.textAlign = "left";

      return cv;
    });
  }

  function download(v) {
    return canvas(v).then(function (cv) {
      var a = document.createElement("a");
      a.download = "voter-slip-" + String(v.serial).padStart(6, "0") + ".png";
      a.href = cv.toDataURL("image/png");
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
  }

  window.SlipGen = { html: html, print: print, canvas: canvas, download: download };
})();
