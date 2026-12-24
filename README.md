# আতাউর রহমান প্রচারণা ওয়েবসাইট — ৬ নং টেপামধুপুর ইউনিয়ন, কাউনিয়া, রংপুর

জাতীয় নাগরিক পার্টি (এনসিপি) মনোনীত চেয়ারম্যান পদপ্রার্থী **প্রফেসর মোঃ আতাউর রহমান**-এর প্রচারণা ওয়েবসাইট। সম্পূর্ণ স্ট্যাটিক সাইট (HTML/CSS/JS) — কোনো বিল্ড স্টেপ নেই। GitHub-এ পুশ করে Cloudflare Pages-এ সরাসরি হোস্ট করা যায়।

## ফিচারসমূহ

- **হোমপেজ** — হিরো, পূর্ণাঙ্গ জীবনী ও টাইমলাইন, অঙ্গীকারনামা, সামাজিক অবদান
- **ওয়ার্ড ও ম্যাপ** — ৯ ওয়ার্ডের ইন্টারঅ্যাকটিভ SVG স্কেচ ম্যাপ + লিফলেট রিয়েল ম্যাপ (গ্রামের অবস্থান সহ)
- **ভোটার তথ্য কেন্দ্র** (`voters.html`) — অনুসন্ধান, ওয়ার্ড/গ্রাম/কেন্দ্র ফিল্টার, পেজিনেশন
- **ভোটার স্লিপ** — প্রতিটি ভোটারের স্লিপ প্রিন্ট, PNG ডাউনলোড এবং একসাথে সব ফিল্টার করা স্লিপ প্রিন্ট
- **ফ্রেম স্টুডিও** (`frames.html`) — নিজের ছবি আপলোড করে ৪টি ডিজাইনের প্রচারণা ফ্রেম (১:১ প্রোফাইল ও ৪:৫ পোস্ট), ডাউনলোড PNG
- **সমর্থক নিবন্ধন** — ফর্ম জমা হলে Firestore-এ সেভ (কনফিগ থাকলে) + স্বয়ংক্রিয় হোয়াটসঅ্যাপ রিডাইরেক্ট
- **নোটিশ সিস্টেম** — Firestore থেকে নোটিশ, টিকার
- **অ্যাডমিন প্যানেল** (`admin.html`) — ভোটার যোগ/মুছুন, JSON বাল্ক ইমপোর্ট, নোটিশ ম্যানেজ, সমর্থক তালিকা, JSON এক্সপোর্ট
- সাইটে কোনো ইমোজি নেই — সব অ্যানিমেটেড SVG আইকন

## ফাইল স্ট্রাকচার

```
├── index.html            হোমপেজ
├── voters.html           ভোটার ডিরেক্টরি + স্লিপ
├── frames.html           ফ্রেম স্টুডিও
├── admin.html            অ্যাডমিন প্যানেল
├── 404.html              নোট ফাউন্ড পাতা
├── _headers              Cloudflare Pages ক্যাশ/নিরাপত্তা হেডার
├── robots.txt
└── assets/
    ├── css/style.css     পুরো ডিজাইন সিস্টেম
    ├── js/
    │   ├── config.js         সাইটের সব তথ্য (পদপ্রার্থী, ওয়ার্ড, গ্রাম, নমুনা ভোটার, FAQ…)
    │   ├── firebase-config.js  Firebase কনফিগ (এখানে আপনার কনফিগ বসাবেন)
    │   ├── firebase.js       ডেটা লেয়ার (Firestore  এবং  নমুনা ডেটা)
    │   ├── main.js / home.js / map.js / voters.js / slip.js / frames.js / admin.js / icons.js
    └── img/               পদপ্রার্থীর ছবি
```

## ১) GitHub-এ পুশ করা

```bash
cd tepamadhupur-ncp
git init
git add .
git commit -m "Tepamadhupur NCP campaign website"
git branch -M main
git remote add origin https://github.com/<আপনার-ইউজারনেম>/<রিপো-নাম>.git
git push -u origin main
```

## ২) Cloudflare Pages-এ হোস্ট করা

1. [Cloudflare Dashboard](https://dash.cloudflare.com) -এ **Workers & Pages** -এ **Create** -এ **Pages** -এ **Connect to Git**
2. আপনার GitHub রিপো সিলেক্ট করুন
3. Build settings:
   - **Framework preset:** None
   - **Build command:** (খালি রাখুন)
   - **Build output directory:** `/` (root)
4. **Save and Deploy** — প্রথম ডিপ্লয়ের পর `something.pages.dev` লিংক পাবেন
5. চাইলে পরে কাস্টম ডোমেইন যোগ করুন (Pages প্রজেক্ট -এ Custom domains)

> আপডেট দিতে: ফাইল বদলে আবার `git push` করলেই Cloudflare স্বয়ংক্রিয়ভাবে নতুন ডিপ্লয় করবে।

## ৩) Firebase ডাটাবেস যুক্ত করা (ভোটার তালিকার জন্য)

1. [Firebase Console](https://console.firebase.google.com) -এ প্রজেক্ট তৈরি করুন
2. **Build -এ Firestore Database** -এ **Create database** -এ Production মোড -এ অঞ্চল `asia-south1` বাছুন
3. **Project settings -এ Your apps -এ Web app** যোগ করুন -এ পাওয়া `firebaseConfig` অবজেক্টের মানগুলো `assets/js/firebase-config.js` ফাইলের `apiKey` ও `projectId` ফিল্ডে বসান (বাকিগুলোও দিলে ভালো)
4. Firestore-এ **Collection** তৈরি করুন:

### ডেটা স্ট্রাকচার

**`voters`** কালেকশন (প্রতি ডকুমেন্ট):

| ফিল্ড | টাইপ | উদাহরণ |
|---|---|---|
| serial | number | 105 |
| name | string | মোঃ রহিম উদ্দিন |
| father | string | মৃত ইউনুস আলী |
| gender | string | পুরুষ / মহিলা |
| ward | number | 1 |
| village | string | রাজিব |
| center | string | টেপামধুপুর সরকারি প্রাথমিক বিদ্যালয় কেন্দ্র |
| booth | string | বুথ ১ |

**`notices`** কালেকশন: `title` (string), `body` (string), `date` (string), `link` (string), `createdAt` (string)

**`volunteers`** কালেকশন: সমর্থক ফর্ম থেকে স্বয়ংক্রিয়ভাবে তৈরি হয় — `name`, `phone`, `ward`, `village`, `message`, `createdAt`

> সাইট স্বয়ংক্রিয়ভাবে বুঝে নেবে Firebase কনফিগ করা হয়েছে কিনা — করা হলে Firestore থেকে, না হলে নমুনা ডেটা দেখাবে।

5. ভোটার ঢোকানোর সহজ উপায়: **admin.html** পাতায় গিয়ে (অ্যাডমিন কোড দিয়ে) "বাল্ক ইমপোর্ট" ট্যাবে JSON পেস্ট করুন — একবারে শত শত ভোটার যুক্ত হবে। নমুনা ফরম্যাট লোড করার বাটনও আছে।

### Firestore Security Rules (সাজেস্টেড শুরু)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /voters/{doc} {
      allow read: if true;
      allow write: if true; // পরে অ্যাডমিন অথ যোগ করার পরামর্শ রয়েছে
    }
    match /notices/{doc} {
      allow read: if true;
      allow write: if true;
    }
    match /volunteers/{doc} {
      allow create: if true;
      allow read: if false;
    }
  }
}
```

> নিরাপত্তা নোট: এই রুলস শুধু শুরুর জন্য। প্রকাশ্য লেখার অনুমতি (write: true) অপব্যবহার হতে পারে — পরে Firebase Authentication যোগ করে `request.auth != null` শর্ত বসানো উচিত। অ্যাডমিন প্যানেলের কোড (`config.js`-এ `adminPasscode`) প্রাথমিক গেট মাত্র।

## ৪) তথ্য বদলানো / হালনাগাদ করা

- সব মূল তথ্য এক ফাইলে: **`assets/js/config.js`** — পদপ্রার্থীর তথ্য, অঙ্গীকার, ওয়ার্ড-গ্রাম তালিকা, FAQ, হোয়াটসঅ্যাপ নম্বর, লিংক
- নির্বাচনের তারিখ ঘোষিত হলে `config.js`-এ `election.votingDate: "2026-03-15T09:00:00+06:00"` বসান — হোমপেজে কাউন্টডাউন চালু হয়ে যাবে
- পদপ্রার্থীর ছবি: `assets/img/candidate-1.jpg` (হিরো) ও `candidate-2.jpg` (জীবনী/স্লিপ)
- ওয়ার্ডের গ্রাম তালিকা: `config.js`-এর `wards` অ্যারে

## দ্রুত পরীক্ষা (লোকাল)

```bash
python3 -m http.server 3000
# ব্রাউজারে: http://localhost:3000
```

সাইট সম্পূর্ণ বাংলায় · ডিজাইন: বাংলাদেশ প্রেমী থিম (লাল-সবুজ-সোনালি) · ফন্ট: Baloo Da 2 + Hind Siliguri
