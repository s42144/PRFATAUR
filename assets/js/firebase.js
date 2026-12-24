/* =========================================================
   firebase.js — ডেটা লেয়ার।
   Firebase কনফিগ থাকলে Firestore থেকে, না থাকলে config.js এর
   নমুনা ডেটা থেকে তথ্য দেয়। পুরো সাইট এই লেয়ারের মাধ্যমে ডেটা নেয়।
   ========================================================= */
(function () {
  "use strict";

  var SDK_BASE = "https://www.gstatic.com/firebasejs/10.12.2/";
  var state = {
    enabled: false,
    ready: false,
    db: null,
    error: null
  };

  function configFilled() {
    var c = window.FIREBASE_CONFIG || {};
    return !!(c.apiKey && c.projectId);
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src; s.async = true;
      s.onload = resolve; s.onerror = function () { reject(new Error("লোড ব্যর্থ: " + src)); };
      document.head.appendChild(s);
    });
  }

  async function init() {
    if (!configFilled()) { state.ready = true; state.enabled = false; return; }
    try {
      await loadScript(SDK_BASE + "firebase-app-compat.js");
      await loadScript(SDK_BASE + "firebase-firestore-compat.js");
      firebase.initializeApp(window.FIREBASE_CONFIG);
      state.db = firebase.firestore();
      state.enabled = true;
      state.ready = true;
      document.dispatchEvent(new CustomEvent("db:ready", { detail: { enabled: true } }));
    } catch (e) {
      state.error = e && e.message ? e.message : String(e);
      state.ready = true;
      state.enabled = false;
      document.dispatchEvent(new CustomEvent("db:ready", { detail: { enabled: false, error: state.error } }));
    }
  }

  /* ---------- সহায়ক ---------- */
  function mapDoc(d) {
    var o = d.data();
    o.id = d.id;
    return o;
  }
  function numToBn(n) {
    var bn = "০১২৩৪৫৬৭৮৯";
    return String(n).replace(/\d/g, function (d) { return bn[+d]; });
  }

  var DB = {
    /** Firebase সংযুক্ত কিনা */
    isFirebase: function () { return state.enabled; },
    status: function () { return state; },

    /** ভোটার তালিকা — Firestore হলে "voters" কালেকশন, নাহলে নমুনা ডেটা */
    async getVoters() {
      if (state.enabled) {
        try {
          var snap = await state.db.collection("voters").orderBy("serial").get();
          var rows = snap.docs.map(mapDoc);
          if (rows.length > 0) return { source: "firebase", rows: rows };
          return { source: "sample", rows: window.SITE.sampleVoters.slice() };
        } catch (e) {
          console.warn("voters লোডে সমস্যা:", e);
          return { source: "sample", rows: window.SITE.sampleVoters.slice(), warning: e.message };
        }
      }
      return { source: "sample", rows: window.SITE.sampleVoters.slice() };
    },

    /** ভোটার সেভ (নতুন/হালনাগাদ) — শুধু Firebase মোডে */
    async saveVoter(voter, id) {
      if (!state.enabled) throw new Error("Firebase সংযুক্ত নেই");
      voter.updatedAt = new Date().toISOString();
      if (id) { await state.db.collection("voters").doc(id).set(voter); return id; }
      var ref = await state.db.collection("voters").add(voter);
      return ref.id;
    },

    /** ভোটার মুছুন */
    async deleteVoter(id) {
      if (!state.enabled) throw new Error("Firebase সংযুক্ত নেই");
      await state.db.collection("voters").doc(id).delete();
    },

    /** বাল্ক ইমপোর্ট (৫০০ ব্যাচ করে) */
    async importVoters(rows) {
      if (!state.enabled) throw new Error("Firebase সংযুক্ত নেই");
      var chunk = 400, done = 0;
      for (var i = 0; i < rows.length; i += chunk) {
        var batch = state.db.batch();
        rows.slice(i, i + chunk).forEach(function (v) {
          var doc = Object.assign({}, v);
          delete doc.id;
          batch.set(state.db.collection("voters").doc(), doc);
        });
        await batch.commit();
        done += Math.min(chunk, rows.length - i);
      }
      return done;
    },

    /** নোটিশ তালিকা */
    async getNotices() {
      if (state.enabled) {
        try {
          var snap = await state.db.collection("notices").orderBy("createdAt", "desc").limit(10).get();
          var rows = snap.docs.map(mapDoc);
          if (rows.length > 0) return { source: "firebase", rows: rows };
          return { source: "sample", rows: window.SITE.sampleNotices.slice() };
        } catch (e) {
          return { source: "sample", rows: window.SITE.sampleNotices.slice(), warning: e.message };
        }
      }
      return { source: "sample", rows: window.SITE.sampleNotices.slice() };
    },

    /** সমর্থক ফর্ম জমা — Firebase থাকলে Firestore, সবসময় WhatsApp ফলব্যাক লিংক দেয় */
    async addVolunteer(data) {
      if (state.enabled) {
        data.createdAt = new Date().toISOString();
        await state.db.collection("volunteers").add(data);
        return { saved: true };
      }
      return { saved: false };
    },

    /** সমর্থক তালিকা (অ্যাডমিন) */
    async getVolunteers() {
      if (state.enabled) {
        var snap = await state.db.collection("volunteers").orderBy("createdAt", "desc").limit(200).get();
        return snap.docs.map(mapDoc);
      }
      return [];
    },

    /** নোটিশ সেভ/মুছুন (অ্যাডমিন) */
    async saveNotice(n, id) {
      if (!state.enabled) throw new Error("Firebase সংযুক্ত নেই");
      if (id) { await state.db.collection("notices").doc(id).set(n); return id; }
      var ref = await state.db.collection("notices").add(Object.assign({ createdAt: new Date().toISOString() }, n));
      return ref.id;
    },
    async deleteNotice(id) {
      if (!state.enabled) throw new Error("Firebase সংযুক্ত নেই");
      await state.db.collection("notices").doc(id).delete();
    },

    /** পরিসংখ্যান (অ্যাডমিন স্ট্যাটাস) */
    async counts() {
      if (!state.enabled) return { voters: window.SITE.sampleVoters.length, notices: window.SITE.sampleNotices.length, volunteers: 0 };
      var out = {};
      var s1 = await state.db.collection("voters").get();
      out.voters = s1.size;
      var s2 = await state.db.collection("notices").get();
      out.notices = s2.size;
      try {
        var s3 = await state.db.collection("volunteers").get();
        out.volunteers = s3.size;
      } catch (e) { out.volunteers = 0; }
      return out;
    }
  };

  window.DB = DB;
  window.toBn = numToBn;
  init();
})();
