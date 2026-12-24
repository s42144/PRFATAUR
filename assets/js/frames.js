/* =========================================================
   frames.js — ফ্রেম স্টুডিও: ছবি আপলোড, ফ্রেম ডিজাইন, ডাউনলোড
   সব ফ্রেম Canvas-এ প্রোগ্রামেটিকভাবে আঁকা (কোনো বাহ্যিক ছবি নয়)
   ========================================================= */
(function () {
  "use strict";

  var state = {
    photo: null,
    frameId: "flag",
    ratio: "1:1",
    zoom: 1,
    panX: 0,
    panY: 0,
    userName: "",
    dragging: false,
    lastX: 0,
    lastY: 0
  };

  var RATIOS = {
    "1:1": { w: 1080, h: 1080, label: "১:১ প্রোফাইল" },
    "4:5": { w: 1080, h: 1350, label: "৪:৫ পোস্ট" }
  };

  var FRAMES = [
    { id: "flag", name: "লাল-সবুজ ফ্রেম" },
    { id: "ncp", name: "এনসিপি প্রচারণা" },
    { id: "supporter", name: "সমর্থক ব্যাজ" },
    { id: "profile", name: "প্রোফাইল রিং" }
  ];

  document.addEventListener("DOMContentLoaded", function () {
    if (!window.SITE) return;
    ensureFonts().then(function () {
      buildFrameOptions();
      bindUI();
      renderMain();
    });
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      a.href = "https://wa.me/" + SITE.contact.whatsappIntl + "?text=" + encodeURIComponent(SITE.contact.whatsappMessage);
    });
  });

  function ensureFonts() {
    var list = ["800 64px 'Baloo Da 2'", "700 44px 'Baloo Da 2'", "700 34px 'Hind Siliguri'", "600 34px 'Hind Siliguri'"];
    return Promise.all(list.map(function (f) { return document.fonts.load(f).catch(function () {}); }))
      .then(function () { return document.fonts.ready; });
  }

  /* ---------------- UI ---------------- */
  function buildFrameOptions() {
    var host = document.getElementById("framePicker");
    host.innerHTML = FRAMES.map(function (f) {
      return "<button type='button' class='frame-opt" + (f.id === state.frameId ? " active" : "") + "' data-frame='" + f.id + "'>" +
        "<canvas width='270' height='270' data-preview='" + f.id + "'></canvas>" +
        "<span class='fo-name'>" + f.name + "</span></button>";
    }).join("");
    FRAMES.forEach(function (f) {
      var cv = host.querySelector("[data-preview='" + f.id + "']");
      drawFrame(f.id, cv.getContext("2d"), 270, 270, null, "");
    });
    host.querySelectorAll("[data-frame]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.frameId = b.getAttribute("data-frame");
        host.querySelectorAll(".frame-opt").forEach(function (o) { o.classList.remove("active"); });
        b.classList.add("active");
        renderMain();
      });
    });
  }

  function bindUI() {
    var dz = document.getElementById("dropZone");
    var file = document.getElementById("fileInput");
    var cam = document.getElementById("camInput");

    [file, cam].forEach(function (inp) {
      inp && inp.addEventListener("change", function () {
        if (inp.files && inp.files[0]) readPhoto(inp.files[0]);
      });
    });
    ["dragenter", "dragover"].forEach(function (ev) {
      dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.add("drag"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      dz.addEventListener(ev, function (e) { e.preventDefault(); dz.classList.remove("drag"); });
    });
    dz.addEventListener("drop", function (e) {
      var f = e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) readPhoto(f);
    });

    document.querySelectorAll("[data-ratio]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.ratio = b.getAttribute("data-ratio");
        document.querySelectorAll("[data-ratio]").forEach(function (o) { o.classList.remove("active"); });
        b.classList.add("active");
        renderMain();
      });
    });

    var zoom = document.getElementById("zoomRange");
    zoom.addEventListener("input", function () {
      state.zoom = parseFloat(zoom.value);
      renderMain();
    });

    var nameInp = document.getElementById("nameInput");
    nameInp.addEventListener("input", function () {
      state.userName = nameInp.value.trim();
      renderMain();
    });

    var reset = document.getElementById("resetBtn");
    reset.addEventListener("click", function () {
      state.photo = null; state.zoom = 1; state.panX = 0; state.panY = 0; state.userName = "";
      zoom.value = 1; nameInp.value = "";
      renderMain();
    });

    var down = document.getElementById("downloadBtn");
    down.addEventListener("click", function () {
      if (!state.photo) { window.showToast("আগে নিজের ছবি আপলোড করুন।", "warn"); return; }
      down.disabled = true;
      down.innerHTML = icon("refresh", "spin", 18) + " তৈরি হচ্ছে...";
      var r = RATIOS[state.ratio];
      var cv = document.createElement("canvas");
      cv.width = r.w; cv.height = r.h;
      drawFrame(state.frameId, cv.getContext("2d"), r.w, r.h, state.photo, state.userName);
      cv.toBlob(function (blob) {
        var a = document.createElement("a");
        a.download = "tepa-frame-" + state.frameId + ".png";
        a.href = URL.createObjectURL(blob);
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        window.showToast("ফ্রেমযুক্ত ছবি ডাউনলোড হয়েছে — এখন প্রোফাইলে ব্যবহার করুন।", "ok");
        down.disabled = false;
        down.innerHTML = icon("download", "", 18) + " ছবি ডাউনলোড (PNG)";
      }, "image/png");
    });

    // ক্যানভাসে ড্র্যাগ করে ছবির অবস্থান বদল
    var stage = document.getElementById("mainCanvas");
    stage.addEventListener("pointerdown", function (e) {
      if (!state.photo) return;
      state.dragging = true;
      state.lastX = e.clientX; state.lastY = e.clientY;
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", function (e) {
      if (!state.dragging) return;
      var scale = state.canvas.width / stage.clientWidth;
      state.panX += (e.clientX - state.lastX) * scale;
      state.panY += (e.clientY - state.lastY) * scale;
      state.lastX = e.clientX; state.lastY = e.clientY;
      renderMain();
    });
    stage.addEventListener("pointerup", function () { state.dragging = false; });
  }

  function readPhoto(f) {
    if (!/^image\//.test(f.type)) { window.showToast("শুধুমাত্র ছবি ফাইল আপলোড করুন।", "warn"); return; }
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        state.photo = img;
        state.panX = 0; state.panY = 0;
        renderMain();
        window.showToast("ছবি আপলোড সম্পন্ন — এখন ফ্রেম বাছুন।", "ok");
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(f);
  }

  function renderMain() {
    var cv = document.getElementById("mainCanvas");
    var r = RATIOS[state.ratio];
    if (state.canvas !== cv) state.canvas = cv;
    if (cv.width !== r.w) { cv.width = r.w; cv.height = r.h; }
    drawFrame(state.frameId, cv.getContext("2d"), r.w, r.h, state.photo, state.userName);
    // ডাউনলোড বাটন স্টেট
    var down = document.getElementById("downloadBtn");
    down.disabled = !state.photo;
  }

  /* ---------------- আঁকার সহায়ক ---------------- */
  function rr(x, px, py, pw, ph, r) {
    x.beginPath();
    x.moveTo(px + r, py);
    x.arcTo(px + pw, py, px + pw, py + ph, r);
    x.arcTo(px + pw, py + ph, px, py + ph, r);
    x.arcTo(px, py + ph, px, py, r);
    x.arcTo(px, py, px + pw, py, r);
    x.closePath();
  }

  function photoRect(f) {
    // ফ্রেম অনুযায়ী ছবির অবস্থান
    var W = f.canvas.width, H = f.canvas.height;
    switch (state.frameId) {
      case "flag": return { x: 84, y: 128, w: W - 168, h: H - 128 - 196 };
      case "ncp": return { x: 72, y: 108, w: W - 144, h: H - 108 - 236 };
      case "supporter": return { x: 0, y: 0, w: W, h: H - 300 };
      case "profile": return { x: 0, y: 0, w: W, h: H };
    }
  }

  function drawPhoto(f, x, photo) {
    var pr = photoRect(f);
    if (!photo) {
      // প্লেসহোল্ডার
      var g = x.createLinearGradient(pr.x, pr.y, pr.x + pr.w, pr.y + pr.h);
      g.addColorStop(0, "#DFF3EA"); g.addColorStop(1, "#C6E4D4");
      x.fillStyle = g;
      rr(x, pr.x, pr.y, pr.w, pr.h, 12);
      x.fill();
      x.fillStyle = "#0D5A3F";
      x.font = "700 " + Math.round(pr.w / 18) + "px 'Hind Siliguri', sans-serif";
      x.textAlign = "center";
      x.fillText("নিজের ছবি আপলোড করুন", pr.x + pr.w / 2, pr.y + pr.h / 2);
      x.textAlign = "left";
      return;
    }
    var scale = Math.max(pr.w / photo.width, pr.h / photo.height) * state.zoom;
    var sw = pr.w / scale, sh = pr.h / scale;
    var cx = photo.width / 2 + (state.panX / scale);
    var cy = photo.height / 2 + (state.panY / scale);
    var sx = Math.min(Math.max(0, cx - sw / 2), photo.width - sw);
    var sy = Math.min(Math.max(0, cy - sh / 2), photo.height - sh);
    x.save();
    rr(x, pr.x, pr.y, pr.w, pr.h, 12);
    x.clip();
    x.drawImage(photo, sx, sy, sw, sh, pr.x, pr.y, pr.w, pr.h);
    x.restore();
  }

  function drawFrame(id, x, W, H, photo, userText) {
    // ভিউকন্স্ট স্কেলিং: প্রিভিউ ক্যানভাস (270) ও মেইন (1080) একই কোডে আঁকা হয়
    var k = W / 1080; // scale factor
    x.clearRect(0, 0, W, H);
    x.save();
    x.scale(1, 1);
    // সব মাপ k দিয়ে গুণিত বেস মাপে আঁকা — নিচের হেল্পারে
    var ctx = makeScaled(x, k, W / k, H / k);
    DRAW[id](ctx, photo, userText || "");
    x.restore();
    // প্রিভিউ ক্যানভাসে photoRect মূল সাইজ ধরে আঁকা হয় — drawPhoto সরাসরি ব্যবহার করে না
  }

  // স্কেলড কনটেক্সট: 1080-বেস কোঅর্ডিনেটে কাজ করার জন্য (প্লেইন র‍্যাপার)
  function makeScaled(x, k, w, h) {
    var real = x;
    var proxy = { canvas: { width: w, height: h } };

    // স্কেলযোগ্য মেথড — শুধু কোঅর্ডিনেট/ব্যাসার্ধ স্কেল হয় (কোণ নয়)
    var scaled = ["fillRect", "strokeRect", "clearRect", "moveTo", "lineTo", "arcTo", "rect", "fillText", "strokeText", "translate"];
    scaled.forEach(function (m) {
      proxy[m] = function () {
        var args = [];
        for (var i = 0; i < arguments.length; i++) {
          args.push(typeof arguments[i] === "number" ? arguments[i] * k : arguments[i]);
        }
        return real[m].apply(real, args);
      };
    });

    // arc / ellipse: কোঅর্ডিনেট ও ব্যাসার্ধ স্কেল, কিন্তু কোণ (angle) অপরিবর্তিত
    proxy.arc = function (cx, cy, r, a0, a1, ccw) {
      return real.arc.call(real, cx * k, cy * k, r * k, a0, a1, ccw);
    };
    proxy.ellipse = function (cx, cy, rx, ry, rot, a0, a1, ccw) {
      return real.ellipse.call(real, cx * k, cy * k, rx * k, ry * k, rot, a0, a1, ccw);
    };
    // rotate: কোণ — স্কেল হবে না
    proxy.rotate = function (a) { return real.rotate.call(real, a); };

    // drawImage: সোর্স কোঅর্ডিনেট (ছবির পিক্সেল) স্কেল হয় না, শুধু ডেস্টিনেশন স্কেল হয়
    proxy.drawImage = function (img) {
      if (arguments.length >= 9) {
        return real.drawImage(img, arguments[1], arguments[2], arguments[3], arguments[4],
          arguments[5] * k, arguments[6] * k, arguments[7] * k, arguments[8] * k);
      }
      if (arguments.length >= 5) {
        return real.drawImage(img, arguments[1] * k, arguments[2] * k, arguments[3] * k, arguments[4] * k);
      }
      return real.drawImage(img, arguments[1] * k, arguments[2] * k);
    };

    // প্যাস-থ্রু মেথড
    ["save", "restore", "beginPath", "closePath", "clip", "fill", "stroke", "setLineDash"].forEach(function (m) {
      proxy[m] = function () { return real[m].apply(real, arguments); };
    });

    // গ্রেডিয়েন্ট ফ্যাক্টরি
    proxy.createLinearGradient = function (x0, y0, x1, y1) { return real.createLinearGradient(x0 * k, y0 * k, x1 * k, y1 * k); };
    proxy.createRadialGradient = function (x0, y0, r0, x1, y1, r1) { return real.createRadialGradient(x0 * k, y0 * k, r0 * k, x1 * k, y1 * k, r1 * k); };
    proxy.roundRectPath = function (px, py, pw, ph, r) { rr(real, px * k, py * k, pw * k, ph * k, r * k); };

    // প্রপার্টি: ফন্ট ও লাইন-উইডথ স্কেল হয়, বাকি সরাসরি
    ["font", "lineWidth", "strokeStyle", "fillStyle", "textAlign", "textBaseline", "globalAlpha", "lineCap", "lineJoin"].forEach(function (p) {
      Object.defineProperty(proxy, p, {
        get: function () { return real[p]; },
        set: function (v) {
          real[p] = p === "font" ? scaleFont(v, k) : (p === "lineWidth" ? v * k : v);
        }
      });
    });

    return proxy;
  }

  function scaleFont(f, k) {
    // ফন্ট স্ট্রিং-এর প্রথম "Npx" অংশ স্কেল করে — যেমন "700 30px 'Hind Siliguri', sans-serif"
    return f.replace(/(\d+(?:\.\d+)?)px/, function (_, num) { return (parseFloat(num) * k) + "px"; });
  }

  /* ================= ফ্রেম ডিজাইন (1080-বেস কোঅর্ডিনেট) ================= */
  var DRAW = {

    /* ---- ১. লাল-সবুজ ফ্রেম ---- */
    flag: function (x, photo, userText) {
      var W = x.canvas.width, H = x.canvas.height;
      // ব্যাকগ্রাউন্ড
      var g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#0D5A3F"); g.addColorStop(1, "#07301F");
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      // পতাকা বৃত্ত ডান-উপরে
      x.fillStyle = "#F42A41";
      x.beginPath();
      x.arc(W - 90, 90, 64, 0, Math.PI * 2);
      x.fill();
      x.strokeStyle = "#FFB703";
      x.lineWidth = 5;
      x.beginPath();
      x.arc(W - 90, 90, 78, 0, Math.PI * 2);
      x.stroke();
      // ছবি
      var pr = { x: 84, y: 128, w: W - 168, h: H - 324 };
      drawPhotoIn(x, photo, pr.x, pr.y, pr.w, pr.h, 16);
      // সোনালি বর্ডার
      x.strokeStyle = "#FFB703";
      x.lineWidth = 6;
      rr(x, pr.x - 10, pr.y - 10, pr.w + 20, pr.h + 20, 20);
      x.stroke();
      // উপরের রিবন
      x.fillStyle = "#F42A41";
      rr(x, 140, 44, W - 280, 62, 31);
      x.fill();
      x.fillStyle = "#FFFFFF";
      x.font = "700 30px 'Hind Siliguri', sans-serif";
      x.textAlign = "center";
      x.fillText("৬ নং টেপামধুপুর ইউনিয়ন পরিষদ নির্বাচন", W / 2, 85);
      // নিচের ব্যান্ড
      x.fillStyle = "rgba(255,255,255,0.06)";
      x.fillRect(54, H - 178, W - 108, 124);
      x.fillStyle = "#FFFFFF";
      x.font = "800 42px 'Baloo Da 2', sans-serif";
      x.fillText("প্রফেসর মোঃ আতাউর রহমান", W / 2, H - 122);
      x.fillStyle = "#FFB703";
      x.font = "700 28px 'Hind Siliguri', sans-serif";
      x.fillText("চেয়ারম্যান পদপ্রার্থী · জাতীয় নাগরিক পার্টি (এনসিপি) মনোনীত", W / 2, H - 72);
      x.textAlign = "left";
    },

    /* ---- ২. এনসিপি প্রচারণা ---- */
    ncp: function (x, photo, userText) {
      var W = x.canvas.width, H = x.canvas.height;
      var g = x.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#07301F"); g.addColorStop(0.5, "#0D5A3F"); g.addColorStop(1, "#0A4230");
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      // কোণার সোনালি লাইন
      x.strokeStyle = "#FFB703";
      x.lineWidth = 8;
      x.beginPath(); x.moveTo(48, 130); x.lineTo(48, 48); x.lineTo(130, 48); x.stroke();
      x.beginPath(); x.moveTo(W - 48, H - 130); x.lineTo(W - 48, H - 48); x.lineTo(W - 130, H - 48); x.stroke();
      // এমব্লেম
      x.fillStyle = "#FFB703";
      x.beginPath(); x.arc(W / 2, 96, 56, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#0A4230";
      x.font = "800 54px 'Baloo Da 2', sans-serif";
      x.textAlign = "center";
      x.fillText("NCP", W / 2, 116);
      // ছবি
      var pr = { x: 72, y: 108, w: W - 144, h: H - 108 - 236 };
      drawPhotoIn(x, photo, pr.x, pr.y + 20, pr.w, pr.h - 20, 14);
      x.strokeStyle = "#FFB703";
      x.lineWidth = 5;
      rr(x, pr.x, pr.y + 10, pr.w, pr.h, 16);
      x.stroke();
      // টেক্সট
      x.fillStyle = "#FFFFFF";
      x.font = "800 46px 'Baloo Da 2', sans-serif";
      x.fillText("প্রফেসর মোঃ আতাউর রহমান", W / 2, H - 128);
      x.fillStyle = "#FFB703";
      x.font = "700 30px 'Hind Siliguri', sans-serif";
      x.fillText("লাল-সবুজের প্রেমে, টেপামধুপুরের সেবায়", W / 2, H - 74);
      x.textAlign = "left";
    },

    /* ---- ৩. সমর্থক ব্যাজ ---- */
    supporter: function (x, photo, userText) {
      var W = x.canvas.width, H = x.canvas.height;
      x.fillStyle = "#FDF9EE";
      x.fillRect(0, 0, W, H);
      // ছবি (উপরে ফুল-ব্লিড)
      var pr = { x: 0, y: 0, w: W, h: H - 300 };
      drawPhotoIn(x, photo, 0, 0, W, H - 300, 0);
      // গ্রেডিয়েন্ট ওভারলে
      var og = x.createLinearGradient(0, H - 420, 0, H - 300);
      og.addColorStop(0, "rgba(7,48,31,0)");
      og.addColorStop(1, "rgba(7,48,31,0.85)");
      x.fillStyle = og;
      x.fillRect(0, H - 420, W, 120);
      // হেডার স্ট্রিপ
      x.fillStyle = "#F42A41";
      x.fillRect(0, H - 300, W, 92);
      x.fillStyle = "#FFFFFF";
      x.font = "800 40px 'Baloo Da 2', sans-serif";
      x.textAlign = "center";
      x.fillText("আমি সমর্থন জানাই — আতাউর রহমানকে", W / 2, H - 240);
      // নিচের ব্যাজ
      x.fillStyle = "#0A4230";
      x.fillRect(0, H - 208, W, 208);
      x.fillStyle = "#FFB703";
      x.beginPath(); x.arc(110, H - 104, 54, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#0A4230";
      x.font = "800 34px 'Baloo Da 2', sans-serif";
      x.fillText("NCP", 110, H - 92);
      x.fillStyle = "#FFFFFF";
      x.font = "700 34px 'Hind Siliguri', sans-serif";
      x.textAlign = "left";
      x.fillText(userText ? "সমর্থক: " + userText : "গর্বিত সমর্থক — ৬ নং টেপামধুপুর", 200, H - 128);
      x.fillStyle = "#9FC9B6";
      x.font = "600 27px 'Hind Siliguri', sans-serif";
      x.fillText("প্রফেসর মোঃ আতাউর রহমান · এনসিপি মনোনীত চেয়ারম্যান পদপ্রার্থী", 200, H - 78);
      x.textAlign = "left";
    },

    /* ---- ৪. প্রোফাইল রিং ---- */
    profile: function (x, photo, userText) {
      var W = x.canvas.width, H = x.canvas.height;
      var cx = W / 2, cy = H / 2;
      var R = Math.min(W, H) / 2 - 192; // নিচের টেক্সটের জায়গা রেখে
      // সবুজ রিং
      x.fillStyle = "#0D5A3F";
      x.beginPath(); x.arc(cx, cy, R + 72, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#10764F";
      x.beginPath(); x.arc(cx, cy, R + 52, 0, Math.PI * 2); x.fill();
      // সোনালি ড্যাশ রিং
      x.strokeStyle = "#FFB703";
      x.lineWidth = 10;
      x.setLineDash([34, 22]);
      x.beginPath(); x.arc(cx, cy, R + 24, 0, Math.PI * 2); x.stroke();
      x.setLineDash([]);
      // ছবি বৃত্ত
      x.save();
      x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.closePath(); x.clip();
      if (photo) {
        var scale = Math.max(R * 2 / photo.width, R * 2 / photo.height) * state.zoom;
        var sw = R * 2 / scale, sh = R * 2 / scale;
        var sx = Math.min(Math.max(0, photo.width / 2 + state.panX / scale - sw / 2), photo.width - sw);
        var sy = Math.min(Math.max(0, photo.height / 2 + state.panY / scale - sh / 2), photo.height - sh);
        x.drawImage(photo, sx, sy, sw, sh, cx - R, cy - R, R * 2, R * 2);
      } else {
        var g = x.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
        g.addColorStop(0, "#DFF3EA"); g.addColorStop(1, "#9FC9B6");
        x.fillStyle = g;
        x.fillRect(cx - R, cy - R, R * 2, R * 2);
        x.fillStyle = "#0D5A3F";
        x.font = "700 40px 'Hind Siliguri', sans-serif";
        x.textAlign = "center";
        x.fillText("ছবি আপলোড করুন", cx, cy);
        x.textAlign = "left";
      }
      x.restore();
      // লাল বৃত্ত উপরে (পতাকা মোটিফ)
      x.fillStyle = "#F42A41";
      x.beginPath(); x.arc(cx + R - 24, cy - R + 48, 62, 0, Math.PI * 2); x.fill();
      x.strokeStyle = "#FFFFFF";
      x.lineWidth = 6;
      x.beginPath(); x.arc(cx + R - 24, cy - R + 48, 62, 0, Math.PI * 2); x.stroke();
      // নিচের টেক্সট
      x.fillStyle = "#0A4230";
      x.font = "800 44px 'Baloo Da 2', sans-serif";
      x.textAlign = "center";
      x.fillText(userText || "আতাউর রহমান", cx, cy + R + 96);
      x.fillStyle = "#C61E31";
      x.font = "700 28px 'Hind Siliguri', sans-serif";
      x.fillText("এনসিপি মনোনীত চেয়ারম্যান পদপ্রার্থী", cx, cy + R + 142);
      x.textAlign = "left";
    }
  };

  // সাধারণ রেক্টাঙ্গুলার ছবি (scaled proxy ব্যবহার করে)
  function drawPhotoIn(x, photo, px, py, pw, ph, radius) {
    if (!photo) {
      var g = x.createLinearGradient(px, py, px + pw, py + ph);
      g.addColorStop(0, "#DFF3EA"); g.addColorStop(1, "#C6E4D4");
      x.fillStyle = g;
      x.roundRectPath(px, py, pw, ph, radius || 12);
      x.fill();
      x.fillStyle = "#0D5A3F";
      x.font = "700 34px 'Hind Siliguri', sans-serif";
      x.textAlign = "center";
      x.fillText("নিজের ছবি আপলোড করুন", px + pw / 2, py + ph / 2);
      x.textAlign = "left";
      return;
    }
    var scale = Math.max(pw / photo.width, ph / photo.height) * state.zoom;
    var sw = pw / scale, sh = ph / scale;
    var cx = photo.width / 2 + state.panX / scale;
    var cy = photo.height / 2 + state.panY / scale;
    var sx = Math.min(Math.max(0, cx - sw / 2), photo.width - sw);
    var sy = Math.min(Math.max(0, cy - sh / 2), photo.height - sh);
    x.save();
    x.roundRectPath(px, py, pw, ph, radius || 12);
    x.clip();
    x.drawImage(photo, sx, sy, sw, sh, px, py, pw, ph);
    x.restore();
  }
})();
