/* =========================================================
   firebase-config.js — এখানে আপনার Firebase প্রজেক্টের কনফিগ বসান।
   =========================================================
   কীভাবে কনফিগ পাবেন:
   1) https://console.firebase.google.com এ গিয়ে প্রজেক্ট তৈরি করুন।
   2) "Web app" যোগ করুন — Firebase একটি config অবজেক্ট দেবে, যেমন:
      { apiKey: "...", authDomain: "...", projectId: "...", ... }
   3) নিচের firebaseConfig অবজেক্টের ভেতরে সেই মানগুলো পেস্ট করুন।
   4) Firestore চালু করুন এবং "voters", "notices", "volunteers" নামে
      কালেকশন ব্যবহার করুন (বিস্তারিত README.md ফাইলে দেখুন)।

   কনফিগ না বসালে সাইট নমুনা ডেটা দিয়ে কাজ করবে — কোনো ত্রুটি হবে না।
   ========================================================= */
window.FIREBASE_CONFIG = {
  apiKey: "",            // এখানে পেস্ট করুন
  authDomain: "",        // উদাহরণ: tepamadhupur.firebaseapp.com
  projectId: "",         // উদাহরণ: tepamadhupur-ncp
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};
