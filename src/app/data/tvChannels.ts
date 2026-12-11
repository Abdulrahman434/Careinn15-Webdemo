import type { IptvChannel } from "../utils/androidBridge";

/* Shown when the hospital's channel list can't be loaded (browser, server
   down) so the Live TV screen still has its real look, at the size a large
   hospital line-up reaches. Not playable: no stream address. Logos live in
   public/assets/CareInn Demo Channels/, named after the channel
   (e.g. "Al Jazeera" -> al-jazeera.png); every channel has one, and a
   channel the folder doesn't cover falls back to the CareInn logo. */
export const CHANNEL_LOGO_DIR = "/assets/CareInn Demo Channels/";
export const FALLBACK_CHANNEL_LOGO = encodeURI(`${CHANNEL_LOGO_DIR}careinn.png`);
const slug = (n: string) =>
  n.toLowerCase().replace(/ hd$/, "").replace(/^mbc1$/, "mbc 1").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const C = (name: string, nameAr: string, category: string, logoFile = `${slug(name)}.png`): Omit<IptvChannel, "id"> =>
  ({ name, nameAr, category, logo: encodeURI(`${CHANNEL_LOGO_DIR}${logoFile}`), url: "" });

const LINEUP: Omit<IptvChannel, "id">[] = [
  C("MBC1",                    "إم بي سي 1",                  "general"),
  C("MBC Drama",               "إم بي سي دراما",              "general"),
  C("MBC Bollywood",           "إم بي سي بوليوود",            "movies"),
  C("MBC 2",                   "إم بي سي 2",                  "movies"),
  C("MBC Action",              "إم بي سي أكشن",               "movies"),
  C("MBC 3",                   "إم بي سي 3",                  "kids"),
  C("Al Ekhbaria",             "الإخبارية",                   "news"),
  C("Saudi CH For Quran",      "القناة السعودية للقرآن",      "religious", "saudi-quran.png"),
  C("Saudi CH For Sunnah",     "القناة السعودية للسنة",       "religious", "saudi-sunnah.png"),
  C("KSA SPORTS 1",            "السعودية الرياضية 1",         "sports"),
  C("KSA SPORTS 2",            "السعودية الرياضية 2",         "sports"),
  C("Abu Dhabi TV HD",         "أبوظبي HD",                   "general"),
  C("Al Emarat TV HD",         "الإمارات HD",                 "general"),
  C("Majid Kids TV HD",        "ماجد للأطفال HD",             "kids", "majid-tv.png"),

  C("Saudi TV 1",              "السعودية الأولى",             "general"),
  C("SBC",                     "إس بي سي",                    "general"),
  C("Thikrayat",               "ذكريات",                      "general"),
  C("MBC 4",                   "إم بي سي 4",                  "general"),
  C("MBC 5",                   "إم بي سي 5",                  "general"),
  C("MBC Masr",                "إم بي سي مصر",                "general"),
  C("Rotana Khalijia",         "روتانا خليجية",               "general"),
  C("Rotana Drama",            "روتانا دراما",                "general"),
  C("Rotana Classic",          "روتانا كلاسيك",               "general"),
  C("Dubai TV",                "تلفزيون دبي",                 "general"),
  C("Sama Dubai",              "سما دبي",                     "general"),
  C("Sharjah TV",              "تلفزيون الشارقة",             "general"),
  C("Ajman TV",                "تلفزيون عجمان",               "general"),
  C("Qatar TV",                "تلفزيون قطر",                 "general"),
  C("Kuwait TV",               "تلفزيون الكويت",              "general"),
  C("Oman TV",                 "تلفزيون عُمان",               "general"),
  C("Bahrain TV",              "تلفزيون البحرين",             "general"),
  C("LBC",                     "إل بي سي",                    "general"),
  C("Al Hayat",                "الحياة",                      "general"),
  C("Zee Alwan",               "زي ألوان",                    "general"),

  C("Rotana Cinema",           "روتانا سينما",                "movies"),
  C("Rotana Aflam",            "روتانا أفلام",                "movies"),
  C("MBC Max",                 "إم بي سي ماكس",               "movies"),
  C("Zee Aflam",               "زي أفلام",                    "movies"),

  C("Al Arabiya",              "العربية",                     "news"),
  C("Al Hadath",               "الحدث",                       "news"),
  C("Al Jazeera",              "الجزيرة",                     "news"),
  C("Al Jazeera Mubasher",     "الجزيرة مباشر",               "news"),
  C("Sky News Arabia",         "سكاي نيوز عربية",             "news"),
  C("Asharq News",             "الشرق للأخبار",               "news"),
  C("BBC Arabic",              "بي بي سي عربي",               "news"),
  C("France 24 Arabic",        "فرانس 24 عربي",               "news"),
  C("RT Arabic",               "آر تي عربي",                  "news"),
  C("DW Arabic",               "دي دبليو عربية",              "news"),
  C("Al Mashhad",              "المشهد",                      "news"),
  C("Al Qahera News",          "القاهرة الإخبارية",           "news"),
  C("CNBC Arabia",             "سي إن بي سي عربية",           "news"),
  C("CNN International",       "سي إن إن الدولية",            "news"),
  C("BBC World News",          "بي بي سي وورلد نيوز",         "news"),
  C("Bloomberg",               "بلومبرغ",                     "news"),

  C("KSA SPORTS 3",            "السعودية الرياضية 3",         "sports"),
  C("SSC 1",                   "إس إس سي 1",                  "sports"),
  C("SSC 2",                   "إس إس سي 2",                  "sports"),
  C("SSC 3",                   "إس إس سي 3",                  "sports"),
  C("SSC 4",                   "إس إس سي 4",                  "sports"),
  C("SSC 5",                   "إس إس سي 5",                  "sports"),
  C("beIN Sports News",        "بي إن سبورتس الإخبارية",      "sports"),
  C("Abu Dhabi Sports 1",      "أبوظبي الرياضية 1",           "sports"),
  C("Abu Dhabi Sports 2",      "أبوظبي الرياضية 2",           "sports"),
  C("Dubai Sports",            "دبي الرياضية",                "sports"),
  C("Sharjah Sports",          "الشارقة الرياضية",            "sports"),
  C("Al Kass",                 "الكأس",                       "sports"),
  C("Oman Sports",             "عُمان الرياضية",              "sports"),
  C("Bahrain Sports",          "البحرين الرياضية",            "sports"),
  C("Kuwait Sport",            "الكويت الرياضية",             "sports"),

  C("Spacetoon",               "سبيستون",                     "kids"),
  C("Cartoon Network Arabic",  "كرتون نتورك بالعربية",        "kids"),
  C("Baraem",                  "براعم",                       "kids"),
  C("Jeem TV",                 "جيم",                         "kids"),
  C("Nickelodeon Arabia",      "نيكلوديون",                   "kids"),
  C("Disney Junior",           "ديزني جونيور",                "kids"),
  C("Toyor Al Janah",          "طيور الجنة",                  "kids"),
  C("Cartoonito",              "كرتونيتو",                    "kids"),

  C("Iqraa",                   "اقرأ",                        "religious"),
  C("Al Majd Holy Quran",      "المجد للقرآن الكريم",         "religious"),
  C("Al Resalah",              "الرسالة",                     "religious"),
  C("Noor Dubai",              "نور دبي",                     "religious"),
  C("Al Nas",                  "الناس",                       "religious"),
  C("Huda TV",                 "هدى",                         "religious"),

  C("National Geographic AD",  "ناشيونال جيوغرافيك أبوظبي",   "documentary"),
  C("Nat Geo Wild",            "ناشيونال جيوغرافيك وايلد",    "documentary"),
  C("Al Jazeera Documentary",  "الجزيرة الوثائقية",           "documentary"),
  C("Asharq Documentary",      "الشرق الوثائقية",             "documentary"),
  C("Discovery Channel",       "ديسكفري",                     "documentary"),
  C("Animal Planet",           "أنيمال بلانيت",               "documentary"),

  C("Rotana Music",            "روتانا موسيقى",               "music"),
  C("Rotana Clip",             "روتانا كليب",                 "music"),
  C("Mazzika",                 "مزيكا",                       "music"),
  C("Wanasah",                 "وناسة",                       "music"),

  C("Geo News",                "جيو نيوز",                    "international"),
  C("ARY Digital",             "إيه آر واي ديجيتال",          "international"),
  C("PTV Home",                "بي تي في هوم",                "international"),
  C("Zee TV",                  "زي تي في",                    "international"),
  C("Star Plus",               "ستار بلس",                    "international"),
  C("Sony TV",                 "سوني تي في",                  "international"),
  C("Asianet",                 "آسيانت",                      "international"),
  C("NHK World",               "إن إتش كي وورلد",             "international"),
  C("Alfa Al Yawm",            "ألفا اليوم",                  "general",     "alfa-al-yawm.png"),
  C("Thmanyah",                "ثمانية",                      "sports",      "thmanyah.png"),
  C("Dubai Racing",            "دبي للسباق",                  "sports",      "dubai-racing.png"),
  C("StarzPlay Sports 2",      "ستارزبلاي سبورتس 2",          "sports",      "starzplay-sports-2.png"),
  C("Karameesh TV",            "كراميش",                      "kids",        "karameesh-tv.png"),
  C("MBC Mood",                "إم بي سي مود",                "general",     "mbc-mood.png"),
  C("MBC Persia",              "إم بي سي بيرشيا",             "international","mbc-persia.png"),
  C("OSN TV Comedy",           "أو إس إن كوميدي",             "movies",      "osn-tv-comedy.png"),
  C("OSN Yahala Aflam",        "أو إس إن يا هلا أفلام",       "movies",      "osn-yahala-aflam.png"),
  C("Euronews",                "يورونيوز",                    "news",        "euronews.png"),
  C("France 24",               "فرانس 24",                    "news",        "france-24.png"),
  C("National Geographic Abu Dhabi","ناشيونال جيوغرافيك أبوظبي HD","documentary","national-geographic-abu-dhabi.png"),
  C("Saudi TV",                "السعودية",                    "general",     "saudi-tv.png"),
];

export const PREVIEW_CHANNELS: IptvChannel[] = LINEUP.map((c, i) => ({ ...c, id: -(i + 1) }));
