/* =========================================================
   icons.js — SVG আইকন সিস্টেম (সাইটে কোনো ইমোজি ব্যবহার হয় না)
   সব আইকন stroke-ভিত্তিক, বর্তমান রঙ (currentColor) অনুসরণ করে।
   ========================================================= */
(function () {
  "use strict";

  // প্রতিটি আইকন: 24x24 ভিউবক্সের ভেতরের মার্কআপ
  var ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.8V21h14V9.8"/><path d="M10 21v-6h4v6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-6.5 8-6.5s8 2.3 8 6.5"/>',
    users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c0-3.6 3-5.6 6.5-5.6s6.5 2 6.5 5.6"/><path d="M16 5.2a3.5 3.5 0 0 1 0 6.6"/><path d="M18.5 14.8c2 .8 3 2.5 3 5.2"/>',
    book: '<path d="M12 6c-2.2-1.6-5-2.1-8-2.1V19c3 0 5.8.5 8 2.1 2.2-1.6 5-2.1 8-2.1V3.9c-3 0-5.8.5-8 2.1Z"/><path d="M12 6v15.1"/>',
    cap: '<path d="M22 9.2 12 4 2 9.2l10 5.2 10-5.2Z"/><path d="M6 11.8V17c0 1.7 2.9 3.2 6 3.2s6-1.5 6-3.2v-5.2"/><path d="M22 9.2v5.3"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.4 2.6 2.6L16 9.6"/>',
    star: '<path d="m12 2.8 2.8 6 6.5.8-4.8 4.6 1.2 6.4L12 17.4l-5.7 3.2 1.2-6.4L2.7 9.6l6.5-.8L12 2.8Z"/>',
    flag: '<path d="M5 21V3"/><path d="M5 4.3c4.2-2.1 7.5 2.1 14 0v8.4c-6.5 2.1-9.8-2.1-14 0"/>',
    pin: '<path d="M12 21.5S5 15.6 5 9.9A7 7 0 0 1 19 9.9c0 5.7-7 11.6-7 11.6Z"/><circle cx="12" cy="9.9" r="2.6"/>',
    map: '<path d="M9 3 3 5v16l6-2 6 2 6-2V3l-6 2-6-2Z"/><path d="M9 3v16"/><path d="M15 5v16"/>',
    camera: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><circle cx="12" cy="13.2" r="3.6"/><path d="M8.5 7l1.6-2.5h3.8L15.5 7"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.7" cy="9.3" r="1.6"/><path d="m21 15.5-4.8-4.8L6 21"/>',
    download: '<path d="M12 3.5v11.5"/><path d="m7 10.5 5 5 5-5"/><path d="M4 20.5h16"/>',
    upload: '<path d="M12 15.5V4"/><path d="m7 9 5-5 5 5"/><path d="M4 20.5h16"/>',
    printer: '<path d="M7 8.5V3.5h10v5"/><rect x="3" y="8.5" width="18" height="8" rx="2"/><rect x="7" y="13.5" width="10" height="7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    close: '<path d="M5 5l14 14"/><path d="M19 5 5 19"/>',
    chevdown: '<path d="m6 9.5 6 6 6-6"/>',
    chevright: '<path d="m9.5 6 6 6-6 6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.1 2 2 0 0 1 4.1 1.9h3a2 2 0 0 1 2 1.7 12.8 12.8 0 0 0 .7 2.8 2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4 12.8 12.8 0 0 0 2.8.7 2 2 0 0 1 1.7 2Z"/>',
    whatsapp: '<path d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.2 21.8l5.2-1.3A9.7 9.7 0 1 0 12 2.2Z"/><path d="M8.6 7.6c.3-.7.6-.7 1-.7h.7c.3 0 .6.2.7.5l.9 2.1c.1.3.1.6-.1.8l-.9 1c-.2.2-.2.4-.1.7a7.6 7.6 0 0 0 3.9 3.9c.3.1.5.1.7-.1l1-.9c.2-.2.5-.3.8-.1l2.1.9c.3.1.5.4.5.7v.7c0 .4-.2.8-.7 1a3.4 3.4 0 0 1-2.9.3 12.9 12.9 0 0 1-6.6-6.6 3.4 3.4 0 0 1 .3-2.9Z" fill="currentColor" stroke="none"/>',
    facebook: '<path d="M14.5 8.2h2.7V4.6h-2.7A4.9 4.9 0 0 0 9.6 9.5v2H7v3.6h2.6V22h3.6v-6.9h2.8l.5-3.6h-3.3V9.5c0-.7.6-1.3 1.3-1.3Z" fill="currentColor" stroke="none"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M8 3v4"/><path d="M16 3v4"/><path d="M3 11h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7.2v5l3.4 2"/>',
    vote: '<path d="M4 11.5h16V21H4z"/><path d="M8 11.5V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4.5"/><path d="m9.5 16 1.7 1.7 3.3-3.4"/>',
    megaphone: '<path d="M3.5 10.6v3.2l14.5 4.7V5.9L3.5 10.6Z"/><path d="M8 14.3v4.2a1.5 1.5 0 0 0 1.5 1.5h1.4v-5.3"/><path d="M18 8.6a3.6 3.6 0 0 1 0 6.2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 8.2h.01"/><path d="M12 11.5v5"/>',
    alert: '<path d="M12 3.5 22 20.5H2L12 3.5Z"/><path d="M12 10v4.2"/><path d="M12 17.3h.01"/>',
    external: '<path d="M14.5 3.5H20.5V9.5"/><path d="M10.5 13.5 20.5 3.5"/><path d="M20.5 14v5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2h5"/>',
    heart: '<path d="M12 20.8C6.2 16 2.8 12.7 2.8 9c0-2.7 2-4.8 4.5-4.8 1.7 0 3.3 1 4.7 2.8C13.4 5.2 15 4.2 16.7 4.2c2.5 0 4.5 2.1 4.5 4.8 0 3.7-3.4 7-9.2 11.8Z"/>',
    shield: '<path d="M12 2.2 20 5v6.2c0 4.9-3.5 8.6-8 10.6-4.5-2-8-5.7-8-10.6V5l8-2.8Z"/><path d="m8.5 11.6 2.5 2.5 4.5-4.6"/>',
    leaf: '<path d="M12 21v-9.5"/><path d="M12 11.5c0-4.4 3.2-7.3 8.5-7.3 0 5.3-3.2 7.3-8.5 7.3Z"/><path d="M12 13.5c0-3.2-2.6-5.2-6.5-5.2 0 4.2 2.6 5.2 6.5 5.2Z"/>',
    school: '<path d="M3 21h18"/><path d="M5 21V8l7-4.5L19 8v13"/><path d="M9.5 21v-4.5h5V21"/><path d="M8.5 11h2"/><path d="M13.5 11h2"/>',
    landmark: '<path d="M3 21h18"/><path d="M5 21V10.5"/><path d="M19 21V10.5"/><path d="M3 10.5 12 4l9 6.5"/><path d="M9.5 21v-6"/><path d="M14.5 21v-6"/>',
    file: '<path d="M14 2.5H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.5l-6-6Z"/><path d="M14 2.5v6h6"/><path d="M9 13.5h6"/><path d="M9 17h6"/>',
    idcard: '<rect x="2" y="5" width="20" height="14" rx="2.5"/><circle cx="8" cy="11" r="2.2"/><path d="M5 16.2c.8-1.5 4.2-1.5 6 0"/><path d="M14 10h5"/><path d="M14 14h5"/>',
    mail: '<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m2.5 7.5 9.5 6 9.5-6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14.5 14.5 0 0 1 0 18 14.5 14.5 0 0 1 0-18Z"/>',
    edit: '<path d="M12 20h9"/><path d="M16.6 3.4a2.1 2.1 0 0 1 3 3L7.2 18.8l-4.2 1 1-4.2L16.6 3.4Z"/>',
    trash: '<path d="M3.5 6h17"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14.5H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    menu: '<path d="M4 6.5h16"/><path d="M4 12h16"/><path d="M4 17.5h16"/>',
    arrowup: '<path d="M12 19.5V4.5"/><path d="m5 11.5 7-7 7 7"/>',
    list: '<rect x="4.5" y="3" width="15" height="18" rx="2.5"/><path d="M9 8.5h6"/><path d="M9 12.5h6"/><path d="M9 16.5h4"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.3"/><path d="M21 3.5V9h-5.5"/>',
    shieldplus: '<path d="M12 2.2 20 5v6.2c0 4.9-3.5 8.6-8 10.6-4.5-2-8-5.7-8-10.6V5l8-2.8Z"/><path d="M12 8.5v6"/><path d="M9 11.5h6"/>',
    sparkle: '<path d="M12 3.5 13.6 8.4 18.5 10 13.6 11.6 12 16.5 10.4 11.6 5.5 10 10.4 8.4 12 3.5Z"/><path d="M18.5 15.5 19.3 18 21.8 18.7 19.3 19.4 18.5 21.9 17.7 19.4 15.2 18.7 17.7 18 18.5 15.5Z"/>',
    quote: '<path d="M8.5 6C5.5 7.5 4 10 4 13.2c0 2.7 1.6 4.8 4 4.8 2.1 0 3.5-1.5 3.5-3.5S10.2 11 8.3 11c-.4 0-.7 0-1 .2.4-1.8 1.6-3.2 3.4-4.2L8.5 6Z" fill="currentColor" stroke="none"/><path d="M17.5 6c-3 1.5-4.5 4-4.5 7.2 0 2.7 1.6 4.8 4 4.8 2.1 0 3.5-1.5 3.5-3.5S19.2 11 17.3 11c-.4 0-.7 0-1 .2.4-1.8 1.6-3.2 3.4-4.2L17.5 6Z" fill="currentColor" stroke="none"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    rocket: '<path d="M14.5 15.5 8.5 9.5c1.3-3.4 4.3-6.3 9.5-7 .3 5.2-.7 9.9-3.5 13Z"/><path d="M8.5 9.5c-2 0-3.5.8-5 2.8 1.3.4 2.2.8 3 1.5"/><path d="M14.5 15.5c0 2-.8 3.5-2.8 5-.4-1.3-.8-2.2-1.5-3"/><circle cx="14.8" cy="8.7" r="1.5"/><path d="M5.5 18.5c-.6.6-1 3-1 3s2.4-.4 3-1"/>'
  };

  /** icon(name, extraClass, size) - তে SVG মার্কআপ স্ট্রিং */
  window.icon = function (name, cls, size) {
    var body = ICONS[name] || ICONS.info;
    var s = size || 24;
    return '<svg class="icn ' + (cls || '') + '" width="' + s + '" height="' + s +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      body + '</svg>';
  };

  /** HTML রেন্ডার হওয়ার পর সব [data-icon] প্লেসহোল্ডার বদলে দেয় */
  window.hydrateIcons = function (root) {
    (root || document).querySelectorAll("[data-icon]").forEach(function (el) {
      var name = el.getAttribute("data-icon");
      var size = el.getAttribute("data-size") || undefined;
      el.innerHTML = icon(name, el.getAttribute("data-class") || "", size);
      el.removeAttribute("data-icon");
    });
  };
})();
