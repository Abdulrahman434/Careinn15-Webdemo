/* ═══════════════════════════════════════════════════════════════════════════
 * HBS — Internationalization (i18n)
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * ARCHITECTURE:
 *   translations ........... Flat key → { en, ar } dictionary
 *   useLocale() ............ Hook that returns t(), locale, isRTL, dir, fontFamily
 *
 * ADDING A NEW LANGUAGE:
 *   1. Add the new locale key (e.g. "ur") to the Locale type
 *   2. Add translations for every key in the dictionary
 *   3. Add the locale to the LanguagePicker in SettingsPanel
 *
 * ADDING A NEW STRING:
 *   1. Add the key + { en, ar } to the `translations` object
 *   2. Use `t("your.key")` in the component
 *
 * CONVENTION:
 *   Keys use dot-notation namespacing: "section.subsection.label"
 *   e.g. "settings.brightness", "care.team.title", "hub.media"
 * ═══════════════════════════════════════════════════════════════════════════ */

import { useTheme } from "./ThemeContext";

export type Locale = "en" | "ar" | "ur";

type TranslationEntry = Record<Locale, string>;

/* ── Master Translation Dictionary ── */
const translations: Record<string, TranslationEntry> = {
  /* ─── General ─── */
  "general.hello": { en: "Hello", ar: "مرحباً", ur: "ہیلو" },
  "general.welcome": { en: "Welcome to {0}. We wish you a comfortable and speedy recovery!", ar: "مرحباً بك في {0}. نتمنى لك الشفاء العاجل!", ur: "{0} میں خوش آمدید۔ ہم آپ کی آرام دہ اور جلد صحت یابی کے خواہاں ہیں!" },
  "general.aboutUs": { en: "About Us", ar: "عن المستشفى", ur: "ہمارے بارے میں" },
  "general.close": { en: "Close", ar: "إغلاق", ur: "بند کریں" },
  "general.language": { en: "Language", ar: "اللغة", ur: "زبان" },
  "general.lang.en": { en: "English", ar: "الإنجليزية", ur: "انگریزی" },
  "general.lang.ar": { en: "Arabic", ar: "العربية", ur: "عربی" },
  "general.cancel": { en: "Cancel", ar: "إلغاء", ur: "منسوخ" },
  "general.logout": { en: "Log out", ar: "تسجيل الخروج", ur: "لاگ آؤٹ" },
  "general.confirm": { en: "Confirm", ar: "تأكيد", ur: "تصدیق کریں" },
  "wifi.offHint": { en: "Turn on Wi-Fi to see networks.", ar: "شغّل الواي فاي لعرض الشبكات.", ur: "نیٹ ورکس دیکھنے کے لیے وائی فائی آن کریں۔" },
  "bt.offHint": { en: "Turn on Bluetooth to see devices.", ar: "شغّل البلوتوث لعرض الأجهزة.", ur: "ڈیوائسز دیکھنے کے لیے بلوٹوتھ آن کریں۔" },
  "bt.disconnectAll": { en: "Disconnect all", ar: "قطع اتصال الكل", ur: "سب منقطع کریں" },
  "bt.noDevices": { en: "No devices found nearby.", ar: "لا توجد أجهزة قريبة.", ur: "قریب کوئی ڈیوائس نہیں ملی۔" },
  "scan.again": { en: "Scan again", ar: "بحث مجددًا", ur: "دوبارہ تلاش کریں" },
  "scan.searching": { en: "Searching…", ar: "جارٍ البحث…", ur: "تلاش جاری ہے…" },
  "demo.restore.title": { en: "Restore device", ar: "استعادة الجهاز", ur: "ڈیوائس بحال کریں" },
  "demo.restore.desc": { en: "Demo only. Puts this screen back to its first setup: signs out and clears all data, preferences and the PIN.", ar: "للعرض التجريبي فقط. يعيد الشاشة إلى إعدادها الأول: يسجّل الخروج ويمسح كل البيانات والتفضيلات والرمز السري.", ur: "صرف ڈیمو کے لیے۔ اس اسکرین کو پہلی ترتیب پر واپس لاتا ہے: سائن آؤٹ کر کے تمام ڈیٹا، ترجیحات اور پن صاف کر دیتا ہے۔" },
  "demo.restore.confirm": { en: "Restore", ar: "استعادة", ur: "بحال کریں" },
  "general.apply": { en: "Apply", ar: "تطبيق", ur: "لاگو کریں" },
  "general.back": { en: "Back", ar: "رجوع", ur: "واپس" },
  "general.room": { en: "Room", ar: "غرفة", ur: "کمرہ" },
  "general.bed": { en: "Bed", ar: "سرير", ur: "بستر" },
  "general.done": { en: "Done", ar: "تم", ur: "ہو گیا" },
  "general.go": { en: "Go", ar: "اذهب", ur: "جاؤ" },
  "general.loading": { en: "Loading...", ar: "جاري التحميل...", ur: "لوڈنگ ہو رہی ہے..." },

  /* ─── Connection Status ─── */
  "connection.localNotReachable": { en: "Local server is not reachable, connected to cloud", ar: "الخادم المحلي غير متصل، متصل بالسحابة", ur: "مقامی سرور تک رسائی ممکن نہیں، کلاؤڈ سے منسلک ہے" },
  "connection.failed": { en: "Failed to connect to hospital server", ar: "تعذر الاتصال بخادم المستشفى", ur: "ہسپتال کے سرور سے رابطہ قائم کرنے میں ناکامی" },
  "connection.showingDemo": { en: "Showing demo patient profile", ar: "عرض الملف التعريفي التجريبي للمريض", ur: "ڈیمو مریض کا پروفائل دکھایا جا رہا ہے" },
  "connection.retry": { en: "Retry Connection", ar: "إعادة المحاولة", ur: "دوبارہ کوشش کریں" },

  /* ─── Kids Layout (Layout 3) ─── */
  "kids.greeting.morning": { en: "Good Morning", ar: "صباح الخير", ur: "صبح بخیر" },
  "kids.greeting.afternoon": { en: "Good Afternoon", ar: "مساء الخير", ur: "سہ پہر بخیر" },
  "kids.greeting.evening": { en: "Good Evening", ar: "مساء الخير", ur: "شام بخیر" },
  "kids.hi": { en: "Hi {0}!", ar: "أهلاً {0}!", ur: "ہائے {0}!" },
  "kids.name": { en: "{0}!", ar: "{0}!", ur: "{0}!" },
  "kids.happyHere": { en: "We're happy you're here 💛", ar: "سعداء بوجودك هنا 💛", ur: "ہم خوش ہیں کہ آپ یہاں ہیں 💛" },
  "kids.dailyMessage": { en: "Today is a great day to feel better!", ar: "اليوم يومٌ رائع لتشعر بتحسّن!", ur: "آج بہتر محسوس کرنے کا ایک شاندار دن ہے!" },
  "kids.careTitle": { en: "How are you feeling?", ar: "كيف تشعر اليوم؟", ur: "آپ کیسا محسوس کر رہے ہیں؟" },

  /* Kids — level badge + daily mission */
  "kids.level": { en: "Level {0}", ar: "المستوى {0}", ur: "لیول {0}" },
  "kids.starsToNext": { en: "{0} more stars to Level {1}!", ar: "{0} نجوم للوصول إلى المستوى {1}!", ur: "لیول {1} کے لیے {0} مزید ستارے!" },
  "kids.mission.title": { en: "Today's Mission", ar: "مهمة اليوم", ur: "آج کا مشن" },
  "kids.mission.watch": { en: "Watch a video", ar: "شاهد فيديو", ur: "ایک ویڈیو دیکھیں" },
  "kids.mission.read": { en: "Read a story", ar: "اقرأ قصة", ur: "ایک کہانی پڑھیں" },
  "kids.mission.brave": { en: "Be brave 😊", ar: "كن شجاعاً 😊", ur: "بہادر بنیں 😊" },

  /* Kids — daily mood + nurse thank you */
  "kids.mood.title": { en: "How are you feeling today?", ar: "كيف تشعر اليوم؟", ur: "آج آپ کیسا محسوس کر رہے ہیں؟" },
  "kids.mood.happy": { en: "Happy", ar: "سعيد", ur: "خوش" },
  "kids.mood.okay": { en: "Okay", ar: "بخير", ur: "ٹھیک" },
  "kids.mood.sad": { en: "Sad", ar: "حزين", ur: "اداس" },
  "kids.mood.toast.happy": { en: "Yay! Keep smiling, {0}! 🌟", ar: "رائع! استمرّ بالابتسام يا {0}! 🌟", ur: "واہ! مسکراتے رہو، {0}! 🌟" },
  "kids.mood.toast.okay": { en: "That's okay! We're here for you 💙", ar: "لا بأس! نحن هنا من أجلك 💙", ur: "کوئی بات نہیں! ہم آپ کے ساتھ ہیں 💙" },
  "kids.mood.toast.sad": { en: "We're sorry you feel that way. Want to talk to your nurse? 💗", ar: "نأسف لشعورك بهذا. هل تودّ التحدث إلى ممرضتك؟ 💗", ur: "ہمیں افسوس ہے کہ آپ ایسا محسوس کر رہے ہیں۔ کیا آپ اپنی نرس سے بات کرنا چاہتے ہیں؟ 💗" },
  "kids.nurse.thankYou": { en: "Send a thank you 💗", ar: "أرسل شكراً 💗", ur: "شکریہ بھیجیں 💗" },
  "kids.nurse.thanked": { en: "Thank you sent! 💗", ar: "تم إرسال الشكر! 💗", ur: "شکریہ بھیج دیا! 💗" },

  /* Kids — motivational carousel */
  "kids.motiv.steps": { en: "Every little step counts. Keep going!", ar: "كل خطوة صغيرة لها قيمة. واصل التقدّم!", ur: "ہر چھوٹا قدم اہم ہے۔ آگے بڑھتے رہو!" },
  "kids.motiv.strong": { en: "You are strong, smart, and amazing!", ar: "أنت قويّ وذكيّ ورائع!", ur: "تم مضبوط، ذہین اور شاندار ہو!" },
  "kids.motiv.grow": { en: "Challenges help you grow.", ar: "التحدّيات تساعدك على النموّ.", ur: "چیلنجز تمہیں بڑھنے میں مدد دیتے ہیں۔" },
  "kids.motiv.better": { en: "You're doing better every day!", ar: "أنت تتحسّن كل يوم!", ur: "تم ہر دن بہتر ہو رہے ہو!" },
  "kids.nurseLabel": { en: "Your friendly nurse", ar: "ممرضتك اللطيفة", ur: "آپ کی مہربان نرس" },
  "kids.yourNurse": { en: "Your nurse", ar: "ممرضتك", ur: "آپ کی نرس" },
  "kids.heart": { en: "Heartbeat", ar: "نبض القلب", ur: "دل کی دھڑکن" },
  "kids.temperature": { en: "Temperature", ar: "درجة الحرارة", ur: "درجہ حرارت" },
  "kids.bpm": { en: "BPM", ar: "نبضة/د", ur: "دھڑکن" },

  /* Kids — navigation tiles */
  "kids.tile.media": { en: "Watch & Videos", ar: "مشاهدة وفيديو", ur: "دیکھیں اور ویڈیوز" },
  "kids.tile.reading": { en: "Read & Stories", ar: "قراءة وقصص", ur: "پڑھیں اور کہانیاں" },
  "kids.tile.draw": { en: "Draw & Color", ar: "ارسم ولوّن", ur: "ڈرا اور رنگ" },
  "kids.tile.portal": { en: "Patient Portal", ar: "بوابة المريض", ur: "پیشنٹ پورٹل" },
  "kids.tile.social": { en: "Chat with Family", ar: "تحدث مع العائلة", ur: "خاندان سے بات" },
  "kids.tile.games": { en: "Play Games", ar: "العب الألعاب", ur: "گیمز کھیلیں" },
  "kids.tile.meeting": { en: "Video Call", ar: "مكالمة فيديو", ur: "ویڈیو کال" },
  "kids.tile.internet": { en: "Browse", ar: "تصفح", ur: "براؤز کریں" },
  "kids.tile.tools": { en: "My Tools", ar: "أدواتي", ur: "میرے اوزار" },
  "kids.tile.education": { en: "Learn & Explore", ar: "تعلّم واكتشف", ur: "سیکھیں اور دریافت کریں" },
  "kids.tile.consultation": { en: "Talk to Doctor", ar: "تحدث مع الطبيب", ur: "ڈاکٹر سے بات کریں" },
  "kids.tile.housekeeping": { en: "Room Help", ar: "مساعدة الغرفة", ur: "کمرے کی مدد" },
  "kids.tile.food": { en: "Order Food", ar: "اطلب الطعام", ur: "کھانا منگوائیں" },
  "kids.tile.call": { en: "Call Someone", ar: "اتصل بشخص", ur: "کسی کو کال کریں" },
  "kids.tile.feedback": { en: "Your Feedback", ar: "رأيك", ur: "آپ کی رائے" },
  "kids.tile.roomcontrol": { en: "Room Control", ar: "التحكم بالغرفة", ur: "روم کنٹرول" },

  /* Kids — two big hero buttons */
  "kids.media.sub": { en: "Movies · Shows · Cartoons", ar: "أفلام · برامج · كرتون", ur: "فلمیں · شوز · کارٹون" },
  "kids.games.sub": { en: "Puzzles · Fun · Challenges", ar: "ألغاز · مرح · تحديات", ur: "پزلز · مزہ · چیلنجز" },
  "kids.reading.sub": { en: "Books · Tales · Stories", ar: "كتب · حكايات · قصص", ur: "کتابیں · کہانیاں · قصے" },
  "kids.draw.sub": { en: "Paint · Colors · Art", ar: "رسم · ألوان · فن", ur: "پینٹ · رنگ · آرٹ" },
  "kids.more": { en: "More", ar: "المزيد", ur: "مزید" },
  "kids.more.title": { en: "Explore More", ar: "اكتشف المزيد", ur: "مزید دریافت کریں" },

  /* Kids — right sidebar quick access */
  "kids.side.roomControl": { en: "My Room", ar: "غرفتي", ur: "میرا کمرہ" },
  "kids.side.quran": { en: "Quran", ar: "القرآن", ur: "قرآن" },
  "kids.side.mirror": { en: "Mirror", ar: "المرآة", ur: "آئینہ" },
  "kids.side.podcast": { en: "Podcast", ar: "بودكاست", ur: "پوڈکاسٹ" },

  /* Kids — bottom action bar */
  "kids.action.callNurse": { en: "Call Nurse", ar: "نادِ الممرضة", ur: "نرس کو بلائیں" },
  "kids.action.needSomething": { en: "I Need Something", ar: "أحتاج شيئاً", ur: "مجھے کچھ چاہیے" },
  "kids.action.sleep": { en: "Sleep Mode", ar: "وضع النوم", ur: "نیند موڈ" },
  "kids.sleep.tapWake": { en: "Tap anywhere to wake up", ar: "اضغط في أي مكان للاستيقاظ", ur: "جاگنے کے لیے کہیں بھی تھپتھپائیں" },

  /* ─── "I Need Something" flow (child-friendly service requests) ─── */
  "need.header.title": { en: "Patient Services", ar: "خدمات المريض", ur: "مریض کی خدمات" },
  "need.header.subtitle": { en: "Request help or report an issue", ar: "اطلب المساعدة أو أبلغ عن مشكلة", ur: "مدد طلب کریں یا مسئلہ رپورٹ کریں" },
  /* Header language switcher — shows the language the button switches TO (endonym,
     rendered in its own script), so it reads correctly regardless of the active UI locale. */
  "need.header.language": { en: "العربية", ar: "English", ur: "English" },
  "need.tab.request": { en: "I Need Something", ar: "أحتاج شيئاً", ur: "مجھے کچھ چاہیے" },
  "need.tab.roomcare": { en: "Room Care", ar: "العناية بالغرفة", ur: "کمرے کی دیکھ بھال" },
  "need.tab.report": { en: "Report an Issue", ar: "أبلغ عن مشكلة", ur: "مسئلہ رپورٹ کریں" },
  "need.tab.support": { en: "Support Services", ar: "خدمات الدعم", ur: "سپورٹ سروسز" },
  /* Burjeel only — Wi-Fi issue, complaints and medical requests */
  "need.tab.complaint": { en: "Submit a Complaint", ar: "تقديم شكوى", ur: "شکایت درج کریں" },
  "need.tab.medical": { en: "Medical Requests", ar: "طلبات طبية", ur: "طبی درخواستیں" },
  "need.title.complaint": { en: "Submit a complaint", ar: "تقديم شكوى", ur: "شکایت درج کریں" },
  "need.sub.complaint": { en: "Tell us what went wrong and we'll look into it.", ar: "أخبرنا بما حدث وسنتابع الأمر.", ur: "ہمیں بتائیں کیا غلط ہوا، ہم اس کا جائزہ لیں گے۔" },
  "need.title.medical": { en: "Medical requests", ar: "طلبات طبية", ur: "طبی درخواستیں" },
  "need.sub.medical": { en: "Ask for medical documents for your stay.", ar: "اطلب المستندات الطبية الخاصة بإقامتك.", ur: "اپنے قیام کے طبی دستاویزات کی درخواست کریں۔" },
  "need.complaint.whatHappened": { en: "Tell us what happened.", ar: "أخبرنا بما حدث.", ur: "ہمیں بتائیں کیا ہوا۔" },
  "need.complaint.staff": { en: "Staff Complaint", ar: "شكوى بحق الموظفين", ur: "عملے کی شکایت" },
  "need.complaint.staff.sub": { en: "About a member of staff", ar: "بخصوص أحد الموظفين", ur: "عملے کے کسی رکن کے بارے میں" },
  "need.complaint.service": { en: "Service Complaint", ar: "شكوى بخصوص الخدمة", ur: "سروس کی شکایت" },
  "need.complaint.service.sub": { en: "About a hospital service", ar: "بخصوص إحدى خدمات المستشفى", ur: "ہسپتال کی کسی سروس کے بارے میں" },
  "need.complaint.general": { en: "General Complaint", ar: "شكوى عامة", ur: "عمومی شکایت" },
  "need.complaint.general.sub": { en: "Anything else", ar: "أي أمر آخر", ur: "کوئی اور بات" },
  "need.medical.sickLeave": { en: "Request Sick Leave", ar: "طلب إجازة مرضية", ur: "بیماری کی چھٹی کی درخواست" },
  "need.medical.sickLeave.sub": { en: "A sick leave report for your stay", ar: "تقرير إجازة مرضية لفترة إقامتك", ur: "آپ کے قیام کے لیے بیماری کی چھٹی کی رپورٹ" },
  "need.issue.wifi": { en: "Wi-Fi", ar: "الواي فاي", ur: "وائی فائی" },
  "need.issue.wifi.sub": { en: "No connection • Slow", ar: "لا يوجد اتصال • بطيء", ur: "کنکشن نہیں • سست" },
  "need.chip.noConnection": { en: "No connection", ar: "لا يوجد اتصال", ur: "کنکشن نہیں" },
  "need.chip.slow": { en: "Slow", ar: "بطيء", ur: "سست" },
  "need.title.support": { en: "How can we support you?", ar: "كيف يمكننا دعمك؟", ur: "ہم آپ کی کیسے مدد کر سکتے ہیں؟" },
  "need.sub.support": { en: "Personal care, language, faith and grooming services.", ar: "العناية الشخصية واللغة والدعم الديني وخدمات الحلاقة.", ur: "ذاتی نگہداشت، زبان، مذہبی معاونت اور گرومنگ خدمات۔" },
  "need.support.interpreter": { en: "Interpreter Request", ar: "طلب مترجم", ur: "مترجم کی درخواست" },
  "need.support.interpreter.sub": { en: "A spoken-language or sign-language interpreter to join your conversation with the care team", ar: "مترجم لغوي أو مترجم لغة إشارة للانضمام إلى حديثك مع الفريق الطبي", ur: "کیئر ٹیم سے گفتگو کے لیے بولی جانے والی زبان یا اشاروں کی زبان کا مترجم" },
  "need.support.interpreter.which": { en: "Which language do you need?", ar: "ما اللغة التي تحتاجها؟", ur: "آپ کو کون سی زبان درکار ہے؟" },
  "need.support.interpreter.summary": { en: "Language: {0}", ar: "اللغة: {0}", ur: "زبان: {0}" },
  "need.lang.arabic": { en: "Arabic", ar: "العربية", ur: "عربی" },
  "need.lang.english": { en: "English", ar: "الإنجليزية", ur: "انگریزی" },
  "need.lang.urdu": { en: "Urdu", ar: "الأردية", ur: "اردو" },
  "need.lang.hindi": { en: "Hindi", ar: "الهندية", ur: "ہندی" },
  "need.lang.tagalog": { en: "Filipino", ar: "الفلبينية", ur: "فلپائنو" },
  "need.lang.sign": { en: "Sign language", ar: "لغة الإشارة", ur: "اشاروں کی زبان" },
  "need.lang.other": { en: "Another language", ar: "لغة أخرى", ur: "کوئی اور زبان" },
  "need.lang.otherHint": { en: "Write the language you need in the box below.", ar: "اكتب اللغة التي تحتاجها في المربع أدناه.", ur: "مطلوبہ زبان نیچے دیے گئے خانے میں لکھیں۔" },
  "need.support.clergy": { en: "Religious & Spiritual Care", ar: "الرعاية الدينية والروحية", ur: "مذہبی و روحانی نگہداشت" },
  "need.support.clergy.sub": { en: "Consultation or visit by a Muslim Sheikh (Imam) for spiritual support and religious guidance", ar: "استشارة أو زيارة من شيخ مسلم (إمام) للدعم الروحي والإرشاد الديني", ur: "روحانی معاونت اور مذہبی رہنمائی کے لیے مسلم شیخ (امام) سے مشاورت یا ملاقات" },
  "need.support.barber": { en: "Barber & Salon", ar: "الحلاقة والتجميل", ur: "باربر اور سیلون" },
  "need.support.barber.sub": { en: "Haircut, shave or grooming at the bedside", ar: "قص الشعر أو الحلاقة أو التجميل بجانب السرير", ur: "بیڈ سائیڈ پر بال کٹوانا، شیو یا گرومنگ" },
  "need.tab.mine": { en: "My Requests", ar: "طلباتي", ur: "میری درخواستیں" },
  "broadcast.azan.sound": { en: "Sound for upcoming prayers", ar: "صوت الأذان للصلوات القادمة", ur: "اگلی نمازوں کے لیے اذان کی آواز" },
  "broadcast.azan.on": { en: "On", ar: "تشغيل", ur: "آن" },
  "broadcast.azan.off": { en: "Off", ar: "إيقاف", ur: "آف" },
  /* Weather panel (tap the weather pill) */
  "weather.title": { en: "Weather", ar: "الطقس", ur: "موسم" },
  "weather.subtitle": { en: "Now and the next few hours", ar: "الآن والساعات القادمة", ur: "ابھی اور اگلے چند گھنٹے" },
  "weather.previewNote": { en: "Preview — all 12 skies with sample numbers", ar: "معاينة — جميع حالات الطقس الـ12 بأرقام تجريبية", ur: "پیش نظارہ — تمام 12 موسمی حالتیں نمونہ اعداد کے ساتھ" },
  "weather.yourCity": { en: "Hospital city", ar: "مدينة المستشفى", ur: "ہسپتال کا شہر" },
  "weather.feelsLike": { en: "Feels like", ar: "الإحساس", ur: "محسوس" },
  "weather.humidity": { en: "Humidity", ar: "الرطوبة", ur: "نمی" },
  "weather.wind": { en: "Wind", ar: "الرياح", ur: "ہوا" },
  "weather.kmh": { en: "km/h", ar: "كم/س", ur: "کلومیٹر/گھنٹہ" },
  "weather.nextHours": { en: "Next hours", ar: "الساعات القادمة", ur: "اگلے گھنٹے" },
  "weather.unavailable": { en: "Weather isn't available right now.", ar: "الطقس غير متاح حالياً.", ur: "موسم کی معلومات ابھی دستیاب نہیں۔" },
  "weather.city.abuDhabi": { en: "Abu Dhabi", ar: "أبوظبي", ur: "ابوظہبی" },
  "weather.city.dubai": { en: "Dubai", ar: "دبي", ur: "دبئی" },
  "weather.city.riyadh": { en: "Riyadh", ar: "الرياض", ur: "ریاض" },
  "weather.city.jeddah": { en: "Jeddah", ar: "جدة", ur: "جدہ" },
  "weather.city.makkah": { en: "Makkah", ar: "مكة المكرمة", ur: "مکہ مکرمہ" },
  "weather.city.beirut": { en: "Beirut", ar: "بيروت", ur: "بیروت" },
  "weather.kind.clearDay": { en: "Clear", ar: "صافٍ", ur: "صاف" },
  "weather.kind.clearNight": { en: "Clear night", ar: "ليل صافٍ", ur: "صاف رات" },
  "weather.kind.partlyDay": { en: "Partly cloudy", ar: "غائم جزئياً", ur: "جزوی ابر آلود" },
  "weather.kind.partlyNight": { en: "Partly cloudy", ar: "غائم جزئياً", ur: "جزوی ابر آلود" },
  "weather.kind.cloudy": { en: "Cloudy", ar: "غائم", ur: "ابر آلود" },
  "weather.kind.drizzle": { en: "Drizzle", ar: "رذاذ", ur: "بوندا باندی" },
  "weather.kind.rain": { en: "Rain", ar: "ممطر", ur: "بارش" },
  "weather.kind.thunder": { en: "Thunderstorm", ar: "عاصفة رعدية", ur: "گرج چمک" },
  "weather.kind.snow": { en: "Snow", ar: "ثلوج", ur: "برف" },
  "weather.kind.fog": { en: "Fog", ar: "ضباب", ur: "دھند" },
  "weather.kind.dust": { en: "Dust", ar: "غبار", ur: "گرد و غبار" },
  "weather.kind.wind": { en: "Windy", ar: "عاصف", ur: "تیز ہوا" },
  "need.mine.all": { en: "All Requests", ar: "جميع الطلبات", ur: "تمام درخواستیں" },
  "need.mine.count": { en: "{0} Requests", ar: "{0} طلبات", ur: "{0} درخواستیں" },
  "need.title.request": { en: "What do you need today?", ar: "ماذا تحتاج اليوم؟", ur: "آپ کو آج کیا چاہیے؟" },
  "need.title.roomcare": { en: "Room care request", ar: "طلب عناية بالغرفة", ur: "کمرے کی دیکھ بھال کی درخواست" },
  "need.title.report": { en: "Report an issue", ar: "أبلغ عن مشكلة", ur: "مسئلہ رپورٹ کریں" },
  "need.title.mine": { en: "Your requests", ar: "طلباتك", ur: "آپ کی درخواستیں" },
  "need.sub.request": { en: "Tap what you'd like us to bring.", ar: "اختر ما تودّ أن نُحضره لك.", ur: "جو آپ چاہتے ہیں اس پر ٹیپ کریں۔" },
  "need.sub.roomcare": { en: "Let us know what your room needs.", ar: "أخبرنا بما تحتاجه غرفتك.", ur: "ہمیں بتائیں آپ کے کمرے کو کیا چاہیے۔" },
  "need.sub.report": { en: "Tell us what needs attention.", ar: "أخبرنا بما يحتاج إلى اهتمام.", ur: "ہمیں بتائیں کیا توجہ چاہیے۔" },
  "need.care.bedlinen": { en: "Change Bed Linen", ar: "تغيير مفارش السرير", ur: "بستر کی چادریں تبدیل کریں" },
  "need.care.bedlinen.sub": { en: "Fresh sheets & pillowcases", ar: "ملاءات ووسائد نظيفة", ur: "تازہ چادریں اور تکیے کے غلاف" },
  "need.care.trash": { en: "Remove Trash", ar: "إفراغ سلة المهملات", ur: "کچرا ہٹائیں" },
  "need.care.trash.sub": { en: "Empty the waste bin", ar: "تفريغ سلة المهملات", ur: "کچرے کا ڈبا خالی کریں" },
  "need.care.spill": { en: "Clean a Spill", ar: "تنظيف سوائل منسكبة", ur: "پھیلی ہوئی چیز صاف کریں" },
  "need.care.spill.sub": { en: "Water, food or other spills", ar: "ماء أو طعام أو غيره", ur: "پانی، کھانا یا دیگر" },
  "need.care.bathroom": { en: "Bathroom Cleaning", ar: "تنظيف الحمام", ur: "باتھ روم کی صفائی" },
  "need.care.bathroom.sub": { en: "General bathroom cleanup", ar: "تنظيف عام للحمام", ur: "عمومی باتھ روم کی صفائی" },
  "need.item.blanket": { en: "Blanket", ar: "بطانية", ur: "کمبل" },
  "need.item.water": { en: "Water", ar: "ماء", ur: "پانی" },
  "need.item.pillow": { en: "Pillow", ar: "وسادة", ur: "تکیہ" },
  "need.item.towel": { en: "Towel", ar: "منشفة", ur: "تولیہ" },
  "need.item.toiletries": { en: "Toiletries", ar: "أدوات نظافة", ur: "غسل کا سامان" },
  "need.item.tissues": { en: "Tissues", ar: "مناديل", ur: "ٹشو" },
  "need.item.sheets": { en: "Fresh Sheets", ar: "شراشف نظيفة", ur: "صاف چادریں" },
  "need.item.nonslipsocks": { en: "Non-Slip Socks", ar: "جوارب مانعة للانزلاق", ur: "پھسلن سے محفوظ جرابیں" },
  "need.item.slippers": { en: "Slippers", ar: "شبشب", ur: "چپل" },
  "need.item.earplugs": { en: "Earplugs", ar: "سدادات أذن", ur: "ایئر پلگ" },
  "need.item.sleepmask": { en: "Sleep Mask", ar: "قناع النوم", ur: "نیند کا ماسک" },
  "need.item.wheelchair": { en: "Wheelchair", ar: "كرسي متحرك", ur: "وہیل چیئر" },
  "need.item.facemask": { en: "Face Mask", ar: "كمامة", ur: "فیس ماسک" },
  "need.item.prayermat": { en: "Prayer Mat", ar: "سجادة صلاة", ur: "جائے نماز" },
  "need.item.quran": { en: "Quran", ar: "مصحف", ur: "قرآن" },
  "need.item.crutches": { en: "Crutches", ar: "عكازات طبية", ur: "بیساکھیاں" },
  "need.item.walkingcane": { en: "Walking Cane", ar: "عكاز", ur: "چھڑی" },
  "need.item.walker": { en: "Walker", ar: "مشّاية", ur: "واکر" },
  "need.item.chair": { en: "Visitor Chair", ar: "كرسي الزائر", ur: "ملاقاتی کی کرسی" },
  "need.item.dentalkit": { en: "Dental Kit", ar: "طقم أسنان", ur: "دانتوں کا سامان" },
  "need.item.comb": { en: "Comb", ar: "مشط", ur: "کنگھی" },
  "need.item.wetwipes": { en: "Wet Wipes", ar: "مناديل مبللة", ur: "گیلے وائپس" },
  "need.issue.ac": { en: "Air Conditioner", ar: "المكيّف", ur: "ایئر کنڈیشنر" },
  "need.issue.lights": { en: "Lights", ar: "الإضاءة", ur: "لائٹس" },
  "need.issue.tv": { en: "TV", ar: "التلفاز", ur: "ٹی وی" },
  "need.issue.bed": { en: "Bed", ar: "السرير", ur: "بستر" },
  "need.issue.bathroom": { en: "Bathroom", ar: "الحمّام", ur: "باتھ روم" },
  "need.issue.power": { en: "Power Outlet", ar: "مقبس الكهرباء", ur: "بجلی کا ساکٹ" },
  "need.issue.ac.sub": { en: "Not cooling • Too cold • Noise", ar: "لا يبرّد • بارد جداً • ضوضاء", ur: "ٹھنڈا نہیں • بہت ٹھنڈا • شور" },
  "need.issue.lights.sub": { en: "Not working • Flickering", ar: "لا تعمل • تومض", ur: "کام نہیں کر رہی • ٹمٹما رہی ہیں" },
  "need.issue.tv.sub": { en: "Not working • No signal", ar: "لا يعمل • لا إشارة", ur: "کام نہیں کر رہا • سگنل نہیں" },
  "need.issue.bed.sub": { en: "Uncomfortable • Broken", ar: "غير مريح • مكسور", ur: "آرام دہ نہیں • ٹوٹا ہوا" },
  "need.issue.bathroom.sub": { en: "Leaking • Clogged • Dirty", ar: "تسريب • مسدود • متسخ", ur: "رساؤ • بند • گندا" },
  "need.issue.power.sub": { en: "Not working • Loose • Sparking", ar: "لا يعمل • فضفاض • يشرر", ur: "کام نہیں • ڈھیلا • چنگاریاں" },
  "need.chip.notCooling": { en: "Not cooling", ar: "لا يبرّد", ur: "ٹھنڈا نہیں" },
  "need.chip.tooCold": { en: "Too cold", ar: "بارد جداً", ur: "بہت ٹھنڈا" },
  "need.chip.noise": { en: "Noise", ar: "ضوضاء", ur: "شور" },
  "need.chip.notWorking": { en: "Not working", ar: "لا يعمل", ur: "کام نہیں کر رہا" },
  "need.chip.flickering": { en: "Flickering", ar: "تومض", ur: "ٹمٹما رہا" },
  "need.chip.tooDim": { en: "Too dim", ar: "خافت جداً", ur: "بہت مدھم" },
  "need.chip.broken": { en: "Broken", ar: "مكسور", ur: "ٹوٹا ہوا" },
  "need.chip.other": { en: "Other", ar: "أخرى", ur: "دیگر" },
  "need.chip.noSignal": { en: "No signal", ar: "لا إشارة", ur: "سگنل نہیں" },
  "need.chip.uncomfortable": { en: "Uncomfortable", ar: "غير مريح", ur: "آرام دہ نہیں" },
  "need.chip.leaking": { en: "Leaking", ar: "تسريب", ur: "رساؤ" },
  "need.chip.clogged": { en: "Clogged", ar: "مسدود", ur: "بند" },
  "need.chip.dirty": { en: "Dirty", ar: "متسخ", ur: "گندا" },
  "need.chip.loose": { en: "Loose", ar: "فضفاض", ur: "ڈھیلا" },
  "need.chip.sparking": { en: "Sparking", ar: "يشرر", ur: "چنگاریاں" },
  "need.report.whatIssue": { en: "What is the issue?", ar: "ما هي المشكلة؟", ur: "مسئلہ کیا ہے؟" },
  "need.report.addDetails": { en: "Add more details (optional)", ar: "أضف تفاصيل إضافية (اختياري)", ur: "مزید تفصیلات شامل کریں (اختیاری)" },
  "need.notes.title": { en: "Any special notes for our team?", ar: "هل لديك أي ملاحظات خاصة لفريقنا؟", ur: "کیا ہماری ٹیم کے لیے کوئی خاص نوٹ ہے؟" },
  "need.notes.placeholder": { en: "Please describe the issue in more detail...", ar: "يرجى وصف المشكلة بمزيد من التفصيل...", ur: "براہ کرم مسئلے کی مزید تفصیل بیان کریں..." },
  "need.notes.placeholderRequest": { en: "Anything we should know? (optional)", ar: "هل من شيء يجب أن نعرفه؟ (اختياري)", ur: "کیا ہمیں کچھ جاننا چاہیے؟ (اختیاری)" },
  "need.notes.optional": { en: "You can leave this empty.", ar: "يمكنك تركها فارغة.", ur: "آپ اسے خالی چھوڑ سکتے ہیں۔" },
  "need.cancel": { en: "Cancel", ar: "إلغاء", ur: "منسوخ کریں" },
  "need.send": { en: "Send Request", ar: "أرسل الطلب", ur: "درخواست بھیجیں" },
  "need.multi.selected": { en: "{0} selected", ar: "{0} محددة", ur: "{0} منتخب" },
  "need.multi.clear": { en: "Clear selection", ar: "إلغاء التحديد", ur: "انتخاب ختم کریں" },
  "need.multi.continue": { en: "Continue", ar: "متابعة", ur: "جاری رکھیں" },
  "need.report.submit": { en: "Send Report", ar: "أرسل البلاغ", ur: "رپورٹ بھیجیں" },
  "need.success.title": { en: "Thank you!", ar: "شكراً لك!", ur: "شکریہ!" },
  "need.success.subtitle": { en: "We've received your request.", ar: "لقد استلمنا طلبك.", ur: "ہمیں آپ کی درخواست موصول ہو گئی۔" },
  "need.success.subtitleReport": { en: "We've received your report.", ar: "لقد استلمنا بلاغك.", ur: "ہمیں آپ کی رپورٹ موصول ہو گئی۔" },
  "need.success.body": { en: "Someone will help you soon. 💛", ar: "سيساعدك أحدهم قريباً. 💛", ur: "کوئی جلد آپ کی مدد کرے گا۔ 💛" },
  "need.success.back": { en: "Back to My Requests", ar: "العودة إلى طلباتي", ur: "میری درخواستوں پر واپس" },
  "need.type.request": { en: "Request", ar: "طلب", ur: "درخواست" },
  "need.type.complaint": { en: "Complaint", ar: "شكوى", ur: "شکایت" },
  "need.status.sent": { en: "Sent", ar: "أُرسل", ur: "بھیج دیا" },
  "need.status.preparing": { en: "Preparing", ar: "قيد التحضير", ur: "تیاری میں" },
  "need.status.onway": { en: "On the way", ar: "في الطريق", ur: "راستے میں" },
  "need.status.delivered": { en: "Delivered", ar: "تم التوصيل", ur: "پہنچا دیا" },
  "need.status.fixed": { en: "Fixed", ar: "تم الإصلاح", ur: "ٹھیک ہو گیا" },
  "need.search": { en: "Search items", ar: "ابحث عن عنصر", ur: "اشیاء تلاش کریں" },
  "need.empty.search": { en: "No item matches your search.", ar: "لا يوجد عنصر يطابق بحثك.", ur: "آپ کی تلاش سے کوئی چیز نہیں ملی۔" },
  "need.empty.title": { en: "No requests yet", ar: "لا توجد طلبات بعد", ur: "ابھی کوئی درخواست نہیں" },
  "need.empty.body": { en: "Tap a card to ask for something! 😊", ar: "اضغط على بطاقة لتطلب شيئاً! 😊", ur: "کچھ مانگنے کے لیے کارڈ پر ٹیپ کریں! 😊" },
  "need.empty.reportTitle": { en: "No issues reported", ar: "لا توجد بلاغات", ur: "کوئی مسئلہ رپورٹ نہیں ہوا" },
  "need.empty.goTo": { en: "Go to {0}", ar: "انتقل إلى {0}", ur: "{0} پر جائیں" },
  "need.rel.now": { en: "Just now", ar: "الآن", ur: "ابھی" },
  "need.rel.todayAt": { en: "Today at {0}", ar: "اليوم في {0}", ur: "آج {0}" },
  "need.rel.yesterdayAt": { en: "Yesterday at {0}", ar: "أمس في {0}", ur: "کل {0}" },
  "need.rel.dateAt": { en: "{0} at {1}", ar: "{0} في {1}", ur: "{0}، {1}" },
  "need.ref": { en: "Ref: {0}", ar: "مرجع: {0}", ur: "حوالہ: {0}" },
  "need.requestedOn": { en: "Requested on", ar: "طُلب في", ur: "درخواست کی گئی" },
  "need.rel.today": { en: "Today", ar: "اليوم", ur: "آج" },
  "need.rel.yesterday": { en: "Yesterday", ar: "أمس", ur: "کل" },
  "need.rel.daysAgo": { en: "{0} days ago", ar: "قبل {0} أيام", ur: "{0} دن پہلے" },
  "need.close": { en: "Close", ar: "إغلاق", ur: "بند کریں" },

  /* ─── Toast Notifications ─── */
  "toast.justNow": { en: "Just now", ar: "الآن", ur: "ابھی" },
  "toast.rtls.category": { en: "Alert: Staff Entry", ar: "تنبيه: دخول موظف", ur: "الرٹ: عملے کا داخلہ" },
  "toast.rtls.subtitle": { en: "Staff entered the room", ar: "دخل موظف إلى الغرفة", ur: "عملے کا فرد کمرے میں داخل ہوا" },
  "toast.rtls.authorized": { en: "Authorized", ar: "مصرّح", ur: "مجاز" },
  "toast.rtls.unauthorized": { en: "Unauthorized", ar: "غير مصرّح", ur: "غیر مجاز" },
  /* Housekeeping toast messages */
  "toast.hk.category.request": { en: "PATIENT SERVICES", ar: "خدمات المرضى", ur: "مریض سروسز" },
  "toast.hk.category.issue": { en: "PATIENT SERVICES · ISSUE", ar: "خدمات المرضى · بلاغ", ur: "مریض سروسز · مسئلہ" },
  "toast.hk.waterDelivered": { en: "Water has been delivered", ar: "تم توصيل المياه", ur: "پانی پہنچا دیا گیا" },
  "toast.hk.blanketOnWay": { en: "Blanket is on the way", ar: "البطانية في الطريق", ur: "کمبل راستے میں ہے" },
  "toast.hk.pillowPreparing": { en: "Pillow is being prepared", ar: "يتم تحضير الوسادة", ur: "تکیا تیار ہو رہا ہے" },
  "toast.hk.acFixed": { en: "Air Conditioner issue has been fixed", ar: "تم إصلاح مشكلة المكيّف", ur: "ایئر کنڈیشنر کا مسئلہ حل ہو گیا" },
  "toast.hk.delivered": { en: "Delivered", ar: "تم التوصيل", ur: "پہنچا دیا گیا" },
  "toast.hk.onTheWay": { en: "On the Way", ar: "في الطريق", ur: "راستے میں" },
  "toast.hk.preparing": { en: "Preparing", ar: "جاري التحضير", ur: "تیاری جاری" },
  "toast.hk.fixed": { en: "Fixed", ar: "تم الإصلاح", ur: "ٹھیک ہو گیا" },
  /* Meal ordering toast messages */
  "toast.meal.category": { en: "MEAL ORDERING", ar: "طلب الوجبات", ur: "کھانے کا آرڈر" },
  "toast.meal.dinnerOpen": { en: "Dinner ordering is now open!", ar: "طلب العشاء متاح الآن!", ur: "رات کے کھانے کا آرڈر اب کھلا ہے!" },
  "toast.meal.hurryLunch": { en: "Only 30 min left to order Lunch!", ar: "باقي 30 دقيقة فقط لطلب الغداء!", ur: "دوپہر کے کھانے کا آرڈر دینے کے لیے صرف 30 منٹ باقی!" },
  "toast.meal.breakfastServed": { en: "Your Breakfast is being served now 🍽️", ar: "يتم تقديم فطورك الآن 🍽️", ur: "آپ کا ناشتہ اب پیش کیا جا رہا ہے 🍽️" },
  "toast.meal.lunchOnWay": { en: "Lunch #4827 — On the Way", ar: "الغداء #4827 — في الطريق", ur: "دوپہر کا کھانا #4827 — راستے میں" },
  "toast.meal.orderNow": { en: "Order Now", ar: "اطلب الآن", ur: "ابھی آرڈر کریں" },
  "toast.meal.hurry": { en: "Hurry!", ar: "أسرع!", ur: "جلدی کریں!" },
  "toast.meal.bonAppetit": { en: "Bon Appétit!", ar: "بالهناء والشفاء!", ur: "بالعافیہ!" },
  "toast.meal.breakfast": { en: "Breakfast", ar: "الفطور", ur: "ناشتہ" },
  "toast.meal.lunch": { en: "Lunch", ar: "الغداء", ur: "دوپہر کا کھانا" },
  "toast.meal.dinner": { en: "Dinner", ar: "العشاء", ur: "رات کا کھانا" },

  /* ─── Tomorrow's meals: the window opening, the hours after it, the
         cut-off. {0} is the closing time, {1} the opening time. ─── */
  "food.remind.open.title": { en: "Tomorrow's menu is open", ar: "قائمة الغد متاحة الآن", ur: "کل کا مینو کھل گیا ہے" },
  "food.remind.open.body": {
    en: "Choose your breakfast, lunch and dinner for tomorrow. Ordering closes at {0}.",
    ar: "اختر الفطور والغداء والعشاء ليوم غد. يغلق الطلب الساعة {0}.",
    ur: "کل کے لیے اپنا ناشتہ، دوپہر اور رات کا کھانا منتخب کریں۔ آرڈر {0} پر بند ہو جائے گا۔",
  },
  "food.remind.none.title": { en: "Tomorrow's meals aren't ordered yet", ar: "لم تطلب وجبات الغد بعد", ur: "کل کے کھانے ابھی آرڈر نہیں ہوئے" },
  "food.remind.none.body": {
    en: "Breakfast, lunch and dinner are still open. Ordering closes at {0}.",
    ar: "الفطور والغداء والعشاء ما زالت متاحة. يغلق الطلب الساعة {0}.",
    ur: "ناشتہ، دوپہر اور رات کا کھانا ابھی کھلے ہیں۔ آرڈر {0} پر بند ہو جائے گا۔",
  },
  "food.remind.some.title.one": { en: "1 meal still to order", ar: "بقيت وجبة واحدة لطلبها", ur: "1 کھانا ابھی آرڈر کرنا ہے" },
  "food.remind.some.title.two": { en: "2 meals still to order", ar: "بقيت وجبتان لطلبهما", ur: "2 کھانے ابھی آرڈر کرنے ہیں" },
  "food.remind.some.body": {
    en: "Not ordered yet: {0}. Ordering closes at {1}.",
    ar: "لم تُطلب بعد: {0}. يغلق الطلب الساعة {1}.",
    ur: "ابھی آرڈر نہیں ہوا: {0}۔ آرڈر {1} پر بند ہو جائے گا۔",
  },
  "food.remind.last.title": { en: "30 minutes left to order tomorrow's meals", ar: "بقيت 30 دقيقة لطلب وجبات الغد", ur: "کل کے کھانے آرڈر کرنے کے لیے 30 منٹ باقی ہیں" },
  "food.remind.last.body": {
    en: "Ordering closes at {0}, and tomorrow's menu can't be changed after that.",
    ar: "يغلق الطلب الساعة {0}، ولا يمكن تغيير قائمة الغد بعدها.",
    ur: "آرڈر {0} پر بند ہو جائے گا، اور اس کے بعد کل کا مینو تبدیل نہیں ہو سکتا۔",
  },
  "food.remind.closed.title": { en: "Ordering is closed for tomorrow", ar: "أُغلق الطلب لوجبات الغد", ur: "کل کے لیے آرڈرنگ بند ہو چکی ہے" },
  "food.remind.closed.body": {
    en: "Tomorrow's menu closed at {0}. The next window opens at {1}.",
    ar: "أُغلقت قائمة الغد الساعة {0}. ويفتح الطلب التالي الساعة {1}.",
    ur: "کل کا مینو {0} پر بند ہو گیا۔ اگلی ونڈو {1} پر کھلے گی۔",
  },
  /* Joins two meal names in a list: "lunch and dinner". */
  "food.remind.and": { en: "{0} and {1}", ar: "{0} و{1}", ur: "{0} اور {1}" },

  /* ─── Idle Screen ─── */
  "idle.welcome": { en: "Welcome to {0}", ar: "مرحباً بك في {0}", ur: "{0} میں خوش آمدید" },
  "idle.ready": { en: "This bedside terminal is ready for use.", ar: "هذه الشاشة جاهزة للاستخدام.", ur: "یہ بیڈ سائیڈ ٹرمینل استعمال کے لیے تیار ہے۔" },
  "idle.awaiting": { en: "Awaiting Patient", ar: "في انتظار المريض", ur: "مریض کا انتظار ہے" },
  "idle.awaitingDesc": { en: "This terminal will activate once\na patient is admitted to this room.", ar: "ستعمل هذه الشاشة بمجرد\nقبول مريض في هذه الغرفة.", ur: "اس کمرے میں مریض کے داخل ہونے\nکے بعد یہ ٹرمینل فعال ہو جائے گا۔" },
  "idle.blankPage": { en: "Blank Page", ar: "شاشة سوداء", ur: "خالی صفحہ" },
  "idle.tapToExit": { en: "Tap anywhere to wake screen", ar: "اضغط في أي مكان لتنبيه الشاشة", ur: "اسکرین جگانے کے لیے کہیں بھی تھپتھپائیں" },

  /* ─── Patient Greeting ─── */
  "greeting.mrn": { en: "MRN", ar: "رقم الملف", ur: "ایم آر این" },
  "greeting.room": { en: "Room {0}", ar: "غرفة {0}", ur: "کمرہ {0}" },
  "greeting.ext": { en: "Ext. {0}", ar: "تحويلة {0}", ur: "ایکسٹینشن {0}" },
  "greeting.bed": { en: "Bed", ar: "سرير", ur: "بستر" },
  "greeting.admitted": { en: "Admitted", ar: "تاريخ الدخول", ur: "داخلہ" },
  /* Short labels for the welcome card's action row — one word under each icon,
     so four fit across the card. The long forms stay in Settings. */
  "greeting.action.help": { en: "Help", ar: "مساعدة", ur: "مدد" },
  "greeting.action.clearData": { en: "Clear Data", ar: "مسح البيانات", ur: "ڈیٹا صاف کریں" },
  "greeting.action.signOut": { en: "Sign Out", ar: "تسجيل الخروج", ur: "لاگ آؤٹ" },

  /* ─── Top Bar ─── */
  "topbar.am": { en: "AM", ar: "ص", ur: "AM" },
  "topbar.pm": { en: "PM", ar: "م", ur: "PM" },
  "conn.connected": { en: "Connected", ar: "متصل", ur: "منسلک" },
  "conn.offline": { en: "Offline", ar: "غير متصل", ur: "آف لائن" },
  "conn.lastUpdate": { en: "last update", ar: "آخر تحديث", ur: "آخری اپ ڈیٹ" },
  "conn.ago": { en: "ago", ar: "مضت", ur: "پہلے" },
  "conn.refresh": { en: "Refresh", ar: "تحديث", ur: "ریفریش" },
  "conn.activeOffline": { en: "active offline", ar: "نشط دون اتصال", ur: "ایکٹو آف لائن" },

  /* ─── Prayer Names ─── */
  "prayer.fajr": { en: "FAJR", ar: "الفجر", ur: "فجر" },
  "prayer.dhuhr": { en: "DHUHR", ar: "الظهر", ur: "ظہر" },
  "prayer.asr": { en: "ASR", ar: "العصر", ur: "عصر" },
  "prayer.maghrib": { en: "MAGHRIB", ar: "المغرب", ur: "مغرب" },
  "prayer.isha": { en: "ISHA", ar: "العشاء", ur: "عشاء" },
  "prayer.upcoming": { en: "Upcoming Prayer", ar: "الصلاة القادمة", ur: "اگلی نماز" },
  "prayer.alarmMe": { en: "Alarm me", ar: "نبهني", ur: "مجھے آگاہ کریں" },

  /* ─── Tasbih Screen Saver ─── */
  "tasbih.tapToCount": { en: "Tap anywhere to count", ar: "اضغط في أي مكان للعد", ur: "شمار کرنے کے لیے کہیں بھی تھپتھپائیں" },
  "tasbih.reset": { en: "Reset", ar: "إعادة تعيين", ur: "دوبارہ شروع کریں" },
  "tasbih.exit": { en: "Exit", ar: "خروج", ur: "باہر نکلیں" },
  "screensaver.nextPrayer": { en: "Next prayer", ar: "الصلاة القادمة", ur: "اگلی نماز" },
  "screensaver.exitHint": { en: "Double-tap or swipe to exit", ar: "انقر مرتين أو اسحب للخروج", ur: "باہر نکلنے کے لیے دو بار ٹیپ کریں یا سوائپ کریں" },
  "screensaver.tomorrow": { en: "Tomorrow", ar: "غداً", ur: "کل" },
  "tasbih.exitHint": { en: "Long press or swipe to exit", ar: "اضغط مطولاً أو اسحب للخروج", ur: "باہر نکلنے کے لیے دیر تک دبائیں یا سوائپ کریں" },
  "tasbih.milestone33": { en: "Subhan Allah! 33 reached ✨", ar: "!سبحان الله! وصلت إلى 33 ✨", ur: "سبحان اللہ! 33 مکمل ہو گئے ✨" },
  "tasbih.milestone99": { en: "Alhamdulillah! 99 reached 🌟", ar: "!الحمد لله! وصلت إلى 99 🌟", ur: "الحمد للہ! 99 مکمل ہو گئے 🌟" },
  "tasbih.milestone100": { en: "Masha Allah! 100 completed 🎉", ar: "!ماشاء الله! أكملت 100 🎉", ur: "ماشاء اللہ! 100 مکمل ہو گئے 🎉" },
  "tasbih.resetConfirmTitle": { en: "Reset Counter?", ar: "إعادة تعيين العداد؟", ur: "کاؤنٹر دوبارہ شروع کریں؟" },
  "tasbih.resetConfirmBody": { en: "This will set your count back to 0. Continue?", ar: "سيؤدي هذا إلى إعادة العداد إلى 0. هل تريد المتابعة؟", ur: "یہ آپ کے شمار کو واپس 0 پر کر دے گا۔ جاری رکھیں؟" },
  "tasbih.resetConfirm": { en: "Reset", ar: "إعادة تعيين", ur: "دوبارہ شروع کریں" },

  /* ─── News Ticker ─── */
  "news.wifi": { en: "Care Medical Hospital recognized as a JCI Gold Seal of Approval® recipient for 2026.", ar: "مستشفى رعاية الطبية يحصل على ختم الاعتماد الذهبي من JCI لعام ٢٠٢٦.", ur: "کیئر میڈیکل ہسپتال کو 2026 کے لیے JCI گولڈ سیل آف اپروول® حاصل کرنے والے کے طور پر تسلیم کیا گیا ہے۔" },
  "news.carePlans": { en: "Our hospital launches the \"Healthier Tomorrow\" community wellness initiative across Jeddah.", ar: "المستشفى يطلق مبادرة «غدٍ أصحّ» للصحة المجتمعية في جدة.", ur: "ہمارے ہسپتال نے جدہ بھر میں \"کل بہتر صحت\" کی کمیونٹی فلاح و بہبود کا آغاز کیا ہے۔" },
  "news.menu": { en: "Care Medical Team wins Best Research Paper at the 2026 Saudi Healthcare Symposium.", ar: "فريق رعاية الطبي يفوز بجائزة أفضل بحث علمي في ملتقى الرعاية الصحية السعودي ٢٠٢٦.", ur: "کیئر میڈیکل ٹیم نے 2026 کے سعودی ہیلتھ کیئر سمپوزیم میں بہترین ریسرچ پیپر جیت لیا۔" },
  "news.careinn.1": { en: "CareInn wins the Innovation Award in Patient Experience.", ar: "فازت CareInn بجائزة الابتكار في تجربة المريض.", ur: "CareInn نے مریضوں کے تجربے میں انوویشن ایوارڈ جیت لیا۔" },
  "news.careinn.3": { en: "CareInn joins Arab Health to present its patient engagement solutions.", ar: "تنضم CareInn إلى معرض الصحة العربي لتقديم حلولها لمشاركة المرضى.", ur: "CareInn نے اپنے مریضوں کی شمولیت کے حل پیش کرنے کے لیے عرب ہیلتھ میں شمولیت اختیار کی۔" },
  "news.careinn.4": { en: "CareInn takes part in the International Patient Experience Congress.", ar: "تشارك CareInn في المؤتمر الدولي لتجربة المريض.", ur: "CareInn بین الاقوامی پیشنٹ ایکسپیرینس کانگریس میں حصہ لیتی ہے۔" },
  "news.careinn.5": { en: "CareInn showcases its solutions at Global Health Exhibition.", ar: "تعرض CareInn حلولها في ملتقى الصحة العالمي.", ur: "CareInn نے گلوبل ہیلتھ ایگزیبیشن میں اپنے حل کی نمائش کی۔" },
  "news.careinn.6": { en: "CareInn presents CareInn15, CareSign, CareSuite, and CareConnect to healthcare leaders.", ar: "تقدم CareInn حلول CareInn15 و CareSign و CareSuite و CareConnect لقادة الرعاية الصحية.", ur: "CareInn نے ہیلتھ کیئر لیڈرز کو CareInn15، CareSign، CareSuite، اور CareConnect پیش کیا۔" },
  "news.careinn.7": { en: "CareInn joins VITEC at WHX Dubai to showcase patient-aware TV experiences.", ar: "تنضم CareInn إلى VITEC في معرض WHX بدبي لعرض تجارب التلفزيون المتوافقة مع احتياجات المرضى.", ur: "CareInn نے WHX دبئی میں VITEC کے ساتھ شمولیت اختیار کی تاکہ مریضوں کو آگاہ کرنے والے ٹی وی تجربات کو دکھایا جا سکے۔" },
  "news.prime.1": { en: "Prime Hospital Dubai recognized among top specialty hospitals in the UAE.", ar: "مستشفى برايم دبي يُصنَّف ضمن أفضل المستشفيات التخصصية في الإمارات.", ur: "پرائم ہسپتال دبئی کو متحدہ عرب امارات کے بہترین اسپیشلٹی ہسپتالوں میں شمار کیا گیا۔" },
  "news.prime.2": { en: "Prime Hospital launches new advanced cardiology unit in Dubai.", ar: "مستشفى برايم يطلق وحدة متقدمة جديدة لأمراض القلب في دبي.", ur: "پرائم ہسپتال نے دبئی میں نیا جدید کارڈیالوجی یونٹ شروع کیا۔" },
  "news.prime.3": { en: "Prime Hospital joins Arab Health to showcase patient care innovations.", ar: "مستشفى برايم ينضم إلى معرض الصحة العربي لعرض ابتكارات رعاية المرضى.", ur: "پرائم ہسپتال نے مریضوں کی دیکھ بھال کی اختراعات پیش کرنے کے لیے عرب ہیلتھ میں شمولیت اختیار کی۔" },
  "news.kauh.1": { en: "King Abdulaziz University Hospital — the largest academic medical center in the Kingdom's western region.", ar: "مستشفى جامعة الملك عبدالعزيز — أكبر مركز طبي أكاديمي في المنطقة الغربية من المملكة.", ur: "کنگ عبدالعزیز یونیورسٹی ہسپتال — مملکت کے مغربی خطے کا سب سے بڑا تعلیمی طبی مرکز۔" },
  "news.kauh.2": { en: "Shifaa digital portal — book appointments and view your medical records online.", ar: "بوابة شفاء الرقمية — احجز مواعيدك واطّلع على تقاريرك الطبية إلكترونياً.", ur: "شفاء ڈیجیٹل پورٹل — آن لائن اپائنٹمنٹ بُک کریں اور اپنے طبی ریکارڈ دیکھیں۔" },
  "news.kauh.3": { en: "Over 50 medical specialties delivering advanced academic healthcare.", ar: "أكثر من ٥٠ تخصصاً طبياً تقدّم رعاية صحية أكاديمية متقدمة.", ur: "پچاس سے زائد طبی شعبے جدید تعلیمی صحت کی خدمات فراہم کر رہے ہیں۔" },
  "news.kauh.4": { en: "Leading digital-health transformation in line with Saudi Vision 2030.", ar: "ريادة التحول في الصحة الرقمية تماشياً مع رؤية المملكة ٢٠٣٠.", ur: "سعودی وژن ٢٠٣٠ کے مطابق ڈیجیٹل ہیلتھ کی تبدیلی میں پیش پیش۔" },
  "news.qumc.1": { en: "Qassim University Medical Center continues to expand its specialized healthcare services.", ar: "يواصل مستشفى القصيم الجامعي توسيع خدماته الصحية التخصصية.", ur: "قصیم یونیورسٹی میڈیکل سینٹر اپنی خصوصی طبی خدمات کو مسلسل وسعت دے رہا ہے۔" },
  "news.qumc.2": { en: "QUMC strengthens its commitment to advanced medical education and patient care.", ar: "يعزز مستشفى القصيم الجامعي التزامه بالتعليم الطبي المتقدم ورعاية المرضى.", ur: "کیو یو ایم سی جدید طبی تعلیم اور مریضوں کی دیکھ بھال کے لیے اپنے عزم کو مزید مضبوط کر رہا ہے۔" },
  "news.qumc.3": { en: "Qassim University Medical Center introduces new services to improve the patient experience.", ar: "يقدم مستشفى القصيم الجامعي خدمات جديدة لتحسين تجربة المرضى.", ur: "قصیم یونیورسٹی میڈیکل سینٹر مریضوں کے تجربے کو بہتر بنانے کے لیے نئی خدمات متعارف کرا رہا ہے۔" },
  "news.ksumc.1": { en: "King Saud University Medical City continues to advance specialized healthcare services.", ar: "تواصل المدينة الطبية لجامعة الملك سعود تطوير خدمات الرعاية الصحية التخصصية.", ur: "کنگ سعود یونیورسٹی میڈیکل سٹی خصوصی طبی خدمات کو مسلسل آگے بڑھا رہی ہے۔" },
  "news.ksumc.2": { en: "KSUMC strengthens its commitment to medical education, research, and patient care.", ar: "تعزز المدينة الطبية لجامعة الملك سعود التزامها بالتعليم الطبي والبحث العلمي ورعاية المرضى.", ur: "کے ایس یو ایم سی طبی تعلیم، تحقیق اور مریضوں کی دیکھ بھال کے لیے اپنے عزم کو مزید مضبوط کر رہی ہے۔" },
  "news.ksumc.3": { en: "King Saud University Medical City introduces new initiatives to enhance patient experience.", ar: "تطلق المدينة الطبية لجامعة الملك سعود مبادرات جديدة لتعزيز تجربة المرضى.", ur: "کنگ سعود یونیورسٹی میڈیکل سٹی مریضوں کے تجربے کو بہتر بنانے کے لیے نئے اقدامات متعارف کرا رہی ہے۔" },
  "news.dallah.1": { en: "Dallah Healthcare patient visits pass one million in a single quarter for the first time; H1 2026 revenue up 11.9%.", ar: "دله الصحية: زيارات المرضى تتجاوز المليون في ربع واحد لأول مرة، وإيرادات النصف الأول من 2026 ترتفع 11.9%.", ur: "دلہ ہیلتھ کیئر: مریضوں کی آمد پہلی بار ایک سہ ماہی میں دس لاکھ سے تجاوز کر گئی، اور 2026 کی پہلی ششماہی کی آمدنی میں 11.9 فیصد اضافہ ہوا۔" },
  "news.dallah.2": { en: "Dallah Al-Ahsa and Dallah Khobar hospitals add 424 beds to the group, a 37% increase in capacity.", ar: "مستشفيا دله الأحساء ودله الخبر يضيفان 424 سريراً إلى المجموعة بزيادة 37% في الطاقة الاستيعابية.", ur: "دلہ الاحساء اور دلہ الخبر ہسپتالوں سے گروپ کے بستروں میں 424 کا اضافہ، گنجائش میں 37 فیصد اضافہ۔" },
  "news.dallah.3": { en: "Dallah Healthcare completes 100% acquisition of Care Shield Holding, reinforcing Riyadh presence.", ar: "دله الصحية تكمل استحواذها بنسبة ١٠٠٪ على شركة درع الرعاية، مما يعزز تواجدها في الرياض.", ur: "دلہ ہیلتھ کیئر نے کیئر شیلڈ ہولڈنگ کا 100% حصول مکمل کر لیا، جس سے ریاض میں موجودگی مضبوط ہوئی۔" },
  "news.dallah.4": { en: "Dallah Nakheel Hospital earns 12 accreditations from the US-based Surgical Review Corporation.", ar: "مستشفى دله النخيل يحصل على 12 اعتماداً من مؤسسة المراجعة الجراحية الأمريكية (SRC).", ur: "دلہ النخیل ہسپتال کو امریکہ کی سرجیکل ریویو کارپوریشن (SRC) کی جانب سے 12 ایکریڈیٹیشنز حاصل ہو گئیں۔" },
  "news.dallah.5": { en: "Dallah Nakheel Hospital receives Global Healthcare Accreditation (GHA) for medical tourism.", ar: "مستشفى دله النخيل يحصل على اعتماد الرعاية الصحية العالمي (GHA) في مجال السياحة العلاجية.", ur: "دلہ النخیل ہسپتال کو طبی سیاحت کے لیے گلوبل ہیلتھ کیئر ایکریڈیٹیشن (GHA) حاصل ہو گئی۔" },
  "news.dsfh.1": { en: "DSFH Jeddah ranks in five specialties in Newsweek's World's Best Specialized Hospitals 2027 — #1 in Saudi Arabia in Nephrology, Gastroenterology and Pulmonology.", ar: "مستشفى فقيه بجدة ضمن قائمة نيوزويك لأفضل المستشفيات المتخصصة في العالم 2027 في خمسة تخصصات، ويحتل المركز الأول في المملكة في أمراض الكلى والجهاز الهضمي وأمراض الرئة.", ur: "جدہ میں فقیہ ہسپتال نیوز ویک کی دنیا کے بہترین اسپیشلائزڈ ہسپتالوں 2027 کی فہرست میں پانچ شعبوں میں شامل، اور نیفرولوجی، گیسٹرو اینٹرولوجی اور پلمونولوجی میں سعودی عرب میں پہلے نمبر پر۔" },
  "news.dsfh.2": { en: "DSFH Jeddah joins the Global Sepsis Alliance to help shape a new global hospital accreditation framework for sepsis care.", ar: "مستشفى الدكتور سليمان فقيه بجدة ينضم إلى التحالف العالمي للإنتان للمساهمة في تطوير إطار عالمي جديد لاعتماد المستشفيات في رعاية الإنتان (التسمم الدموي الجرثومي).", ur: "جدہ میں ڈاکٹر سلیمان فقیہ ہسپتال سیپسس کی دیکھ بھال کے لیے نئے عالمی ہسپتال ایکریڈیٹیشن فریم ورک کی تشکیل میں مدد کے لیے گلوبل سیپسس الائنس میں شامل ہو گیا۔" },
  "news.dsfh.3": { en: "Dr. Soliman Fakeeh Medical Center – Al Awali in Makkah now serves the community with 24/7 emergency care, diagnostics, surgery and over 20 clinics.", ar: "مركز الدكتور سليمان فقيه الطبي – العوالي بمكة المكرمة يخدم المجتمع بطوارئ على مدار الساعة وخدمات تشخيصية وجراحية وأكثر من 20 عيادة.", ur: "مکہ مکرمہ میں ڈاکٹر سلیمان فقیہ میڈیکل سینٹر – العوالی چوبیس گھنٹے ایمرجنسی، تشخیصی خدمات، سرجری اور 20 سے زائد کلینکس کے ساتھ کمیونٹی کی خدمت کر رہا ہے۔" },
  "news.dsfh.4": { en: "Dr. Soliman Fakeeh Medical Center – Al Basateen laboratory earns CAP accreditation from the College of American Pathologists.", ar: "مختبر مركز الدكتور سليمان فقيه الطبي – البساتين يحصل على اعتماد الكلية الأمريكية لأخصائيي الأمراض (CAP).", ur: "ڈاکٹر سلیمان فقیہ میڈیکل سینٹر – البساتین کی لیبارٹری کو کالج آف امریکن پیتھالوجسٹس (CAP) کی ایکریڈیٹیشن حاصل ہو گئی۔" },
  "news.dsfh.5": { en: "DSFH Jeddah becomes the first and only hospital in Saudi Arabia to earn the Gold Level Patient Safety Standards Certificate in the first cycle.", ar: "مستشفى فقيه بجدة أول وأوحد مستشفى في المملكة يحصل على شهادة معايير سلامة المرضى المستوى الذهبي في الدورة الأولى.", ur: "جدہ میں فقیہ ہسپتال پہلی سائیکل میں گولڈ لیول پیشنٹ سیفٹی اسٹینڈرڈز سرٹیفکیٹ حاصل کرنے والا سعودی عرب کا پہلا اور واحد ہسپتال بن گیا۔" },
  "news.dsfh.6": { en: "DSFH Jeddah achieves Planetree Gold Certification for Person-Centered Care.", ar: "مستشفى فقيه بجدة يحصل على الشهادة الذهبية من بلانتري للرعاية المتمحورة حول الإنسان.", ur: "جدہ میں فقیہ ہسپتال کو مریض مرکوز نگہداشت کے لیے پلانٹری گولڈ سرٹیفکیشن حاصل ہو گیا۔" },
  "news.imc.1": { en: "IMC announces the establishment of a state-of-the-art medical college in Jeddah for 1,200 students.", ar: "المركز الطبي الدولي يعلن عن إنشاء كلية طبية متطورة بجدة تستوعب ١٢٠٠ طالب وطالبة.", ur: "آئی ایم سی نے جدہ میں 1200 طلباء کے لیے ایک جدید ترین میڈیکل کالج کے قیام کا اعلان کیا ہے۔" },
  "news.imc.2": { en: "Expansion Plans: IMC to open new Wellcare Clinics in Obhur and Makkah regions.", ar: "خطط التوسع: المركز الطبي الدولي يفتتح عيادات ويل كير الجديدة في منطقتي أبحر ومكة المكرمة.", ur: "توسیع کے منصوبے: آئی ایم سی ابحر اور مکہ مکرمہ کے علاقوں میں نئے ویل کیئر کلینکس کھولے گا۔" },
  "news.imc.3": { en: "New Obhur Hospital: A full-service medical facility under development in North Jeddah.", ar: "مستشفى أبحر الجديد: مرفق طبي متكامل الخدمات قيد التطوير في شمال جدة.", ur: "نیا ابحر ہسپتال: شمالی جدہ میں ایک مکمل سروس والی طبی سہولت زیر تعمیر ہے۔" },
  "news.imc.4": { en: "Mayo Clinic Partnership: IMC continues its global collaboration for specialized healthcare.", ar: "شراكة مايو كلينك: المركز الطبي الدولي يواصل تعاونه العالمي للرعاية الصحية المتخصصة.", ur: "میو کلینک پارٹنرشپ: آئی ایم سی خصوصی صحت کی دیکھ بھال کے لیے اپنا عالمی تعاون جاری رکھے ہوئے ہے۔" },
  "news.imc.6": { en: "IMC inaugurates its largest expansion since 2006 for its 20th anniversary: 14 emergency rooms, a 12-bed cardiac care unit, cath labs and a hybrid operating theater.", ar: "المركز الطبي الدولي يدشّن أكبر توسعة له منذ 2006 بمناسبة عامه العشرين: 14 غرفة طوارئ ووحدة عناية قلبية بـ12 سريراً ومختبرات قسطرة وغرفة عمليات هجينة.", ur: "آئی ایم سی نے اپنی 20ویں سالگرہ پر 2006 کے بعد سب سے بڑی توسیع کا افتتاح کیا: 14 ایمرجنسی روم، 12 بستروں کا کارڈیک کیئر یونٹ، کیتھ لیبز اور ہائبرڈ آپریشن تھیٹر۔" },
  "news.imc.7": { en: "IMC earns the SRC Center of Excellence in Orthopedic Surgery accreditation.", ar: "المركز الطبي الدولي يحصل على اعتماد مركز التميز في جراحة العظام من مؤسسة المراجعة الجراحية (SRC).", ur: "آئی ایم سی کو سرجیکل ریویو کارپوریشن (SRC) کی جانب سے آرتھوپیڈک سرجری میں سینٹر آف ایکسیلینس کی ایکریڈیٹیشن حاصل ہو گئی۔" },

  /* ─── Burjeel News ─── */
  "news.burjeel.1": { en: "Burjeel Holdings reports H1 2026 revenue of Dh2.79 billion and more than 3.7 million patient visits, up 9.9%.", ar: "برجيل القابضة تعلن إيرادات النصف الأول من 2026 بقيمة 2.79 مليار درهم وأكثر من 3.7 مليون زيارة مريض، بزيادة 9.9%.", ur: "برجیل ہولڈنگز نے 2026 کی پہلی ششماہی میں 2.79 ارب درہم کی آمدنی اور 37 لاکھ سے زائد مریضوں کی آمد کی اطلاع دی، جو 9.9 فیصد زیادہ ہے۔" },
  "news.burjeel.2": { en: "Burjeel Holdings lists its debut $500 million Sukuk on the London Stock Exchange, the first by a MENA healthcare provider since 2018.", ar: "برجيل القابضة تدرج أول صكوك لها بقيمة 500 مليون دولار في بورصة لندن، وهي الأولى لمزوّد رعاية صحية في الشرق الأوسط وشمال أفريقيا منذ 2018.", ur: "برجیل ہولڈنگز نے اپنے پہلے 50 کروڑ ڈالر کے صکوک لندن اسٹاک ایکسچینج میں لسٹ کر دیے، جو 2018 کے بعد مینا خطے کے کسی ہیلتھ کیئر فراہم کنندہ کے پہلے صکوک ہیں۔" },
  "news.burjeel.3": { en: "Burjeel Medical City launches a Neuro-Oncology Center for brain and nervous system tumors.", ar: "مدينة برجيل الطبية تطلق مركز الأورام العصبية لعلاج أورام الدماغ والجهاز العصبي.", ur: "برجیل میڈیکل سٹی نے دماغ اور اعصابی نظام کے ٹیومرز کے علاج کے لیے نیورو آنکولوجی سینٹر کا آغاز کر دیا۔" },
  "news.burjeel.4": { en: "Burjeel Medical City completes 19 liver and kidney transplants in H1 2026, bringing its total to 86 since the program began.", ar: "مدينة برجيل الطبية تجري 19 عملية زراعة كبد وكلى في النصف الأول من 2026، ليصل إجمالي العمليات إلى 86 منذ انطلاق البرنامج.", ur: "برجیل میڈیکل سٹی نے 2026 کی پہلی ششماہی میں جگر اور گردے کی 19 پیوند کاریاں مکمل کیں، پروگرام کے آغاز سے اب تک کل تعداد 86 ہو گئی۔" },
  "news.burjeel.5": { en: "Burjeel launches the Burjeel Heart Institute in Al Ain for advanced, comprehensive cardiac care.", ar: "برجيل تطلق معهد برجيل للقلب في العين لتقديم رعاية قلبية متقدمة وشاملة.", ur: "برجیل نے العین میں برجیل ہارٹ انسٹی ٹیوٹ کا آغاز کیا، جو جدید اور جامع امراضِ قلب کی نگہداشت فراہم کرے گا۔" },
  "news.burjeel.6": { en: "Burjeel Medical City launches the Burjeel Eye Institute for advanced eye care in Abu Dhabi.", ar: "مدينة برجيل الطبية تطلق معهد برجيل للعيون لتقديم رعاية متقدمة لطب العيون في أبوظبي.", ur: "برجیل میڈیکل سٹی نے ابوظہبی میں جدید آنکھوں کی نگہداشت کے لیے برجیل آئی انسٹی ٹیوٹ کا آغاز کیا۔" },

  /* ─── Hub Items ─── */
  "hub.media": { en: "Media", ar: "مشاهدة وترفيه", ur: "میڈیا" },
  "hub.media.desc": { en: "TV, music & radio", ar: "تلفزيون، موسيقى وراديو", ur: "ٹی وی، موسیقی اور ریڈیو" },
  "hub.reading": { en: "Reading", ar: "القراءة", ur: "مطالعہ" },
  "hub.reading.desc": { en: "Books & magazines", ar: "كتب ومجلات", ur: "کتابیں اور رسائل" },

  /* ─── IPTV ─── */
  "tv.onlyOnKiosk": { en: "TV is only available on the kiosk", ar: "البث المباشر متاح فقط على الشاشة", ur: "ٹی وی صرف کیوسک پر دستیاب ہے" },
  "tv.loading": { en: "Loading Channels...", ar: "جاري تحميل القنوات...", ur: "چینلز لوڈ ہو رہے ہیں..." },
  "tv.noChannels": { en: "No channels available", ar: "لا توجد قنوات متاحة", ur: "کوئی چینل دستیاب نہیں ہے" },
  "tv.stop": { en: "Stop TV", ar: "إيقاف البث", ur: "ٹی وی بند کریں" },
  "tv.liveTv": { en: "Live TV", ar: "البث المباشر", ur: "لائیو ٹی وی" },
  "tv.channelCount": { en: "{0} channels", ar: "{0} قناة", ur: "{0} چینلز" },
  "tv.search": { en: "Search by name or number", ar: "ابحث بالاسم أو الرقم", ur: "نام یا نمبر سے تلاش کریں" },
  "tv.clearSearch": { en: "Clear search", ar: "مسح البحث", ur: "تلاش صاف کریں" },
  "tv.results": { en: "Search results", ar: "نتائج البحث", ur: "تلاش کے نتائج" },
  "tv.nowPlaying": { en: "Now playing", ar: "يعرض الآن", ur: "ابھی چل رہا ہے" },
  "tv.addFavourite": { en: "Add to favourites", ar: "إضافة إلى المفضلة", ur: "پسندیدہ میں شامل کریں" },
  "tv.removeFavourite": { en: "Remove from favourites", ar: "إزالة من المفضلة", ur: "پسندیدہ سے ہٹائیں" },
  "tv.cat.all": { en: "All channels", ar: "كل القنوات", ur: "تمام چینلز" },
  "tv.cat.favourites": { en: "Favourites", ar: "المفضلة", ur: "پسندیدہ" },
  "tv.cat.general": { en: "General", ar: "عامة", ur: "عمومی" },
  "tv.cat.news": { en: "News", ar: "أخبار", ur: "خبریں" },
  "tv.cat.sports": { en: "Sports", ar: "رياضة", ur: "کھیل" },
  "tv.cat.kids": { en: "Kids", ar: "أطفال", ur: "بچے" },
  "tv.cat.religious": { en: "Religious", ar: "دينية", ur: "مذہبی" },
  "tv.cat.movies": { en: "Movies", ar: "أفلام", ur: "فلمیں" },
  "tv.cat.documentary": { en: "Documentary", ar: "وثائقية", ur: "دستاویزی" },
  "tv.cat.music": { en: "Music", ar: "موسيقى", ur: "موسیقی" },
  "tv.cat.international": { en: "International", ar: "دولية", ur: "بین الاقوامی" },
  "tv.live": { en: "LIVE", ar: "مباشر", ur: "لائیو" },
  "tv.guide": { en: "Channels Guide", ar: "دليل القنوات", ur: "چینل گائیڈ" },
  "tv.channelList": { en: "Guide", ar: "القنوات", ur: "گائیڈ" },
  "tv.simActive": { en: "Live Channel Simulation Active", ar: "جاري البث المباشر (وضع المحاكاة)", ur: "لائیو چینل سمولیشن جاری ہے" },
  "tv.prevChannel": { en: "Previous channel", ar: "القناة السابقة", ur: "پچھلا چینل" },
  "tv.nextChannel": { en: "Next channel", ar: "القناة التالية", ur: "اگلا چینل" },
  "tv.mute": { en: "Mute", ar: "كتم الصوت", ur: "آواز بند کریں" },
  "tv.unmute": { en: "Unmute", ar: "تشغيل الصوت", ur: "آواز کھولیں" },
  "tv.empty.favourites": { en: "Tap the heart on any channel to keep it here.", ar: "اضغط على القلب في أي قناة لتجدها هنا.", ur: "کسی بھی چینل پر دل دبائیں تاکہ وہ یہاں رہے۔" },
  "tv.empty.search": { en: "No channel matches your search.", ar: "لا توجد قناة تطابق بحثك.", ur: "آپ کی تلاش سے کوئی چینل نہیں ملا۔" },
  "tv.preview": { en: "Preview — channels play on the bedside screen", ar: "معاينة — تعمل القنوات على شاشة السرير", ur: "پیش نظارہ — چینلز بیڈ سائیڈ اسکرین پر چلتے ہیں" },

  /* ─── Care Plan Empty States ─── */
  "careplan.emptyHeader": { en: "No Care Plan Yet", ar: "لا توجد خطة رعاية بعد", ur: "ابھی کوئی کیئر پلان نہیں" },
  "careplan.emptyDesc": { en: "Your care team will add your steps here.", ar: "سيضيف فريق الرعاية خطواتك هنا.", ur: "آپ کی کیئر ٹیم آپ کے مراحل یہاں شامل کرے گی۔" },
  "discharge.emptyHeader": { en: "No Discharge Plan Yet", ar: "لا توجد خطة خروج بعد", ur: "ابھی کوئی ڈسچارج پلان نہیں" },
  "discharge.emptyDesc": { en: "Your discharge steps will appear here.", ar: "ستظهر خطوات خروجك هنا.", ur: "آپ کے ڈسچارج کے مراحل یہاں نظر آئیں گے۔" },

  "hub.social": { en: "Social", ar: "التواصل", ur: "سماجی" },
  "hub.social.desc": { en: "Stay connected", ar: "ابقَ على تواصل", ur: "رابطے میں رہیں" },
  "hub.games": { en: "Games", ar: "الألعاب", ur: "کھیل" },
  "hub.games.desc": { en: "Fun & relaxation", ar: "ترفيه واسترخاء", ur: "تفریح اور آرام" },
  "hub.meeting": { en: "Meeting", ar: "الاجتماعات", ur: "ملاقات" },
  "hub.meeting.desc": { en: "Call family & friends", ar: "اتصل بالعائلة والأصدقاء", ur: "اہل خانہ اور دوستوں کو کال کریں" },
  "hub.internet": { en: "Internet", ar: "الإنترنت", ur: "انٹرنیٹ" },
  "hub.internet.desc": { en: "Surf the internet", ar: "تصفح الإنترنت", ur: "انٹرنیٹ سرفنگ" },
  "hub.tools": { en: "Tools", ar: "الأدوات", ur: "اوزار" },
  "hub.tools.desc": { en: "Lights, blinds & AC", ar: "إضاءة، ستائر وتكييف", ur: "بجلی، پردے اور اے سی" },
  "hub.education": { en: "Education", ar: "تثقيف المرضى", ur: "تعلیم" },
  "hub.education.desc": { en: "Learn & explore", ar: "تعلّم واستكشف", ur: "سیکھیں اور دریافت کریں" },
  "hub.entertainment": { en: "Entertainment & Apps", ar: "الترفيه والتطبيقات", ur: "تفریح اور ایپس" },

  /* ─── Service Items ─── */
  "service.consultation": { en: "Consultation", ar: "استشارة", ur: "مشورہ" },
  "service.housekeeping": { en: "Patient Services", ar: "خدمات المرضى", ur: "مریض سروسز" },
  "service.orderFood": { en: "Meal Ordering", ar: "طلب الوجبات", ur: "کھانے کا آرڈر" },
  "service.call": { en: "Call", ar: "اتصال", ur: "کال" },
  "service.survey": { en: "Survey", ar: "استبيان", ur: "سروے" },
  "service.shareFeedback": { en: "Feedback", ar: "التقييم", ur: "رائے" },

  /* ─── Layout 4 (Spotlight) card subtitles ─── */
  "spotlight.liveTv.sub": { en: "Watch Live", ar: "شاهد البث المباشر", ur: "براہ راست دیکھیں" },
  "spotlight.food.sub": { en: "Delicious Meals", ar: "وجبات شهية", ur: "مزیدار کھانے" },
  "spotlight.room.sub": { en: "At Your Doorstep", ar: "عند باب غرفتك", ur: "آپ کی دہلیز پر" },
  "spotlight.feedback.sub": { en: "We Value You", ar: "نحن نقدّرك", ur: "ہم آپ کی قدر کرتے ہیں" },
  "spotlight.careme.sub": { en: "Your Wellbeing Partner", ar: "شريكك في العافية", ur: "آپ کی صحت کا ساتھی" },
  "spotlight.call.sub": { en: "Make a Call", ar: "أجرِ مكالمة", ur: "کال کریں" },
  "spotlight.consult.sub": { en: "Talk to a Doctor", ar: "تحدّث مع طبيب", ur: "ڈاکٹر سے بات کریں" },
  "spotlight.roomControl.sub": { en: "Adjust & Manage", ar: "اضبط وتحكّم", ur: "ایڈجسٹ اور کنٹرول کریں" },
  "spotlight.cast": { en: "Casting", ar: "البث إلى التلفاز", ur: "کاسٹنگ" },
  "spotlight.cast.sub": { en: "Share to TV", ar: "شارك على التلفاز", ur: "ٹی وی پر شیئر کریں" },
  "portrait.prayerTimes": { en: "Prayer Times", ar: "أوقات الصلاة", ur: "نماز کے اوقات" },
  "portrait.menu": { en: "Menu", ar: "القائمة", ur: "مینو" },
  "portrait.weather": { en: "Weather", ar: "الطقس", ur: "موسم" },

  /* ─── Shortcut Items ─── */
  "shortcut.whatsapp": { en: "WhatsApp", ar: "واتساب", ur: "واٹس ایپ" },
  "shortcut.quran": { en: "Quran", ar: "القرآن", ur: "قرآن" },
  "shortcut.iptv": { en: "IPTV", ar: "التلفزيون", ur: "ٹی وی" },
  /* Tool screens. Their headers used to hardcode an English title and a
     left-pointing back arrow, so in Arabic the mirror said "Mirror" and the
     arrow pointed away from where "back" is. */
  "tool.mirror": { en: "Mirror", ar: "المرآة", ur: "آئینہ" },
  "tool.notes": { en: "Notes", ar: "الملاحظات", ur: "نوٹس" },
  "tool.breathing": { en: "Breathing Exercise", ar: "تمرين التنفس", ur: "سانس کی ورزش" },
  "tool.whiteboard": { en: "Whiteboard", ar: "السبورة", ur: "وائٹ بورڈ" },
  "tool.calculator": { en: "Calculator", ar: "الآلة الحاسبة", ur: "کیلکولیٹر" },
  "tool.unitConverter": { en: "Unit Converter", ar: "محوّل الوحدات", ur: "یونٹ کنورٹر" },
  "tool.reminders": { en: "Reminders", ar: "التذكيرات", ur: "یاد دہانیاں" },
  "tool.stopwatch": { en: "Stopwatch", ar: "ساعة الإيقاف", ur: "اسٹاپ واچ" },
  "tool.mirror.liveView": { en: "Live view", ar: "بث مباشر", ur: "لائیو ویو" },
  "tool.mirror.noCamera": { en: "Could not access the camera. Please make sure permission is granted.", ar: "لا يمكن الوصول إلى الكاميرا. يرجى التأكد من منح الإذن.", ur: "کیمرے تک رسائی ممکن نہیں۔ براہ کرم اجازت دینا یقینی بنائیں۔" },
  "shortcut.mirror": { en: "Mirror", ar: "المرآة", ur: "آئینہ" },
  "shortcut.patientGuide": { en: "Patient Guide", ar: "دليل المريض", ur: "مریض گائیڈ" },
"ppf.back": { en: "Back", ar: "رجوع", ur: "واپس" },
"ppf.comments.label": { en: "Comments", ar: "التعليقات", ur: "تبصرے" },
"ppf.comments.placeholder": { en: "Anything else you'd like to add", ar: "أي شيء آخر تود إضافته", ur: "کچھ اور جو آپ شامل کرنا چاہیں" },
"ppf.done.body": { en: "Your preferences have been saved and shared with the concerned teams.", ar: "تم حفظ تفضيلاتك ومشاركتها مع الجهات المعنية.", ur: "آپ کی ترجیحات محفوظ کر لی گئی ہیں اور متعلقہ ٹیموں کے ساتھ شیئر کر دی گئی ہیں۔" },
"ppf.done.close": { en: "Close", ar: "إغلاق", ur: "بند کریں" },
"ppf.done.title": { en: "Thank you", ar: "شكراً لك", ur: "شکریہ" },
"ppf.done.where": { en: "If you'd like to view your preferences, go to the {0} page.", ar: "إذا أردت الاطلاع على تفضيلاتك، انتقل إلى صفحة {0}.", ur: "اگر آپ اپنی ترجیحات دیکھنا چاہیں تو {0} کے صفحے پر جائیں۔" },
"ppf.freeText.placeholder": { en: "Type your answer here", ar: "اكتب إجابتك هنا", ur: "اپنا جواب یہاں لکھیں" },
"ppf.next": { en: "Next", ar: "التالي", ur: "اگلا" },
"ppf.no": { en: "No", ar: "لا", ur: "نہیں" },
"ppf.noPreference": { en: "No preference", ar: "لا يوجد تفضيل", ur: "کوئی ترجیح نہیں" },
"ppf.notes.label": { en: "Notes", ar: "ملاحظات", ur: "نوٹس" },
"ppf.notes.optionalLabel": { en: "Notes · Optional", ar: "ملاحظات · اختياري", ur: "نوٹس · اختیاری" },
"ppf.notes.requiredLabel": { en: "Please tell us more", ar: "يرجى إخبارنا بالتفاصيل", ur: "براہ کرم ہمیں مزید بتائیں" },
/* Answering "no" here when somebody has already signed: the question and the
   card would otherwise disagree, so the form says what the answer costs. */
"ppf.partner.unassign.title": { en: "Remove your care partner?", ar: "إزالة شريك الرعاية؟", ur: "اپنا کیئر پارٹنر ہٹائیں؟" },
"ppf.partner.unassign.body": { en: "Answering No will remove {0} from the Care Partner section, along with the signed agreement.", ar: "اختيار «لا» سيؤدي إلى إزالة {0} من قسم شريك الرعاية وإلغاء الاتفاقية الموقّعة.", ur: "\"نہیں\" کا انتخاب {0} کو کیئر پارٹنر سیکشن سے اور دستخط شدہ معاہدے سمیت ہٹا دے گا۔" },
"ppf.partner.unassign.confirm": { en: "Yes, remove", ar: "نعم، إزالة", ur: "ہاں، ہٹا دیں" },
"ppf.partner.unassign.keep": { en: "Keep them", ar: "الاحتفاظ به", ur: "رہنے دیں" },
/* The partner named on the card, when the sheet never asked for a name. */
"ppf.partner.unassign.someone": { en: "your care partner", ar: "شريك الرعاية", ur: "آپ کا کیئر پارٹنر" },
"ppf.notes.placeholder": { en: "Add anything you'd like the team to know", ar: "أضف أي شيء تود أن يعرفه الفريق", ur: "کوئی بھی بات لکھیں جو آپ ٹیم کو بتانا چاہتے ہیں" },
"ppf.optional": { en: "Optional", ar: "اختياري", ur: "اختیاری" },
"ppf.partner.agreement.accept": { en: "I have read the Care Partner Agreement and agree to it.", ar: "لقد قرأت اتفاقية شريك الرعاية وأوافق عليها.", ur: "میں نے کیئر پارٹنر معاہدہ پڑھ لیا ہے اور اس سے متفق ہوں۔" },
"ppf.partner.agreement.intro": { en: "Your care partner is a family member or friend who takes an active part in your care. Please review the agreement below together.", ar: "شريك الرعاية هو أحد أفراد الأسرة أو صديق يشارك بفعالية في رعايتك. يرجى مراجعة الاتفاقية أدناه معاً.", ur: "کیئر پارٹنر آپ کے خاندان کا فرد یا دوست ہوتا ہے جو آپ کی دیکھ بھال میں فعال کردار ادا کرتا ہے۔ براہ کرم نیچے دیا گیا معاہدہ مل کر پڑھیں۔" },
"ppf.partner.agreement.name": { en: "Care partner name", ar: "اسم شريك الرعاية", ur: "کیئر پارٹنر کا نام" },
"ppf.partner.agreement.namePlaceholder": { en: "Full name", ar: "الاسم الكامل", ur: "پورا نام" },
"ppf.partner.agreement.relationship": { en: "Relationship to you", ar: "صلة القرابة بك", ur: "آپ سے رشتہ" },
"ppf.partner.agreement.relationshipPlaceholder": { en: "For example: daughter, spouse", ar: "مثال: ابنة، زوج", ur: "مثال کے طور پر: بیٹی، شریکِ حیات" },
"ppf.partner.agreement.title": { en: "Care Partner Agreement", ar: "اتفاقية شريك الرعاية", ur: "کیئر پارٹنر معاہدہ" },
"ppf.partner.details.title": { en: "Who will be your Care Partner?", ar: "من سيكون شريك الرعاية الخاص بك؟", ur: "آپ کا کیئر پارٹنر کون ہوگا؟" },
"ppf.partner.details.intro": { en: "A family member or friend who takes an active part in your care. Tell us who, so the team knows to include them.", ar: "أحد أفراد الأسرة أو صديق يشارك بفعالية في رعايتك. أخبرنا من هو ليتمكن الفريق من إشراكه.", ur: "خاندان کا فرد یا دوست جو آپ کی دیکھ بھال میں فعال حصہ لے۔ ہمیں بتائیں کہ وہ کون ہے تاکہ ٹیم انہیں شامل کر سکے۔" },
"ppf.partner.details.required": { en: "Both details are required to continue.", ar: "كلا الحقلين مطلوب للمتابعة.", ur: "جاری رکھنے کے لیے دونوں تفصیلات ضروری ہیں۔" },
"ppf.submit": { en: "Submit", ar: "إرسال", ur: "جمع کریں" },
"ppf.time.hour": { en: "Hour", ar: "الساعة", ur: "گھنٹہ" },
"ppf.time.minute": { en: "Minute", ar: "الدقيقة", ur: "منٹ" },
"ppf.time.period": { en: "AM or PM", ar: "صباحًا أو مساءً", ur: "صبح یا شام" },
"ppf.time.selected": { en: "Selected time", ar: "الوقت المختار", ur: "منتخب وقت" },
"ppf.title": { en: "Patient Preferences Form", ar: "نموذج تفضيلات المريض", ur: "مریض کی ترجیحات کا فارم" },
"ppf.yes": { en: "Yes", ar: "نعم", ur: "ہاں" },
  "shortcut.patientPortal": { en: "Patient Portal", ar: "بوابة المريض", ur: "پیشنٹ پورٹل" },
  "shortcut.podcast": { en: "Podcast", ar: "بودكاست", ur: "پوڈکاسٹ" },
  "shortcut.dallahPodcast": { en: "Dallah Podcast", ar: "بودكاست دله", ur: "دلہ پوڈکاسٹ" },
  "shortcut.burjeelPodcast": { en: "Burjeel Podcast", ar: "بودكاست برجيل", ur: "برجیل پوڈکاسٹ" },
  "shortcut.academy": { en: "Academy", ar: "الأكاديمية", ur: "اکیڈمی" },
  "shortcut.adminPortal": { en: "Admin Portal", ar: "بوابة الإدارة", ur: "ایڈمن پورٹل" },
  "shortcut.roomControl": { en: "Room Control", ar: "التحكم بالغرفة", ur: "کمرے کا کنٹرول" },
  "shortcut.teams": { en: "Microsoft Teams", ar: "مايكروسوفت تيمز", ur: "مائیکروسافٹ ٹیمز" },
  "shortcut.zoom": { en: "Zoom", ar: "زوم", ur: "زوم" },
  "shortcut.meet": { en: "Google Meet", ar: "جوجل ميت", ur: "گوگل میٹ" },
  "shortcut.youtube": { en: "YouTube", ar: "يوتيوب", ur: "یوٹیوب" },
  "shortcut.translator": { en: "Translator", ar: "المترجم", ur: "مترجم" },
  "shortcut.more": { en: "More", ar: "المزيد", ur: "مزید" },
  "shortcut.moreTitle": { en: "More shortcuts", ar: "اختصارات أخرى", ur: "مزید شارٹ کٹس" },
  "shortcut.moreSubtitle": { en: "Tap a shortcut to open it", ar: "اضغط على أي اختصار لفتحه", ur: "کھولنے کے لیے کسی شارٹ کٹ پر ٹیپ کریں" },

  /* ─── Room Control ─── */
  "room.title": { en: "Room Control", ar: "التحكم بالغرفة", ur: "کمرے کا کنٹرول" },
  "room.tab.lights": { en: "Lights", ar: "الإضاءة", ur: "لائٹس" },
  "room.tab.curtains": { en: "Curtains", ar: "الستائر", ur: "پردے" },
  "room.tab.ac": { en: "Climate", ar: "التكييف", ur: "ایئر کنڈیشننگ" },
  "room.light.main": { en: "Main Light", ar: "الإضاءة الرئيسية", ur: "مین لائٹ" },
  "room.light.bedside": { en: "Bedside Light", ar: "إضاءة السرير", ur: "بیڈ سائیڈ لائٹ" },
  "room.light.bathroom": { en: "Bathroom", ar: "الحمام", ur: "باتھ روم" },
  "room.light.reading": { en: "Reading Light", ar: "إضاءة القراءة", ur: "پڑھنے کی لائٹ" },
  "room.light.allLights": { en: "All Lights", ar: "جميع الأضواء", ur: "تمام لائٹس" },
  "room.active": { en: "active", ar: "نشطة", ur: "فعال" },
  "room.brightness": { en: "Brightness", ar: "السطوع", ur: "چمک" },
  "room.curtain.window": { en: "Window Curtain", ar: "ستارة النافذة", ur: "کھڑکی کا پردہ" },
  "room.curtain.privacy": { en: "Privacy Curtain", ar: "ستارة الخصوصية", ur: "پرائیویسی پردہ" },
  "room.curtain.open": { en: "Open", ar: "مفتوح", ur: "کھلا" },
  "room.curtain.half": { en: "Half", ar: "نصف", ur: "آدھا" },
  "room.curtain.closed": { en: "Closed", ar: "مغلق", ur: "بند" },
  "room.position": { en: "Position", ar: "الموضع", ur: "پوزیشن" },
  "room.ac.title": { en: "Air Conditioning", ar: "التكييف", ur: "ایئر کنڈیشننگ" },
  "room.ac.running": { en: "Running", ar: "يعمل", ur: "چل رہا ہے" },
  "room.ac.off": { en: "Off", ar: "متوقف", ur: "بند" },
  "room.ac.mode": { en: "MODE", ar: "الوضع", ur: "موڈ" },
  "room.ac.cool": { en: "Cool", ar: "تبريد", ur: "ٹھنڈا" },
  "room.ac.heat": { en: "Heat", ar: "تدفئة", ur: "گرم" },
  "room.ac.fan": { en: "Fan", ar: "مروحة", ur: "پنکھا" },
  "room.ac.fanSpeed": { en: "FAN SPEED", ar: "سرعة المروحة", ur: "پنکھے کی رفتار" },
  "room.ac.low": { en: "Low", ar: "منخفض", ur: "کم" },
  "room.ac.medium": { en: "Medium", ar: "متوسط", ur: "درمیانہ" },
  "room.ac.high": { en: "High", ar: "مرتفع", ur: "تیز" },
  "room.scene.comfort": { en: "Comfort", ar: "راحة", ur: "آرام" },
  "room.scene.sleep": { en: "Sleep", ar: "نوم", ur: "نیند" },
  "room.scene.bright": { en: "Bright", ar: "ساطع", ur: "روشن" },
  "room.scene.reading": { en: "Reading", ar: "قراءة", ur: "مطالعہ" },
  "room.light.low": { en: "Low", ar: "خافت", ur: "کم" },
  "room.light.med": { en: "Medium", ar: "متوسط", ur: "درمیانہ" },
  "room.light.high": { en: "Bright", ar: "ساطع", ur: "تیز" },
  "room.curtain.stop": { en: "Stop", ar: "إيقاف", ur: "رکیں" },
  "room.curtain.stopped": { en: "Stopped", ar: "متوقف", ur: "رکا ہوا" },

  /* ─── Care Medical Education Items ─── */
  "caremed.edu.normalBirth": { en: "Normal Birth", ar: "الولادة الطبيعية", ur: "نارمل پیدائش" },
  "caremed.edu.depression": { en: "Signs of Depression\nand How to Cope", ar: "علامات الاكتئاب\nوكيفية التعامل معها", ur: "ڈپریشن کی علامات\nاور اس سے نمٹنے کا طریقہ" },
  "caremed.edu.dementia": { en: "Cognition and\nDementia", ar: "الإدراك والخرف", ur: "ادراک اور ڈیمنشیا" },
  "caremed.edu.elderlyExercise": { en: "Exercise for\nThe Elderly", ar: "ممارسة الرياضة\nلكبار السن", ur: "بوڑھوں کے لیے ورزش" },
  "caremed.edu.falls": { en: "Common Causes\nof Falls", ar: "أسباب السقوط\nالشائعة", ur: "گرنے کی عام وجوہات" },
  "caremed.edu.generalHealth": { en: "General Health\nQuestions", ar: "أسئلة عن\nالصحة العامة", ur: "عام صحت کے متعلق سوالات" },
  "caremed.edu.medications": { en: "Questions About\nMedications", ar: "أسئلة بخصوص\nالأدوية", ur: "ادویات کے متعلق سوالات" },

  /* ─── Burjeel Education Items ─── */
  "burjeel.edu.diabetes": { en: "Living with Diabetes", ar: "التعايش مع السكري", ur: "ذیابیطس کے ساتھ زندگی" },
  "burjeel.edu.bp": { en: "High Blood Pressure", ar: "ارتفاع ضغط الدم", ur: "ہائی بلڈ پریشر" },
  "burjeel.edu.asthma": { en: "Asthma", ar: "الربو", ur: "دمہ" },
  "burjeel.edu.heart": { en: "Heart Failure", ar: "قصور القلب", ur: "دل کی ناکامی" },
  "burjeel.edu.stroke": { en: "Stroke", ar: "السكتة الدماغية", ur: "فالج" },
  "burjeel.edu.kidney": { en: "Chronic Kidney Disease", ar: "مرض الكلى المزمن", ur: "گردے کی دائمی بیماری" },
  "burjeel.edu.reflux": { en: "Acid Reflux (GERD)", ar: "ارتجاع المريء", ur: "تیزابیت کی واپسی (جی ای آر ڈی)" },
  "burjeel.edu.osteo": { en: "Osteoporosis", ar: "هشاشة العظام", ur: "ہڈیوں کی بھربھراہٹ" },
  "burjeel.edu.thyroid": { en: "Thyroid Disorders", ar: "اضطرابات الغدة الدرقية", ur: "تھائیرائیڈ کے امراض" },
  "burjeel.edu.anaemia": { en: "Anaemia", ar: "فقر الدم", ur: "خون کی کمی" },
  "burjeel.edu.migraine": { en: "Migraine", ar: "الصداع النصفي", ur: "آدھے سر کا درد" },
  "burjeel.edu.weight": { en: "Weight & Nutrition", ar: "الوزن والتغذية", ur: "وزن اور غذائیت" },
  "burjeel.edu.fertility": { en: "Trust Fertility Education", ar: "تثقيف الخصوبة - ترست", ur: "ٹرسٹ فرٹیلٹی ایجوکیشن" },
  "burjeel.edu.guide": { en: "Patient Education Video", ar: "فيديو تثقيف المرضى", ur: "مریض کی تعلیم کی ویڈیو" },

  /* ─── CareMe Slides ─── */
  "care.title": { en: "CareMe", ar: "رعايتي", ur: "میری دیکھ بھال" },
  "care.subtitle": { en: "Your health journey at a glance", ar: "رحلتك الصحية في لمحة", ur: "آپ کی صحت کا سفر ایک نظر میں" },
  "care.profile.title": { en: "Patient Profile", ar: "ملف المريض", ur: "مریض کی پروفائل" },
  "care.profile.details": { en: "Patient details", ar: "بيانات المريض", ur: "مریض کی تفصیلات" },
  "care.overview.details": { en: "Care details", ar: "تفاصيل الرعاية", ur: "نگہداشت کی تفصیلات" },
  "care.safety.title": { en: "Safety Alerts", ar: "تنبيهات السلامة", ur: "حفاظتی الرٹس" },
  "care.allergies.none": { en: "No known allergies", ar: "لا توجد حساسية معروفة", ur: "کوئی معلوم الرجی نہیں" },
  "care.overview.title": { en: "Care Overview", ar: "ملخص الرعاية", ur: "دیکھ بھال کا جائزہ" },
  "care.team.title": { en: "My care team", ar: "فريق الرعاية", ur: "میری نگہداشت کی ٹیم" },
  "care.plan.title": { en: "My Care Plan", ar: "خطة الرعاية", ur: "میرا کیئر پلان" },
  "care.diet.title": { en: "Patient Diet", ar: "حمية المريض", ur: "مریض کی خوراک" },
  "care.baby.title": { en: "Baby Camera", ar: "كاميرا الطفل", ur: "بیبی کیمرہ" },
  "care.labs.title": { en: "Lab Results", ar: "نتائج المختبر", ur: "لیب کے نتائج" },
  "care.imaging.title": { en: "Scans & Imaging", ar: "الأشعة والتصوير", ur: "کین اور امیجنگ" },
  "care.tests.title": { en: "Tests and Procedures", ar: "الفحوصات والإجراءات", ur: "ٹیسٹ اور طریقہ کار" },
  "care.tests.procedures": { en: "Procedures", ar: "الإجراءات", ur: "طریقہ کار" },
  "care.tests.view": { en: "View", ar: "عرض", ur: "دیکھیں" },
  "care.tests.locked.title": { en: "Your Results Are Private", ar: "نتائجك خاصة", ur: "آپ کے نتائج نجی ہیں" },
  "care.questions.title": { en: "Questions for My Care Team", ar: "أسئلتي لفريق الرعاية", ur: "میری نگہداشت ٹیم کے لیے سوالات" },
  "care.questions.subtitle": { en: "Keep your questions here to discuss with your care team.", ar: "احتفظ بأسئلتك هنا لمناقشتها مع فريق الرعاية.", ur: "اپنے سوالات یہاں رکھیں تاکہ اپنی نگہداشت ٹیم سے بات کر سکیں۔" },
  "care.questions.empty": { en: "No questions yet", ar: "لا توجد أسئلة بعد", ur: "ابھی کوئی سوال نہیں" },
  "care.questions.emptyDesc": { en: "Add anything you would like to ask during your next care discussion.", ar: "أضف أي شيء تود سؤاله خلال لقائك القادم مع فريق الرعاية.", ur: "کوئی بھی بات شامل کریں جو آپ اپنی اگلی ملاقات میں پوچھنا چاہتے ہیں۔" },
  "care.questions.add": { en: "Add a question", ar: "إضافة سؤال", ur: "سوال شامل کریں" },
  "care.questions.edit": { en: "Edit question", ar: "تعديل السؤال", ur: "سوال میں ترمیم کریں" },
  "care.questions.placeholder": { en: "Type your question here", ar: "اكتب سؤالك هنا", ur: "اپنا سوال یہاں لکھیں" },
  "care.questions.save": { en: "Save", ar: "حفظ", ur: "محفوظ کریں" },
  "care.questions.delete": { en: "Delete", ar: "حذف", ur: "حذف کریں" },
  "care.observations.title": { en: "Vital Signs", ar: "العلامات الحيوية", ur: "حیاتی علامات" },
  "care.discharge.title": { en: "Discharge Plan", ar: "خطة الخروج", ur: "ڈسچارج پلان" },
  "care.extension": { en: "Extension", ar: "التحويلة", ur: "ایکسٹینشن" },
  "care.age": { en: "Age", ar: "العمر", ur: "عمر" },
  "care.ageUnits": { en: "{0} Yrs", ar: "{0} سنة", ur: "{0} سال" },
  "care.fullName": { en: "Full Name", ar: "الاسم الكامل", ur: "مکمل نام" },
  "care.dob": { en: "Date Of Birth", ar: "تاريخ الميلاد", ur: "تاریخ پیدائش" },
  "care.birthDateVal": { en: "19 Jan 1993", ar: "١٩ يناير ١٩٩٣", ur: "19 جنوری 1993" },
  "care.emergencyContact": { en: "Emergency Contact", ar: "جهة اتصال الطوارئ", ur: "ہنگامی رابطہ" },
  "care.patientName": { en: "Sara Saleh", ar: "سارة صالح", ur: "سارہ صالح" },
  "care.emergencyName": { en: "Layla Mansour (Mother)", ar: "ليلى منصور (الأم)", ur: "لیلیٰ منصور (والدہ)" },
  "care.sex": { en: "Sex", ar: "الجنس", ur: "جنس" },
  "care.gender": { en: "Gender", ar: "الجنس", ur: "جنس" },
  "care.gender.male": { en: "Male", ar: "ذكر", ur: "مرد" },
  "care.gender.female": { en: "Female", ar: "أنثى", ur: "عورت" },
  "care.bed": { en: "Bed", ar: "السرير", ur: "بستر" },
  "care.insurance": { en: "Insurance", ar: "التأمين", ur: "انشورنس" },
  "care.insurance.tawuniya": { en: "Tawuniya", ar: "التعاونية", ur: "تاونیہ" },
  "care.diet.nas": { en: "No Added Salt", ar: "بدون ملح مضاف", ur: "نک کے بغیر" },
  "care.diet.dm": { en: "Diabetic Menu", ar: "قائمة السكري", ur: "ذیابیطس کا مینو" },
  "care.allergies": { en: "Allergies", ar: "معلومات الحساسية", ur: "الرجی" },
  "care.allergy.penicillin": { en: "Penicillin", ar: "البنسلين", ur: "پینسلیلن" },
  "care.allergy.latex": { en: "Latex", ar: "اللاتكس", ur: "لیٹیکس" },
  "care.allergy.shellfish": { en: "Shellfish", ar: "المحار", ur: "شیل فش" },
  "care.relative": { en: "Relationship", ar: "صلة القرابة", ur: "رشتہ" },
  "care.mobile": { en: "Mobile", ar: "رقم الجوال", ur: "موبائل نمبر" },
  "care.pain.score": { en: "Pain Score", ar: "مقياس الألم", ur: "درد کا اسکور" },
  "care.fallRisk": { en: "Fall risk", ar: "خطر السقوط", ur: "گرنے کا خطرہ" },
  "care.fallRisk.high": { en: "High", ar: "مرتفع", ur: "زیادہ" },
  "care.fallRisk.medium": { en: "Medium", ar: "متوسط", ur: "درمیانہ" },
  "care.fallRisk.low": { en: "Low", ar: "منخفض", ur: "کم" },
  "care.fallRisk.moderate": { en: "Moderate", ar: "متوسط", ur: "درمیانہ" },
  "care.fallRisk.none": { en: "No risk", ar: "لا يوجد خطر", ur: "کوئی خطرہ نہیں" },
  "care.alert.nameAlert": { en: "Name Alert", ar: "تنبيه تشابه الأسماء", ur: "نام الرٹ" },
  "care.alert.isolation": { en: "Isolation", ar: "عزل", ur: "آئسولیشن" },
  /* The precaution actually in force, shown on the badge in place of the bare
     word "Isolation" — which type it is, is the thing staff and visitors act on. */
  "care.isolation.type.contact": { en: "Contact", ar: "المخالطة", ur: "رابطہ" },
  "care.isolation.type.droplet": { en: "Droplet", ar: "الرذاذ", ur: "قطرے" },
  "care.isolation.type.airborne": { en: "Airborne", ar: "الهواء", ur: "ہوائی" },
  "care.isolation.type.protective": { en: "Protective", ar: "وقائي", ur: "حفاظتی" },
  "care.mobility.instructions": { en: "Mobility instructions", ar: "تعليمات الحركة", ur: "نقل و حرکت کی ہدایات" },
  "care.mobility": { en: "Patient Mobility", ar: "حركة المريض", ur: "مریض کی نقل و حرکت" },
  "care.mobility.bedRest": { en: "Complete Bed Rest", ar: "راحة تامة في السرير", ur: "مکمل بیڈ ریسٹ" },
  "care.assistance.bed": { en: "Do not leave bed without nursing assistance", ar: "يرجى عدم مغادرة السرير بدون مساعدة التمريض", ur: "نرسنگ امداد کے بغیر بستر نہ چھوڑیں" },



  /* ─── HIS Data Fallback & Demo Preview ─── */
  "care.his.noInfo": { en: "No Data from HIS", ar: "لا توجد بيانات من HIS", ur: "HIS سے کوئی ڈیٹا نہیں" },
  "care.his.noInfoSub": { en: "Nothing has been added yet.", ar: "لم تتم إضافة أي معلومات بعد.", ur: "ابھی کچھ شامل نہیں کیا گیا۔" },
  "care.his.checkDemo": { en: "Check demo look", ar: "معاينة العرض التوضيحي", ur: "ڈیمو لک دیکھیں" },
  "care.his.hideDemo": { en: "Back to HIS status", ar: "العودة لحالة النظام (HIS)", ur: "HIS کی حالت پر واپس جائیں" },
  "care.his.demoBadge": { en: "Demo Preview", ar: "معاينة تجريبية", ur: "ڈیمو کا پیش نظارہ" },

  /* ─── Lab Results ─── */
  "care.labs.cbc": { en: "Complete Blood Count", ar: "تعداد الدم الكامل", ur: "خون کا مکمل ٹیسٹ" },
  "care.labs.glucose": { en: "Glucose Level", ar: "مستوى الجلوكوز", ur: "گلوکوز کی سطح" },
  "care.labs.hemoglobin": { en: "Hemoglobin", ar: "الهيموجلوبين", ur: "ہیموگلوبن" },
  "care.labs.potassium": { en: "Potassium", ar: "البوتاسيوم", ur: "پوٹاشیم" },
  "care.labs.tsh": { en: "TSH (Thyroid)", ar: "خضاب الغدة الدرقية", ur: "TSH (تھائیرائڈ)" },
  "care.labs.normal": { en: "Normal", ar: "طبيعي", ur: "نارمل" },
  "care.labs.high": { en: "High", ar: "مرتفع", ur: "زیادہ" },
  "care.labs.low": { en: "Low", ar: "منخفض", ur: "کم" },


  /* ─── Scans & Imaging ─── */
  "care.imaging.ultrasound": { en: "Obstetric Ultrasound", ar: "تصوير السونار للجنين", ur: "زچگی کا الٹراساؤنڈ" },
  "care.imaging.summary": { en: "Healthy development. Normal fetal heart rate.", ar: "نمو صحي. معدل نبضات قلب الجنين طبيعي.", ur: "صحت مند ترقی۔ جنین کے دل کی دھڑکن نارمل ہے۔" },
  "care.imaging.xray": { en: "Chest X-Ray", ar: "أشعة سينية للصدر", ur: "سینے کا ایکسرے" },
  "care.imaging.xraySummary": { en: "Lungs clear. No acute abnormality detected.", ar: "الرئتان سليمتان. لا يوجد شذوذ حاد.", ur: "پھیپھڑے صاف ہیں۔ کوئی غیر معمولی بات نہیں ملی۔" },
  "care.imaging.mri": { en: "Abdominal MRI", ar: "رنين مغناطيسي للبطن", ur: "پیٹ کا ایم آئی آر" },
  "care.imaging.doppler": { en: "Venous Doppler Scan", ar: "تصوير دوبلر للأوردة", ur: "وینس ڈوپلر اسکین" },
  "care.imaging.dopplerSummary": { en: "Normal blood flow. No evidence of deep vein thrombosis.", ar: "تدفق دم طبيعي. لا يوجد دليل على تخثر الأوردة العميقة.", ur: "خون کا بہاؤ نارمل ہے۔ گہری رگوں کے جمنے کا کوئی ثبوت نہیں ہے۔" },
  "care.imaging.viewReport": { en: "View Detailed Report", ar: "عرض التقرير التفصيلي", ur: "تفصیلی رپورٹ دیکھیں" },
  "care.imaging.pending": { en: "Processing...", ar: "قيد المعالجة...", ur: "پروسیسنگ ہو رہی ہے..." },

  /* ─── Care Team ─── */
  "care.team.name.nura": { en: "Nura Al-Rashid", ar: "نورة الرشيد", ur: "نورہ الرشید" },
  "care.team.name.omar": { en: "Dr. Omar Abdulhalim", ar: "د. عمر عبدالحليم", ur: "ڈاکٹر عمر عبدالحلیم" },
  "care.team.primaryNurse": { en: "Primary nurse", ar: "الممرضة الرئيسية", ur: "پرائمری نرس" },
  "care.team.attendingDoctor": { en: "Attending doctor", ar: "الطبيب المعالج", ur: "علاج کرنے والا ڈاکٹر" },
  "care.team.specialty.icu": { en: "ICU", ar: "العناية المركزة", ur: "آئی سی یو" },
  "care.team.specialty.cardiology": { en: "Cardiology", ar: "أمراض القلب", ur: "کارڈیالوجی" },

  /* ─── Care Plan Steps ─── */
  "care.plan.initialAssessment": { en: "Initial Assessment", ar: "التقييم الأولي", ur: "ابتدائی تشخیص" },
  "care.plan.labTests": { en: "Lab Tests", ar: "الفحوصات المخبرية", ur: "لیبارٹری ٹیسٹ" },
  "care.plan.scansImaging": { en: "Scans & Imaging", ar: "الأشعة والتصوير الطبي", ur: "اسکین اور امیجنگ" },
  "care.plan.medicationPrep": { en: "Medication Preparation", ar: "تجهيز الأدوية", ur: "ادویات کی تیاری" },
  "care.plan.laborMonitoring": { en: "Labor Monitoring", ar: "متابعة المخاض", ur: "لیبر کی نگرانی" },
  "care.plan.delivery": { en: "Delivery", ar: "الولادة", ur: "پیدائش" },
  "care.plan.recoveryObservation": { en: "Recovery & Observation", ar: "التعافي والملاحظة", ur: "صحت یابی اور مشاہدہ" },
  "care.plan.motherBabyCheck": { en: "Mother & Baby Check", ar: "فحص الأم والطفل", ur: "ماں اور بچے کا معائنہ" },
  "care.plan.bloodWork": { en: "Blood Work", ar: "فحوصات الدم", ur: "خون کے ٹیسٹ" },
  "care.plan.medicationRound": { en: "Medication Round", ar: "جولة الأدوية", ur: "ادویات کا دور" },
  "care.plan.checkup": { en: "Checkup", ar: "فحص", ur: "چیک اپ" },
  "care.plan.physicalTherapy": { en: "Physical Therapy", ar: "العلاج الطبيعي", ur: "فزیکل تھراپی" },
  "care.plan.doctorReview": { en: "Doctor Review", ar: "مراجعة الطبيب", ur: "ڈاکٹر کا جائزہ" },
  "care.plan.nutritionReview": { en: "Nutrition Review", ar: "مراجعة التغذية", ur: "غذائی جائزہ" },
  "care.plan.woundCare": { en: "Wound Care", ar: "العناية بالجرح", ur: "زخم کی دیکھ بھال" },
  "care.plan.dischargeTeaching": { en: "Discharge Teaching", ar: "تثقيف ما قبل الخروج", ur: "ڈسچارج سے پہلے رہنمائی" },
  "care.plan.done": { en: "Done", ar: "تم", ur: "ہو گیا" },
  "careplan.toggle.daily": { en: "Daily", ar: "يومي", ur: "روزانہ" },
  "careplan.toggle.overall": { en: "Overall", ar: "إجمالي", ur: "مجموعی" },
  "careplan.dayLabel": { en: "Day", ar: "يوم", ur: "دن" },
  "careplan.today": { en: "Today", ar: "اليوم", ur: "آج" },
  "careplan.yesterday": { en: "Yesterday", ar: "أمس", ur: "کل" },
  "careplan.tomorrow": { en: "Tomorrow", ar: "غداً", ur: "کل" },
  "careplan.overallTitle": { en: "Overall Plan", ar: "خطة شاملة", ur: "مجموعی منصوبہ" },
  "careplan.overallDesc": { en: "Here is our treatment plan, it will be updated regularly", ar: "هذه هي خطتنا العلاجية، وسيتم تحديثها بانتظام", ur: "یہ ہمارا علاج کا منصوبہ ہے، اسے باقاعدگی سے اپ ڈیٹ کیا جائے گا" },

  "settings.room": { en: "Room", ar: "غرفة", ur: "کمرہ" },
  "settings.deviceId": { en: "Device ID", ar: "معرف الجهاز", ur: "ڈیوائس ID" },
  "settings.whatsNew": { en: "What's new", ar: "ما الجديد", ur: "نیا کیا ہے" },

  /* ─── Admission / Discharge Labels ─── */
  "care.admitted": { en: "Admitted", ar: "تاريخ الدخول", ur: "داخلہ" },
  "care.notSetYet": { en: "Not set yet", ar: "لم يُحدَّد بعد", ur: "ابھی طے نہیں" },
  "care.discharge": { en: "Expected discharge", ar: "الخروج المتوقع", ur: "متوقع ڈسچارج" },
  "care.mrn": { en: "MRN", ar: "رقم الملف", ur: "ایم آر این" },
  "care.room": { en: "Room", ar: "الغرفة", ur: "کمرہ" },

  /* ─── Discharge Plan ─── */
  "care.vitals.bp": { en: "Blood pressure", ar: "ضغط الدم", ur: "بلڈ پریشر" },
  "care.vitals.bpUnit": { en: "mmHg", ar: "ملم زئبق", ur: "ملی میٹر پارہ" },
  "care.vitals.hr": { en: "Heart rate", ar: "معدل ضربات القلب", ur: "دل کی دھڑکن" },
  "care.vitals.hrUnit": { en: "BPM", ar: "نبضة/دقيقة", ur: "دھڑکن/منٹ" },
  "care.vitals.temp": { en: "Temperature", ar: "درجة الحرارة", ur: "درجہ حرارت" },
  "care.vitals.spo2": { en: "Oxygen saturation", ar: "تشبع الأكسجين", ur: "آکسیجن سیچوریشن" },
  "care.vitals.pain": { en: "Pain score", ar: "درجة الألم", ur: "درد کا اسکور" },
  "care.observations.latest": { en: "Latest readings", ar: "أحدث القراءات", ur: "تازہ ترین ریڈنگز" },
  "care.observations.earlier": { en: "Earlier readings", ar: "القراءات السابقة", ur: "پچھلی ریڈنگز" },
  "care.observations.empty": { en: "No observations recorded", ar: "لا توجد ملاحظات مسجلة", ur: "کوئی مشاہدہ درج نہیں" },
  "care.vitals.resp": { en: "Respiratory rate", ar: "معدل التنفس", ur: "سانس کی رفتار" },
  "care.vitals.respUnit": { en: "/min", ar: "/دقيقة", ur: "/منٹ" },
  "care.isolation": { en: "Isolation precautions", ar: "إجراءات العزل", ur: "آئسولیشن احتیاطی تدابیر" },
  "care.isolation.desc": { en: "Please follow the precautions posted at the door before entering", ar: "يرجى اتباع الإجراءات الموضحة على الباب قبل الدخول", ur: "داخل ہونے سے پہلے دروازے پر درج ہدایات پر عمل کریں" },
  "care.imaging.locked.title": { en: "Scans & Imaging Are Private", ar: "الأشعة والصور خاصة", ur: "اسکینز اور امیجنگ نجی ہیں" },
  "care.labs.locked.title": { en: "Lab Results Are Private", ar: "نتائج التحاليل خاصة", ur: "لیب رپورٹس نجی ہیں" },
  "care.labs.locked.desc": { en: "Enter your PIN to see your results", ar: "أدخل رمزك السري لعرض نتائجك", ur: "اپنے نتائج دیکھنے کے لیے پن درج کریں" },
  "care.labs.locked.noPin": { en: "Set a PIN to keep your results private", ar: "عيّن رمزًا سريًا لتبقى نتائجك خاصة", ur: "اپنے نتائج نجی رکھنے کے لیے پن مقرر کریں" },
  "care.labs.locked.unlock": { en: "Enter PIN", ar: "إدخال الرمز السري", ur: "پن درج کریں" },
  "care.labs.locked.setPin": { en: "Set a PIN", ar: "تعيين رمز سري", ur: "پن مقرر کریں" },
  "care.labs.pin.create": { en: "Choose a 4-digit PIN", ar: "اختر رمزًا سريًا من أربعة أرقام", ur: "4 ہندسوں کا پن منتخب کریں" },
  "care.labs.pin.confirm": { en: "Enter the PIN again", ar: "أدخل الرمز السري مرة أخرى", ur: "پن دوبارہ درج کریں" },
  /* Fakeeh discharge milestones (names as in Fakeeh's HIS legend) */
  "care.discharge.fk.readyForAdt": { en: "Ready For ADT Discharge", ar: "جاهز لإجراءات الخروج", ur: "ڈسچارج (ADT) کے لیے تیار" },
  "care.discharge.fk.financialClearance": { en: "Financial Clearance Done", ar: "تم الإخلاء المالي", ur: "مالی کلیئرنس مکمل" },
  "care.discharge.fk.settlementNotRequired": { en: "Settlement Not Required", ar: "لا تتطلب تسوية", ur: "تصفیہ درکار نہیں" },
  "care.discharge.fk.settlementRequired": { en: "Settlement Required", ar: "تتطلب تسوية", ur: "تصفیہ درکار ہے" },
  "care.discharge.fk.adtDone": { en: "ADT Done", ar: "تم الخروج", ur: "ڈسچارج مکمل" },
  "care.discharge.orderIssued": { en: "Discharge Order Issued", ar: "صدور أمر الخروج", ur: "ڈسچارج آرڈر جاری" },
  "care.discharge.medsOrdered": { en: "Medications Ordered", ar: "طلب الأدوية", ur: "ادویات کا آرڈر" },
  "care.discharge.medsDispensed": { en: "Medications Dispensed by Pharmacy", ar: "صرف الأدوية من الصيدلية", ur: "فارمیسی سے ادویات کی فراہمی" },
  "care.discharge.confirmed": { en: "Discharge Confirmed", ar: "تأكيد الخروج", ur: "ڈسچارج کی تصدیق" },
  "care.discharge.takeHomeMeds": { en: "Take-Home Medication", ar: "أدوية المنزل", ur: "گھر کے لیے ادویات" },
  "care.discharge.financialClearance": { en: "Financial Clearance", ar: "إخلاء الطرف المالي", ur: "مالی کلیئرنس" },
  "care.discharge.physicalDischarge": { en: "Physical Discharge", ar: "مغادرة المريض", ur: "مریض کی روانگی" },
  "care.discharge.cleaning": { en: "Room Cleaning", ar: "تنظيف الغرفة", ur: "کمرے کی صفائی" },
  "care.discharge.roomReady": { en: "Room Ready", ar: "الغرفة جاهزة", ur: "کمرہ تیار ہے" },
  "care.discharge.finalCheck": { en: "Final Mother & Baby Check", ar: "الفحص النهائي للأم والطفل", ur: "ماں اور بچے کا حتمی معائنہ" },
  "care.discharge.medicationPrep": { en: "Medication Preparation", ar: "تجهيز الأدوية", ur: "ادویات کی تیاری" },
  "care.discharge.education": { en: "Discharge Education", ar: "التثقيف قبل الخروج", ur: "ڈسچارج کی تعلیم" },
  "care.discharge.homeCare": { en: "Home Care Guidance", ar: "إرشادات العناية المنزلية", ur: "ہوم کیئر گائیڈنس" },
  "care.discharge.followup": { en: "Follow-up Arrangements", ar: "ترتيبات المتابعة", ur: "فالو اپ کے انتظامات" },
  "care.discharge.billing": { en: "Billing & Insurance Clearance", ar: "إنهاء إجراءات الفاتورة والتأمين", ur: "بلنگ اور انشورنس کلیئرنس" },
  "care.discharge.docsReady": { en: "Discharge Documents Ready", ar: "تجهيز مستندات الخروج", ur: "ڈسچارج دستاویزات تیار ہیں" },
  "care.discharge.confirm": { en: "Confirm Discharge", ar: "تأكيد الخروج", ur: "ڈسچارج کی تصدیق کریں" },
  "care.discharge.order": { en: "Discharge Order", ar: "أمر الخروج", ur: "ڈسچارج آرڈر" },
  "care.discharge.insurance": { en: "Insurance Approval", ar: "موافقة التأمين", ur: "انشورنس کی منظوری" },
  "care.discharge.medication": { en: "Medication Dispensing", ar: "صرف الأدوية", ur: "ادویات کی فراہمی" },
  "care.discharge.finalCheckup": { en: "Final Checkup", ar: "الفحص النهائي", ur: "حتمی چیک اپ" },
  "care.nutritional.fasting": { en: "Fasting Status", ar: "حالة الصيام", ur: "روزے کی حالت" },
  "care.dietary.regime": { en: "Dietary Regime", ar: "البرنامج الغذائي", ur: "خوراک کا نظام" },
  "care.fasting.yes": { en: "Yes", ar: "نعم", ur: "ہاں" },
  "care.fasting.no": { en: "No", ar: "لا", ur: "نہیں" },


  /* ─── Pain ─── */

  "care.pain.lastUpdated": { en: "Last updated 2h ago", ar: "آخر تحديث منذ ساعتين", ur: "آخری بار 2 گھنٹے پہلے اپ ڈیٹ ہوا" },
  "care.pain.reported": { en: "Reported Pain", ar: "مؤشر الألم", ur: "رپورٹ کردہ درد" },

  /* ─── Billing ─── */
  "care.billing.title": { en: "Financial Summary", ar: "الملخص المالي", ur: "مالی خلاصہ" },
/* ─── Person-Centered Care ─── */
"care.pcc.title": { en: "Person-Centered Care", ar: "الرعاية المتمحورة حول الإنسان", ur: "فرد پر مرکوز نگہداشت" },
"care.pcc.goal.title": { en: "Care Goal of the Day", ar: "هدف الرعاية لليوم", ur: "آج کا نگہداشت مقصد" },
/* The goal is the patient's to choose now, so the empty state stopped being
   a promise that somebody else would fill it in. */
"care.pcc.goal.prompt": { en: "What would you like today to be about? Choose one and your care team will see it.", ar: "ما الذي تود أن يكون محور يومك؟ اختر هدفاً وسيطّلع عليه فريق الرعاية.", ur: "آپ چاہتے ہیں کہ آج کا دن کس بارے میں ہو؟ ایک مقصد چنیں، آپ کی کیئر ٹیم اسے دیکھ لے گی۔" },
"care.pcc.goal.choose": { en: "Choose today's goal", ar: "اختر هدف اليوم", ur: "آج کا مقصد چنیں" },
"care.pcc.goal.change": { en: "Change today's goal", ar: "تغيير هدف اليوم", ur: "آج کا مقصد تبدیل کریں" },
"care.pcc.goal.status.chosen": { en: "Chosen", ar: "تم الاختيار", ur: "منتخب" },
"care.pcc.goal.status.notChosen": { en: "Not chosen", ar: "لم يُختر بعد", ur: "ابھی منتخب نہیں" },
"goal.picker.subtitle": { en: "Pick one for today. You can change it whenever you like.", ar: "اختر هدفاً واحداً لليوم، ويمكنك تغييره متى شئت.", ur: "آج کے لیے ایک چنیں۔ آپ اسے جب چاہیں بدل سکتے ہیں۔" },
"goal.picker.search": { en: "Search goals", ar: "ابحث في الأهداف", ur: "مقاصد تلاش کریں" },
"goal.picker.noMatch": { en: "Nothing matches that. Try fewer words, or write your own below.", ar: "لا توجد نتائج مطابقة. جرّب كلمات أقل أو اكتب هدفك أدناه.", ur: "کوئی نتیجہ نہیں ملا۔ کم الفاظ آزمائیں یا نیچے اپنا مقصد لکھیں۔" },
"goal.picker.own": { en: "Something else", ar: "هدف اخر، يرجى التحديد", ur: "کچھ اور" },
"goal.picker.ownPlaceholder": { en: "Write today's goal in your own words", ar: "اكتب هدف اليوم بكلماتك", ur: "آج کا مقصد اپنے الفاظ میں لکھیں" },
"goal.picker.save": { en: "Save goal", ar: "حفظ الهدف", ur: "مقصد محفوظ کریں" },
"goal.picker.cancel": { en: "Cancel", ar: "إلغاء", ur: "منسوخ کریں" },
"goal.picker.clear": { en: "Remove goal", ar: "إزالة الهدف", ur: "مقصد ہٹائیں" },

"care.pcc.preferences.title": { en: "Patient Preferences", ar: "تفضيلات المريض", ur: "مریض کی ترجیحات" },
"care.pcc.status.recorded": { en: "Recorded", ar: "مسجلة", ur: "درج شدہ" },
"care.pcc.status.notFilled": { en: "Not filled in", ar: "لم تُعبأ", ur: "پُر نہیں کی گئی" },
"care.pcc.status.notSet": { en: "Not set", ar: "غير محدد", ur: "مقرر نہیں" },
/* My Care Partner — the programme, the decision, the agreement, the result. */
"care.pcc.partner.title": { en: "My Care Partner", ar: "شريك الرعاية", ur: "میرا کیئر پارٹنر" },
"care.pcc.partner.what": { en: "A care partner is a family member or friend you choose to take part in your care — joining rounds, learning how to help you at home, and speaking up for you if something does not seem right.", ar: "شريك الرعاية هو أحد أفراد العائلة أو الأصدقاء تختاره للمشاركة في رعايتك — يحضر الجولات الطبية، ويتعلم كيف يساعدك في المنزل، ويتحدث نيابة عنك إذا لاحظ أمرًا غير صحيح.", ur: "کیئر پارٹنر آپ کا منتخب کردہ خاندان کا فرد یا دوست ہے جو آپ کی نگہداشت میں شریک ہوتا ہے — راؤنڈز میں شامل ہوتا ہے، گھر پر مدد کرنا سیکھتا ہے، اور کچھ ٹھیک نہ لگے تو آپ کی طرف سے بات کرتا ہے۔" },
"care.pcc.partner.optional": { en: "It is entirely your choice, and you can change your mind at any time.", ar: "القرار لك وحدك، ويمكنك تغييره في أي وقت.", ur: "یہ مکمل طور پر آپ کی مرضی ہے، اور آپ کسی بھی وقت اپنا فیصلہ بدل سکتے ہیں۔" },
"care.pcc.partner.declined": { en: "You chose not to assign a care partner. You can do this at any time during your stay.", ar: "اخترت عدم تعيين شريك رعاية. يمكنك القيام بذلك في أي وقت خلال إقامتك.", ur: "آپ نے کیئر پارٹنر مقرر نہ کرنے کا انتخاب کیا۔ آپ قیام کے دوران کسی بھی وقت یہ کر سکتے ہیں۔" },
"care.pcc.partner.assign": { en: "Assign a care partner", ar: "تعيين شريك رعاية", ur: "کیئر پارٹنر مقرر کریں" },
"care.pcc.partner.name": { en: "Care partner's full name", ar: "اسم شريك الرعاية الكامل", ur: "کیئر پارٹنر کا پورا نام" },
"care.pcc.partner.namePlaceholder": { en: "e.g. Ahmed Saleh", ar: "مثال: أحمد صالح", ur: "مثلاً احمد صالح" },
"care.pcc.partner.relationship": { en: "Relationship to you", ar: "صلة القرابة بك", ur: "آپ سے رشتہ" },
"care.pcc.partner.relationshipPlaceholder": { en: "e.g. Son, Daughter, Spouse, Friend", ar: "مثال: ابن، ابنة، زوج/زوجة، صديق", ur: "مثلاً بیٹا، بیٹی، شریکِ حیات، دوست" },
"care.pcc.partner.handover": { en: "Please hand the screen to {0} to read and accept.", ar: "يرجى تسليم الشاشة إلى {0} للاطلاع والموافقة.", ur: "براہ کرم اسکرین {0} کو دیں تاکہ وہ پڑھ کر منظوری دیں۔" },
"care.pcc.partner.agreementTitle": { en: "Care Partner Agreement", ar: "اتفاقية شريك الرعاية", ur: "کیئر پارٹنر معاہدہ" },
"care.pcc.partner.agreementIntro": { en: "As a care partner, I agree to:", ar: "بصفتي شريك رعاية، أوافق على:", ur: "بطور کیئر پارٹنر، میں اتفاق کرتا/کرتی ہوں کہ:" },
"care.pcc.partner.commit.rounds": { en: "Take part in rounds and care discussions when I can", ar: "المشاركة في الجولات ومناقشات الرعاية عند الإمكان", ur: "جب ممکن ہو راؤنڈز اور نگہداشت کی گفتگو میں شریک ہوں" },
"care.pcc.partner.commit.learn": { en: "Learn the care tasks I will help with after discharge", ar: "تعلّم مهام الرعاية التي سأساعد بها بعد الخروج", ur: "ڈسچارج کے بعد جن کاموں میں مدد کروں گا/گی وہ سیکھوں" },
"care.pcc.partner.commit.speakUp": { en: "Speak up to the care team if something does not seem right", ar: "إبلاغ فريق الرعاية إذا لاحظت أمرًا غير صحيح", ur: "کچھ ٹھیک نہ لگے تو نگہداشت ٹیم کو بتاؤں" },
"care.pcc.partner.commit.privacy": { en: "Keep what I hear about other patients private", ar: "الحفاظ على خصوصية ما أسمعه عن المرضى الآخرين", ur: "دوسرے مریضوں کے بارے میں سنی باتیں نجی رکھوں" },
"care.pcc.partner.commit.hygiene": { en: "Follow hand hygiene and any precautions posted at the door", ar: "الالتزام بنظافة اليدين وأي احتياطات موضحة على الباب", ur: "ہاتھوں کی صفائی اور دروازے پر درج احتیاطی تدابیر پر عمل کروں" },
"care.pcc.partner.sign": { en: "Care partner's signature", ar: "توقيع شريك الرعاية", ur: "کیئر پارٹنر کے دستخط" },
"care.pcc.partner.accept": { en: "Confirm agreement", ar: "تأكيد الموافقة", ur: "معاہدے کی تصدیق کریں" },
"care.pcc.partner.cancel": { en: "Cancel", ar: "إلغاء", ur: "منسوخ کریں" },
"care.pcc.partner.agreedOn": { en: "Agreed on {0}", ar: "تمت الموافقة في {0}", ur: "{0} کو منظور ہوا" },
"care.pcc.partner.remove": { en: "Remove care partner", ar: "إزالة شريك الرعاية", ur: "کیئر پارٹنر ہٹائیں" },
"care.pcc.partner.status.active": { en: "Assigned", ar: "معيّن", ur: "مقرر شدہ" },
"care.pcc.partner.status.nominated": { en: "Awaiting agreement", ar: "بانتظار الموافقة", ur: "منظوری کا انتظار" },
"care.pcc.partner.status.declined": { en: "Not assigned", ar: "غير معيّن", ur: "مقرر نہیں" },
/* Questions & Concerns (keys still say "board") — what the patient wants to raise with the ward. */
/* ─── Care Partner Agreement ───
   The fourteen statements are transcribed from Dr. Soliman Fakeeh Hospital's
   own "Care Partner Agreement Checklist" form, English and Arabic sides. This
   is a document the care partner signs, so the wording is theirs, not ours —
   do not paraphrase it. The Urdu is a translation and is marked as such for
   review. */
"care.cp.title": { en: "Care Partner Agreement Checklist", ar: "نموذج اتفاقية (مرافق المريض) شريك الرعاية", ur: "کیئر پارٹنر معاہدہ چیک لسٹ" },
"care.cp.intro": { en: "The Care Partner shall:", ar: "كشريك في الرعاية أثناء فترة وجودي مع المريض في المستشفى يجب علي معرفة الآتي:", ur: "کیئر پارٹنر کی حیثیت سے مریض کے ساتھ ہسپتال میں اپنے قیام کے دوران مجھے درج ذیل باتیں معلوم ہونی چاہیے:" },
"care.cp.item.1": { en: "Receive a reasonable explanation and education regarding Fakeeh Care rules, regulations, basic infection control measures, patient's medical condition, prevention of fall etc.", ar: "أن أحصل على شرح وافي وتعليم بخصوص قواعد مجموعة فقيه الطبية، اللوائح، الإجراءات الأساسية لمكافحة العدوى والسلامة، حالة المريض الصحية، الوقاية من السقوط، إلخ.", ur: "فقیہ کیئر کے قواعد، ضوابط، انفیکشن کنٹرول کے بنیادی اقدامات، مریض کی طبی حالت اور گرنے سے بچاؤ وغیرہ کے بارے میں مناسب وضاحت اور تربیت حاصل کروں۔" },
"care.cp.item.2": { en: "Be oriented to surroundings, call light such as: the bell of the nursing call, and routines to expect in plan of care.", ar: "أن أكون على علم بالبيئة المحيطة حولي، مثل: الجرس الخاص بنداء التمريض، والروتين المتوقع في برنامج الرعاية للمريض.", ur: "اپنے اردگرد کے ماحول سے واقف ہوں، مثلاً نرسنگ کال کی گھنٹی، اور نگہداشت کے منصوبے میں متوقع معمولات۔" },
"care.cp.item.3": { en: "Be provided with furniture arrangement for adequate rest/sleep, such as: blanket and bed linen.", ar: "أن يتم تزويدي بالأثاث اللازم للراحة والنوم، مثل: البطانية وأغطية السرير.", ur: "مناسب آرام اور نیند کے لیے ضروری سامان فراہم کیا جائے، مثلاً کمبل اور بستر کی چادریں۔" },
"care.cp.item.4": { en: "Be provided with required support services as needed (i.e. clergy support, social worker, interpreter etc).", ar: "أن أحصل على الدعم المطلوب حسب احتياجاتي (الدينية والروحية، أو الاخصائي الإجتماعي، أو المترجم الخ).", ur: "ضرورت کے مطابق مطلوبہ معاون خدمات فراہم کی جائیں (مثلاً مذہبی و روحانی رہنمائی، سماجی کارکن، یا مترجم وغیرہ)۔" },
"care.cp.item.5": { en: "Be informed that the care partner has the right to express their concerns, suggestions, compliment etc and to receive feedback.", ar: "أن أكون على علم بأن لي الحق في التعبير عن مخاوفي واقتراحاتي وملاحظاتي.", ur: "مجھے علم ہو کہ کیئر پارٹنر کو اپنے تحفظات، تجاویز اور تعریفی رائے دینے اور جواب پانے کا حق ہے۔" },
"care.cp.item.6": { en: "Stay with their patient all the time, maintain confidentiality of patient information and assist him in selecting meals also help him with eating, walking, movement, bathing and personal care.", ar: "يجب علي البقاء مع المريض طوال الوقت والمحافظة على سرية معلومات المريض ومساعدته في اختيار وجبات الطعام وأيضا مساعدته في الأكل والمشي والحركة والاستحمام والرعاية الشخصية.", ur: "ہر وقت اپنے مریض کے ساتھ رہوں، مریض کی معلومات کی رازداری قائم رکھوں، کھانے کے انتخاب میں مدد کروں اور کھانے، چلنے، حرکت، نہانے اور ذاتی نگہداشت میں معاونت کروں۔" },
"care.cp.item.7": { en: "Provide accurate information about his/her medical condition, medications and other matters relating to their health history if any.", ar: "يجب الإفصاح عن حالتي الطبية والعلاجات التي استخدمها إن وجدت.", ur: "اپنی طبی حالت، ادویات اور صحت کی تاریخ سے متعلق دیگر امور کے بارے میں درست معلومات فراہم کروں، اگر کوئی ہوں۔" },
"care.cp.item.8": { en: "Preserve and take care of any hospital property and equipment in patient care area and not to handle any medical equipment.", ar: "الحفاظ على ممتلكات ومعدات المستشفى في منطقة رعاية المرضى والعناية بها وعدم العبث بالمعدات الطبية.", ur: "مریضوں کی نگہداشت کے علاقے میں ہسپتال کی ملکیت اور سازوسامان کی حفاظت کروں اور کسی طبی سازوسامان کو نہ چھیڑوں۔" },
"care.cp.item.9": { en: "Notify the nursing team upon changing the care partner.", ar: "إخطار فريق التمريض عند تغيير شريك الرعاية.", ur: "کیئر پارٹنر کی تبدیلی پر نرسنگ ٹیم کو مطلع کروں۔" },
"care.cp.item.10": { en: "Be educated regarding taking pictures, video clips and voice recording are totally prohibited by KSA regulations and any breach to that puts the caregiver liable for the hospital policy through official government channels.", ar: "يجب أن أكون على دراية بأن التقاط الصور و مقاطع الفيديو والتسجيل الصوتي في المستشفى للعاملين و الزوار محظور تماماً بموجب لوائح المملكة العربية السعودية.", ur: "مجھے علم ہو کہ سعودی عرب کے ضوابط کے تحت تصاویر، ویڈیو اور آواز کی ریکارڈنگ مکمل طور پر ممنوع ہے، اور اس کی خلاف ورزی پر نگہداشت کرنے والا سرکاری ذرائع کے ذریعے ہسپتال کی پالیسی کے تحت جوابدہ ہوگا۔" },
"care.cp.item.11": { en: "Not keep valuables, jewelry and other personal belongings or cash in the room and be informed that the hospital will not be held accountable for the loss.", ar: "عدم الاحتفاظ بالأشياء الثمينة والمجوهرات والأغراض الشخصية الأخرى أو الأموال النقدية في الغرفة و المستشفى غير مسؤولة في حالة فقدانها.", ur: "قیمتی اشیاء، زیورات، دیگر ذاتی سامان یا نقد رقم کمرے میں نہ رکھوں، اور مجھے علم ہو کہ گم ہونے کی صورت میں ہسپتال ذمہ دار نہیں ہوگا۔" },
"care.cp.item.12": { en: "A nurse/doctor may ask the care partner to leave the room at any time where a certain intervention / procedure is performed for the care of their loved ones or other patients.", ar: "أن أكون على علم أنه من الممكن أن يطلب الطبيب أو الممرضة من شريك الرعاية مغادرة الغرفة في أي وقت يتم فيه إجراء معين/ إجراء خاص لرعاية أحبائهم أو مرضى آخرين.", ur: "نرس یا ڈاکٹر کسی بھی وقت کیئر پارٹنر سے کمرہ چھوڑنے کو کہہ سکتے ہیں جب ان کے عزیز یا دیگر مریضوں کی نگہداشت کے لیے کوئی خاص طریقۂ علاج کیا جا رہا ہو۔" },
"care.cp.item.13": { en: "It is my right to know the most important skills and information that help me take care of a patient at home.", ar: "إن من حقي معرفة أهم المهارات والمعلومات التي تساعدني في رعاية المريض بالمنزل.", ur: "یہ میرا حق ہے کہ مجھے وہ اہم مہارتیں اور معلومات بتائی جائیں جو گھر پر مریض کی دیکھ بھال میں میری مدد کریں۔" },
"care.cp.item.14": { en: "When possible, obtain verbal consent from the patient to authorize a family member / care giver to be a care partner.", ar: "احصل على موافقة شفهية من المريض (اذا كان ممكنا) لتفويض فرد من الأسرة ليكون شريكًا في الرعاية.", ur: "جب ممکن ہو، مریض سے زبانی رضامندی حاصل کروں تاکہ خاندان کے کسی فرد یا نگہداشت کرنے والے کو کیئر پارٹنر بنایا جا سکے۔" },
"care.cp.ack": { en: "I acknowledge that I have read, understood and agreed to all the above mentioned statements, and I have signed this agreement expressing my full acceptance.", ar: "أقر بأنني قرأت وفهمت ووافقت على جميع البيانات المذكورة أعلاه، وقد وقعت على هذه الاتفاقية معبراً عن قبولي الكامل.", ur: "میں اقرار کرتا/کرتی ہوں کہ میں نے مذکورہ بالا تمام بیانات پڑھے، سمجھے اور ان سے اتفاق کیا، اور اپنی مکمل رضامندی کے اظہار کے طور پر اس معاہدے پر دستخط کیے ہیں۔" },
"care.cp.field.name": { en: "Name of the Care Partner", ar: "اسم شريك الرعاية", ur: "کیئر پارٹنر کا نام" },
"care.cp.field.relationship": { en: "Relation to Patient", ar: "صلة القرابة", ur: "مریض سے رشتہ" },
"care.cp.field.mobile": { en: "Mobile No.", ar: "رقم الجوال", ur: "موبائل نمبر" },
"care.cp.field.date": { en: "Date", ar: "التاريخ", ur: "تاریخ" },
"care.cp.field.sign": { en: "Sign", ar: "التوقيع", ur: "دستخط" },
/* Latin digits in the Arabic example too: the field stores 0-9, and an
   example written in ٠١٢ promises a number the box will never show back. */
"care.cp.mobilePlaceholder": { en: "e.g. 05X XXX XXXX", ar: "مثال: 05X XXX XXXX", ur: "مثلاً 05X XXX XXXX" },
"care.cp.signHint": { en: "Sign with your finger in the box below", ar: "وقّع بإصبعك في المساحة أدناه", ur: "نیچے خانے میں اپنی انگلی سے دستخط کریں" },
"care.cp.signClear": { en: "Clear signature", ar: "مسح التوقيع", ur: "دستخط مٹائیں" },
"care.cp.signHere": { en: "Sign here", ar: "وقّع هنا", ur: "یہاں دستخط کریں" },
/* The date is the day the partner signs, so the screen states it rather than
   asking for it — a typed date can be wrong, and a signed consent dated wrong
   is worse than one with no date at all. */
"care.cp.dateToday": { en: "Today", ar: "اليوم", ur: "آج" },
/* Consent, separate from the statements: reading them and accepting them are
   two different acts, and the tick is the second one. */
/* What is still missing, one thing at a time, in the order the form asks. */
"care.cp.need.name": { en: "Enter the care partner's name to continue.", ar: "أدخل اسم شريك الرعاية للمتابعة.", ur: "جاری رکھنے کے لیے کیئر پارٹنر کا نام درج کریں۔" },
"care.cp.need.relationship": { en: "Enter the relationship to the patient.", ar: "أدخل صلة القرابة بالمريض.", ur: "مریض سے رشتہ درج کریں۔" },
"care.cp.need.mobile": { en: "Enter a mobile number to continue.", ar: "أدخل رقم جوال للمتابعة.", ur: "جاری رکھنے کے لیے موبائل نمبر درج کریں۔" },
"care.cp.need.consent": { en: "Tick the acknowledgement above to continue.", ar: "ضع علامة على الإقرار أعلاه للمتابعة.", ur: "جاری رکھنے کے لیے اوپر دیے گئے اقرار پر نشان لگائیں۔" },
"care.cp.need.signature": { en: "Sign in the box above to continue.", ar: "وقّع في المساحة أعلاه للمتابعة.", ur: "جاری رکھنے کے لیے اوپر خانے میں دستخط کریں۔" },
/* Leaving with something typed or signed. */
"care.cp.exit.title": { en: "Leave without saving?", ar: "هل تريد الخروج؟", ur: "محفوظ کیے بغیر جائیں؟" },
"care.cp.exit.body": { en: "Do you want to leave? The details you entered will be lost.", ar: "هل تريد الخروج؟ ستفقد البيانات المدخلة.", ur: "کیا آپ جانا چاہتے ہیں؟ درج کردہ تفصیلات ضائع ہو جائیں گی۔" },
"care.cp.exit.keep": { en: "Keep editing", ar: "متابعة التعديل", ur: "ترمیم جاری رکھیں" },
"care.cp.exit.discard": { en: "Discard and exit", ar: "الخروج دون حفظ", ur: "مسترد کر کے باہر نکلیں" },
"care.pcc.board.title": { en: "Questions & Concerns", ar: "الأسئلة والمخاوف", ur: "سوالات اور خدشات" },
"care.pcc.board.intro": { en: "Write down any questions or concerns for your care team. They will go through them with you at the bedside.", ar: "دوّن أي أسئلة أو مخاوف لفريق الرعاية. سيناقشونها معك بجانب السرير.", ur: "اپنی نگہداشت ٹیم کے لیے کوئی بھی سوال یا خدشہ لکھ لیں۔ وہ بستر کے پاس آپ کے ساتھ ان پر بات کریں گے۔" },
"care.pcc.board.add": { en: "Add a question or concern", ar: "إضافة سؤال أو مخاوف", ur: "سوال یا خدشہ شامل کریں" },
"care.pcc.board.placeholder": { en: "A question, something worrying you, or anything else you\u2019d like the team to know…", ar: "سؤال، أو أمر يقلقك، أو أي شيء آخر تود أن يعرفه الفريق…", ur: "کوئی سوال، کوئی پریشانی، یا کوئی اور بات جو آپ ٹیم کو بتانا چاہتے ہیں…" },
"care.pcc.board.save": { en: "Add", ar: "إضافة", ur: "شامل کریں" },
"care.pcc.board.remove": { en: "Remove", ar: "إزالة", ur: "ہٹائیں" },
"care.pcc.board.pain": { en: "Pain right now (optional)", ar: "مستوى الألم الآن (اختياري)", ur: "ابھی درد (اختیاری)" },
"care.pcc.board.painShort": { en: "Pain {0}/10", ar: "الألم {0}/10", ur: "درد {0}/10" },
"care.pcc.board.compose": { en: "Add a question or concern", ar: "إضافة سؤال أو مخاوف", ur: "سوال یا خدشہ شامل کریں" },
"care.pcc.board.what": { en: "What would you like to ask or tell your care team?", ar: "ما الذي تود أن تسأله أو تخبر به فريق الرعاية؟", ur: "آپ اپنی نگہداشت ٹیم سے کیا پوچھنا یا کہنا چاہیں گے؟" },
"care.pcc.board.count": { en: "{0} added", ar: "{0} مضاف", ur: "{0} شامل" },
"care.pcc.board.empty": { en: "Nothing yet", ar: "لا يوجد بعد", ur: "ابھی کچھ نہیں" },
"care.preferences.title": { en: "Your Preferences", ar: "تفضيلاتك", ur: "آپ کی ترجیحات" },
"care.preferences.description": { en: "A few short questions about your meals, sleep, prayer, and daily care — so your stay follows what works for you.", ar: "أسئلة قصيرة عن وجباتك ونومك وصلاتك ورعايتك اليومية — لتكون إقامتك على ما يناسبك.", ur: "آپ کے کھانے، نیند، نماز اور روزمرہ نگہداشت کے بارے میں چند مختصر سوالات — تاکہ آپ کا قیام آپ کی پسند کے مطابق ہو۔" },
"care.preferences.fill": { en: "Fill out preferences", ar: "تعبئة التفضيلات", ur: "ترجیحات پُر کریں" },
"care.preferences.edit": { en: "Edit my preferences", ar: "تعديل تفضيلاتي", ur: "میری ترجیحات میں ترمیم کریں" },
"ppf.placeholder.other.favouriteColour": { en: "Type your favorite color", ar: "اكتب لونك المفضل", ur: "اپنا پسندیدہ رنگ لکھیں" },
"ppf.time.label": { en: "Preferred time", ar: "الوقت المفضل", ur: "ترجیحی وقت" },
"ppf.time.hint": { en: "Choose the time that suits you", ar: "اختر الوقت المناسب لك", ur: "اپنی پسند کا وقت منتخب کریں" },
"ppf.time.am": { en: "AM", ar: "ص", ur: "صبح" },
"ppf.time.pm": { en: "PM", ar: "م", ur: "شام" },
"ppf.demo.reset": { en: "Reset preferences (Demo)", ar: "إعادة تعيين التفضيلات (عرض توضيحي)", ur: "ترجیحات ری سیٹ کریں (ڈیمو)" },
"ppf.section.food.title": { en: "Catering / Food Preferences", ar: "تفضيلات الطعام / تقديم الطعام", ur: "کیٹرنگ / کھانے کی ترجیحات" },
"ppf.section.partner.title": { en: "Care Partner Program", ar: "برنامج شركاء الرعاية", ur: "کیئر پارٹنر پروگرام" },
"ppf.section.handover.title": { en: "Bedside shift handling", ar: "عملية تبديل التغطية للممرضات", ur: "بیڈ سائیڈ شفٹ ہینڈلنگ" },
"ppf.section.religious.title": { en: "Religious / Emotional / Interpreter Care Services", ar: "خدمات الرعاية الدينية / العاطفية / مترجم لغة الاشارة", ur: "مذہبی / جذباتی / ترجمان نگہداشت خدمات" },
"ppf.section.comfort.title": { en: "Comfort & Safety", ar: "الراحة والسلامة", ur: "آرام اور حفاظت" },
"ppf.section.other.title": { en: "Other", ar: "أخرى", ur: "دیگر" },
"ppf.q.food.mealTiming": { en: "Breakfast, lunch and dinner are served at set times. Are the standard meal times suitable for you?", ar: "يتم تقديم الإفطار والغداء والعشاء في أوقات محددة. هل أوقات الوجبات المعتادة مناسبة لك؟", ur: "ناشتہ، دوپہر اور رات کا کھانا مقررہ اوقات میں دیا جاتا ہے۔ کیا کھانے کے معمول کے اوقات آپ کے لیے مناسب ہیں؟" },
"ppf.q.food.dietary": { en: "Do you have any dietary preferences?", ar: "هل لديك أي تفضيلات غذائية؟", ur: "کیا آپ کی کوئی غذائی ترجیحات ہیں؟" },
"ppf.q.partner.participate": { en: "Would you like to participate in this program? Please refer to the Care Partner Program booklet or brochures.", ar: "هل ترغب في المشاركة في هذا البرنامج؟ يرجى الرجوع إلى منشور أو كتيب برنامج شركاء الرعاية.", ur: "کیا آپ اس پروگرام میں شرکت کرنا چاہیں گے؟ براہ کرم کیئر پارٹنر پروگرام کا کتابچہ یا بروشر ملاحظہ کریں۔" },
"ppf.q.partner.appAccess": { en: "Do you or your care partner prefer to access your lab results and medical records through the {0} application?", ar: "هل تفضل أنت أو شريك الرعاية الخاص بك الاطلاع على نتائج التحاليل والتقارير الخاصة بحالتك الصحية بواسطة تطبيق {0}؟", ur: "کیا آپ یا آپ کا کیئر پارٹنر {0} ایپلیکیشن کے ذریعے اپنی لیب رپورٹس اور طبی ریکارڈ دیکھنا پسند کریں گے؟" },
"ppf.appName.dsfh": { en: "Fakeeh Care", ar: "فقيه كير", ur: "فقیہ کیئر" },
"ppf.appName.careinn": { en: "CareInn", ar: "كيرإن", ur: "کیئراِن" },
"ppf.appName.burjeel": { en: "Burjeel", ar: "برجيل", ur: "برجیل" },
"ppf.appName.dallah": { en: "Dallah", ar: "دله", ur: "دلہ" },
"ppf.appName.imc": { en: "IMC", ar: "المركز الطبي الدولي", ur: "آئی ایم سی" },
"ppf.appName.prime": { en: "Prime", ar: "برايم", ur: "پرائم" },
"ppf.appName.kauh": { en: "King Abdulaziz University Hospital", ar: "مستشفى جامعة الملك عبدالعزيز", ur: "کنگ عبدالعزیز یونیورسٹی ہسپتال" },
"ppf.q.handover.roundTime": { en: "Doctors usually make rounds between 8:00 AM and 12:00 PM. If this time is not suitable for you, what time would you prefer?", ar: "عادةً يتم مرور الأطباء على المرضى وأسرهم بين الساعة الثامنة صباحًا والثانية عشرة ظهرًا. إذا لم يكن هذا الوقت مناسبًا لك، فما الوقت الذي تفضله؟", ur: "ڈاکٹر عام طور پر صبح 8:00 سے دوپہر 12:00 بجے کے درمیان راؤنڈ کرتے ہیں۔ اگر یہ وقت آپ کے لیے مناسب نہ ہو تو آپ کون سا وقت پسند کریں گے؟" },
"ppf.q.handover.presence": { en: "Would you prefer to be present with your care partner during bedside handover at 7:00 AM and 7:00 PM, even if this means being awakened at the scheduled time?", ar: "هل تفضل أن تكون حاضرًا مع شريك الرعاية أثناء تسليم المناوبة بجانب السرير عند الساعة السابعة صباحًا والسابعة مساءً، حتى لو تطلّب ذلك إيقاظك في الوقت المحدد؟", ur: "کیا آپ صبح 7:00 اور شام 7:00 بجے بیڈ سائیڈ ہینڈ اوور کے دوران اپنے کیئر پارٹنر کے ساتھ موجود رہنا پسند کریں گے، چاہے اس کے لیے آپ کو مقررہ وقت پر جگانا پڑے؟" },
/* This question's answers are a choice between two arrangements, not a bare
   yes and no, so it carries its own wording for each. Questions with no
   ppf.answer.* entry fall back to the plain Yes / No. */
"ppf.answer.handover.presence.yes": { en: "Yes — Wake me so I can participate with my care partner.", ar: "نعم، أفضّل أن أكون حاضرًا مع شريك الرعاية، حتى لو احتاج الأمر إلى إيقاظي.", ur: "جی ہاں — مجھے جگا دیں تاکہ میں اپنے کیئر پارٹنر کے ساتھ شریک ہو سکوں۔" },
"ppf.answer.handover.presence.no": { en: "No — Please do not wake me; I prefer to receive a summary later.", ar: "لا، أفضل عدم إيقاظي، ويمكنني استلام ملخص عن تسليم المناوبة لاحقًا.", ur: "نہیں — براہ کرم مجھے نہ جگائیں؛ میں بعد میں خلاصہ وصول کرنا پسند کروں گا۔" },
"ppf.option.handover.presence.present": { en: "Be present at the handover", ar: "الحضور أثناء التسليم", ur: "ہینڈ اوور کے وقت موجود رہوں" },
"ppf.option.handover.presence.summary": { en: "Receive a summary later", ar: "استلام ملخص لاحقاً", ur: "بعد میں خلاصہ وصول کروں" },
"ppf.q.religious.support": { en: "Would you like to request spiritual or religious support?", ar: "هل ترغب في الاستعانة بالدعم المعنوي أو الديني؟", ur: "کیا آپ روحانی یا مذہبی معاونت کی درخواست کرنا چاہیں گے؟" },
"ppf.q.religious.interpreter": { en: "Do you need a translator or sign language service?", ar: "هل ترغب بالحصول على مترجم أو خدمة لغة الإشارة؟", ur: "کیا آپ کو مترجم یا اشاروں کی زبان کی سروس درکار ہے؟" },
"ppf.q.comfort.grooming": { en: "Would you like barber or salon services?", ar: "هل ترغب بخدمات الحلاقة أو الصالون؟", ur: "کیا آپ باربر یا سیلون کی خدمات چاہیں گے؟" },
"ppf.q.comfort.bathingTime": { en: "When would you prefer to have your daily bath?", ar: "ما هو وقتك المفضل للاستحمام اليومي؟", ur: "آپ روزانہ غسل کب کرنا پسند کریں گے؟" },
"ppf.q.comfort.rights": { en: "Do you know about your rights and responsibilities?", ar: "هل تعرف حقوقك ومسؤولياتك؟", ur: "کیا آپ اپنے حقوق اور ذمہ داریوں کے بارے میں جانتے ہیں؟" },
"ppf.q.other.otherPreference": { en: "Is there any other preference not mentioned in this checklist that you would like to receive or request?", ar: "هل هناك أي تفضيل آخر غير مذكور في هذه القائمة المرجعية ترغب في الاستفادة منه أو طلبه؟", ur: "کیا کوئی اور ترجیح ہے جو اس فہرست میں شامل نہیں اور آپ اسے حاصل کرنا یا اس کی درخواست کرنا چاہیں گے؟" },
"ppf.q.other.favouriteColour": { en: "What is your favorite color?", ar: "ما هو لونك المفضل؟", ur: "آپ کا پسندیدہ رنگ کون سا ہے؟" },
"ppf.short.food.mealTiming": { en: "Change Meal Times", ar: "تغيير أوقات الوجبات", ur: "کھانے کے اوقات تبدیل کریں" },
"ppf.short.food.dietary": { en: "Dietary preferences", ar: "التفضيلات الغذائية", ur: "غذائی ترجیحات" },
"ppf.short.partner.participate": { en: "Care Partner Program", ar: "برنامج شركاء الرعاية", ur: "کیئر پارٹنر پروگرام" },
"ppf.short.partner.name": { en: "Care Partner", ar: "شريك الرعاية", ur: "کیئر پارٹنر" },
"ppf.short.partner.relationship": { en: "Relationship", ar: "صلة القرابة", ur: "رشتہ" },
"ppf.short.partner.appAccess": { en: "Results via the app", ar: "النتائج عبر التطبيق", ur: "ایپ کے ذریعے نتائج" },
"ppf.short.handover.roundTime": { en: "Doctors' rounds", ar: "وقت مرور الأطباء", ur: "ڈاکٹروں کا راؤنڈ" },
"ppf.short.handover.presence": { en: "Bedside handover", ar: "تسليم المناوبة", ur: "بیڈ سائیڈ ہینڈ اوور" },
"ppf.short.religious.support": { en: "Spiritual support", ar: "الدعم الديني", ur: "روحانی معاونت" },
"ppf.short.religious.interpreter": { en: "Interpreter", ar: "مترجم أو لغة الإشارة", ur: "مترجم" },
"ppf.short.comfort.grooming": { en: "Barber / Salon services", ar: "خدمات الحلاقة والصالون", ur: "باربر / سیلون خدمات" },
"ppf.short.comfort.bathingTime": { en: "Daily bath", ar: "الاستحمام اليومي", ur: "روزانہ غسل" },
"ppf.short.comfort.rights": { en: "Rights & responsibilities", ar: "الحقوق والمسؤوليات", ur: "حقوق و ذمہ داریاں" },
"ppf.short.other.otherPreference": { en: "Other preference", ar: "تفضيل آخر", ur: "دیگر ترجیح" },
"ppf.note.food.mealTiming": { en: "Tell us the meal times you would prefer", ar: "أخبرنا بأوقات الوجبات التي تفضلها", ur: "ہمیں بتائیں کہ آپ کھانے کے کون سے اوقات پسند کریں گے" },
"ppf.note.food.dietary": { en: "Tell us about your dietary preferences", ar: "أخبرنا عن تفضيلاتك الغذائية", ur: "ہمیں اپنی غذائی ترجیحات کے بارے میں بتائیں" },
"ppf.note.partner.participate": { en: "Let us know if you would like to join later", ar: "أخبرنا إذا كنت ترغب في الانضمام لاحقاً", ur: "ہمیں بتائیں اگر آپ بعد میں شامل ہونا چاہیں" },
"ppf.note.partner.appAccess": { en: "Tell us how you would prefer to receive your results", ar: "أخبرنا بالطريقة التي تفضل استلام نتائجك بها", ur: "ہمیں بتائیں کہ آپ اپنے نتائج کس طرح وصول کرنا پسند کریں گے" },
"ppf.note.religious.interpreter": { en: "Tell us the language you need", ar: "أخبرنا باللغة التي تحتاجها", ur: "ہمیں بتائیں کہ آپ کو کون سی زبان درکار ہے" },
"ppf.note.comfort.grooming": { en: "Tell us which services you need", ar: "أخبرنا بالخدمات التي تحتاجها", ur: "ہمیں بتائیں کہ آپ کو کون سی خدمات درکار ہیں" },
"ppf.note.comfort.rights": { en: "Tell us what you would like explained", ar: "أخبرنا بما تود أن يتم شرحه لك", ur: "ہمیں بتائیں کہ آپ کو کیا سمجھایا جائے" },
"ppf.note.other.otherPreference": { en: "Tell us what you would like to receive or request", ar: "أخبرنا بما ترغب في الحصول عليه أو طلبه", ur: "ہمیں بتائیں کہ آپ کیا حاصل کرنا یا درخواست کرنا چاہیں گے" },
"ppf.partner.agreement.clause1": { en: "The care partner may join rounds, handovers and education sessions with your consent.", ar: "يمكن لشريك الرعاية حضور الجولات والتسليم والجلسات التثقيفية بموافقتك.", ur: "کیئر پارٹنر آپ کی رضامندی سے راؤنڈ، ہینڈ اوور اور تعلیمی سیشنز میں شریک ہو سکتا ہے۔" },
"ppf.partner.agreement.clause2": { en: "The care partner will follow hospital infection prevention, safety and visiting rules.", ar: "يلتزم شريك الرعاية بقواعد مكافحة العدوى والسلامة والزيارة في المستشفى.", ur: "کیئر پارٹنر ہسپتال کے انفیکشن کنٹرول، حفاظت اور ملاقات کے قواعد کی پابندی کرے گا۔" },
"ppf.partner.agreement.clause3": { en: "Your medical information will be shared with the care partner only as far as you allow.", ar: "لن تتم مشاركة معلوماتك الطبية مع شريك الرعاية إلا بالقدر الذي تسمح به.", ur: "آپ کی طبی معلومات کیئر پارٹنر کے ساتھ صرف اسی حد تک شیئر کی جائیں گی جس کی آپ اجازت دیں۔" },
"ppf.partner.agreement.clause4": { en: "You may withdraw from the program at any time by telling your nurse.", ar: "يمكنك الانسحاب من البرنامج في أي وقت بإبلاغ الممرض/الممرضة.", ur: "آپ کسی بھی وقت اپنی نرس کو بتا کر اس پروگرام سے دستبردار ہو سکتے ہیں۔" },
  "care.billing.status": { en: "Billing Status", ar: "حالة الفاتورة", ur: "بلنگ کی حیثیت" },
  "care.billing.pendingApproval": { en: "Awaiting Approval", ar: "بانتظار الموافقة", ur: "منظوری کا منتظر" },
  "care.billing.totalDue": { en: "Net Amount Due", ar: "المبلغ الصافي المستحق", ur: "کل واجب الادا رقم" },
  "care.billing.breakdown": { en: "Medical Services Breakdown", ar: "تفصيل الخدمات الطبية", ur: "طبی خدمات کی تفصیل" },
  "care.billing.subtotal": { en: "Hospital Charges", ar: "رسوم المستشفى", ur: "ہسپتال کے اخراجات" },
  "care.billing.vat": { en: "VAT (15%)", ar: "ضريبة القيمة المضافة (١٥%)", ur: "ویٹ (15%)" },
  "care.billing.totalInclVat": { en: "Total (incl. VAT)", ar: "الإجمالي (شامل الضريبة)", ur: "کل (بشمول ویٹ)" },
  "care.billing.insuranceCredit": { en: "Insurance Coverage Deduction", ar: "خصم التغطية التأمينية", ur: "انشورنس کوریج کٹوتی" },
  "care.billing.patientPayable": { en: "Amount Due", ar: "المبلغ المستحق", ur: "واجب الادا رقم" },
  "care.billing.viewDetailedInvoice": { en: "View Detailed Invoice", ar: "عرض الفاتورة التفصيلية", ur: "تفصیلی انوائس دیکھیں" },
  "care.billing.invoiceTitle": { en: "Hospital Service Invoice", ar: "فاتورة خدمات المستشفى", ur: "ہسپتال سروس انوائس" },
  "care.billing.payNow": { en: "Proceed to Payment", ar: "المتابعة لإتمام الدفع", ur: "ادائیگی کے لیے آگے بڑھیں" },
  "care.currency": { en: "SAR", ar: "﷼", ur: "SAR" },
  "bill.item.room": { en: "Premium Suite Room", ar: "غرفة تنويم متميزة", ur: "پریمیم سویٹ روم" },
  "bill.item.delivery": { en: "Standard Delivery Package", ar: "باقة الولادة القياسية", ur: "معیاری ڈیلیوری پیکیج" },
  "bill.item.labs": { en: "Post-Natal Lab Panel", ar: "تحاليل ما بعد الولادة", ur: "پوسٹ نیٹل لیب پینل" },
  "bill.item.pharmacy": { en: "In-Patient Medications", ar: "أدوية التنويم", ur: "ان پیشنٹ ادویات" },
  "bill.item.qty": { en: "Qty", ar: "العدد", ur: "تعداد" },

  /* ─── Baby Camera ─── */
  "care.baby.live": { en: "LIVE", ar: "مباشر", ur: "براہ راست" },
  "care.baby.nursery": { en: "Nursery — Camera 3", ar: "الحضانة — كاميرا ٣", ur: "نرسری — کیمرہ 3" },
  "care.baby.connected": { en: "Connected", ar: "متصل", ur: "منسلک" },
  "care.baby.expand": { en: "Expand view", ar: "توسيع العرض", ur: "ویو کو پھیلائیں" },
  "care.baby.tapToExit": { en: "Tap anywhere to exit fullscreen", ar: "اضغط في أي مكان للخروج", ur: "فل سکرین سے باہر نکلنے کے لیے کہیں بھی تھپتھپائیں" },

  /* ─── Settings Panel ─── */
  "settings.title": { en: "Settings", ar: "الإعدادات", ur: "ترتیبات" },
  "settings.brightness": { en: "Brightness", ar: "السطوع", ur: "چمک" },
  "settings.volume": { en: "Volume", ar: "الصوت", ur: "آواز" },
  "settings.wifi": { en: "Wi-Fi", ar: "واي فاي", ur: "وائی فائی" },
  "settings.bluetooth": { en: "Bluetooth", ar: "بلوتوث", ur: "بلوٹوتھ" },
  "settings.cast": { en: "Cast", ar: "عرض الشاشة", ur: "کاسٹ" },
  "settings.castScreen": { en: "Cast Screen", ar: "مشاركة الشاشة", ur: "کاسٹ سکرین" },
  "settings.dnd": { en: "DND", ar: "عدم الإزعاج", ur: "پریشان نہ کریں" },
  "settings.nightLight": { en: "Night Light", ar: "ضوء ليلي", ur: "نائٹ لائٹ" },
  "settings.darkMode": { en: "Dark Mode", ar: "الوضع الداكن", ur: "ڈارک موڈ" },
  "settings.language": { en: "Language", ar: "اللغة", ur: "زبان" },
  "settings.language.select": { en: "Select your preferred display language", ar: "اختر لغة العرض المفضلة", ur: "اپنی پسندیدہ زبان منتخب کریں" },
  "settings.disconnect": { en: "Disconnect", ar: "قطع الاتصال", ur: "منقطع کریں" },
  "settings.stopCasting": { en: "Stop Casting", ar: "إيقاف العرض", ur: "کاسٹنگ بند کریں" },
  "wifi.scanning": { en: "Scanning for networks...", ar: "جاري البحث عن شبكات...", ur: "نیٹ ورکس تلاش کر رہا ہے..." },
  "wifi.available": { en: "Available Networks", ar: "الشبكات المتاحة", ur: "دستیاب نیٹ ورکس" },
  "wifi.secured": { en: "Secured", ar: "مؤمنة", ur: "محفوظ" },
  "wifi.open": { en: "Open", ar: "مفتوحة", ur: "کھلا ہے" },
  "wifi.connected": { en: "Connected", ar: "متصل", ur: "منسلک" },
  "bt.searchDevices": { en: "Search Devices", ar: "البحث عن أجهزة", ur: "آلات تلاش کریں" },
  "bt.searching": { en: "Searching...", ar: "جاري البحث...", ur: "تلاش کر رہا ہے..." },
  "bt.paired": { en: "Paired Devices", ar: "الأجهزة المقترنة", ur: "جوڑا بنائے گئے آلات" },
  "bt.pairedStatus": { en: "Paired", ar: "مقترن", ur: "جوڑا بن گیا" },
  "bt.available": { en: "Available Devices", ar: "الأجهزة المتاحة", ur: "دستیاب آلات" },
  "cast.looking": { en: "Looking for devices...", ar: "جاري البحث عن أجهزة...", ur: "آلات تلاش کر رہا ہے..." },
  "cast.unavailable": { en: "Unavailable", ar: "غير متاح", ur: "دستیاب نہیں है" },
  /* ─── Care Team Only (formerly Admin) ─── */
  "settings.careTeam": { en: "Care Team", ar: "فريق الرعاية", ur: "کیئر ٹیم" },
  "settings.careTeam.subtitle": { en: "PIN required", ar: "رمز الدخول مطلوب", ur: "پن درکار ہے" },
  "settings.clearData": { en: "Clear Data", ar: "مسح البيانات", ur: "ڈیٹا صاف کریں" },
  "settings.clearData.signOut": { en: "Sign out of all apps", ar: "تسجيل الخروج من جميع التطبيقات", ur: "تمام ایپس سے سائن آؤٹ کریں" },
  "settings.clearData.history": { en: "Clear browsing history & cache", ar: "مسح سجل التصفح والتخزين المؤقت", ur: "براؤزنگ ہسٹری اور کیشے کو صاف کریں" },
  "settings.clearData.passwords": { en: "Remove saved passwords", ar: "إزالة كلمات المرور المحفوظة", ur: "محفوظ کردہ پاس ورڈز ہٹائیں" },
  "settings.clearData.lockedApps": { en: "App lock settings cleared", ar: "مسح إعدادات قفل التطبيقات", ur: "ایپ لاک سیٹنگز صاف" },
  "settings.clearData.preferences": { en: "Language & preferences reset", ar: "إعادة تعيين اللغة والتفضيلات", ur: "زبان اور ترجیحات ری سیٹ" },
  "settings.clearData.reset": { en: "Return to login screen", ar: "العودة إلى شاشة تسجيل الدخول", ur: "لاگ ان اسکرین پر واپس جائیں" },
  "settings.clearData.question": { en: "Are you sure you want to clear all data?", ar: "هل أنت متأكد من مسح جميع البيانات؟", ur: "کیا آپ واقعی تمام ڈیٹا صاف کرنا چاہتے ہیں؟" },
  "settings.clearData.desc": { en: "This action cannot be undone. It will prepare the terminal for the next patient.", ar: "لا يمكن التراجع عن هذا الإجراء. سيقوم بإعداد الشاشة للمريض التالي.", ur: "اس کارروائی کو واپس نہیں کیا جا سکتا۔ یہ اگلے مریض کے لیے ٹرمینل تیار کرے گا۔" },
  "settings.clearData.clearMyData.title": { en: "Clear My Data", ar: "مسح بياناتي", ur: "میرا ڈیٹا صاف کریں" },
  "settings.clearData.clearMyData.desc": { en: "This can't be undone. The screen is reset for the next patient.", ar: "لا يمكن التراجع عن ذلك. ستتم إعادة ضبط الشاشة للمريض التالي.", ur: "یہ واپس نہیں ہو سکتا۔ اسکرین اگلے مریض کے لیے دوبارہ ترتیب دی جاتی ہے۔" },
  "clearData.confirm.title": { en: "Clear My Data?", ar: "مسح بياناتي؟", ur: "میرا ڈیٹا صاف کریں؟" },
  "clearData.point.apps": { en: "Signs you out of all apps", ar: "تسجيل خروجك من جميع التطبيقات", ur: "تمام ایپس سے سائن آؤٹ" },
  "clearData.point.history": { en: "Clears your browsing history", ar: "مسح سجل التصفح", ur: "براؤزنگ ہسٹری صاف" },
  "clearData.point.passwords": { en: "Removes saved passwords", ar: "حذف كلمات المرور المحفوظة", ur: "محفوظ پاس ورڈز حذف" },
  "clearData.point.locks": { en: "Removes your app locks", ar: "إزالة أقفال التطبيقات", ur: "ایپ لاکس ختم" },
  "clearData.point.pin": { en: "Removes your PIN", ar: "حذف رمزك السري", ur: "آپ کا PIN حذف" },
  "clearData.point.language": { en: "Resets language and preferences", ar: "إعادة ضبط اللغة والتفضيلات", ur: "زبان اور ترجیحات ری سیٹ" },
  "clearData.point.login": { en: "Goes back to the login screen", ar: "العودة إلى شاشة تسجيل الدخول", ur: "لاگ اِن اسکرین پر واپسی" },
  "settings.clearData.clearEverything.title": { en: "Clear Everything", ar: "مسح كل شيء", ur: "سب کچھ صاف کریں" },
  "settings.clearData.clearEverything.desc": { en: "Resets the device fully to factory defaults. Wipes all preferences, language setup, and PIN, and signs out back to the sign-in screen.", ar: "إعادة ضبط الجهاز بالكامل إلى إعدادات المصنع. يمسح جميع التفضيلات وإعداد اللغة ورمز PIN، ويعود إلى شاشة تسجيل الدخول.", ur: "ڈیوائس کو فیکٹری ڈیفالٹس پر مکمل طور پر ری سیٹ کرتا ہے۔ تمام ترجیحات، زبان کے سیٹ اپ اور PIN کو صاف کرتا ہے، اور سائن آؤٹ کر کے سائن اِن اسکرین پر واپس لے جاتا ہے۔" },
  "settings.clearData.btn.clearEverything": { en: "Clear Everything", ar: "مسح كل شيء", ur: "سب کچھ صاف کریں" },
  "settings.clearData.btn.clearMyData": { en: "Clear My Data", ar: "مسح بياناتي", ur: "میرا ڈیٹا صاف کریں" },

  /* ─── App Lock Tutorial & Setup ─── */
  "appLock.tutorial.title": { en: "Keep an app private", ar: "حافظ على خصوصية التطبيقات", ur: "ایپ کو پرائیویٹ رکھیں" },
  "appLock.tutorial.body": { en: "Touch and hold any app for 1 second to lock it with your PIN.", ar: "اضغط مطولاً على أي تطبيق لمدة ثانية لقفله برمز PIN الخاص بك.", ur: "کسی بھی ایپ کو اپنے PIN سے لاک کرنے کے لیے اسے 1 سیکنڈ دبائے رکھیں۔" },
  "appLock.tutorial.pressAndHold": { en: "Press and hold", ar: "اضغط مطولاً", ur: "دبائے رکھیں" },
  "appLock.tutorial.notNow": { en: "Not now", ar: "ليس الآن", ur: "ابھی نہیں" },
  "appLock.tutorial.replay": { en: "Replay App Lock Tutorial", ar: "إعادة تشغيل دليل قفل التطبيقات", ur: "ایپ لاک ٹیوٹوریل دوباره چلائیں" },
  "appLock.tutorial.replayDesc": { en: "Show the long-press guide on your next app selection", ar: "عرض دليل الضغط المطوّل عند اختيار التطبيق التالي", ur: "اگلی ایپ کے انتخاب پر گائیڈ دکھائیں" },
  "appLock.tutorial.replayToast": { en: "App Lock tutorial will show on your next app selection.", ar: "سيظهر دليل قفل التطبيقات عند اختيار التطبيق التالي.", ur: "ایپ لاک ٹیوٹوریل اگلی ایپ پر نظر آئے گا۔" },
  "appLock.setup.title": { en: "Lock {name}?", ar: "قفل {name}؟", ur: "لاک کریں {name}؟" },
  "appLock.setup.desc": { en: "A PIN will be required whenever someone opens this app.", ar: "سيتطلب إدخال رمز PIN في كل مرة يتم فيها فتح هذا التطبيق.", ur: "جب بھی کوئی اس ایپ کو کھولے گا تو PIN درکار ہوگا۔" },
  "appLock.setup.confirm": { en: "Lock App", ar: "قفل التطبيق", ur: "ایپ لاک کریں" },
  "appLock.lockedSuccessSuffix": { en: "is now locked.", ar: "مغلق الآن.", ur: "اب لاک ہے۔" },
  "appLock.createPin.title": { en: "Create Privacy PIN", ar: "إنشاء رمز PIN الخصوصية", ur: "پرائیویسی PIN بنائیں" },
  "appLock.createPin.sub1": { en: "Set a 4-digit PIN to protect your locked apps", ar: "أنشئ رمز PIN مكون من 4 أرقام لحماية تطبيقك", ur: "اپنی ایپس کو لاک کرنے کے لیے 4 ہندسوں کا PIN درج کریں" },
  "appLock.createPin.confirmTitle": { en: "Confirm Privacy PIN", ar: "تأكيد رمز PIN الخصوصية", ur: "پرائیویسی PIN کی تصدیق کریں" },
  "appLock.createPin.sub2": { en: "Re-enter your 4-digit PIN to confirm", ar: "أعد إدخال رمز PIN المكون من 4 أرقام للتأكيد", ur: "تصدیق کے لیے اپنا 4 ہندسوں کا PIN دوبارہ درج کریں" },

  /* ─── Care Team Access Dialog ─── */
  "careteam.title": { en: "Care Team", ar: "فريق الرعاية", ur: "کیئر ٹیم" },
  "careteam.enterPin": { en: "Enter the 4-digit team PIN", ar: "أدخل رمز الفريق المكوّن من 4 أرقام", ur: "ٹیم کا 4 ہندسوں کا پن درج کریں" },
  "careteam.incorrect": { en: "Incorrect PIN. Please try again.", ar: "رمز خاطئ. يرجى المحاولة مرة أخرى.", ur: "غلط پن۔ دوبارہ کوشش کریں۔" },
  "careteam.nurseRole": { en: "Nurse Interface", ar: "واجهة التمريض", ur: "نرس انٹرفیس" },
  "careteam.doctorRole": { en: "Physician Interface", ar: "واجهة الطبيب", ur: "ڈاکٹر انٹرفیس" },
  "careteam.del": { en: "DEL", ar: "حذف", ur: "حذف" },
  "careteam.history": { en: "Clinical History", ar: "السجل السريري", ur: "طبی تاریخ" },
  "careteam.addRecord": { en: "Add New Observation", ar: "إضافة ملاحظة جديدة", ur: "نیا مشاہدہ شامل کریں" },
  "careteam.gotoEmr": { en: "go to hospital EMR", ar: "الذهاب إلى السجل الطبي الإلكتروني", ur: "ہسپتال کے ای ایم آر پر جائیں" },
  "patient.attached": { en: "Attached Documents", ar: "المستندات المرفقة", ur: "منسلک دستاویزات" },

  /* ─── Clinical Interface ─── */
  "clinical.patientInfo": { en: "Patient Information", ar: "معلومات المريض", ur: "مریض کی معلومات" },
  "clinical.vitals": { en: "Vital Signs", ar: "العلامات الحيوية", ur: "اہم علامات" },
  "clinical.painLevel": { en: "Pain Assessment", ar: "تقييم الألم", ur: "درد کا اندازہ" },
  "clinical.painReport": { en: "Pain Assessment", ar: "تقييم الألم", ur: "درد کی تشخیص" },
  "clinical.dailyNotes": { en: "Daily Progress Notes", ar: "ملاحظات التطور اليومية", ur: "روزانہ کی پیش رفت کے نوٹ" },
  "clinical.riskAssessment": { en: "Risk Assessment", ar: "تقييم المخاطر", ur: "خطرہ کا اندازہ" },
  "clinical.risks": { en: "Risk Assessment", ar: "تقييم المخاطر", ur: "خطرہ کا اندازہ" },
  "clinical.otherRisk": { en: "Other Risk Factors", ar: "عوامل خطر أخرى", ur: "دیگر خطرے کے عوامل" },
  "clinical.bp": { en: "Blood Pressure", ar: "ضغط الدم", ur: "بلڈ پریشر" },
  "clinical.hr": { en: "Heart Rate", ar: "نبض القلب", ur: "دل کی دھڑکن" },
  "clinical.temp": { en: "Temperature", ar: "الحرارة", ur: "درجہ حرارت" },
  "clinical.spo2": { en: "Oxygen Saturation", ar: "تشبع الأكسجين", ur: "آکسیجن کی سطح" },
  "clinical.reviewing": { en: "Observation Review", ar: "مراجعة الملحوظة", ur: "مشاہدہ کا جائزہ" },
  "clinical.noObs": { en: "No observations available.", ar: "لا توجد ملاحظات متاحة.", ur: "کوئی ملاحظات دستیاب نہیں ہیں۔" },
  "clinical.noDocNote": { en: "No physician note added yet.", ar: "لم تتم إضافة ملاحظة الطبيب بعد.", ur: "ابھی تک ڈاکٹر کا کوئی نوٹ شامل نہیں کیا گیا۔" },
  "clinical.noNotes": { en: "No clinical notes entered.", ar: "لا توجد ملاحظات سريرية.", ur: "کوئی کلینیکل نوٹ درج نہیں کیا گیا۔" },
  "clinical.noRisks": { en: "No active risk flags", ar: "لا توجد مخاطر نشطة", ur: "کوئی فعال خطرہ نہیں" },
  "clinical.otherRiskPlaceholder": { en: "Specify other risk factors...", ar: "حدد عوامل الخطر الأخرى...", ur: "دیگر خطرے کے عوامل بتائیں..." },
  "clinical.notesPlaceholder": { en: "Enter clinical observations...", ar: "أدخل الملاحظات السريرية...", ur: "طبی مشاہدات درج کریں..." },
  "clinical.save": { en: "Save Observation", ar: "حفظ الملاحظة", ur: "مشاہدہ محفوظ کریں" },
  "clinical.lastNurseNote": { en: "Last Nurse Entry", ar: "آخر إدخال للتمريض", ur: "آخری نرس اندراج" },
  "clinical.docNote": { en: "Physician Note", ar: "ملاحظة الطبيب", ur: "طبيب ملاحظة" },
  "clinical.previousDocNote": { en: "Previous Physician Note", ar: "ملاحظة الطبيب السابقة", ur: "ڈاکٹر کا پچھلا نوٹ" },
  "clinical.addDocNote": { en: "Add Physician Note", ar: "إضافة ملاحظة طبيب", ur: "ڈاکٹر کا نوٹ شامل کریں" },
  "clinical.fallRisk": { en: "Fall Risk", ar: "خطر السقوط", ur: "گرنے کا خطرہ" },
  "clinical.pressureUlcer": { en: "Pressure Ulcer Risk", ar: "خطر قرح الفراش", ur: "دباؤ کے زخم کا خطرہ" },
  "clinical.admitted": { en: "Admitted", ar: "تاريخ الدخول", ur: "داخلہ" },
  "clinical.room": { en: "Room", ar: "الغرفة", ur: "کمرہ" },
  "clinical.patient": { en: "Patient", ar: "المريض", ur: "مریض" },
  "clinical.mrn": { en: "MRN", ar: "رقم الملف", ur: "ایم آر این" },
  "clinical.addObs": { en: "Add New Observation", ar: "إضافة ملاحظة جديدة", ur: "نیا مشاہدہ شامل کریں" },
  "clinical.nurse.nura": { en: "Nura Al-Rashid", ar: "نورة الرشيد", ur: "نورہ الرشید" },
  "clinical.patient.sara": { en: "Sara Saleh", ar: "سارة صالح", ur: "سارہ صالح" },

  /* ─── Notifications Panel ─── */
  "notif.title": { en: "Notifications", ar: "الإشعارات", ur: "اطلاعات" },
  "notif.missed": { en: "Missed", ar: "فائت", ur: "چھوٹ گیا" },
  "notif.markAllRead": { en: "Mark all as read", ar: "تحديد الكل كمقروء", ur: "تمام کو پڑھا ہوا قرار دیں" },
  "notif.clearAll": { en: "Clear all", ar: "مسح الكل", ur: "تمام مٹائیں" },
  "notif.swipeHint": { en: "Swipe left to dismiss", ar: "اسحب لليمين للحذف", ur: "مٹانے کے لیے بائیں جانب سوائپ کریں" },
  "notif.allCaughtUp": { en: "All caught up!", ar: "لا توجد إشعارات جديدة!", ur: "سب مکمل ہو گیا!" },
  "notif.noNew": { en: "No new notifications at the moment.", ar: "لا توجد إشعارات في الوقت الحالي.", ur: "اس وقت کوئی نئی اطلاع نہیں ہے۔" },

  /* ─── Notification Items ─── */
  "notif.ctaSurvey": { en: "Hospital Feedback Survey", ar: "استطلاع الرأي للمستشفى", ur: "ہسپتال کا سروے" },
  "notif.ctaPdf": { en: "Patient Guide Guidebook", ar: "دليل إرشادات المريض", ur: "مریض کی گائیڈ بک" },
  "notif.ctaAd": { en: "Hospital Announcement", ar: "إعلان من المستشفى", ur: "ہسپتال کا اعلان" },
  "ad.burjeel.1": { en: "Nutrition care, made for you", ar: "رعاية غذائية تناسبك", ur: "آپ کے لیے غذائی نگہداشت" },
  "ad.burjeel.2": { en: "Make time for your health", ar: "خصص وقتاً لصحتك", ur: "اپنی صحت کے لیے وقت نکالیں" },
  "ad.dsfh.1": { en: "Expert care at home", ar: "رعاية متخصصة في راحة منزلك", ur: "گھر پر ماہرانہ نگہداشت" },
  "ad.dsfh.2": { en: "Care that grows with your child", ar: "رعاية تواكب نمو طفلك", ur: "آپ کے بچے کے ساتھ بڑھتی نگہداشت" },
  "notif.ctaImage": { en: "Daily Healthy Diet Chart", ar: "مخطط النظام الغذائي الصحي اليومي", ur: "روزمرہ کی خوراک کا چارٹ" },
  "notif.ctaVideo": { en: "CareInn Presentation Video", ar: "فيديو تعريفي لكيرإن", ur: "کیر ان تعریفی ویڈیو" },
  "notif.ctaUrl": { en: "Hospital Medical Portal", ar: "بوابة المريض الطبية", ur: "مریض کا پورٹل" },
  "notif.labsReady": { en: "Lab results are ready", ar: "نتائج المختبر جاهزة", ur: "لیب کے نتائج تیار ہیں" },
  "notif.surveyRequest": { en: "We value your feedback", ar: "نحن نقدر ملاحظاتك", ur: "ہم آپ کی رائے کی قدر کرتے ہیں" },
  "notif.mriReady": { en: "MRI results ready for review", ar: "نتائج الرنين المغناطيسي جاهزة للمراجعة", ur: "ایم آر آئی کے نتائج معائنے کے لیے تیار ہیں" },
  "notif.hygieneScheduled": { en: "Room hygiene check scheduled", ar: "موعد فحص نظافة الغرفة", ur: "کمرے کی صفائی کا وقت مقرر ہے" },
  "notif.doctorVisit": { en: "Dr. Al-Ghamdi visit at 3 PM", ar: "زيارة د. الغامدي الساعة 3 م", ur: "ڈاکٹر الغامدی کی آمد 3 بجے" },
  "notif.lunchMenu": { en: "Lunch menu available", ar: "قائمة الغداء متاحة", ur: "دوپہر کے کھانے کا مینو دستیاب ہے" },
  "notif.fileDownloaded": { en: "1 file downloaded", ar: "تم تحميل ملف واحد", ur: "1 فائل ڈاؤن لوڈ ہو گئی" },

  /* ─── Survey ─── */
  "survey.title": { en: "Patient Experience Survey", ar: "استبيان تجربة المريض", ur: "مریض کا تجرباتی سروے" },
  "survey.intro": { en: "We'd love to hear from you", ar: "يسعدنا سماع رأيك", ur: "ہم آپ کی رائے سننا چاہیں گے" },
  "survey.introDesc": { en: "7 quick questions, about 1 minute. Your answers help us care for you better.", ar: "سبعة أسئلة سريعة تستغرق دقيقة تقريبًا. إجاباتك تساعدنا على رعايتك بشكل أفضل.", ur: "سات مختصر سوالات، تقریباً ایک منٹ۔ آپ کے جوابات ہمیں آپ کی بہتر دیکھ بھال میں مدد دیتے ہیں۔" },
  "survey.start": { en: "Start Survey", ar: "ابدأ الاستبيان", ur: "سروے شروع کریں" },
  "survey.next": { en: "Next", ar: "التالي", ur: "اگلا" },
  "survey.previous": { en: "Previous", ar: "السابق", ur: "پچھلا" },
  "survey.submit": { en: "Submit", ar: "إرسال", ur: "جمع کرائیں" },
  "survey.thankYou": { en: "Thank You!", ar: "شكراً لك!", ur: "شکریہ!" },
  "survey.thankYouDesc": { en: "Your feedback has been recorded.", ar: "تم تسجيل ملاحظاتك.", ur: "آپ کی رائے درج کر لی گئی ہے۔" },
  "survey.close": { en: "Close", ar: "إغلاق", ur: "بند کریں" },
  "survey.q1": { en: "How satisfied are you with the overall quality of care you received?", ar: "ما مدى رضاك عن جودة الرعاية التي تلقيتها؟", ur: "آپ کو ملنے والی دیکھ بھال کے مجموعی معیار سے آپ کتنے مطمئن ہیں؟" },
  "survey.q2": { en: "How would you rate the responsiveness of our nursing staff?", ar: "كيف تقيّم سرعة استجابة طاقم التمريض؟", ur: "آپ ہمارے نرسنگ اسٹاف کی مستعدی کو کیا درجہ دیں گے؟" },
  "survey.q3": { en: "The cleanliness of my room was maintained to a high standard.", ar: "تم الحفاظ على نظافة غرفتي بمستوى عالٍ.", ur: "میرے کمرے کی صفائی کا معیار اعلیٰ رکھا گیا تھا۔" },
  "survey.q4": { en: "How would you rate the quality of food and meals provided?", ar: "كيف تقيّم جودة الطعام والوجبات المقدمة؟", ur: "آپ فراہم کردہ کھانے اور پکوان کے معیار کو کیا درجہ دیں گے؟" },
  "survey.q5": { en: "The medical staff communicated clearly about my treatment and medications.", ar: "تواصل الطاقم الطبي بوضوح حول علاجي وأدويتي.", ur: "طبی عملے نے میرے علاج اور ادویات کے بارے میں واضح طور پر بات کی۔" },
  "survey.q6": { en: "How satisfied were you with the pain management during your stay?", ar: "ما مدى رضاك عن إدارة الألم أثناء إقامتك؟", ur: "آپ قیام کے دوران درد پر قابو پانے کے انتظامات سے کتنے مطمئن تھے؟" },
  "survey.q7": { en: "Overall, how was your experience with us?", ar: "بشكل عام، كيف كانت تجربتك معنا؟", ur: "مجموعی طور پر، ہمارے ساتھ آپ کا تجربہ کیسا رہا؟" },
  /* Burjeel: same survey, questions about the bedside screen itself */
  "survey.screen.q1": { en: "How satisfied are you with this bedside screen overall?", ar: "ما مدى رضاك عن شاشة السرير هذه بشكل عام؟", ur: "آپ مجموعی طور پر اس بیڈ سائیڈ اسکرین سے کتنے مطمئن ہیں؟" },
  "survey.screen.q2": { en: "How would you rate how easy the screen is to use?", ar: "كيف تقيّم سهولة استخدام الشاشة؟", ur: "آپ اسکرین کے استعمال میں آسانی کو کیا درجہ دیں گے؟" },
  "survey.screen.q3": { en: "I could easily find what I needed on the screen.", ar: "تمكنت من العثور على ما أحتاجه على الشاشة بسهولة.", ur: "مجھے اسکرین پر اپنی ضرورت کی چیز آسانی سے مل گئی۔" },
  "survey.screen.q4": { en: "How would you rate the entertainment on the screen (TV, games, apps)?", ar: "كيف تقيّم الترفيه على الشاشة (التلفاز، الألعاب، التطبيقات)؟", ur: "آپ اسکرین پر تفریح (ٹی وی، گیمز، ایپس) کو کیا درجہ دیں گے؟" },
  "survey.screen.q5": { en: "Ordering meals and requesting services from the screen was convenient.", ar: "كان طلب الوجبات والخدمات من الشاشة مريحًا.", ur: "اسکرین سے کھانا منگوانا اور خدمات کی درخواست کرنا آسان تھا۔" },
  "survey.screen.q6": { en: "How satisfied are you with the information the screen shows about your care?", ar: "ما مدى رضاك عن المعلومات التي تعرضها الشاشة حول رعايتك؟", ur: "اسکرین پر آپ کی دیکھ بھال کے بارے میں دکھائی گئی معلومات سے آپ کتنے مطمئن ہیں؟" },
  "survey.screen.q7": { en: "Overall, how did the bedside screen make your stay feel?", ar: "بشكل عام، كيف جعلت شاشة السرير إقامتك؟", ur: "مجموعی طور پر، بیڈ سائیڈ اسکرین نے آپ کے قیام کو کیسا بنایا؟" },
  "survey.screen.introDesc": { en: "Tell us how this bedside screen works for you. 7 quick questions, about 1 minute.", ar: "أخبرنا كيف تجد شاشة السرير هذه. سبعة أسئلة سريعة تستغرق دقيقة تقريبًا.", ur: "ہمیں بتائیں یہ بیڈ سائیڈ اسکرین آپ کے لیے کیسی ہے۔ سات مختصر سوالات، تقریباً ایک منٹ۔" },
  "feedback.screenSurveyDesc": { en: "About this screen · 1 min", ar: "عن هذه الشاشة · دقيقة واحدة", ur: "اس اسکرین کے بارے میں · 1 منٹ" },
  /* Survey options */
  "survey.opt.extremelyDissatisfied": { en: "Extremely Dissatisfied", ar: "غير راضٍ تماماً", ur: "بہت زیادہ غیر مطمئن" },
  "survey.opt.dissatisfied": { en: "Dissatisfied", ar: "غير راضٍ", ur: "غیر مطمئن" },
  "survey.opt.neutral": { en: "Neutral", ar: "محايد", ur: "غیر جانبدار" },
  "survey.opt.satisfied": { en: "Satisfied", ar: "راضٍ", ur: "مطمئن" },
  "survey.opt.extremelySatisfied": { en: "Extremely Satisfied", ar: "راضٍ تماماً", ur: "بہت زیادہ مطمئن" },
  "survey.opt.veryPoor": { en: "Very Poor", ar: "ضعيف جداً", ur: "بہت خراب" },
  "survey.opt.poor": { en: "Poor", ar: "ضعيف", ur: "خراب" },
  "survey.opt.average": { en: "Average", ar: "متوسط", ur: "اوسط" },
  "survey.opt.good": { en: "Good", ar: "جيد", ur: "اچھا" },
  "survey.opt.excellent": { en: "Excellent", ar: "ممتاز", ur: "بہت عمدہ" },
  "survey.opt.stronglyDisagree": { en: "Strongly Disagree", ar: "أعارض بشدة", ur: "سختی سے اختلاف" },
  "survey.opt.disagree": { en: "Disagree", ar: "أعارض", ur: "اختلاف" },
  "survey.opt.agree": { en: "Agree", ar: "أوافق", ur: "اتفاق" },
  "survey.opt.stronglyAgree": { en: "Strongly Agree", ar: "أوافق بشدة", ur: "سختی سے اتفاق" },
  "survey.additionalFeedback": { en: "Any additional feedback?", ar: "هل لديك ملاحظات إضافية؟", ur: "کوئی مزید رائے؟" },
  "survey.optional": { en: "Optional", ar: "اختياري", ur: "اختیاری" },
  "survey.clearText": { en: "Clear", ar: "مسح", ur: "صاف کریں" },
  "survey.feedbackPlaceholder": { en: "Share your thoughts...", ar: "شاركنا أفكارك...", ur: "خیالات شیئر کریں..." },
  "survey.questionOf": { en: "Question {0} of {1}", ar: "السؤال {0} من {1}", ur: "سوال {0} از {1}" },
  /* ─── Feedback Hub ─── */
  "feedback.quickSurvey": { en: "Quick Survey", ar: "استبيان سريع", ur: "فوری سروے" },
  "feedback.quickSurveyDesc": { en: "Rate your experience in minutes", ar: "قيّم تجربتك في دقائق", ur: "چند منٹوں میں اپنے تجربے کی درجہ بندی کریں" },
  "feedback.raiseConcern": { en: "Raise a Concern", ar: "تقديم شكوى", ur: "شکایت درج کریں" },
  "feedback.raiseConcernDesc": { en: "We'll route this to the right team", ar: "سيتم توجيهها للقسم المختص", ur: "ہم اسے صحیح ٹیم کو بھیجیں گے" },
  "feedback.sendAppreciation": { en: "Send Appreciation", ar: "شكر وتقدير", ur: "تعریف بھیجیں" },
  "feedback.sendAppreciationDesc": { en: "We'll share this with the team", ar: "سيتم مشاركة رسالتك مع الفريق", ur: "ہم اسے ٹیم کے ساتھ شیئر کریں گے" },
  "feedback.suggestionsComplaints": { en: "Suggestions & Complaints", ar: "الاقتراحات والشكاوى", ur: "تجاویز اور شکایات" },
  "feedback.suggestionsComplaintsDesc": { en: "Submit a suggestion or complaint", ar: "قدّم اقتراحاً أو شكوى", ur: "تجویز یا شکایت درج کریں" },
  "feedback.rateUs": { en: "Rate Us", ar: "قيّمنا", ur: "ہمیں ریٹ کریں" },
  "feedback.rateUsDesc": { en: "On Google Maps · Scan QR", ar: "على خرائط جوجل · امسح الرمز", ur: "گوگل میپس پر · QR اسکین کریں" },
  "feedback.patientForm": { en: "Patient Form", ar: "استبيان المرضى", ur: "مریض فارم" },
  "feedback.patientFormDesc": { en: "Feedback & ideas · Scan QR", ar: "ملاحظات واقتراحات · امسح الرمز", ur: "رائے اور تجاویز · QR اسکین کریں" },
  "feedback.closePoster": { en: "Close", ar: "إغلاق", ur: "بند کریں" },
"food.card.submitBefore": { en: "Submit before {0}", ar: "أرسل طلبك قبل {0}", ur: "اپنا آرڈر {0} سے پہلے جمع کریں" },
"food.card.submittedAt": { en: "Your order was submitted at {0}", ar: "طلبك أُرسل الساعة {0}", ur: "آپ کا آرڈر {0} پر جمع کرایا گیا" },
"food.card.viewMenu": { en: "View menu", ar: "عرض القائمة", ur: "مینو دیکھیں" },
  "food.notice.closed": {
    en: "Ordering for {0} has closed — a standard meal is already set aside for you.",
    ar: "أُغلق باب الطلب ليوم {0} — وقد جُهّزت لك وجبة قياسية.",
    ur: "{0} کے لیے آرڈر بند ہو چکا ہے — آپ کے لیے ایک معیاری کھانا پہلے سے مختص ہے۔",
  },
  "food.notice.openUntil": {
    en: "{0}'s menu is open — take your time, and send your order by {1}.",
    ar: "قائمة يوم {0} مفتوحة الآن — خذ وقتك، وأرسل طلبك قبل الساعة {1}.",
    ur: "{0} کا مینو کھلا ہے — اطمینان سے چنیے، اور {1} بجے تک اپنا آرڈر بھیج دیجیے۔",
  },
  "food.notice.opensToday": {
    en: "Take a look at what's on for {0} — you'll be able to order from {1} today.",
    ar: "تصفّح قائمة يوم {0} — يمكنك الطلب اليوم اعتبارًا من الساعة {1}.",
    ur: "{0} کا مینو دیکھ لیجیے — آپ آج {1} بجے سے آرڈر کر سکیں گے۔",
  },
  "food.notice.ordered": {
    en: "You're all set for {0} — the kitchen has your order and it's locked in.",
    ar: "كل شيء جاهز ليوم {0} — طلبك وصل إلى المطبخ وأصبح نهائيًا.",
    ur: "{0} کے لیے سب طے ہے — آپ کا آرڈر کچن تک پہنچ چکا ہے اور اب حتمی ہے۔",
  },
  "food.notice.partlyOrdered": {
    en: "Part of your {0} order is already in — the rest stays open until {1}.",
    ar: "جزء من طلبك ليوم {0} وصل إلى المطبخ — والباقي مفتوح حتى الساعة {1}.",
    ur: "{0} کے آپ کے آرڈر کا کچھ حصہ پہنچ چکا ہے — باقی {1} بجے تک کھلا ہے۔",
  },
  "food.notice.previewDay": {
    en: "Take a look at what's on for {0} — you'll be able to order from {2} on {1}.",
    ar: "تصفّح قائمة يوم {0} — يمكنك الطلب اعتبارًا من الساعة {2} يوم {1}.",
    ur: "{0} کا مینو دیکھ لیجیے — آپ {1} کو {2} بجے سے آرڈر کر سکیں گے۔",
  },
  "food.submitConfirm.cancel": {
    en: "Review selection",
    ar: "مراجعة الاختيار",
    ur: "انتخاب پر نظرثانی کریں",
  },
  "food.submitConfirm.confirm": {
    en: "Place final order",
    ar: "إرسال الطلب نهائيًا",
    ur: "حتمی آرڈر دیں",
  },
  "food.submitConfirm.message": {
    en: "Please review your selection. Once placed, this order is final and cannot be changed.",
    ar: "يرجى مراجعة اختيارك. بعد الإرسال يصبح هذا الطلب نهائيًا ولا يمكن تغييره.",
    ur: "براہ کرم اپنے انتخاب پر نظرثانی کریں۔ ایک بار دینے کے بعد یہ آرڈر حتمی ہوگا اور اسے تبدیل نہیں کیا جا سکے گا۔",
  },
  "food.submitConfirm.title": {
    en: "Place this order?",
    ar: "تأكيد إرسال الطلب؟",
    ur: "یہ آرڈر دینا ہے؟",
  },
  "feedback.back": { en: "Back", ar: "رجوع", ur: "واپس" },
  /* ─── Concern Path ─── */
  "concern.title": { en: "Raise a concern", ar: "تقديم شكوى", ur: "شکایت درج کریں" },
  "concern.subtitle": { en: "We'll route this to the right team", ar: "سيتم توجيهها للقسم المختص", ur: "ہم اسے صحیح ٹیم کو بھیجیں گے" },
  "concern.areaQuestion": { en: "What area does this relate to?", ar: "أي مجال يتعلق به الموضوع؟", ur: "یہ کس شعبے سے متعلق ہے؟" },
  "concern.area.nursing": { en: "Nursing care", ar: "الرعاية التمريضية", ur: "نرسنگ کیئر" },
  "concern.area.food": { en: "Food service", ar: "خدمة الطعام", ur: "فوڈ سروس" },
  "concern.area.room": { en: "Room & cleaning", ar: "الغرفة والنظافة", ur: "کمرا اور صفائی" },
  "concern.area.medical": { en: "Medical staff", ar: "الكادر الطبي", ur: "طبی عملہ" },
  "concern.area.wait": { en: "Wait time", ar: "وقت الانتظار", ur: "انتظار کا وقت" },
  "concern.area.other": { en: "Other", ar: "أخرى", ur: "دیگر" },
  "concern.tellUs": { en: "Tell us what happened", ar: "اكتب ما حدث", ur: "ہمیں بتائیں کیا ہوا" },
  "concern.placeholder": { en: "Type here...", ar: "اكتب هنا...", ur: "یہاں لکھیں..." },
  "dictate.speak": { en: "Tap to speak", ar: "اضغط للتحدث", ur: "بولنے کے لیے ٹیپ کریں" },
  "dictate.listening": { en: "Listening… tap to stop", ar: "جارٍ الاستماع… اضغط للإيقاف", ur: "سن رہے ہیں… روکنے کے لیے ٹیپ کریں" },
  "dictate.noSound": { en: "We can't hear you. Check the microphone and speak closer.", ar: "لا نسمع صوتك. تأكد من الميكروفون وتحدّث بقرب أكثر.", ur: "آپ کی آواز نہیں آ رہی۔ مائیکروفون چیک کریں اور قریب سے بولیں۔" },
  "concern.received": { en: "We received your concern", ar: "تم استلام شكواك", ur: "ہمیں آپ کی شکایت موصول ہوئی" },
  "concern.receivedDesc": { en: "A dedicated team member will review your message and contact you as soon as possible.", ar: "سيقوم الفريق المختص بمراجعة رسالتك والتواصل معك في أقرب وقت ممكن.", ur: "ایک مخصوص ٹیم ممبر آپ کے پیغام کا جائزہ لے کر جلد از جلد آپ سے رابطہ کرے گا۔" },
  "concern.refNumber": { en: "Reference number", ar: "الرقم المرجعي", ur: "حوالہ نمبر" },
  /* ─── Appreciation Path ─── */
  "appreciation.title": { en: "Send appreciation", ar: "شكر وتقدير", ur: "تعریف بھیجیں" },
  "appreciation.subtitle": { en: "We'll share this with the team", ar: "سيتم مشاركة رسالتك مع الفريق", ur: "ہم اسے ٹیم کے ساتھ شیئر کریں گے" },
  "appreciation.whoQuestion": { en: "Who would you like to thank?", ar: "مين تحب تشكر؟", ur: "آپ کس کا شکریہ ادا کرنا چاہتے ہیں؟" },
  "appreciation.who.specific": { en: "A specific person", ar: "شخص معين", ur: "ایک مخصوص فرد" },
  "appreciation.who.nursing": { en: "Nursing team", ar: "فريق التمريض", ur: "نرسنگ ٹیم" },
  "appreciation.who.doctor": { en: "My doctor", ar: "الطبيب المعالج", ur: "میرا ڈاکٹر" },
  "appreciation.who.hospital": { en: "The whole hospital", ar: "المستشفى كله", ur: "پورا ہسپتال" },
  "appreciation.yourMessage": { en: "Your message", ar: "رسالتك", ur: "آپ کا پیغام" },
  "appreciation.placeholder": { en: "Share what made your stay better...", ar: "شاركنا وش اللي حسّن تجربتك...", ur: "بتائیں کس چیز نے آپ کا قیام بہتر بنایا..." },
  "appreciation.send": { en: "Send", ar: "إرسال", ur: "بھیجیں" },
  "appreciation.delivered": { en: "Your message has been delivered", ar: "تم إيصال رسالتك", ur: "آپ کا پیغام پہنچا دیا گیا" },
  "appreciation.deliveredDesc": { en: "Kind words make a real difference. Your appreciation will be shared with the team shortly.", ar: "الكلمات الطيبة تصنع فرقاً حقيقياً. سيتم مشاركة شكرك مع الفريق قريباً.", ur: "مہربان الفاظ واقعی فرق ڈالتے ہیں۔ آپ کی تعریف جلد ہی ٹیم کے ساتھ شیئر کی جائے گی۔" },
  "appreciation.sendAnother": { en: "Send another", ar: "إرسال شكر آخر", ur: "مزید بھیجیں" },

  /* ─── About Us ─── */
  "about.title": { en: "About Us", ar: "عن المستشفى", ur: "ہمارے بارے میں" },
  "about.aboutDallah": { en: "About Dallah", ar: "عن دله", ur: "دلہ کے بارے میں" },
  "about.ourHospital": { en: "Our Hospital", ar: "المستشفى", ur: "ہمارا ہسپتال" },
  "about.dna": { en: "{0} DNA", ar: "{0} DNA", ur: "{0} ڈی این اے" },
  "about.dallahDna": { en: "Dallah DNA", ar: "دله DNA", ur: "دلہ ڈی این اے" },
  "about.caremedInBrief": { en: "CareMed InBrief", ar: "نبذة عن رعاية الطبية", ur: "کیئر میڈ مختصر طور پر" },
  "about.numbers": { en: "{0} In Numbers", ar: "{0} في أرقام", ur: "{0} اعداد و شمار میں" },
  "about.imcHistory": { en: "IMC History", ar: "تاريخ المركز الطبي الدولي", ur: "آئی ایم سی کی تاریخ" },
  "about.services": { en: "Services", ar: "الخدمات", ur: "خدمات" },
  "about.accreditations": { en: "Accreditations", ar: "الاعتمادات", ur: "اعتمادات" },
  "about.awards": { en: "Awards", ar: "الجوائز", ur: "ایوارڈز" },
  "about.digital": { en: "Digital Services", ar: "الخدمات الرقمية", ur: "ڈیجیٹل خدمات" },
  "about.participations": { en: "Participations", ar: "المشاركات", ur: "شراکتیں" },
  "about.certifications": { en: "Certifications", ar: "الشهادات", ur: "سرٹیفیکیشنز" },
  "about.clients": { en: "Clients", ar: "العملاء", ur: "کلائنٹس" },
  "about.patientRights": { en: "Patient Rights", ar: "حقوق المريض", ur: "مریض کے حقوق" },
  "about.patientResponsibilities": { en: "Patient Responsibilities", ar: "واجبات المريض", ur: "مریض کی ذمہ داریاں" },
  "about.watchVideo": { en: "Watch Our Hospital Video", ar: "شاهد فيديو المستشفى", ur: "ہمارے ہسپتال کی ویڈیو دیکھیں" },
  "about.video": { en: "Video", ar: "فيديو", ur: "ویڈیو" },
  "about.achievements": { en: "Achievements", ar: "الإنجازات والجوائز", ur: "کامیابیاں" },
  "about.dsfh.achievement1.title": { en: "World's Top 250 Hospitals", ar: "ضمن أفضل 250 مستشفى عالمياً", ur: "دنیا کے ٹاپ 250 ہسپتالوں میں شامل" },
  "about.dsfh.achievement1.desc": { en: "Dr. Soliman Fakeeh Hospital Jeddah is the first private hospital in Saudi Arabia to be included in Newsweek's World's Top 250 Hospitals list for 2026.", ar: "تصدر مستشفى الدكتور سليمان فقيه بجدة كأول مستشفى خاص في المملكة ينضم لقائمة نيوزويك لأفضل 250 مستشفى في العالم لعام 2026.", ur: "جدہ میں ڈاکٹر سلیمان فقیہ ہسپتال سعودی عرب کا پہلا نجی ہسپتال ہے جسے 2026 کے لیے نیوز ویک کے دنیا کے ٹاپ 250 ہسپتالوں کی فہرست میں شامل کیا گیا ہے۔" },
  "about.dsfh.achievement2.title": { en: "Best Private Hospital in SA", ar: "أفضل مستشفى خاص في المملكة", ur: "سعودی عرب کا بہترین نجی ہسپتال" },
  "about.dsfh.achievement2.desc": { en: "Ranked as the #1 Private Hospital in Saudi Arabia for the 5th consecutive year, ensuring unparalleled quality of care.", ar: "حصل المستشفى على المركز الأول كأفضل مستشفى خاص في المملكة العربية السعودية للسنة الخامسة على التوالي.", ur: "مسلسل پانچویں سال سعودی عرب میں نمبر 1 نجی ہسپتال کے طور پر درجہ بندی کی گئی، جو دیکھ بھال کے بے مثال معیار کو یقینی بناتی ہے۔" },
  "about.dsfh.achievement3.title": { en: "World's Best Smart Hospitals", ar: "أفضل المستشفيات الذكية عالمياً", ur: "دنیا کے بہترین سمارٹ ہسپتال" },
  "about.dsfh.achievement3.desc": { en: "Recognized among Newsweek's World's Best Smart Hospitals 2026 for leadership in digital health and AI-powered care.", ar: "تم اختياره ضمن قائمة نيوزويك لأفضل المستشفيات الذكية في العالم لعام 2026 لريادته في الصحة الرقمية والذكاء الاصطناعي.", ur: "ڈیجیٹل صحت اور AI سے چلنے والی دیکھ بھال میں قیادت کے لیے نیوز ویک کے 2026 کے دنیا کے بہترین سمارٹ ہسپتالوں میں تسلیم کیا گیا۔" },
  "about.dsfh.achievement4.title": { en: "Specialty Leadership", ar: "الريادة في التخصصات الطبية", ur: "طبی خصوصیات میں قیادت" },
  "about.dsfh.achievement4.desc": { en: "Ranked #1 among private hospitals in Neurology, Pediatrics, Orthopedics, and Oncology in the Middle East.", ar: "تصدر المستشفى كأفضل مستشفى خاص في الشرق الأوسط في تخصصات الأعصاب، الأطفال، العظام، وعلم الأورام.", ur: "مشرق وسطیٰ میں نیورولوجی، اطفال، آرتھوپیڈکس اور آنکولوجی میں نجی ہسپتالوں میں نمبر 1 قرار پایا۔" },

  /* ─── App Launcher ─── */
  "launcher.media": { en: "Media", ar: "الوسائط", ur: "میڈیا" },
  "launcher.reading": { en: "Reading", ar: "القراءة", ur: "مطالعہ" },
  "launcher.social": { en: "Social", ar: "التواصل الاجتماعي", ur: "سماجی" },
  "launcher.games": { en: "Games", ar: "الألعاب", ur: "کھیل" },
  "launcher.meeting": { en: "Meeting", ar: "الاجتماعات", ur: "ملاقات" },
  "launcher.internet": { en: "Internet", ar: "الإنترنت", ur: "انٹرنیٹ" },
  "launcher.tools": { en: "Tools", ar: "الأدوات", ur: "اوزار" },
  "launcher.education": { en: "Education", ar: "تثقيف المرضى", ur: "تعلیم" },
  "launcher.launching": { en: "Launching {0}...", ar: "جارٍ تشغيل {0}...", ur: "{0} شروع ہو رہا ہے..." },
  "launcher.invalidUrl": { en: "Please enter a valid URL", ar: "يرجى إدخال عنوان URL صحيح", ur: "براہ کرم ایک درست URL درج کریں" },
  "launcher.urlPlaceholder": { en: "Enter website address (e.g. www.google.com)", ar: "أدخل عنوان الموقع (مثلاً www.google.com)", ur: "ویب سائٹ کا پتہ درج کریں" },

  /* ─── Room Info ─── */
  "room.info": { en: "Room 412", ar: "غرفة ٤١٢", ur: "کمرہ 412" },
  "room.bedA": { en: "Bed A", ar: "سرير أ", ur: "بستر A" },

  /* ─── App Tour ─── */
  "tour.welcome": { en: "Welcome to your room!", ar: "!مرحباً بك في غرفتك", ur: "آپ کے کمرے میں خوش آمدید!" },
  "tour.skip": { en: "Skip Tour", ar: "تخطي الجولة", ur: "ٹور چھوڑیں" },
  "tour.next": { en: "Next", ar: "التالي", ur: "اگلا" },
  "tour.finish": { en: "Finish", ar: "إنهاء", ur: "ختم کریں" },
  "tour.of": { en: "of", ar: "من", ur: "میں سے" },
  "tour.back": { en: "Back", ar: "رجوع", ur: "واپس" },
  "tour.startTour": { en: "Start Tour", ar: "ابدأ الجولة", ur: "ٹور شروع کریں" },
  "tour.finishTour": { en: "Finish Tour", ar: "إنهاء الجولة", ur: "ٹور ختم کریں" },
  "tour.skipTour": { en: "Skip tour", ar: "تخطي الجولة", ur: "ٹور چھوڑیں" },
  "tour.step.welcome.title": { en: "Welcome to Your Bedside Companion", ar: "مرحباً بك في شاشة السرير الذكية", ur: "آپ کے بیڈ سائیڈ ساتھی میں خوش آمدید" },
  "tour.step.welcome.body": { en: "This short guide shows you the main parts of your in-room screen — from entertainment to hospital services.", ar: "يعرّفك هذا الدليل القصير بأهم أجزاء شاشتك في الغرفة — من الترفيه إلى خدمات المستشفى.", ur: "یہ مختصر گائیڈ آپ کو کمرے کی اسکرین کے اہم حصے دکھاتی ہے — تفریح سے لے کر ہسپتال کی خدمات تک۔" },
  "tour.step.welcome.detail": { en: "Tap \"Start Tour\" to begin, or \"Skip tour\" anytime.", ar: "اضغط \"ابدأ الجولة\" للبدء، أو \"تخطي الجولة\" في أي وقت.", ur: "شروع کرنے کے لیے \"ٹور شروع کریں\" پر ٹیپ کریں، یا کسی بھی وقت \"ٹور چھوڑیں\"۔" },
  "tour.step.prayer.title": { en: "Prayer Times", ar: "أوقات الصلاة", ur: "نماز کے اوقات" },
  "tour.step.prayer.body": { en: "All five daily prayer times at a glance. The next upcoming prayer is highlighted so you never miss a salah.", ar: "أوقات الصلوات الخمس في لمحة. يتم تمييز الصلاة القادمة حتى لا تفوتك.", ur: "پانچوں وقت کی نماز کے اوقات ایک نظر میں۔ اگلی نماز کو نمایاں کیا گیا ہے تاکہ آپ کی کوئی نماز چھوٹ نہ جائے۔" },
  "tour.step.prayer.detail": { en: "You can turn the azan sound on or off from the prayer notice or in Settings.", ar: "يمكنك تشغيل صوت الأذان أو إيقافه من تنبيه الصلاة أو من الإعدادات.", ur: "آپ اذان کی آواز نماز کے نوٹس یا سیٹنگز سے آن یا آف کر سکتے ہیں۔" },
  "tour.step.controls.title": { en: "Status Bar & Quick Controls", ar: "شريط الحالة والتحكم السريع", ur: "اسٹیٹس بار اور کوئیک کنٹرولز" },
  "tour.step.controls.body": { en: "The time and date, the weather, language, light or dark mode, notifications and settings — all one tap away.", ar: "الوقت والتاريخ، الطقس، اللغة، الوضع الفاتح أو الداكن، الإشعارات والإعدادات — كلها بضغطة واحدة.", ur: "وقت اور تاریخ، موسم، زبان، لائٹ یا ڈارک موڈ، نوٹیفیکیشنز اور سیٹنگز — سب ایک ٹیپ کی دوری پر۔" },
  "tour.step.controls.detail": { en: "The red badge on the bell shows unread notifications.", ar: "الشارة الحمراء على الجرس تعرض الإشعارات غير المقروءة.", ur: "گھنٹی پر موجود سرخ بیج نہ پڑھے گئے نوٹیفیکیشنز کو ظاہر کرتا ہے۔" },
  "tour.step.ticker.title": { en: "News & Announcements", ar: "الأخبار والإعلانات", ur: "خبریں اور اعلانات" },
  "tour.step.ticker.body": { en: "Hospital news and announcements scroll across this bar.", ar: "تمر أخبار المستشفى وإعلاناته عبر هذا الشريط.", ur: "ہسپتال کی خبریں اور اعلانات اس پٹی پر چلتے ہیں۔" },
  "tour.step.ticker.detail": { en: "Important notices also pop up on screen and are saved in your notifications.", ar: "تظهر التنبيهات المهمة أيضاً على الشاشة وتُحفظ في إشعاراتك.", ur: "اہم نوٹس اسکرین پر بھی ظاہر ہوتے ہیں اور آپ کے نوٹیفیکیشنز میں محفوظ ہو جاتے ہیں۔" },
  "tour.step.greeting.title": { en: "Your Personal Card", ar: "بطاقتك الشخصية", ur: "آپ کا اپنا کارڈ" },
  "tour.step.greeting.body": { en: "Your name, MRN, room and bed — plus the \"About Us\" button to learn about the hospital.", ar: "اسمك، رقم الملف الطبي، الغرفة والسرير — بالإضافة إلى زر \"عن المستشفى\" للتعرف على المستشفى.", ur: "آپ کا نام، ایم آر این، کمرہ اور بستر — اور ہسپتال کے بارے میں جاننے کے لیے \"ہمارے بارے میں\" کا بٹن۔" },
  "tour.step.greeting.detail": { en: "Tap the ? icon in the corner to relaunch this tour anytime.", ar: "اضغط على أيقونة ؟ في الزاوية لإعادة تشغيل هذه الجولة في أي وقت.", ur: "اس ٹور کو کسی بھی وقت دوبارہ شروع کرنے کے لیے کونے میں موجود ؟ آئیکن پر ٹیپ کریں۔" },
  "tour.step.careme.title": { en: "CareMe — Your Health Hub", ar: "رعايتي — مركز صحتك", ur: "میری دیکھ بھال — آپ کا ہیلتھ حب" },
  "tour.step.careme.body": { en: "Your profile, care team, care plan, vital signs, tests and discharge progress — slide through them with the arrows under the card.", ar: "ملفك، فريق الرعاية، خطة الرعاية، العلامات الحيوية، الفحوصات ومراحل الخروج — تنقّل بينها بالأسهم أسفل البطاقة.", ur: "آپ کی پروفائل، کیئر ٹیم، کیئر پلان، اہم علامات، ٹیسٹ اور ڈسچارج کی پیش رفت — کارڈ کے نیچے تیروں سے ان میں آگے پیچھے جائیں۔" },
  "tour.step.careme.detail": { en: "Tap the expand icon at the top of the card to open CareMe full screen.", ar: "اضغط أيقونة التكبير أعلى البطاقة لفتح رعايتي بملء الشاشة.", ur: "میری دیکھ بھال کو فل اسکرین کھولنے کے لیے کارڈ کے اوپر پھیلانے والے آئیکن پر ٹیپ کریں۔" },
  "tour.step.hub.title": { en: "Entertainment & Engagement Hub", ar: "مركز الترفيه والتفاعل", ur: "تفریح اور مشغولیت کا حب" },
  "tour.step.hub.body": { en: "Eight categories of content — Media, Reading, Social, Games, Meeting, Internet, Tools, and Education — designed for your comfort.", ar: "ثمان فئات من المحتوى — الوسائط، القراءة، التواصل، الألعاب، الاجتماعات، الإنترنت، الأدوات، والتثقيف — مصممة لراحتك.", ur: "مواد کے آٹھ زمرے — میڈیا، مطالعہ، سماجی، گیمز، میٹنگ، انٹرنیٹ، ٹولز، اور تعلیم۔" },
  "tour.step.hub.detail": { en: "Each tile opens a curated launcher with apps and content relevant to that category.", ar: "كل مربع يفتح قائمة تطبيقات ومحتوى متعلق بتلك الفئة.", ur: "ہر ٹائل اس زمرے سے متعلق ایپس اور مواد کے ساتھ ایک منتخب لانچر کھولتی ہے۔" },
  "tour.step.services.title": { en: "Hospital Services", ar: "خدمات المستشفى", ur: "ہسپتال کی خدمات" },
  "tour.step.services.body": { en: "Book a consultation, ask for items or room care in Patient Services, order your meals, or make a call — right from your screen.", ar: "احجز استشارة، اطلب أغراضاً أو العناية بالغرفة من خدمات المرضى، اطلب وجباتك، أو أجرِ مكالمة — مباشرة من شاشتك.", ur: "مشورہ بک کریں، پیشنٹ سروسز سے اشیاء یا کمرے کی دیکھ بھال منگوائیں، اپنا کھانا آرڈر کریں، یا کال کریں — براہ راست اپنی اسکرین سے۔" },
  "tour.step.services.detail": { en: "Requests are routed to the right department instantly.", ar: "يتم توجيه الطلبات إلى القسم المناسب فوراً.", ur: "درخواستیں فوری طور پر متعلقہ محکمے کو بھیج دی جاتی ہیں۔" },
  "tour.step.shortcuts.title": { en: "Quick Shortcuts", ar: "الاختصارات السريعة", ur: "فوری شارٹ کٹس" },
  "tour.step.shortcuts.body": { en: "Quick access to apps and services set up by your hospital, always one tap away.", ar: "وصول سريع إلى تطبيقات وخدمات أعدّها المستشفى، دائماً بضغطة واحدة.", ur: "ہسپتال کی طرف سے ترتیب دی گئی ایپس اور خدمات تک فوری رسائی، ہمیشہ ایک ٹیپ کی دوری پر۔" },
  "tour.step.shortcuts.detail": { en: "Tap any shortcut to open it straight away.", ar: "اضغط على أي اختصار لفتحه مباشرة.", ur: "کسی بھی شارٹ کٹ کو فوراً کھولنے کے لیے اس پر ٹیپ کریں۔" },
  "tour.step.survey.title": { en: "Share Your Feedback", ar: "شاركنا رأيك", ur: "اپنی رائے دیں" },
  "tour.step.survey.body": { en: "Tell us about your stay — your feedback helps us improve.", ar: "أخبرنا عن إقامتك — ملاحظاتك تساعدنا على التحسين.", ur: "اپنے قیام کے بارے میں بتائیں — آپ کی رائے ہمیں بہتر بنانے میں مدد دیتی ہے۔" },
  "tour.step.survey.detail": { en: "It only takes a few minutes.", ar: "لن يستغرق ذلك سوى بضع دقائق.", ur: "اس میں صرف چند منٹ لگتے ہیں۔" },
  "tour.step.finish.title": { en: "You're All Set!", ar: "أنت جاهز!", ur: "آپ بالکل تیار ہیں!" },
  "tour.step.finish.body": { en: "You now know your way around your bedside screen. Enjoy a comfortable, connected stay.", ar: "أصبحت الآن تعرف طريقك في شاشة السرير. نتمنى لك إقامة مريحة ومتصلة.", ur: "اب آپ اپنی بیڈ سائیڈ اسکرین سے واقف ہیں۔ آرام دہ اور جڑے ہوئے قیام کا لطف اٹھائیں۔" },
  "tour.step.finish.detail": { en: "You can restart this tour anytime from the ? button on your welcome card.", ar: "يمكنك إعادة تشغيل هذه الجولة في أي وقت من زر ؟ في بطاقة الترحيب.", ur: "آپ اپنے ویلکم کارڈ پر موجود ؟ بٹن سے کسی بھی وقت یہ ٹور دوبارہ شروع کر سکتے ہیں۔" },
  "tour.keyboard.back": { en: "Back", ar: "رجوع", ur: "واپس" },
  "tour.keyboard.next": { en: "Next", ar: "التالي", ur: "اگلا" },
  "tour.keyboard.exit": { en: "Exit", ar: "خروج", ur: "باہر نکلیں" },

  /* ─── Dates ─── */
  "date.mar": { en: "Mar", ar: "مارس", ur: "مارچ" },
  "date.marFull": { en: "March", ar: "مارس", ur: "مارچ" },
  "date.5mar2026": { en: "05 Mar 2026", ar: "٥ مارس ٢٠٢٦", ur: "05 مارچ 2026" },
  "date.12mar2026": { en: "12 Mar 2026", ar: "١٢ مارس ٢٠٢٦", ur: "12 مارچ 2026" },

  /* ─── Education Apps ─── */
  "edu.cesareanRecovery": { en: "5 Steps to Recovery\nAfter Cesarean", ar: "5 خطوات للتعافي\nبعد القيصرية", ur: "سیزرین کے بعد\nصحت یابی کے 5 اقدامات" },
  "edu.painManagement": { en: "Pain Management\nGuide", ar: "دليل إدارة\nالألم", ur: "درد پر قابو پانے\nکا طریقہ" },
  "edu.woundCare": { en: "Wound Care\nInstructions", ar: "تعليمات العناية\nبالجروح", ur: "زخموں کی دیکھ بھال\nکی ہدایات" },
  "edu.exerciseVideo": { en: "Post-Op Exercises\n& Mobility", ar: "تمارين ما بعد\nالعملية والحركة", ur: "آپریشن کے بعد کی\nورزش اور نقل و حرکت" },
  "edu.medicationGuide": { en: "Your Medication\nSchedule", ar: "جدول\nأدويتك", ur: "آپ کی ادویات\nکا شیڈول" },
  "edu.nutritionVideo": { en: "Nutrition Tips for\nFaster Healing", ar: "نصائح غذائية\nللشفاء الأسرع", ur: "تیزی سے صحت یابی کے لیے\nغذائی تجاویز" },
  "edu.dischargeChecklist": { en: "Discharge\nChecklist", ar: "قائمة فحص\nالخروج", ur: "ڈسچارج چیک لسٹ" },
  "edu.infectionSigns": { en: "Signs of Infection\nWhat to Watch For", ar: "علامات العدوى\nما يجب مراقبته", ur: "انفیکشن کی علامات\nجن پر نظر رکھنی ہے" },
  "edu.babyCare": { en: "Newborn Care\nBasics", ar: "أساسيات رعاية\nالمولود", ur: "نوزائیدہ کی دیکھ بھال\nکے بنیادی اصول" },
  "edu.breathingExercises": { en: "Breathing Exercises\nfor Recovery", ar: "تمارين التنفس\nللتعافي", ur: "صحت یابی کے لیے\nسانس لینے کی ورزشیں" },
  "edu.bloodClot": { en: "Preventing Blood\nClots After Surgery", ar: "الوقاية من الجلطات\nبعد العملية", ur: "سرجری کے بعد خون کے\nلوتھڑے بننے سے بچنا" },
  "edu.emotionalHealth": { en: "Emotional Health\nAfter Delivery", ar: "الصحة النفسية\nبعد الولادة", ur: "ڈیلیوری کے بعد\nجذباتی صحت" },
  "edu.scarCare": { en: "Scar Care &\nHealing Timeline", ar: "العناية بالندبة\nوجدول الشفاء", ur: "نشانات کی دیکھ بھال\nاور صحت یابی کا وقت" },
  "edu.sleepTips": { en: "Sleep Positions\nAfter C-Section", ar: "azenات النوم\nبعد القيصرية", ur: "سی سیکشن کے بعد\nسونے کے انداز" },
  "edu.pelvicFloor": { en: "Pelvic Floor\nExercises", ar: "تمارين قاع\nالحوض", ur: "پیلک فلور ورزشیں" },
  "edu.whenToCall": { en: "When to Call\nYour Doctor", ar: "متى تتصل\nبطبيبك", ur: "اپنے ڈاکٹر کو\nکب کال کریں" },

  /* ─── Call Screen ─── */
  "call.title": { en: "Call", ar: "اتصال", ur: "کال" },
  "call.directory": { en: "Directory", ar: "الدليل", ur: "ڈائریکٹری" },
  "call.missed": { en: "Missed", ar: "فائتة", ur: "مس کالز" },
  "call.attended": { en: "Attended", ar: "مُجابة", ur: "حاضر" },
  "call.nurseStation": { en: "Nurse Station", ar: "محطة التمريض", ur: "نرس اسٹیشن" },
  "call.nurseStation.desc": { en: "24/7 nursing support", ar: "دعم تمريضي على مدار الساعة", ur: "24/7 نرسنگ سپورٹ" },
  "call.reception": { en: "Reception", ar: "الاستقبال", ur: "استقبالیہ" },
  "call.reception.desc": { en: "Front desk & visitor info", ar: "مكتب الاستقبال ومعلومات الزوار", ur: "فرنٹ ڈیسک اور زائرین کی معلومات" },
  "call.pharmacy": { en: "Pharmacy", ar: "الصيدلية", ur: "فارمیسی" },
  "call.pharmacy.desc": { en: "Medication inquiries", ar: "استفسارات الأدوية", ur: "ادویات کے بارے میں پوچھ گچھ" },
  "call.dietary": { en: "Dietary Services", ar: "خدمات التغذية", ur: "غذائی خدمات" },
  "call.dietary.desc": { en: "Meals & nutrition support", ar: "الوجبات ودعم التغذية", ur: "کھانا اور غذائیت کا تعاون" },
  "call.housekeeping": { en: "Housekeeping", ar: "خدمة الغرف", ur: "ہاؤس کیپنگ" },
  "call.housekeeping.desc": { en: "Room cleaning requests", ar: "طلبات تنظيف الغرفة", ur: "کمرے کی صفائی کی درخواستیں" },
  "call.patientRelations": { en: "Patient Relations", ar: "علاقات المرضى", ur: "مریضوں کے تعلقات" },
  "call.patientRelations.desc": { en: "Feedback & assistance", ar: "ملاحظات ومساعدة", ur: "رائے اور مدد" },
  "call.itSupport": { en: "IT Support", ar: "الدعم الفني", ur: "آئی ٹی سپورٹ" },
  "call.itSupport.desc": { en: "Technical assistance", ar: "مساعدة تقنية", ur: "تکنیکی مدد" },
  "call.religiousServices": { en: "Religious Services", ar: "الخدمات الدينية", ur: "مذہبی خدمات" },
  "call.religiousServices.desc": { en: "Chaplain & spiritual care", ar: "الرعاية الروحية", ur: "روحانی نگہداشت" },
  "call.operator": { en: "Operator", ar: "عال اهاتف", ur: "آپریٹر" },
  "call.operator.desc": { en: "General hospital operator", ar: "عامل الهاتف العام", ur: "ہسپتال کا عام آپریٹر" },
  "call.emergency": { en: "Emergency", ar: "الطوارئ", ur: "ہنگامی صورتحال" },
  "call.emergency.desc": { en: "Emergency response", ar: "استجابة طوارئ", ur: "ہنگامی ردعمل" },
  "call.ext": { en: "Ext.", ar: "تحويلة", ur: "ایکسٹینشن" },
  "call.dialExt": { en: "Tap an extension to call", ar: "اضغط على تحويلة للاتصال", ur: "کال کرنے کے لیے ایکسٹینشن پر ٹیپ کریں" },
  "call.noMissed": { en: "No missed calls", ar: "لا توجد مكالمات فائتة", ur: "کوئی مس کال نہیں" },
  "call.noAttended": { en: "No attended calls", ar: "لا توجد مكالمات مُجابة", ur: "کوئی اٹینڈڈ کال نہیں" },
  "call.incoming": { en: "Incoming Call", ar: "مكالمة واردة", ur: "آنے والی کال" },
  "call.outgoing": { en: "Calling...", ar: "جارٍ الاتصال...", ur: "کال ہو رہی ہے..." },
  "call.ringing": { en: "Ringing", ar: "يرنّ", ur: "گھنٹی بج رہی ہے" },
  "call.connected": { en: "Connected", ar: "متصل", ur: "منسلک" },
  "call.accept": { en: "Accept", ar: "رد", ur: "قبول کریں" },
  "call.decline": { en: "Decline", ar: "رفض", ur: "مسترد کریں" },
  "call.endCall": { en: "End Call", ar: "إنهاء", ur: "کال ختم کریں" },
  "call.cancel": { en: "Cancel", ar: "إلغاء", ur: "منسوخ" },
  "call.mute": { en: "Mute", ar: "كتم", ur: "خاموش" },
  "call.unmute": { en: "Unmute", ar: "إلغاء الكتم", ur: "آواز کھولیں" },
  "call.speaker": { en: "Speaker", ar: "مكبر الصوت", ur: "اسپیکر" },
  "call.hold": { en: "Hold", ar: "انتظار", ur: "ہولڈ" },
  "call.resume": { en: "Resume", ar: "استئناف", ur: "دوبارہ شروع کریں" },
  "call.keypad": { en: "Keypad", ar: "لوحة المفاتيح", ur: "کی پیڈ" },
  "call.duration": { en: "Duration", ar: "المدة", ur: "دورانیہ" },
  "call.today": { en: "Today", ar: "اليوم", ur: "آج" },
  "call.yesterday": { en: "Yesterday", ar: "أمس", ur: "کل" },
  "call.callEnded": { en: "Call Ended", ar: "انتهت المكالمة", ur: "کال ختم ہو گئی" },
  "call.missedCall": { en: "Missed Call", ar: "مكالمة فائتة", ur: "مسڈ کال" },
  "call.simulateIncoming": { en: "Simulate Incoming Call", ar: "محاكاة مكالمة واردة", ur: "ان کمنگ کال سمیلیٹ کریں" },
  "call.yourExtension": { en: "Your Ext.", ar: "تحويلة غرفتك", ur: "آپ کا ایکسٹینشن" },
  "call.roomNo": { en: "Room No.", ar: "رقم الغرفة", ur: "کمرہ نمبر" },
  "call.room": { en: "Room", ar: "الغرفة", ur: "کمرہ" },
  "call.hospitalDirectory": { en: "Hospital Directory", ar: "دليل المستشفى", ur: "ہسپتال ڈائرکٹری" },
  "call.chooseContact": { en: "Choose a contact", ar: "اختر جهة الاتصال", ur: "رابطہ منتخب کریں" },
  "call.tapToCall": { en: "Tap any extension to start a call", ar: "اضغط على أي تحويلة لبدء الاتصال", ur: "کال شروع کرنے کے لیے کسی بھی ایکسٹینشن پر ٹیپ کریں" },
  "call.recentCalls": { en: "Recent Calls", ar: "المكالمات الأخيرة", ur: "حالیہ کالز" },
  "call.callBack": { en: "Call Back", ar: "معاودة الاتصال", ur: "واپس کال کریں" },
  "call.keypadTitle": { en: "Dial a Number", ar: "اتصل برقم", ur: "نمبر ڈائل کریں" },
  "call.keypadHint": { en: "Enter an Extension", ar: "ادخل التحويلة", ur: "ایکسٹینشن درج کریں" },
  "call.history": { en: "Call History", ar: "سجل المكالمات", ur: "کال کی تاریخ" },
  "call.all": { en: "All", ar: "الكل", ur: "تمام" },
  "call.noHistory": { en: "No call history", ar: "لا يوجد سجل مكالمات", ur: "کال کی کوئی تاریخ نہیں" },

  /* ─── NFC Manager ─── */
  "nfc.title": { en: "NFC Cards", ar: "بطاقات NFC", ur: "این ایف سی کارڈز" },
  "nfc.description": { en: "Manage physical cards assigned to this terminal.", ar: "إدارة البطاقات المخصصة لهذه الشاشة.", ur: "اس ٹرمینل کے لیے تفویض کردہ فزیکل کارڈز کا نظم کریں۔" },
  "nfc.patientCard": { en: "Patient Login Card", ar: "بطاقة دخول المريض", ur: "مریض کا لاگ ان کارڈ" },
  "nfc.nurseCard": { en: "Nurse Override Card", ar: "بطاقة التمريض", ur: "نرس کا اوور رائیڈ کارڈ" },
  "nfc.custom": { en: "CUSTOM", ar: "مخصص", ur: "اپنی مرضی کے مطابق" },
  "nfc.registerCard": { en: "Register Card", ar: "تسجيل بطاقة", ur: "کارڈ رجسٹر کریں" },
  "nfc.replaceCard": { en: "Replace Card", ar: "تغيير البطاقة", ur: "کارڈ تبدیل کریں" },
  "nfc.resetToDefault": { en: "Reset to default", ar: "استعادة الافتراضي", ur: "پہلے سے طے شدہ پر ری سیٹ کریں" },
  "nfc.resetAll": { en: "Reset All", ar: "إعادة تعيين الكل", ur: "سب ری سیٹ کریں" },
  "nfc.tapCard": { en: "Tap card to terminal now...", ar: "مرر البطاقة على الشاشة الآن...", ur: "اب کارڈ کو ٹرمینل پر ٹیپ کریں..." },
  "nfc.cancel": { en: "Cancel", ar: "إلغاء", ur: "منسوخ" },
  "nfc.saved": { en: "Card Registered!", ar: "تم تسجيل البطاقة!", ur: "کارڈ رجسٹر ہو گیا!" },

  /* ─── Internet Browser ─── */
  "browser.connectionHelp": { en: "Connection Help", ar: "مساعدة في الاتصال", ur: "کنکشن میں مدد" },
  "browser.connectionTrouble": { en: "Connection Trouble?", ar: "مشكلة في الاتصال؟", ur: "کنکشن میں دشواری؟" },
  "browser.blockedDesc": { en: "This website might be blocked or taking too long to load inside the app. For the best experience, please open it in a full window.", ar: "قد يكون هذا الموقع محظوراً أو يستغرق وقتاً طويلاً للتحميل داخل التطبيق. للحصول على أفضل تجربة، يرجى فتحه في نافذة كاملة.", ur: "ہو سکتا ہے کہ یہ ویب سائٹ بلاک ہو یا ایپ کے اندر لوڈ ہونے میں بہت زیادہ وقت لے رہی ہو۔ بہترین تجربے کے لیے، براہ کرم اسے مکمل ونڈو میں کھولیں۔" },
  "browser.openExternal": { en: "Open in External Browser", ar: "فتح في متصفح خارجي", ur: "بیرونی براؤزر میں کھولیں" },
  "browser.waitLonger": { en: "Try waiting a bit longer", ar: "حاول الانتظار لفترة أطول قليلاً", ur: "تھوڑی دیر اور انتظار کرنے کی کوشش کریں" },
  "browser.securityNotice": { en: "You are browsing within the secure CareInn environment. External links are monitored.", ar: "أنت تتصفح داخل بيئة CareInn الآمنة. يتم مراقبة الروابط الخارجية.", ur: "آپ CareInn کے محفوظ ماحول میں براؤز کر رہے ہیں۔ بیرونی لنکس کی نگرانی کی جاتی ہے۔" },
  // Account / Authentication
  "settings.account": { en: "My Account", ar: "حسابي" },
  "settings.account.subtitle.set": { en: "Account Configured", ar: "تم إعداد الحساب" },
  "settings.account.subtitle.unset": { en: "Tap to set up PIN & NFC", ar: "انقر لإعداد الرمز السري والبطاقة" },
  "settings.account.overview.changeP": { en: "Change PIN", ar: "تغيير الرمز السري" },
  "settings.account.overview.changeNfc": { en: "Register New NFC Card", ar: "تسجيل بطاقة جديدة" },
  "settings.account.overview.remove": { en: "Remove Account", ar: "إزالة الحساب" },
  "settings.account.overview.removeConfirm": { en: "Are you sure you want to logout from your account?", ar: "هل أنت متأكد أنك تريد تسجيل الخروج من حسابك؟" },
  "settings.account.setPin.title": { en: "Set a 4-Digit PIN", ar: "قم بتعيين رمز سري من 4 أرقام" },
  "settings.account.setPin.subtitle": { en: "This PIN will be used to unlock your screen.", ar: "سيتم استخدام هذا الرمز لفتح شاشتك." },
  "settings.account.confirmPin.title": { en: "Confirm your PIN", ar: "تأكيد الرمز السري" },
  "settings.account.pin.mismatch": { en: "PINs do not match. Please try again.", ar: "الرموز غير متطابقة. يرجى المحاولة مرة أخرى." },
  "settings.account.nfc.prompt.title": { en: "Register an NFC Card?", ar: "هل تريد تسجيل بطاقة NFC؟" },
  "settings.account.nfc.prompt.body": { en: "You can tap a compatible NFC card or wristband to unlock the screen without entering your PIN.", ar: "يمكنك لمس بطاقة أو سوار متوافق لفتح الشاشة دون إدخال الرمز السري." },
  "settings.account.nfc.skip": { en: "Skip for now", ar: "تخطي الآن" },
  "settings.account.nfc.register": { en: "Register Card", ar: "تسجيل البطاقة" },
  "settings.account.nfc.tap1.title": { en: "Tap Your Card Now", ar: "قم بتمرير بطاقتك الآن" },
  "settings.account.nfc.tap1.body": { en: "Hold your NFC card or wristband near the reader.", ar: "ضع بطاقتك أو سوارك بالقرب من القارئ." },
  "settings.account.nfc.tap2.title": { en: "Tap Again to Confirm", ar: "قم بتمريرها مرة أخرى للتأكيد" },
  "settings.account.nfc.mismatch": { en: "Cards do not match. Please try again.", ar: "البطاقات غير متطابقة. يرجى المحاولة مرة أخرى." },
  "settings.account.success.set": { en: "Account successfully set up!", ar: "تم إعداد الحساب بنجاح!" },
  "settings.account.success.updated": { en: "Account updated successfully!", ar: "تم تحديث الحساب بنجاح!" },
  "settings.account.cancel": { en: "Cancel", ar: "إلغاء" },

  /* ── Access gate (the login screen, shown before ThemeProvider mounts) ──
     PasswordGate cannot call useLocale() — that hook reads the theme context,
     which does not exist yet at the gate. It reads "active-locale" itself and
     translates through translateWithLocale(). */
  "gate.welcome": {
    en: "Welcome",
    ar: "مرحباً",
    ur: "خوش آمدید"
  },
  "gate.subtitle": {
    en: "Enter your MRN or PIN to continue.",
    ar: "أدخل رقم الملف الطبي أو الرقم السري للمتابعة.",
    ur: "جاری رکھنے کے لیے اپنا MRN یا PIN درج کریں۔"
  },
  "gate.fieldLabel": {
    en: "MRN or PIN",
    ar: "رقم الملف الطبي أو الرقم السري",
    ur: "MRN یا PIN"
  },
  "gate.placeholder": {
    en: "Enter MRN or PIN",
    ar: "أدخل رقم الملف الطبي أو الرقم السري",
    ur: "MRN یا PIN درج کریں"
  },
  "gate.signIn": {
    en: "Sign in",
    ar: "تسجيل الدخول",
    ur: "سائن ان"
  },
  "gate.signingIn": {
    en: "Signing in…",
    ar: "جارٍ تسجيل الدخول…",
    ur: "سائن ان ہو رہا ہے…"
  },
  /* Stands in for gate.subtitle while the hospital gate is still offering the
     choice — there is no field to describe until Patient Login is tapped. */
  "gate.chooseAccess": {
    en: "How would you like to continue?",
    ar: "كيف تود المتابعة؟",
    ur: "آپ کیسے جاری رکھنا چاہیں گے؟"
  },
  /* The two actions on a hospital-branded gate. Named for who is signing in
     rather than what the button does, so the choice reads before the form. */
  "gate.patientLogin": {
    en: "Patient Login",
    ar: "دخول المريض",
    ur: "مریض لاگ اِن"
  },
  /* Leaves the MRN field and returns to the two ways in. */
  "gate.back": {
    en: "Back",
    ar: "رجوع",
    ur: "واپس"
  },
  "gate.guestLogin": {
    en: "Guest Login",
    ar: "دخول كضيف",
    ur: "مہمان لاگ اِن"
  },
  "gate.or": {
    en: "or",
    ar: "أو",
    ur: "یا"
  },
  "gate.error": {
    en: "Invalid PIN. Please try again.",
    ar: "الرقم السري غير صحيح. يرجى المحاولة مرة أخرى.",
    ur: "PIN غلط ہے۔ دوبارہ کوشش کریں۔"
  },
  "gate.showCode": {
    en: "Show PIN",
    ar: "إظهار الرقم السري",
    ur: "PIN دکھائیں"
  },
  "gate.hideCode": {
    en: "Hide PIN",
    ar: "إخفاء الرقم السري",
    ur: "PIN چھپائیں"
  },
  "gate.language": {
    en: "Change language",
    ar: "تغيير اللغة",
    ur: "زبان تبدیل کریں"
  },
  "gate.footer": {
    en: "Hospital Bedside Companion by CareInn © {0}",
    ar: "رفيق السرير من كيرإن © {0}",
    ur: "کیئر اِن کی جانب سے ہاسپٹل بیڈ سائیڈ کمپینین © {0}"
  },

  /* ── Login attract reel (the moving panel beside the sign-in form) ──
     Same constraint as the gate keys above: read through translateWithLocale,
     not useLocale(). Headlines are three or four words so they stay legible at
     90–120px from a bed two or three metres away; the body is one short line.
     No scene's copy names another scene — that is what lets any optional scene
     be switched off per hospital without leaving a dangling reference. */
  "attract.intro.title": {
    en: "Pull the screen to you",
    ar: "اسحب الشاشة نحوك",
    ur: "اسکرین کو اپنی طرف کھینچیں"
  },
  "attract.intro.body": {
    en: "It moves on its arm — bring it close",
    ar: "الشاشة تتحرك على ذراعها — قرّبها منك",
    ur: "یہ اپنے بازو پر حرکت کرتی ہے — اسے قریب لائیں"
  },
  "attract.mrn.title": {
    en: "Sign in with your MRN",
    ar: "سجّل الدخول برقم ملفك الطبي",
    ur: "اپنے MRN سے سائن ان کریں"
  },
  "attract.mrn.body": {
    en: "Your MRN is on your wristband",
    ar: "رقم ملفك الطبي موجود على سوار معصمك",
    ur: "آپ کا MRN آپ کے کلائی بینڈ پر ہے"
  },
  "attract.meals.title": {
    en: "Order your meals",
    ar: "اطلب وجباتك",
    ur: "اپنا کھانا آرڈر کریں"
  },
  "attract.meals.body": {
    en: "Choose from today's menu, from your bed",
    ar: "اختر من قائمة اليوم، وأنت في سريرك",
    ur: "اپنے بستر سے، آج کے مینو میں سے منتخب کریں"
  },
  "attract.careme.title": {
    en: "Your care, in one place",
    ar: "رعايتك في مكان واحد",
    ur: "آپ کی دیکھ بھال، ایک ہی جگہ"
  },
  "attract.careme.body": {
    en: "Your care team, care plan, results and progress",
    ar: "فريق رعايتك وخطة علاجك ونتائجك وتقدّمك",
    ur: "آپ کی کیئر ٹیم، کیئر پلان، نتائج اور پیش رفت"
  },
  "attract.requests.title": {
    en: "Ask for what you need",
    ar: "اطلب ما تحتاجه",
    ur: "جو چاہیے، طلب کریں"
  },
  "attract.requests.body": {
    en: "Housekeeping, supplies and room care",
    ar: "خدمة الغرف والمستلزمات والعناية بالغرفة",
    ur: "ہاؤس کیپنگ، سامان اور کمرے کی دیکھ بھال"
  },
  "attract.engagement.title": {
    en: "Engagement",
    ar: "التفاعل",
    ur: "مشغولیت"
  },
  "attract.engagement.body": {
    en: "Learn about your care, or pass the time",
    ar: "تعرّف على رعايتك، أو اقضِ وقتك",
    ur: "اپنی دیکھ بھال کے بارے میں جانیں، یا وقت گزاریں"
  },
  "attract.call.title": {
    en: "Call for help",
    ar: "اطلب المساعدة",
    ur: "مدد طلب کریں"
  },
  "attract.call.body": {
    en: "Reach your nurse with one tap",
    ar: "تواصل مع فريق التمريض بلمسة واحدة",
    ur: "ایک ٹیپ سے نرسنگ ٹیم تک پہنچیں"
  },
  "attract.feedback.title": {
    en: "Tell us how we did",
    ar: "أخبرنا برأيك",
    ur: "ہمیں بتائیں ہم کیسے رہے"
  },
  "attract.feedback.body": {
    en: "Your feedback shapes your care",
    ar: "تقييمك يحسّن رعايتك",
    ur: "آپ کی رائے آپ کی دیکھ بھال کو بہتر بناتی ہے"
  },
  /* The ? on the welcome card: the reel a patient saw before signing in, or
     the full tour. Two different things, so the ? asks which. */
  "attract.rewatch.title": {
    en: "Show me around",
    ar: "عرّفني على الشاشة",
    ur: "مجھے دکھائیں"
  },
  "attract.rewatch.reel": {
    en: "Watch the welcome reel",
    ar: "شاهد العرض الترحيبي",
    ur: "ویلکم ریل دیکھیں"
  },
  "attract.rewatch.tour": {
    en: "Take the tour",
    ar: "ابدأ الجولة",
    ur: "ٹور لیں"
  },
  "attract.nav.prev": {
    en: "Previous",
    ar: "السابق",
    ur: "پچھلا"
  },
  "attract.nav.next": {
    en: "Next",
    ar: "التالي",
    ur: "اگلا"
  },
  "attract.nav.goTo": {
    en: "Go to scene {0}",
    ar: "انتقل إلى المشهد {0}",
    ur: "منظر {0} پر جائیں"
  },

  // Lock Screen
  "lock.subtitle": { en: "Enter your 4-digit PIN", ar: "أدخل رمزك السري المكوّن من 4 أرقام", ur: "اپنا 4 ہندسوں کا پن درج کریں" },
  "lock.title": { en: "Enter PIN", ar: "أدخل الرمز السري", ur: "پن درج کریں" },
  "lock.nfc.hint": { en: "Or tap your NFC card to unlock", ar: "أو مرّر بطاقتك لفتح الشاشة", ur: "یا کھولنے کے لیے اپنا NFC کارڈ ٹیپ کریں" },
  "lock.wrongPin": { en: "Wrong PIN. Try again.", ar: "رمز غير صحيح. حاول مرة أخرى.", ur: "غلط پن۔ دوبارہ کوشش کریں۔" },

  "lock.guest.button": {
    en: "Continue as Guest",
    ar: "متابعة كضيف",
    ur: "بطور مہمان جاری رکھیں"
  },
  "lock.guest.subtitle": {
    en: "Limited access — name and medical info hidden",
    ar: "وصول محدود — الاسم والمعلومات الطبية مخفية",
    ur: "محدود رسائی — نام اور طبی معلومات پوشیدہ"
  },
  "guest.careMe.locked.title": {
    en: "CareMe locked",
    ar: "بياناتي الطبية مقفلة",
    ur: "میری دیکھ بھال مقفل ہے"
  },
  "guest.careMe.locked.subtitle": {
    en: "Tap to enter your PIN and view your medical info",
    ar: "اضغط لإدخال رمز PIN وعرض معلوماتك الطبية",
    ur: "اپنا PIN درج کرنے اور طبی معلومات دیکھنے کے لیے ٹیپ کریں"
  },
  "guest.careMe.unlock.button": {
    en: "Unlock",
    /* "فتح" on its own is "open" — of what, the button did not say, sitting
       under a padlock on a guest's screen. This names what opens. */
    ar: "استعراض بياناتي الشخصية",
    ur: "کھولیں"
  },
  "guest.careMe.dialog.title": {
    en: "Unlock CareMe",
    ar: "فتح بياناتي الطبية",
    ur: "میری دیکھ بھال کھولیں"
  },
  "guest.careMe.dialog.enterPin": {
    en: "Enter your PIN",
    ar: "أدخل رمز PIN",
    ur: "اپنا PIN درج کریں"
  },
  "guest.careMe.dialog.incorrect": {
    en: "Incorrect PIN",
    ar: "رمز غير صحيح",
    ur: "غلط PIN"
  },

  /* ── Guest home dashboard (entered via "Continue as Guest" on the access screen) ── */
  "guest.home.welcome": {
    en: "Welcome, Guest",
    ar: "أهلاً بك، ضيفنا",
    ur: "خوش آمدید، مہمان"
  },
  "guest.home.subtitle": {
    en: "Enjoy entertainment and general hospital services.",
    ar: "استمتع بخدمات الترفيه والخدمات العامة للمستشفى.",
    ur: "تفریح اور ہسپتال کی عمومی خدمات سے لطف اٹھائیں۔"
  },
  "guest.home.modeBadge": {
    en: "Guest Mode",
    ar: "وضع الضيف",
    ur: "مہمان موڈ"
  },
  "guest.home.patientLogin": {
    en: "Patient Login",
    ar: "تسجيل دخول المريض",
    ur: "مریض لاگ ان"
  },
  "guest.services.title": {
    en: "Patient Services",
    ar: "خدمات المريض",
    ur: "مریض کی خدمات"
  },
  "guest.locked.title": {
    en: "Patient login required",
    ar: "يلزم تسجيل دخول المريض",
    ur: "مریض کا لاگ ان درکار ہے"
  },
  "guest.locked.message": {
    en: "This service is available after patient login.",
    ar: "هذه الخدمة متاحة بعد تسجيل دخول المريض.",
    ur: "یہ سروس مریض کے لاگ ان کے بعد دستیاب ہے۔"
  },
  "guest.careMe.access.title": {
    en: "Patient Access",
    ar: "خاص بالمريض",
    ur: "مریض کی رسائی"
  },
  "guest.careMe.access.message": {
    en: "CareMe is available after patient login.",
    ar: "رعايتي متاحة بعد تسجيل دخول المريض.",
    ur: "میری دیکھ بھال مریض کے لاگ ان کے بعد دستیاب ہے۔"
  },
  "guest.services.subtitle": {
    en: "Login required to access personalized services.",
    ar: "يلزم تسجيل الدخول للوصول إلى الخدمات الشخصية.",
    ur: "ذاتی خدمات تک رسائی کے لیے لاگ ان ضروری ہے۔"
  },

  /* ── App Lock ── */
  "appLock.lock.title": { en: "Lock this app", ar: "قفل هذا التطبيق", ur: "یہ ایپ مقفل کریں" },
  "appLock.lock.subtitle": { en: "Require PIN to open", ar: "يتطلب رمز PIN للفتح", ur: "کھولنے کے لیے PIN درکار" },
  "appLock.lock.button": { en: "Lock", ar: "قفل", ur: "مقفل کریں" },
  "appLock.unlock.title": { en: "Unlock this app", ar: "إلغاء قفل هذا التطبيق", ur: "ایپ کھولیں" },
  "appLock.unlock.subtitle": { en: "Currently requires PIN to open", ar: "يتطلب حاليًا رمز PIN للفتح", ur: "فی الحال PIN درکار ہے" },
  "appLock.unlock.button": { en: "Unlock", ar: "فتح القفل", ur: "غیر مقفل کریں" },
  "appLock.verify.title": { en: "Enter PIN to unlock", ar: "أدخل PIN للفتح", ur: "PIN درج کریں" },
  "appLock.open.title": { en: "Enter PIN to open", ar: "أدخل PIN للفتح", ur: "کھولنے کے لیے PIN درج کریں" },
  "appLock.noPinSetup.title": { en: "No PIN set", ar: "لم يتم تعيين رمز PIN", ur: "PIN سیٹ نہیں" },
  "appLock.noPinSetup.subtitle": { en: "Set up a PIN first to lock apps", ar: "قم بإعداد رمز PIN أولاً لقفل التطبيقات", ur: "ایپس مقفل کرنے کے لیے پہلے PIN سیٹ کریں" },
  "appLock.noPinSetup.button": { en: "Set up PIN", ar: "إعداد PIN", ur: "PIN ترتیب دیں" },
  "appLock.locked": { en: "Locked", ar: "مقفل", ur: "مقفل" },
  "appLock.unlocked": { en: "Unlocked", ar: "تم الفتح", ur: "کھل گیا" },
  "appLock.cancel": { en: "Cancel", ar: "إلغاء", ur: "منسوخ کریں" },

  /* ── My Preferences ── */
  "settings.preferences": { en: "Preferences", ar: "التفضيلات", ur: "ترجیحات" },
  "signin.title": { en: "Sign in to a service", ar: "تسجيل الدخول إلى خدمة", ur: "سروس میں سائن ان کریں" },
  "signin.subtitle": { en: "Open a website or portal, then sign in the safe way", ar: "افتح موقعاً أو بوابة ثم سجّل الدخول بالطريقة الآمنة", ur: "ویب سائٹ یا پورٹل کھولیں، پھر محفوظ طریقے سے سائن ان کریں" },
  "signin.url": { en: "Website or portal address", ar: "عنوان الموقع أو البوابة", ur: "ویب سائٹ یا پورٹل کا پتہ" },
  "signin.open": { en: "Open", ar: "فتح", ur: "کھولیں" },
  "signin.safe.title": { en: "Sign in without sharing your password with this screen", ar: "سجّل الدخول دون مشاركة كلمة مرورك مع هذه الشاشة", ur: "اپنا پاس ورڈ اس اسکرین سے شیئر کیے بغیر سائن ان کریں" },
  "signin.safe.code": { en: "If the service shows a code or QR, approve it on your own phone — your password never touches this screen.", ar: "إذا عرضت الخدمة رمزاً أو QR، فوافق عليه من جوالك — كلمة مرورك لا تمر عبر هذه الشاشة.", ur: "اگر سروس کوڈ یا QR دکھائے تو اسے اپنے فون پر منظور کریں — آپ کا پاس ورڈ اس اسکرین سے نہیں گزرتا۔" },
  "signin.safe.passkey": { en: "Use a passkey or “approve on your phone” when the service offers it (fingerprint or face on your phone).", ar: "استخدم مفتاح المرور أو «الموافقة من جوالك» عند توفره (ببصمتك أو وجهك على جوالك).", ur: "جہاں دستیاب ہو پاس کی یا ”اپنے فون پر منظوری“ استعمال کریں (فون پر فنگر پرنٹ یا فیس)۔" },
  "signin.safe.wipe": { en: "Everything you open here is cleared when you finish or sign out.", ar: "كل ما تفتحه هنا يُمسح عند الانتهاء أو تسجيل الخروج.", ur: "یہاں جو کچھ آپ کھولتے ہیں وہ ختم ہونے یا سائن آؤٹ پر صاف ہو جاتا ہے۔" },
  "signin.clearNow": { en: "Clear sign-in data now", ar: "امسح بيانات الدخول الآن", ur: "سائن ان ڈیٹا ابھی صاف کریں" },
  "signin.cleared": { en: "Sign-in data cleared.", ar: "تم مسح بيانات الدخول.", ur: "سائن ان ڈیٹا صاف ہو گیا۔" },
  "signin.badUrl": { en: "Enter a web address (https://…).", ar: "أدخل عنوان ويب (https://…).", ur: "ویب پتہ درج کریں (https://…)۔" },
  "remote.settings.title": { en: "Use my phone", ar: "استخدم جوالي", ur: "میرا فون استعمال کریں" },
  "remote.settings.subtitle": { en: "Control this screen from your phone", ar: "تحكّم بهذه الشاشة من جوالك", ur: "اس اسکرین کو اپنے فون سے کنٹرول کریں" },
  "remote.pair.title": { en: "Use your phone as a remote", ar: "استخدم جوالك كجهاز تحكم", ur: "اپنے فون کو ریموٹ کے طور پر استعمال کریں" },
  "remote.pair.step1": { en: "Open your phone's camera and scan this code.", ar: "افتح كاميرا جوالك وامسح هذا الرمز.", ur: "اپنے فون کا کیمرہ کھولیں اور یہ کوڈ اسکین کریں۔" },
  "remote.pair.step2": { en: "Slide your finger on your phone to move the pointer, and tap to select.", ar: "حرّك إصبعك على جوالك لتحريك المؤشر، واضغط للاختيار.", ur: "پوائنٹر ہلانے کے لیے فون پر انگلی پھیریں، اور منتخب کرنے کے لیے ٹیپ کریں۔" },
  "remote.pair.expires": { en: "This code expires in {0}", ar: "ينتهي هذا الرمز خلال {0}", ur: "یہ کوڈ {0} میں ختم ہو جائے گا" },
  "remote.pair.preparing": { en: "Preparing your code…", ar: "جارٍ تجهيز الرمز…", ur: "آپ کا کوڈ تیار ہو رہا ہے…" },
  "remote.cancel": { en: "Cancel", ar: "إلغاء", ur: "منسوخ کریں" },
  "remote.chip.connected": { en: "Phone connected", ar: "الجوال متصل", ur: "فون منسلک ہے" },
  "remote.chip.reconnecting": { en: "Phone disconnected, waiting…", ar: "انقطع اتصال الجوال، بانتظار عودته…", ur: "فون منقطع ہو گیا، انتظار ہے…" },
  "remote.chip.disconnect": { en: "Disconnect", ar: "قطع الاتصال", ur: "منقطع کریں" },
  "remote.end.idle": { en: "Phone remote ended after 10 minutes without use.", ar: "انتهى التحكم بالجوال بعد 10 دقائق دون استخدام.", ur: "10 منٹ تک استعمال نہ ہونے پر فون ریموٹ بند ہو گیا۔" },
  "remote.end.expired": { en: "The phone remote session has ended.", ar: "انتهت جلسة التحكم بالجوال.", ur: "فون ریموٹ سیشن ختم ہو گیا۔" },
  "remote.end.codeExpired": { en: "The code expired. Open Settings to get a new one.", ar: "انتهت صلاحية الرمز. افتح الإعدادات للحصول على رمز جديد.", ur: "کوڈ کی میعاد ختم ہو گئی۔ نیا کوڈ لینے کے لیے سیٹنگز کھولیں۔" },
  "remote.end.unreachable": { en: "Phone remote isn't available right now. Try again later.", ar: "التحكم بالجوال غير متاح حالياً. حاول لاحقاً.", ur: "فون ریموٹ ابھی دستیاب نہیں ہے۔ بعد میں دوبارہ کوشش کریں۔" },
  "remote.end.lost": { en: "The phone remote lost its connection.", ar: "انقطع اتصال التحكم بالجوال.", ur: "فون ریموٹ کا کنکشن ٹوٹ گیا۔" },
  "remote.access.title": { en: "Control other apps too?", ar: "التحكم بالتطبيقات الأخرى أيضاً؟", ur: "دوسری ایپس بھی کنٹرول کریں؟" },
  "remote.access.body": { en: "To use your phone in websites and other apps, turn on “CareInn phone remote” on the next screen, then press Back.", ar: "لاستخدام جوالك في المواقع والتطبيقات الأخرى، فعّل «CareInn phone remote» في الشاشة التالية ثم اضغط رجوع.", ur: "ویب سائٹس اور دوسری ایپس میں فون استعمال کرنے کے لیے اگلی اسکرین پر “CareInn phone remote” آن کریں، پھر واپس دبائیں۔" },
  "remote.access.open": { en: "Turn it on", ar: "تفعيل", ur: "آن کریں" },
  "remote.access.skip": { en: "CareInn only", ar: "داخل CareInn فقط", ur: "صرف CareInn میں" },
  "settings.setPin": { en: "Set PIN", ar: "تعيين الرمز السري", ur: "پن مقرر کریں" },
  "settings.changePin": { en: "Change PIN", ar: "تغيير الرمز السري", ur: "پن تبدیل کریں" },
  "settings.pin.subtitle.unset": { en: "Use it to log in", ar: "استخدمه لتسجيل الدخول", ur: "لاگ ان کے لیے استعمال کریں" },
  "settings.pin": { en: "PIN", ar: "الرمز السري", ur: "پن" },
  "settings.pin.subtitle.set": { en: "On · change or remove", ar: "مفعّل · تغيير أو إزالة", ur: "فعال · تبدیل کریں یا ہٹائیں" },
  "pin.overview.desc": { en: "You use your PIN to log in on this screen.", ar: "تستخدم رمزك السري لتسجيل الدخول على هذه الشاشة.", ur: "آپ اس اسکرین پر لاگ ان کے لیے اپنا پن استعمال کرتے ہیں۔" },
  "pin.updateNfc": { en: "Update NFC card", ar: "تحديث بطاقة NFC", ur: "NFC کارڈ اپ ڈیٹ کریں" },
  "pin.nfcCard": { en: "NFC card", ar: "بطاقة NFC", ur: "NFC کارڈ" },
  "pin.remove": { en: "Remove PIN", ar: "إزالة الرمز السري", ur: "پن ہٹائیں" },
  "pin.remove.desc": { en: "You won't need a PIN on this screen anymore.", ar: "لن تحتاج إلى رمز سري على هذه الشاشة بعد الآن.", ur: "اب اس اسکرین پر پن کی ضرورت نہیں ہوگی۔" },
  "pin.current": { en: "Enter your current PIN", ar: "أدخل رمزك السري الحالي", ur: "اپنا موجودہ پن درج کریں" },
  "pin.wrong": { en: "Wrong PIN. Try again.", ar: "رمز غير صحيح. حاول مرة أخرى.", ur: "غلط پن۔ دوبارہ کوشش کریں۔" },
  "logout.confirm": { en: "You'll be signed out of this screen.", ar: "سيتم تسجيل خروجك من هذه الشاشة.", ur: "آپ اس اسکرین سے سائن آؤٹ ہو جائیں گے۔" },
  "settings.preferences.subtitle.set": { en: "PIN & server configured", ar: "تم ضبط الرمز والخادم", ur: "PIN اور سرور ترتیب دیا گیا" },
  "settings.preferences.subtitle.unset": { en: "Set up your preferences", ar: "اضبط تفضيلاتك", ur: "اپنی ترجیحات ترتیب دیں" },

  /* ── Backgrounds Preferences ── */
  "prefs.backgrounds": { en: "Backgrounds", ar: "الخلفيات", ur: "پس منظر" },
  "prefs.backgrounds.slideshow": { en: "Slideshow", ar: "عرض شرائح", ur: "سلائیڈ شو" },
  "prefs.backgrounds.custom": { en: "Custom", ar: "مخصص", ur: "حسب ضرورت" },
  "prefs.backgrounds.slideshow.label": { en: "Show as slideshow", ar: "عرض كشرائح", ur: "سلائیڈ شو دکھائیں" },
  "prefs.backgrounds.slideshow.hint": { en: "Cycles through all images automatically", ar: "يتنقل بين جميع الصور تلقائياً", ur: "تمام تصاویر کے درمیان خودبخود چلتا ہے" },
  "prefs.backgrounds.loading": { en: "Loading images...", ar: "جار تحميل الصور...", ur: "تصاویر لوڈ ہو رہی ہیں..." },
  "prefs.backgrounds.default": { en: "Default", ar: "افتراضي", ur: "ڈیفالٹ" },
  "prefs.backgrounds.empty": { en: "No images available", ar: "لا توجد صور متاحة", ur: "کوئی تصویر دستیاب نہیں" },

  /* ─── App Install ─── */
  "appInstall.installing": { en: "Installing", ar: "جار تثبيت", ur: "انسٹال ہو رہا ہے" },
  "appInstall.hint": { en: "This only happens once", ar: "يحدث هذا مرة واحدة فقط", ur: "یہ صرف ایک بار ہوتا ہے" },
  "appLaunch.opening": { en: "Opening", ar: "جارٍ الفتح", ur: "کھولا جا رہا ہے" },
  "appLaunch.hint": { en: "Please wait a moment…", ar: "يرجى الانتظار لحظة…", ur: "براہ کرم ایک لمحہ انتظار کریں…" },

  /* ─── Offline Banner ─── */
  "offline.title": { en: "No Internet Connection", ar: "لا يوجد اتصال بالإنترنت", ur: "انٹرنیٹ کنکشن نہیں" },
  "offline.subtitle": { en: "Showing last saved content. Connect to WiFi to refresh.", ar: "يتم عرض المحتوى المحفوظ. اتصل بالواي فاي للتحديث.", ur: "آخری محفوظ مواد دکھایا جا رہا ہے۔" },
  "offline.openWifi": { en: "Open WiFi Settings", ar: "فتح إعدادات الواي فاي", ur: "وائی فائی سیٹنگز کھولیں" },
  "offline.adminPin": { en: "Continue Offline", ar: "الاستمرار بدون اتصال", ur: "آف لائن جاری رکھیں" },
  "offline.enterPin": { en: "Enter admin PIN", ar: "أدخل رمز PIN للمسؤول", ur: "ایڈمن PIN درج کریں" },
  "offline.cancel": { en: "Cancel", ar: "إلغاء", ur: "منسوخ" },

  /* ─── Updates ─── */
  "update.available": { en: "New update available", ar: "تحديث جديد متاح", ur: "نیا اپ ڈیٹ دستیاب ہے" },
  "update.body": { en: "Refresh to get the latest version.", ar: "حدّث للحصول على أحدث نسخة.", ur: "تازہ ترین ورژن حاصل کرنے کے لیے ریفریش کریں۔" },
  "update.reload": { en: "Update now", ar: "حدث الآن", ur: "ابھی اپ ڈیٹ کریں" },

  /* ─── Continue where you left off (home card) ─── */
  "continue.action": { en: "Continue", ar: "متابعة", ur: "جاری رکھیں" },
  "continue.justNow": { en: "Left just now", ar: "غادرت للتو", ur: "ابھی ابھی چھوڑا" },
  "continue.minAgo": { en: "Left {0} min ago", ar: "غادرت قبل {0} دقيقة", ur: "{0} منٹ پہلے چھوڑا" },
  "continue.hoursAgo": { en: "Left {0} h ago", ar: "غادرت قبل {0} ساعة", ur: "{0} گھنٹے پہلے چھوڑا" },
  "continue.dismiss": { en: "Dismiss", ar: "إخفاء", ur: "ہٹائیں" },
  "continue.titleWithName": { en: "Continue {0}", ar: "تابع {0}", ur: "{0} جاری رکھیں" },
  "continue.dragHint": { en: "Drag to move it anywhere", ar: "اسحبه لنقله إلى أي مكان", ur: "اسے کہیں بھی لے جانے کے لیے گھسیٹیں" },
  "continue.game.memory": { en: "Memory Match", ar: "لعبة الذاكرة", ur: "میموری میچ" },
  "continue.game.tictactoe": { en: "Tic-Tac-Toe", ar: "إكس-أو", ur: "ٹک ٹیک ٹو" },
  "continue.game.puzzle": { en: "Sliding Puzzle", ar: "لعبة الألغاز", ur: "سلائیڈنگ پزل" },
  "continue.game.colormatch": { en: "Color Match", ar: "تطابق الألوان", ur: "رنگوں کا میچ" },
  "continue.game.patternmemory": { en: "Pattern Memory", ar: "ذاكرة الأنماط", ur: "پیٹرن میموری" },
  "continue.game.emojimatch": { en: "Emoji Match", ar: "تطابق الرموز", ur: "ایموجی میچ" },
  "continue.game.wordsearch": { en: "Word Search", ar: "البحث عن الكلمات", ur: "الفاظ کی تلاش" },
  "continue.game.brainmath": { en: "Brain Math", ar: "رياضيات العقل", ur: "دماغی ریاضی" },
  "continue.game.triviaquiz": { en: "Trivia Quiz", ar: "مسابقة المعلومات", ur: "معلوماتی کوئز" },
  "continue.game.picturepuzzle": { en: "Puzzle", ar: "لعبة الألغاز", ur: "پزل" },
  "continue.game.wordchain": { en: "Word Chain", ar: "سلسلة الكلمات", ur: "الفاظ کی زنجیر" },

  /* ─── First-run Onboarding Wizard ─── */
  "onboarding.header.title": { en: "Setup your Preferences", ar: "إعداد تفضيلاتك", ur: "اپنی ترجیحات ترتیب دیں" },
  "onboarding.header.subtitle": { en: "Let's personalize your screen for your stay", ar: "لنخصّص شاشتك طوال فترة إقامتك", ur: "آئیے آپ کے قیام کے لیے اسکرین کو ذاتی بنائیں" },
  "onboarding.progress": { en: "Step {0} of {1}", ar: "الخطوة {0} من {1}", ur: "مرحلہ {0} از {1}" },
  "onboarding.next": { en: "Next", ar: "التالي", ur: "اگلا" },

  "onboarding.welcome.title": { en: "Welcome", ar: "أهلاً بك", ur: "خوش آمدید" },
  "onboarding.welcome.hello": { en: "Hello {0}", ar: "مرحباً {0}", ur: "ہیلو {0}" },
  "onboarding.welcome.body": { en: "Welcome to {0}. This is your personal screen for your stay: entertainment, hospital services and a way to stay connected, all in one place. Two quick questions and it's ready for you.", ar: "أهلاً بك في {0}. هذه شاشتك الشخصية طوال فترة إقامتك: ترفيه وخدمات المستشفى ووسيلة للبقاء على تواصل، كل ذلك في مكان واحد. سؤالان سريعان وتصبح جاهزة لك.", ur: "{0} میں خوش آمدید۔ یہ آپ کے قیام کے لیے آپ کی ذاتی اسکرین ہے: تفریح، ہسپتال کی خدمات، اور رابطے میں رہنے کا ذریعہ، سب ایک جگہ۔ بس دو مختصر سوال اور یہ آپ کے لیے تیار ہے۔" },
  "onboarding.welcome.start": { en: "Get started", ar: "ابدأ", ur: "شروع کریں" },

  "onboarding.language.title": { en: "Which language do you prefer?", ar: "ما اللغة التي تفضلها؟", ur: "آپ کون سی زبان پسند کرتے ہیں؟" },

  "onboarding.pin.title": { en: "Set a PIN for next log-ins", ar: "عيّن رمز PIN لتسجيلات الدخول القادمة", ur: "اگلی بار لاگ اِن کے لیے PIN سیٹ کریں" },
  "onboarding.pin.set": { en: "Set PIN", ar: "تعيين رمز PIN", ur: "PIN سیٹ کریں" },
  "onboarding.pin.alreadySet": { en: "A PIN is already set on this screen.", ar: "تم تعيين رمز PIN بالفعل على هذه الشاشة.", ur: "اس اسکرین پر پہلے سے PIN سیٹ ہے۔" },

  "onboarding.consent.title": { en: "One last step", ar: "خطوة أخيرة", ur: "آخری مرحلہ" },
  "onboarding.consent.tour.before": { en: "I've watched the ", ar: "لقد شاهدت ", ur: "میں نے " },
  "onboarding.consent.tour.link": { en: "welcome slideshow", ar: "عرض الشرائح الترحيبي", ur: "خوش آمدید سلائیڈ شو" },
  "onboarding.consent.tour.after": { en: "", ar: "", ur: " دیکھ لیا ہے" },
  "onboarding.consent.terms.before": { en: "I agree to the ", ar: "أوافق على ", ur: "میں " },
  "onboarding.consent.terms.link": { en: "Terms & Conditions", ar: "الشروط والأحكام", ur: "شرائط و ضوابط" },
  "onboarding.consent.terms.after": { en: "", ar: "", ur: " سے متفق ہوں" },
  "onboarding.consent.startWithTour": { en: "Start with a tour", ar: "ابدأ مع الجولة", ur: "ٹور کے ساتھ شروع کریں" },
  "onboarding.consent.startNow": { en: "Start now", ar: "ابدأ الآن", ur: "ابھی شروع کریں" },

  /* ─── My Preferences: Setup your Preferences ─── */
  "prefs.setup":            { en: "Setup your Preferences", ar: "إعداد تفضيلاتك", ur: "اپنی ترجیحات ترتیب دیں" },
  "prefs.setup.incomplete": { en: "Finish setting up your screen", ar: "أكمل إعداد شاشتك", ur: "اپنی اسکرین کی ترتیب مکمل کریں" },
  "prefs.setup.review":     { en: "Review or change your setup", ar: "راجع أو غيّر إعدادك", ur: "اپنی ترتیب دیکھیں یا بدلیں" },

  /* ─── My Preferences: Clear my data ─── */
  "prefs.clearData": { en: "Clear my data", ar: "مسح بياناتي", ur: "میرا ڈیٹا صاف کریں" },
  "prefs.clearData.subtitle": { en: "Manage your stored data", ar: "إدارة بياناتك المخزنة", ur: "اپنا محفوظ ڈیٹا منظم کریں" },
  "prefs.clearData.everything": { en: "Clear everything", ar: "مسح كل شيء", ur: "سب کچھ صاف کریں" },
  "prefs.clearData.everything.sub": { en: "Erases everything, including your PIN, and starts setup again from the beginning.", ar: "يمسح كل شيء، بما في ذلك رمز PIN، ويبدأ الإعداد من جديد.", ur: "PIN سمیت سب کچھ مٹا دیتا ہے، اور سیٹ اپ شروع سے دوبارہ شروع ہوتا ہے۔" },
  "prefs.clearData.userOnly": { en: "Clear my data", ar: "مسح بياناتي", ur: "میرا ڈیٹا صاف کریں" },
  "prefs.clearData.userOnly.sub": { en: "Clears your activity but keeps your setup, including your PIN.", ar: "يمسح نشاطك مع الاحتفاظ بإعداداتك، بما في ذلك رمز PIN.", ur: "آپ کی سرگرمی صاف کرتا ہے لیکن PIN سمیت آپ کا سیٹ اپ برقرار رکھتا ہے۔" },
  "prefs.clearData.done": { en: "Your data has been cleared.", ar: "تم مسح بياناتك.", ur: "آپ کا ڈیٹا صاف کر دیا گیا ہے۔" },

  /* ─── PIN / NFC setup (shared with onboarding) ─── */
  "pinSetup.title": { en: "Set up a PIN", ar: "إعداد رمز PIN", ur: "PIN سیٹ کریں" },
  "pinSetup.subtitle": { en: "Choose a 4-digit PIN", ar: "اختر رمزًا سريًا من 4 أرقام", ur: "4 ہندسوں کا پن منتخب کریں" },
  "pinSetup.confirm": { en: "Enter the same PIN again", ar: "أدخل الرمز نفسه مرة أخرى", ur: "وہی پن دوبارہ درج کریں" },
  "pinSetup.mismatch": { en: "The PINs don't match. Try again.", ar: "الرمزان غير متطابقين. حاول مرة أخرى.", ur: "پن مماثل نہیں ہیں۔ دوبارہ کوشش کریں۔" },
  "pinSetup.saved": { en: "PIN saved", ar: "تم حفظ الرمز السري", ur: "پن محفوظ ہو گیا" },
  "pinSetup.removed": { en: "PIN removed", ar: "تمت إزالة الرمز السري", ur: "پن ہٹا دیا گیا" },
  "nfcSetup.title": { en: "Add NFC Card (Optional)", ar: "إضافة بطاقة NFC (اختياري)", ur: "NFC کارڈ شامل کریں (اختیاری)" },
  "nfcSetup.subtitle": { en: "Optional: add an NFC card to unlock the screen faster.", ar: "اختياري: أضف بطاقة NFC لفتح الشاشة بسرعة أكبر.", ur: "اختیاری: اسکرین جلد کھولنے کے لیے NFC کارڈ شامل کریں۔" },
  "nfcSetup.skip": { en: "Skip", ar: "تخطي", ur: "چھوڑیں" },
  "nfcSetup.pair": { en: "Add card", ar: "إضافة بطاقة", ur: "کارڈ شامل کریں" },
  "nfcSetup.tap1": { en: "Tap your NFC card", ar: "مرّر بطاقة NFC", ur: "اپنا NFC کارڈ ٹیپ کریں" },
  "nfcSetup.tap2": { en: "Tap it again to confirm", ar: "مرّرها مرة أخرى للتأكيد", ur: "تصدیق کے لیے دوبارہ ٹیپ کریں" },
  "nfcSetup.hold": { en: "Hold the card near the reader", ar: "قرّب البطاقة من القارئ", ur: "کارڈ کو ریڈر کے قریب رکھیں" },
  "nfcSetup.mismatch": { en: "NFC cards do not match", ar: "البطاقتان غير متطابقتين", ur: "NFC کارڈ مماثل نہیں ہیں" }
};

/* ── Number Localization ── */
export function localizeNumber(n: number | string, locale: Locale): string {
  const s = String(n);
  if (locale === "ar") {
    return s.replace(/[0-9]/g, w => "٠١٢٣٤٥٦٧٨٩"[+w]);
  }
  return s;
}

/**
 * Arabic-Indic and Persian digits back to 0-9.
 *
 * An Arabic keyboard types ٠١٢٣٤٥٦٧٨٩, and JavaScript's \d matches none of
 * them. A field that filters to \d therefore drops every keystroke and shows
 * nothing, with no error and nothing to correct — the patient is simply left
 * pressing keys at a box that will not fill in. Take what they typed and
 * store the digits it means.
 */
/**
 * Which way a line of text wants to sit.
 *
 * For a field that is still empty. `dir="auto"` reads the VALUE, and an empty
 * value gives it nothing to read, so the browser falls back to left-to-right
 * and an Arabic placeholder starts from the wrong edge — which is how a form
 * that was otherwise laid out right to left had its examples beginning on the
 * left. Handing it the placeholder's own direction fixes that without
 * guessing from the locale: an English hint inside an Arabic session is still
 * an English hint, and still belongs on the left.
 *
 * Arabic, its supplements and presentation forms, Hebrew — the Urdu here is
 * Arabic script and is covered by the first range.
 */
export function textDirection(text: string): "rtl" | "ltr" {
  return /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/.test(text)
    ? "rtl"
    : "ltr";
}

export function toLatinDigits(input: string): string {
  return input
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0));
}



/* ── Target-specific translator ── */
export function translateWithLocale(key: string, locale: Locale): string {
  const entry = translations[key];
  if (!entry) return key;
  return entry[locale] ?? entry.en ?? key;
}

/* ── Translator function factory ── */
function createT(locale: Locale) {
  return function t(key: string, ...args: (string | number)[]): string {
    const entry = translations[key];
    if (!entry) return key;
    let str = entry[locale] ?? entry.en ?? key;
    args.forEach((arg, i) => {
      str = str.replace(`{${i}}`, String(arg));
    });
    return str;
  };
}

/* ── Hook ── */
export function useLocale() {
  const { theme, locale: ctxLocale } = useTheme();
  const locale: Locale = ctxLocale ?? "en";
  const isRTL = locale === "ar" || locale === "ur";
  const dir = isRTL ? "rtl" : "ltr";
  const fontFamily = isRTL ? theme.fontFamilyAr : theme.fontFamily;
  const t = createT(locale);
  return { t, locale, isRTL, dir, fontFamily, localizeNumber: (n: number | string) => localizeNumber(n, locale) };
}