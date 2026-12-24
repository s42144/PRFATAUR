/* =========================================================
   map.js — ইন্টারঅ্যাকটিভ SVG ওয়ার্ড ম্যাপ + লিফলেট মানচিত্র
   ========================================================= */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    if (!window.SITE) return;
    buildWardMap();
    buildLeaflet();
  });

  /* ================= SVG ওয়ার্ড ম্যাপ ================= */
  // স্কেচ ম্যাপ: জ্যামিতিক আকৃতি প্রাথমিক — নির্ভুল সীমানা নয়
  var SHAPES = {
    1: [[70, 60, 250, 50, 262, 148, 180, 202, 78, 192]],
    2: [[250, 50, 430, 58, 446, 152, 352, 208, 262, 148]],
    3: [[430, 58, 640, 70, 630, 162, 540, 214, 446, 152]],
    4: [[78, 192, 180, 202, 202, 292, 192, 356, 85, 352]],
    5: [[180, 202, 352, 208, 362, 292, 347, 362, 202, 292]],
    6: [[352, 208, 540, 214, 532, 302, 522, 358, 347, 362]],
    7: [[85, 352, 192, 356, 212, 442, 192, 502, 90, 492]],
    8: [[192, 356, 347, 362, 357, 447, 332, 508, 212, 442]],
    9: [[347, 362, 522, 358, 542, 444, 522, 504, 332, 508]]
  };
  var CENTROIDS = { 1: [158, 122], 2: [336, 124], 3: [522, 126], 4: [150, 272], 5: [272, 282], 6: [440, 278], 7: [152, 422], 8: [276, 424], 9: [436, 424] };
  var FILLS = ["#10764F", "#0D5A3F", "#159163"];
  var bnDigits = "০১২৩৪৫৬৭৮৯";
  function bnNum(n) { return String(n).replace(/\d/g, function (d) { return bnDigits[+d]; }); }

  var selectedWard = 1;

  function buildWardMap() {
    var host = document.getElementById("wardMap");
    if (!host) return;

    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 780 570");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "৬ নং টেপামধুপুর ইউনিয়নের ৯টি ওয়ার্ডের স্কেচ মানচিত্র");

    var bg = elNS("rect", { x: 0, y: 0, width: 780, height: 570, fill: "#F7F3E6", rx: 16 });
    svg.appendChild(bg);

    // তিস্তা নদী (পূর্ব সীমানা) — আলংকারিক
    var river = elNS("path", {
      d: "M652 26 C690 90 648 150 676 210 C700 260 662 320 684 380 C700 430 668 490 690 545 L746 545 C726 490 756 430 742 380 C724 320 760 260 738 210 C714 150 754 90 722 26 Z",
      fill: "#8FC7E8", opacity: "0.55"
    });
    svg.appendChild(river);
    var riverLbl = elNS("text", { x: 702, y: 290, fill: "#2A6FA8", "font-size": 15, "font-weight": 700, "text-anchor": "middle", transform: "rotate(90 702 290)" });
    riverLbl.textContent = "তিস্তা নদী (পূর্বে)";
    svg.appendChild(riverLbl);

    // ওয়ার্ড অঞ্চল
    for (var w = 1; w <= 9; w++) {
      var pts = SHAPES[w][0];
      var g = elNS("g", { "class": "wz", "data-ward": w, tabindex: 0, role: "button" });
      var poly = elNS("polygon", {
        points: pts.join(" "),
        fill: FILLS[(w - 1) % 3],
        stroke: "#06301F",
        "stroke-width": 2,
        "stroke-linejoin": "round",
        "class": "wz-shape"
      });
      g.appendChild(poly);

      var c = CENTROIDS[w];
      var t1 = elNS("text", { x: c[0], y: c[1] - 4, fill: "#FFFFFF", "font-size": 34, "font-weight": 800, "text-anchor": "middle", "font-family": "'Baloo Da 2', sans-serif" });
      t1.textContent = bnNum(w);
      var t2 = elNS("text", { x: c[0], y: c[1] + 20, fill: "#FFE9B0", "font-size": 13.5, "font-weight": 700, "text-anchor": "middle" });
      t2.textContent = "নং ওয়ার্ড";
      var wardData = SITE.wards[w - 1];
      var vName = wardData && wardData.villages.length ? wardData.villages.join(", ") : "";
      var t3 = elNS("text", { x: c[0], y: c[1] + 40, fill: "#D9EFE4", "font-size": 11.5, "font-weight": 600, "text-anchor": "middle" });
      t3.textContent = vName.length > 26 ? vName.slice(0, 25) + "…" : vName;
      g.appendChild(t1); g.appendChild(t2); g.appendChild(t3);

      g.addEventListener("click", function () { selectWard(parseInt(this.getAttribute("data-ward"), 10)); });
      g.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectWard(parseInt(this.getAttribute("data-ward"), 10)); }
      });
      svg.appendChild(g);
    }

    // প্রতিবেশী লেবেল
    addNb(svg, 370, 30, "উত্তরে বালাপাড়া ইউনিয়ন", "middle");
    addNb(svg, 370, 560, "দক্ষিণে ছাওলা ইউনিয়ন (পীরগাছা)", "middle");
    addNb(svg, 22, 285, "পশ্চিমে অন্নদানগর ইউনিয়ন", "middle", "rotate(-90 22 285)");
    addNb(svg, 764, 285, "পূর্বে বিদ্যানন্দ (রাজারহাট)", "middle", "rotate(90 764 285)");

    host.innerHTML = "";
    host.appendChild(svg);

    selectWard(1);
  }

  function addNb(svg, x, y, txt, anchor, transform) {
    var t = elNS("text", { x: x, y: y, fill: "#7B6F52", "font-size": 14, "font-weight": 700, "text-anchor": anchor || "start" });
    if (transform) t.setAttribute("transform", transform);
    t.textContent = txt;
    svg.appendChild(t);
  }

  function elNS(tag, attrs) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }

  function selectWard(no) {
    selectedWard = no;
    document.querySelectorAll(".wz").forEach(function (g) {
      var active = parseInt(g.getAttribute("data-ward"), 10) === no;
      g.classList.toggle("active", active);
      var poly = g.querySelector(".wz-shape");
      if (poly) poly.setAttribute("stroke-width", active ? 4 : 2);
    });
    var ward = SITE.wards[no - 1];
    var wpNum = document.getElementById("wpNum");
    var wpName = document.getElementById("wpName");
    var wpSub = document.getElementById("wpSub");
    var wpVillages = document.getElementById("wpVillages");
    var wpChips = document.getElementById("wpChips");
    var wpBtn = document.getElementById("wpBtn");
    if (wpNum) wpNum.textContent = bnNum(no);
    if (wpName) wpName.textContent = bnNum(no) + " নং ওয়ার্ড";
    if (wpSub) wpSub.textContent = SITE.union.name + ", " + SITE.union.upazila;
    var vs = ward.villages.length ? ward.villages.join(", ") : "তথ্য হালনাগাদ চলমান";
    if (wpVillages) wpVillages.textContent = vs;
    if (wpChips) {
      wpChips.innerHTML = ward.villages.map(function (v) {
        return "<span class='village-chip'>" + icon("pin", "", 13) + " " + escHtml(v) + "</span>";
      }).join("");
    }
    if (wpBtn) wpBtn.href = "voters.html?ward=" + no;
    // ভোটার সংখ্যা (নমুনা ডেটা থেকে গণনা)
    var count = SITE.sampleVoters.filter(function (v) { return v.ward === no; }).length;
    var wpVoters = document.getElementById("wpVoters");
    if (wpVoters) {
      wpVoters.textContent = window.DB && DB.isFirebase()
        ? "Firestore থেকে লোড হচ্ছে…"
        : "নমুনা তালিকায় " + bnNum(count) + " জন — প্রকৃত তালিকা Firebase যুক্ত হলে দেখা যাবে";
    }
  }

  /* ================= লিফলেট মানচিত্র ================= */
  // গ্রামের আনুমানিক অবস্থান (ইউনিয়ন কেন্দ্র ঘিরে) — প্রদর্শনের জন্য
  var VILLAGE_POS = {
    "টেপামধুপুর": [0.000, 0.002],
    "রাজিব": [-0.008, -0.009],
    "জিগাবাড়ী": [-0.009, -0.002],
    "গণাই": [-0.008, 0.005],
    "বাজেমজকুর": [-0.002, -0.011],
    "বিশ্বনাথ": [-0.004, -0.005],
    "হয়বত খা": [-0.004, 0.007],
    "নিজদর্পা": [0.005, -0.005],
    "আরাজি কানুয়া": [0.006, -0.011],
    "নিলাম খরিদা সদরা": [0.006, 0.005],
    "সদরা তালুক": [0.007, 0.011],
    "বিনোদ মাঝি": [0.000, 0.012],
    "হরিচরণ শর্মা": [-0.006, 0.012]
  };

  function buildLeaflet() {
    var host = document.getElementById("leafletMap");
    if (!host) return;
    if (typeof L === "undefined") {
      var fb = document.getElementById("mapFallback");
      if (fb) fb.style.display = "block";
      host.style.display = "none";
      return;
    }
    var c = SITE.union.center;
    var map = L.map(host, { scrollWheelZoom: false, gestureHandling: true });
    map.setView([c.lat, c.lng], 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    // আনুমানিক ইউনিয়ন সীমানা
    L.circle([c.lat, c.lng], {
      radius: 1300, color: "#10764F", weight: 2, dashArray: "6 6", fillColor: "#10764F", fillOpacity: 0.06
    }).addTo(map).bindPopup("<b>" + SITE.union.name + "</b><br>সীমানা আনুমানিক — প্রদর্শনের উদ্দেশ্যে");

    // ইউনিয়ন কেন্দ্র
    L.circleMarker([c.lat, c.lng], { radius: 9, color: "#fff", weight: 3, fillColor: "#10764F", fillOpacity: 1 })
      .addTo(map).bindPopup("<b>ইউনিয়ন কেন্দ্র</b><br>" + SITE.union.name + "<br>" + SITE.union.upazila + ", " + SITE.union.district);

    // গ্রাম মার্কার
    Object.keys(VILLAGE_POS).forEach(function (v) {
      var off = VILLAGE_POS[v];
      L.circleMarker([c.lat + off[0], c.lng + off[1]], { radius: 7, color: "#fff", weight: 2, fillColor: "#F42A41", fillOpacity: 1 })
        .addTo(map)
        .bindTooltip(v, { permanent: false, direction: "top" })
        .bindPopup("<b>" + v + " গ্রাম</b><br>অবস্থান আনুমানিক");
    });

    map.on("click", function () { if (!map.scrollWheelZoom.enabled()) map.scrollWheelZoom.enable(); });
    setTimeout(function () { map.invalidateSize(); }, 400);
  }
})();
