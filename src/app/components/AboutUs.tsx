import { useState } from "react";
import { Info, FileText, Play, Film, Trophy, Star, Medal, Zap, Globe, MapPin } from "lucide-react";
import { useTheme, TYPE_SCALE, WEIGHT } from "./ThemeContext";
import { useLocale } from "./i18n";
import { InternalPageHeader } from "./InternalPageHeader";
import { useCanvasSize } from "../lib/canvasSize";
import { pageRail, pageRailCard, pageRailItem, pageRailContentPad } from "./pageRail";
import { useCmsHospital, useCmsAboutUs } from '../../lib/useCmsContent';
import { ApiImage } from "./ApiImage";
import logoImg from "../../assets/496960c397c9050764df477822163c6970cb738d.webp";
import dnaImg from "../../assets/7d25bcb72cca7f6efa0a0c3b850e8605d6d73401.webp";
import numbersImg from "../../assets/f59e36074e912058a9f8c7099b196139f6e61a09.webp";
import accreditationsImg from "../../assets/cdfa0dd6c88e1a32f4db54520c3e02d140955b11.webp";
import careMedInBriefEn from "../../assets/InbreifCareMed.webp";
import careMedInBriefAr from "../../assets/InbreifCareMedAr.webp";
import numbersEn from "../../assets/NumbersEn.webp";
import numbersAr from "../../assets/NumbersAr.webp";
import accredsImg from "../../assets/accreds.webp";
import dallahDna from "../../assets/dallah-dna.webp";
import dallahAwardsAr from "../../assets/dallah-awards-ar.webp";
import dallahAwardsEn from "../../assets/dallah-awards-en.webp";
import dallahAccredsAr from "../../assets/dallah-accreds-ar.webp";
import dallahAccredsEn from "../../assets/dallah-accreds-en.webp";
import dsfhAchievementBanner from "../../assets/dsfh_jeddah_achievement_banner.webp";
import imcVideo from "../../assets/IMC.mp4";
import imcDna from "../../assets/about-imc.webp";
import imcAccreds from "../../assets/accredsimc.webp";
import imcHistory from "../../assets/imchistory.webp";
import careinnDna from "../../assets/careinn-about-dna.webp";
import careinnDnaAr from "../../assets/careinn-about-dna-ar.webp";
import careinnParticipations from "../../assets/careinn-participations.webp";
import careinnCertifications from "../../assets/careinn-certifications.webp";
import careinnClients from "../../assets/careinn-clients.webp";

import burjeelDna from "../../assets/BurjeelDNA.webp";
import burjeelNumbers from "../../assets/BurjeelNumbers.webp";
import burjeelServices from "../../assets/BurjeelServices.webp";
import burjeelAccreds from "../../assets/burjeelaccreds.webp";

import primeAccreds from "../../assets/prime-accreditations.webp";
import kauhHeroImg from "../../assets/kauh-hero.webp";
import shifaaAccreds from "../../assets/shifaa-accreds.webp";
import andalusiaAccreds from "../../assets/andalusia-accreds.webp";
import { useCloseWhenHidden } from "../lib/screenSections";
import qumcAccreds from "../../assets/qumc-accreditations.png";
import ksumcAccreds from "../../assets/ksumc-accreditations.png";
interface AboutSection {
  id: string;
  title: string;
  titleKey: string;
  content?: string;
  image?: string;
  video?: string; // YouTube video ID
}

const dallahPatientRightsEn = `• Receive a copy of the Patient and Family Bill of Rights and Responsibilities from the Reception, Admission Office, or Nursing Staff. If, for any reason, you cannot understand it, please contact the Customer Service Officer for help on Dallah Hospital- Namar Telephone 011/ 8275555, extension 1717, 1710 ، Dallah Hospital - Alnakheel telephone 011/299-5555, extension 3399, 4841, and 5735
• Receive comprehensive care given without discrimination by competent personnel who respect your personal values and beliefs as per hospital rules and regulations and Saudi laws.
• Expect emergency procedure to be carried out according to the medical priority of the case and without unnecessary delay.
• Have appropriate assessment and management of pain.
• Participate in decisions involving your health care.
• Be provided with information upon discharge, of your continuing health care requirements and how to meet them.
• Receive written general consent when you come for treatment for the first time.
• Sign the necessary informed consent after giving all necessary information explained as interpreted prior to any surgery or invasive procedure, blood or blood components transfusion or anesthesia or procedural sedation or high risk procedures and treatments.
• The Unique needs of dying patient will be recognized, respected and addressed in the care process without contradicting with the hospital rules and regulations and Saudi laws.
• Know the identity of your physician, nurses and other health care giver.
• You can seek a second opinion without fear to compromise the service provided to you. (As per the hospital financial rules and regulations) and Customer Services on extension Dallah Hospital- Namar 1717, 1710 ، Dallah Hospital - Alnakheel extension 3399, 4841, will initiate the second opinion procedure as per hospital rules and regulations.
• Receive complete and current information from your treating doctor "once final diagnosis is defined" regarding the diagnosis and the medical condition, consent, planned care and treatment, the outcome of care, any anticipated outcomes of care and treatment, changes in your health status, potential benefits and drawbacks of proposed treatment, likelihood of successful treatment, possible problems related to recovery and possible results of non-treatment in terms that you can understand (Interpreter is available, if needed).
• Refuse / discontinue the treatment to the extent permitted by law and to be informed about the potential consequences and responsibilities related to such decisions and you will be asked to sign a form prepared for that purpose. You will be informed about the available care and treatment alternatives.
• Receive upon your request an appropriate explanation of the cost of your treatment.
• Voice complaint regarding your care through the Customer Service Office, Ext. Dallah Hospital- Namar 1717, 1710 ، Dallah Hospital - Alnakheel 4844, 3399, or through the Suggestion Boxes. The result of the investigation will be relayed to you by Complaint unit as soon as possible on extension Dallah Hospital- Namar 1717، Dallah Hospital - Alnakheel 5533.
• Know, upon your request, other available sources of care for your condition and other alternative treatment inside or outside the hospital.
• Protect your privacy while receiving services.
• Have your medical record confidentially protected from loss or misuse and read only by individuals involved in your care or by individuals authorized by law or third-party contractual agreement.
• Be provided with safe environment surrounding your care within the framework established by the hospital.
• Be provided with a safety mechanism for your valuables from loss or theft, when needed.
• Be protected from physical, verbal and psychological assault.
• Be informed on how to seek assistance when you have any concerns about your condition.
• We do support your decision if you decide to donate organ or tissue although we don't provide this service in Dallah Hospital. For more information, you can call the Saudi Center for Organ and Tissue Transplantation on Toll Free 800-124-5500 and land line 011/ 445-1100.`;

const dallahPatientRightsAr = `سيقوم مكتب الاستقبال أو طاقم التمريض بتقديم نسخة مكتوبة من وثيقة حقوق وواجبات المرضى لكل مراجع. وفي حال كانت لديكم أي استفسارات بشأن الوثيقة، يرجى الاتصال بقسم خدمة العملاء: دلّه النخيل 2995555/011 التحويلات 5735 / 4841 / 3399 | دلّه نمار 8275555 / 011 التحويلات 1717 /1710.

تلتزم دلّه الصحية بضمان الحقوق التالية لجميع المرضى:

• الحصول على رعاية طبية بواسطة أطباء مؤهلين دون أي تمييز ومع ضمان مراعاة المعتقدات والقيم الشخصية بما لا يتعارض مع لوائح المستشفى والأنظمة المعمول بها في المملكة العربية السعودية.
• الحصول على خدمات الرعاية العاجلة في الحالات الطارئة دون تأخير بحسب الأولويات التي يحددها الطبيب.
• تقييم وعلاج وتخفيف الألم بالطرق العلاجية المتعارف عليها.
• المشاركة في اتخاذ القرارات المتعلقة بالخطة العلاجية بعد مناقشتها مع الطبيب المعالج.
• عند الخروج من المستشفى، تقديم إرشادات الخروج والتي تشمل الخطة العلاجية والإرشادات الطبية التي توضح مراحل العلاج خارج المستشفى.
• توقيع إقرار مكتوب للموافقة العامة على العلاج بالمستشفى في أول زيارة.
• طلب موافقة كتابية مسبقة قبل إجراء أي عمليات جراحية أو جراحات مناظير أو عملية نقل للدم أو مكوناته أو تخدير أو عمليات تستلزم استخدام أدوية مهدئة أو مسكنة أو إجراءات تنطوي على مخاطر خاصة أو أية إجراءات أخرى تتطلب ذلك.
• التعامل بشكل إنساني وأخلاقي واحترام الاحتياجات الاستثنائية للمرضى على فراش الموت وفقاً لما تسمح به إمكانيات المستشفى وبما لا يتعارض مع اللوائح التنظيمية للمستشفى والأنظمة السارية في المملكة العربية السعودية.
• تعريف المرضى بهوية وتخصص الطبيب وطاقم التمريض وجميع المشاركين في العلاج.
• طلب مشورة طبية ثانية للحالة المرضية دون أي تأثير على مستوى الخدمة مع الأخذ بالاعتبار قواعد وأسعار الخدمات في المستشفى، وذلك من خلال الاتصال بخدمة العملاء على التحويلات: دلّه النخيل 5735 / 4841 / 3399 | دلّه نمار 1717 /1710.
• الحصول على معلومات من الطبيب المعالج بشأن الحالة المرضية بمجرد تشخيصها، وكذلك خطة العلاج المقترحة، واحتمالات النجاح، وأي تغيرات قد تطرأ على الحالة الصحية وسبب هذه التغيرات، والعلاجات البديلة المتوفرة، والمشاكل المتوقعة أثناء العلاج، والنتائج المتوقعة في حالة رفض العلاج. كما يحق للمرضى الحصول على مترجم في حال شكلت اللغة عائقاً يحول دون فهم تفاصيل العلاج.
• يحق للمرضى رفض أو إيقاف العلاج بما لا يتعارض مع الأنظمة المعمول بها، وسيتم إعلامهم بالتبعات الصحية والمسؤوليات المترتبة على هذا القرار وطلب توقيع إقرار خطي معد لهذا الغرض.
• مناقشة تكاليف العلاج مع الأشخاص المعنيين.
• يمكن للمرضى تقديم شكوى متعلقة بأي تقصير في الرعاية الطبية من خلال مكتب خدمات العملاء، تحويلة رقم (النخيل: 4841 / 3399، نمار: 1717 /1710). يمكن وضع الشكوى في صندوق الشكاوى، وسيتم إبلاغ المريض بنتيجة التحقيق عن طريق وحدة الشكاوى؛ تحويلة النخيل: 5533، نمار: 1717.
• طلب معرفة الأماكن الأخرى التي توفر العلاج المطلوب للحالة المرضية والبدائل المتاحة داخل وخارج المستشفى.
• الحفاظ على أعلى درجات الخصوصية أثناء تلقي الخدمة الطبية.
• الحفاظ على سرية معلومات المرضى، بما في ذلك الملف الطبي وحمايته من الضياع وسوء الاستعمال مع ضمان توفيره فقط للأشخاص المعنيين بالعلاج أو الجهات الرسمية المصرح لها بذلك أو الجهة المتعاقدة مع المستشفى لأغراض العلاج في حال تم طلب ذلك وفقاً للعقد الموقع.
• توفير بيئة آمنة من الأخطار أثناء العلاج.
• الحفاظ على المقتنيات الشخصية من السرقة والضياع وفقاً لأنظمة المستشفى.
• حماية المرضى من أي اعتداء جسدي أو نفسي أو لفظي.
• يحق للمرضى طلب المساعدة ومعرفة جميع التفاصيل المتعلقة بالحالة المرضية.
• في حال قرر المرضى التبرع بالأعضاء، يقدم المستشفى الدعم في مجال التواصل مع الجهة المسؤولة عن نقل الأعضاء باعتبار أن هذه الخدمة غير متوفرة. للمزيد من المعلومات، يرجى الاتصال بالمركز السعودي لنقل الأعضاء عبر رقم الهاتف المجاني: 8001245500 / 0114451100.`;

const dallahAccreditationsText = ``; // Replaced by images

/* ── Dr. Soliman Fakeeh Hospital — Patient Rights & Responsibilities ── */
const dsfhPatientRightsEn = `Being a patient at Fakeeh Care, you have the right to:

1. Know your rights and responsibilities.
2. Open a medical file at no expenses.
3. Expect respectful care without discrimination as to race, color, religion, sex, nationality or source of payment of hospital bill and that your values, believes & spiritual needs will be respected.
4. Choose your treating physician, & ask for second opinion if you want as per the hospital regulation.
5. Know the identity & specialty of the attending physician & all members involved in the care plan team.
6. Doctors and all the other health care providers are required to disinfect their hands and wear medical gloves.
7. Receive a reasonable explanation & information relevant to your diagnosis, management plan, treatment & expected outcomes & to have the chance to ask questions & have clear answers before you sign any consent form.
8. Prohibit limiting patients to a specific pharmacy, hospital, or laboratory without giving them the right to choose.
9. A follow-up visit free of charge within fourteen days of the initial visit.
10. Get a pain assessment & management during your stay.
11. Refuse on your responsibility to undergo a test or intervention or stay in the hospital.
12. Prohibit keeping newborns or corpse due to unpaid medical debt.
13. Be treated with privacy where all your medical & non-medical information to be kept with confidentiality consistent with providing you adequate medical care & consistent with the hospital and kingdom rules & regulation.
14. Get copies of your medical reports upon request.
15. Be transferred to another hospital upon your request if your condition permits the transfer.
16. Know the estimated cost for any required admission or procedure & receive adequate explanation of the charges in Arabic.
17. Receive the right treatment in the right time without any discrimination as to socioeconomic status and according to the policies and procedures of treatment eligibility of the facility.
18. Never take any picture of you or your condition without your permission and to be used only for scientific purposes.
19. Express your concerns, suggestions, compliment, ethical inquiry or submit a complaint & receive feedback.
20. Be treated in safe and secured environment.`;

const dsfhPatientRightsAr = `يحق للمريض لدى مستشفى الدكتور سليمان فقيه أن:

١. يتعرف على حقوقه وواجباته.
٢. فتح الملف الطبي بدون مقابل مالي.
٣. تلقى أفضل رعاية صحية ممكنة بغض النظر عن عرقه أو دينه أو ملته أو جنسه أو جنسيته أو عن مصدر سداد فاتورة العلاج، وأن تحترم معتقداته وعاداته وتقاليده واحتياجاته الروحية والدينية.
٤. يختار طبيبه المعالج، كما يحق له الحصول على رأي طبيب آخر في نفس التخصص إذا رغب في ذلك وفقاً للإجراءات المتبعة.
٥. يعرف اسم وتخصص الطبيب المعالج وأفراد الفريق الطبي المشارك في تقديم الرعاية الطبية.
٦. التأكد أن الطبيب وجميع الكوادر الطبية الأخرى قد قاموا بتعقيم اليدين ولبس القفاز الطبي واتخذوا الإجراءات الكاملة لحمايتك عند الكشف عليك.
٧. يتلقى تفسيراً وافياً عن تشخيص حالته، وعن الخطة العلاجية وعن النتيجة المتوقعة من العلاج، ويحق له الحصول على أي معلومات يطلبها من طبيبه المعالج قبل التوقيع بالموافقة على الخضوع لأي إجراء طبي أو علاجي، كما يحق له معرفة لوائح المستشفى وأنظمتها ذات الصلة بحالته أو بعلاجه إذا رغب في ذلك.
٨. عدم إلزام المريض التوجه إلى صيدلية معينة أو مستشفى أو مختبر محدد وللمريض حق الاختيار.
٩. أن تكون المراجعة بشكل مجاني خلال أربعة عشر يوماً من تاريخ الكشف الأولي.
١٠. تقييم إحساسه بالألم بدقة ويعطى العلاج اللازم أثناء علاجه بالمستشفى.
١١. يرفض على مسؤوليته الشخصية الخضوع لأي اختبار أو علاج وكذلك التنويم بالمستشفى.
١٢. عدم احتجاز الأطفال حديثي الولادة أو جثمان المتوفى أو تأخير الخروج بسبب المطالبات المالية.
١٣. تتوفر له الخصوصية التامة وأن يتم الحفاظ على سرية المعلومات الخاصة به بما يتناسب مع أنظمة المستشفى والبلاد.
١٤. يحصل على تقرير طبي مفصل عن حالته أو نسخة من نتائج الفحوصات والتحاليل الموجودة في ملفه الطبي إذا رغب في ذلك.
١٥. يتم نقله إلى أي مؤسسة طبية أخرى بناء على طلبه إذا كانت حالته الصحية تسمح بذلك.
١٦. يعرف تكلفة الخدمات التي يحتاجها قبل إجرائها وقبل التنويم بالمستشفى ومراجعة تفاصيل فاتورة حسابه وكذلك الحصول على تعليل وافٍ لبنود الفاتورة باللغة العربية.
١٧. الحصول على الرعاية الطبية العاجلة الإسعافية (حتى استقرار حالتك) دون تأخير وذلك حسب الأولوية التي يحددها الطبيب بغض النظر عن القدرة على تحمل الأعباء المالية المترتبة على ذلك.
١٨. عدم تصوير حالتك إلا بموافقتك وأن تكون لأغراض علمية.
١٩. يعبر عن رأيه في الخدمات المقدمة إليه وتقديم أي اقتراحات أو استفسارات تتعلق بآداب ممارسة مهنة الطب أو تسجيل شكوى وأن يحصل على رد على ما قدمه.
٢٠. يعالج في بيئة صحية وآمنة.`;

const dsfhPatientResponsibilitiesEn = `In order to provide you with an optimal care, we expect from you and your family to assume the following responsibilities:

1. Provide the treating physician & care providers with adequate & accurate information about past illnesses, hospitalization, medication & other matters relating to your health history.
2. Cooperate with all hospital personnel & ask questions if you don't understand direction & procedures.
3. Not to take any drug that has not been prescribed by your physician.
4. Comply with the hospital rules & regulations in case of refusing the planned diagnostic, therapeutic or surgical procedure.
5. Be considerate of other patients & ask your visitors to be so as well.
6. Be accountable of paying for all services rendered. A patient doesn't have the right to leave the hospital before having paid his/her entire medical bill or submitting the approval of contracted third party payers.
7. Respect all hospital staff and treat them in an appropriate manner.
8. Photography within the hospital facilities without permission is strictly prohibited.`;

const dsfhPatientResponsibilitiesAr = `على المرضى وذويهم ضرورة الالتزام بما يلي حتى نستطيع تقديم الخدمة المرجوة التي تنال رضاكم:

١. تزويد الطبيب والفريق الطبي المعالج وبدقة بكافة المعلومات المطلوبة عن الحالة الصحية للمريض.
٢. التعاون مع موظفي المستشفى وعدم التردد عن الاستفسار منهم عن أي من الأمور المتعلقة بحالة المريض الصحية.
٣. عدم تناول أي دواء لم يتم وصفه بواسطة الطبيب المعالج أثناء العلاج.
٤. الالتزام بتنفيذ تعليمات المستشفى والإجراءات المتبعة في حال رفض أي من الإجراءات التشخيصية أو العلاجية أو الجراحية أو البقاء في المستشفى.
٥. مراعاة حقوق ومشاعر المرضى الآخرين بالمستشفى وأن يحث زائريه على مراعاتها أيضاً بالالتزام بالهدوء وبأوقات الزيارة المحددة.
٦. الالتزام بسداد قيمة تكاليف العلاج والخدمات المقدمة إليه والإقامة بالمستشفى، ولا يحق للمريض أن يغادر المستشفى قبل سداد تكاليف العلاج كاملة أو تقديم موافقة سداد من الجهة المعنية المتعاقدة مع المستشفى.
٧. احترام موظفي المستشفى ومعاملتهم بطريقة لائقة.
٨. يمنع التصوير منعاً باتاً بدون إذن داخل مرافق المستشفى.`;

/* ── Prime Hospital — About Us content ── */
const primeDna = `Personalised Care Personally!

At Prime Hospital, care is personal, warm, and complete. Every patient is treated as an individual, with attention to their unique needs at every step of their journey.

Our Brand Identity
• Tagline — "Personalised Care Personally!"
• Primary Colour — Orange, reflecting warmth and human connection
• Secondary Colour — Grey, reflecting reliability and trust
• Typeface — Montserrat

Our Values
• Personalised Care — treatment tailored to each individual
• Warmth — compassion in every interaction
• Reliability — dependable, consistent quality of care
• Completeness — comprehensive services under one roof`;

const primeNumbers = `Prime Hospital at a Glance

• 100+ Beds — comprehensive inpatient capacity
• 30+ Specialties — a full range of medical and surgical care
• 15+ Years of Service — trusted care in Dubai
• 200+ Doctors & Specialists — experienced multidisciplinary teams
• 500,000+ Patients Served — and growing every year

* Indicative figures.`;

const primeServices = `Centres of Excellence & Specialties

• Cardiology — advanced heart care and diagnostics
• Orthopaedics — joint, bone, and sports injury care
• Neurology — brain, spine, and nervous system care
• Paediatrics — dedicated care for infants and children
• Obstetrics & Gynaecology — women's health and maternity
• Emergency Care — 24/7 emergency and critical care

Supporting Services
• General & Internal Medicine
• Surgery & Day-Care Procedures
• Radiology & Advanced Imaging
• Laboratory & Diagnostics
• Pharmacy Services`;

const primeDigital = `Digital Care at Your Fingertips

• Online Appointment Booking — schedule visits anytime, anywhere
• Patient Portal — view reports, records, and visit history
• Telemedicine — virtual consultations with our specialists
• Mobile App — manage appointments and health on the go
• Digital Check-In — faster, paperless registration`;

/* ── KAUH (Shifa Portal) — About Us content ── */
const kauhDnaEn = `Shifaa — Our Identity

King Abdulaziz University Hospital is a fully integrated academic teaching hospital affiliated with King Abdulaziz University in Jeddah, operating under the Shifaa health system. The hospital brings together outstanding healthcare, medical education, and scientific research to serve the community.

Our Visual Identity
• Brand Name — Shifaa
• Primary Colour — Green (#2BAD8A), a symbol of healing and giving
• Secondary Colour — Dark Green, a symbol of authenticity and trust
• Brand Typeface — Almarai / Mulish

Our Values
• Academic Excellence — care grounded in the latest medical research and science
• Patient First — comprehensive, integrated care centred on the patient's needs
• Innovation — a medical environment that fosters scientific research and development
• Community Partnership — serving the university community and patients from across the Kingdom`;

const kauhDnaAr = `شفاء — هوية المستشفى

مستشفى جامعة الملك عبدالعزيز هو مستشفى أكاديمي جامعي متكامل يرتبط بجامعة الملك عبدالعزيز في جدة، ويعمل تحت مظلة نظام الشفاء الصحي. يجمع المستشفى بين الرعاية الصحية المتميزة والتعليم الطبي والبحث العلمي لخدمة المجتمع.

هويتنا البصرية
• الاسم التجاري — شفاء
• اللون الرئيسي — الأخضر (#2BAD8A)، رمز الشفاء والعطاء
• اللون الثانوي — الأخضر الداكن، رمز الأصالة والثقة
• خط الهوية — Almarai / Mulish

قيمنا
• التميز الأكاديمي — رعاية قائمة على أحدث الأبحاث والعلوم الطبية
• المريض أولاً — رعاية شاملة ومتكاملة تتمحور حول احتياجات المريض
• الابتكار — بيئة طبية محفّزة للبحث العلمي والتطوير
• الشراكة المجتمعية — خدمة المجتمع الجامعي والمرضى من مختلف أنحاء المملكة`;

const kauhNumbersEn = `King Abdulaziz University Hospital — Numbers & Achievements

• 900+ Beds — comprehensive inpatient capacity
• 50+ Medical Specialties — from the finest subspecialties to general care
• 1,000+ Doctors & Academics — an elite team of medical and teaching staff
• 200,000+ Visitors Annually — a growing number of patients who trust our care
• 40+ Years of Excellence — a long-standing legacy in academic healthcare
• An Active Research Environment — distinguished international scientific output and medical research

* Indicative figures.`;

const kauhNumbersAr = `مستشفى جامعة الملك عبدالعزيز — أرقام وإنجازات

• +900 سرير — طاقة استيعابية شاملة للمرضى الداخليين
• +50 تخصصاً طبياً — من أرقى التخصصات الدقيقة والعامة
• +1,000 طبيب وأكاديمي — نخبة من الكوادر الطبية والتعليمية
• +200,000 مراجع سنوياً — أعداد متزايدة من المرضى موثوق بخدمتهم
• +40 عاماً من التميز — تاريخ راسخ في الرعاية الصحية الأكاديمية
• بيئة بحثية نشطة — إنتاج علمي وأبحاث طبية دولية مميزة

* أرقام تقريبية.`;

const kauhServicesEn = `Specialties & Medical Centres

Key Medical Specialties
• Emergency Medicine & Critical Care — 24/7
• Cardiology & Vascular Diseases
• Oncology, Chemotherapy & Radiotherapy
• Neurology, Neurosurgery, Brain & Spine
• Orthopaedics, Joint Surgery & Sports Medicine
• Paediatrics & Neonatology
• Women's Health, Obstetrics & Gynaecology
• Dentistry & Oral Surgery
• Internal Medicine & Subspecialties

Support Services
• Advanced Diagnostic Imaging (MRI, CT, PET-CT)
• Laboratories & Medical Analysis
• Clinical Pharmacy
• Rehabilitation & Physical Therapy
• Therapeutic Nutrition & Health Counselling
• Home Healthcare & Follow-up`;

const kauhServicesAr = `التخصصات والمراكز الطبية

تخصصات طبية رئيسية
• طب الطوارئ والعناية المركزة — 24/7
• أمراض القلب والأوعية الدموية
• الأورام والعلاج الكيميائي والإشعاعي
• طب وجراحة الأعصاب والمخ والعمود الفقري
• جراحة العظام والمفاصل وطب الرياضة
• طب الأطفال وحديثي الولادة
• صحة المرأة والتوليد والنساء
• طب الأسنان والجراحة الفموية
• طب الباطنة والتخصصات الدقيقة

خدمات داعمة
• الأشعة التشخيصية المتقدمة (MRI، CT، PET-CT)
• المختبرات والتحاليل الطبية
• الصيدلانية السريرية
• إعادة التأهيل والعلاج الطبيعي
• التغذية العلاجية والإرشاد الصحي
• الرعاية المنزلية والمتابعة`;

const kauhDigitalEn = `Shifaa Digital Portal — Smart Services for a Comfortable Patient

Patient Portal (Shifaa Portal)
• Book appointments online anytime
• View test results and medical reports
• Follow your treatment plan and prescriptions
• Communicate directly with your care team
• View your visit history and medical record

In-Hospital Digital Services
• Interactive CareInn15 bedside screen
• Order meals and hotel services electronically
• Entertainment and smart room services
• Communicate digitally with the nursing team

Remote Care
• Video medical consultations (Telemedicine)
• Home monitoring for chronic patients
• King Abdulaziz University health app`;

const kauhDigitalAr = `بوابة شفاء الرقمية — خدمات ذكية لمريض مريح

بوابة المريض الإلكترونية (Shifaa Portal)
• حجز المواعيد عبر الإنترنت في أي وقت
• الاطلاع على نتائج الفحوصات والتقارير الطبية
• متابعة خطة العلاج والوصفات الدوائية
• التواصل المباشر مع فريق الرعاية
• عرض سجل الزيارات والتاريخ الطبي

الخدمات الرقمية داخل المستشفى
• شاشة CareInn15 التفاعلية بجانب السرير
• طلب الوجبات والخدمات الفندقية إلكترونياً
• الترفيه وخدمات الغرفة الذكية
• التواصل مع فريق التمريض رقمياً

الرعاية عن بُعد
• الاستشارات الطبية عبر الفيديو (Telemedicine)
• متابعة المرضى المزمنين من المنزل
• تطبيق جامعة الملك عبدالعزيز الصحي`;
const andalusiaDna = `Andalusia DNA
Our Identity

At Andalusia Health, our identity is built around excellence in patient care, continuous innovation, and medical leadership.

Our Core Values
Patient First
Quality & Safety
Compassion
Integrity
Innovation
Teamwork
Excellence
Community Responsibility

Every member of our organization is dedicated to delivering healthcare with professionalism, respect, and empathy.`;

const andalusiaNumbers = `Andalusia In Numbers
Andalusia Health by the Numbers
40+ Years of healthcare excellence
10+ Hospitals across Saudi Arabia and Egypt
40+ Medical Centers
3,000+ Physicians
6,000+ Healthcare Professionals
100+ Medical Specialties
Millions of Patients Served
Internationally Accredited Healthcare Facilities

Figures are approximate and intended for presentation purposes.`;

const andalusiaServices = `Services
Comprehensive Healthcare Services

Andalusia Health provides a wide range of healthcare services designed to meet the needs of patients and their families.

Clinical Services
Emergency Medicine
Family Medicine
Internal Medicine
Cardiology
Orthopedics
Pediatrics
Obstetrics & Gynecology
General Surgery
Oncology
Neurology
Radiology
Laboratory Services
Rehabilitation Services

Our multidisciplinary teams work together to deliver high-quality, personalized care using the latest medical technologies.`;

const andalusiaDigital = `Digital Services
Smart Healthcare Experience

Andalusia Health leverages digital technologies to make healthcare more convenient, accessible, and efficient.

Digital Solutions
Online Appointment Booking
Electronic Medical Records
Patient Portal
Telemedicine Services
Digital Laboratory Results
Radiology Reports
Prescription Management
Mobile Health Applications
Secure Patient Communication

Our digital ecosystem helps patients stay connected with their healthcare providers anytime and anywhere.`;

const qumcDnaEn = `QUMC DNA
Our Identity

Qassim University Medical Center is the first specialized academic medical city in the Qassim region, providing healthcare to citizens and residents across all of the region's governorates.

Vision
National leadership in healthcare, research and sustainability, with effective national and global partnerships.

Mission
To provide high-quality, safe and integrated healthcare centered on the beneficiary, along with research and advisory services that support sustainable national development, in a well-governed environment that fosters innovation, technology and partnership.

Our Values
Belonging
Transparency
Innovation
Commitment
Fairness
Quality
Teamwork
Excellence

We aspire to deliver world-class care and to be the best locally by meeting the highest standards in care, education and scientific research.`;

const qumcDnaAr = `هوية المدينة الطبية
من نحن

تُعد المدينة الطبية بجامعة القصيم أول مدينة طبية أكاديمية متخصصة في منطقة القصيم، تقدّم الرعاية الصحية لمواطني المنطقة والمقيمين فيها، وتخدم بموقعها الاستراتيجي جميع محافظات المنطقة.

الرؤية
ريادة وطنية متميزة في تقديم الرعاية الصحية والبحث والاستدامة، وشراكة فاعلة وطنياً وعالمياً.

الرسالة
تقديم خدمات صحية عالية الجودة، آمنة ومتكاملة، تتمحور حول المستفيد، إلى جانب خدمات بحثية واستشارية تعزّز التنمية الوطنية المستدامة، في بيئة محوكمة تُفعّل الابتكار والتقنية والشراكة.

قيمنا
الانتماء
الشفافية
الابتكار
الالتزام
العدالة
الجودة
العمل الجماعي
التميز

نتطلع إلى تقديم رعاية طبية بمستوى عالمي، وأن نكون الأفضل محلياً بتلبية أعلى المعايير في الرعاية والتعليم والبحث العلمي.`;

const qumcNumbersEn = `QUMC In Numbers
Qassim University Medical Center by the Numbers
2018 Opened by the Custodian of the Two Holy Mosques, King Salman bin Abdulaziz
330,000 m² medical city campus
400-bed capacity at the University Hospital
100 beds currently in service
64 inpatient beds
36 urgent care beds
98.95% CBAHI accreditation score (August 2025)

The medical city comprises two main buildings: the University Hospital and the Outpatient Clinics building, home to the Abdullah Al-Othaim Diabetes Center.`;

const qumcNumbersAr = `المدينة الطبية في أرقام
المدينة الطبية بجامعة القصيم بالأرقام
2018 افتتحها خادم الحرمين الشريفين الملك سلمان بن عبدالعزيز
330,000 متر مربع مساحة المدينة الطبية
400 سرير الطاقة الاستيعابية للمستشفى الجامعي
100 سرير في الخدمة حالياً
64 سريراً في أقسام التنويم
36 سريراً في أقسام الرعاية العاجلة
98.95% نتيجة اعتماد سباهي (أغسطس 2025)

تضم المدينة الطبية مبنيين رئيسيين: مبنى المستشفى الجامعي، ومبنى العيادات الخارجية الذي يضم مركز عبدالله العثيم للسكري.`;

const qumcServicesEn = `Services
Medical Departments and Clinics

Qassim University Medical Center offers integrated specialized care through the University Hospital and its outpatient clinics.

Medical Departments
Emergency Medicine
Internal Medicine
Family Medicine
Pediatrics
Obstetrics & Gynecology
General Surgery
Orthopedic Surgery
Neurosurgery
Urology, Infertility & IVF
Cardiology & Cardiac Catheterization
Ophthalmology
Ear, Nose & Throat
Dermatology
Psychiatry
Oral & Dental Health
Anesthesia
Radiology
Physical Therapy & Rehabilitation

Specialized Center
Abdullah Al-Othaim Diabetes Center

Supporting Medical Services
Laboratory & Blood Bank
Pharmacy
Clinical Nutrition
Health Education`;

const qumcServicesAr = `الخدمات
الأقسام الطبية والعيادات

تقدّم المدينة الطبية بجامعة القصيم رعاية تخصصية متكاملة من خلال المستشفى الجامعي والعيادات الخارجية.

الأقسام الطبية
طب الطوارئ
الطب الباطني
طب الأسرة
طب الأطفال
النساء والولادة
الجراحة العامة
جراحة العظام
جراحة المخ والأعصاب
جراحة المسالك والعقم والحقن المجهري
القلب والقسطرة القلبية
طب وجراحة العيون
الأنف والأذن والحنجرة
الجلدية
الطب النفسي
صحة الفم والأسنان
التخدير
الأشعة
العلاج الطبيعي والتأهيل

مركز تخصصي
مركز عبدالله العثيم للسكري

الخدمات الطبية المساندة
المختبر وبنك الدم
الخدمات الصيدلانية
التغذية
التثقيف الصحي`;

const qumcDigitalEn = `Digital Services
Online Patient Services

Patient and visitor services are available online at qumc.edu.sa.

Available Online
Patient Rights
Frequently Asked Questions — how to open a medical file and who is eligible for care
Clinic Hours

Clinic Hours
University Hospital: 8:00 AM – 4:00 PM
Outpatient Clinics: 8:00 AM – 4:00 PM
Blood Draw: 8:00 AM – 1:00 PM`;

const qumcDigitalAr = `الخدمات الرقمية
خدمات المرضى والمراجعين

تتوفر خدمات المرضى والمراجعين إلكترونياً عبر الموقع الرسمي qumc.edu.sa.

الخدمات المتاحة
حقوق المرضى
الأسئلة الشائعة — طريقة فتح الملف الطبي والفئات المستحقة للخدمة
مواعيد العيادات

مواعيد العيادات
المستشفى الجامعي: 8:00 ص – 4:00 م
العيادات الخارجية: 8:00 ص – 4:00 م
سحب الدم: 8:00 ص – 1:00 م`;

const ksumcDnaEn = `KSUMC DNA
Our Identity

King Saud University Medical City is an integrated academic medical institution of King Saud University, founded in 1957. It combines extensive medical expertise with administrative excellence to provide comprehensive healthcare to international standards.

Vision
To be a global academic medical leader that advances the practice of medicine and nurtures future generations of healthcare professionals.

Mission
Providing excellent healthcare to our patients and promoting education, research and innovation.

Our Values
Advanced Education
Accountability
Quality
Patient-Centricity
Innovation
Excellence

We aim to transform integrated healthcare through medical education, training and scientific research, while providing leading healthcare services that enhance community health and quality of life.`;

const ksumcDnaAr = `هوية المدينة الطبية
من نحن

المدينة الطبية الجامعية صرح طبي أكاديمي متكامل تابع لجامعة الملك سعود التي تأسست عام 1957م، يجمع بين الخبرة الطبية الواسعة والتميز الإداري لتقديم رعاية صحية شاملة بمعايير عالمية.

الرؤية
أن نكون صرحاً طبياً أكاديمياً عالمياً يعمل على تطوير ممارسة الطب وتنشئة الأجيال القادمة من المتخصصين في الرعاية الصحية.

الرسالة
تقديم رعاية صحية ممتازة لمرضانا، وتعزيز التعليم والبحث والابتكار.

قيمنا
التعليم المتقدم
المساءلة
الجودة
التركيز على المريض
الابتكار
التميز

نسعى إلى إحداث نقلة نوعية في إدارة الرعاية الصحية المتكاملة عبر الارتقاء بالتعليم الطبي والتدريب والبحث العلمي، وتقديم خدمات صحية رائدة تعزّز صحة المجتمع وجودة الحياة.`;

const ksumcNumbersEn = `KSUMC In Numbers
King Saud University Medical City by the Numbers
3 Major university hospitals
About 1,800 beds
1,300+ Full-time physicians
853 Resident doctors
2,072 Healthcare professionals (approx.)
668,541+ Outpatient visits in 2025
206,916 Emergency cases in 2025
72,126 Inpatient admissions in 2025
25,310 Surgical procedures in 2025 (approx.)
60,000+ Families served by the "A Doctor for Each Family" initiative
10+ Patented medical devices
261+ Scientific papers

Milestones
First smart cochlear implant
First corneal endothelial transplant
Guinness World Record: the world's largest dental hospital`;

const ksumcNumbersAr = `المدينة الطبية في أرقام
المدينة الطبية الجامعية بالأرقام
3 مستشفيات جامعية رئيسية
نحو 1,800 سرير
أكثر من 1,300 طبيب بدوام كامل
853 طبيباً مقيماً
نحو 2,072 من الكوادر الصحية
أكثر من 668,541 مراجعاً في العيادات الخارجية عام 2025م
206,916 حالة في أقسام الطوارئ عام 2025م
72,126 حالة تنويم عام 2025م
نحو 25,310 عملية جراحية عام 2025م
أكثر من 60,000 أسرة تخدمها مبادرة "طبيب لكل أسرة"
أكثر من 10 أجهزة طبية مسجلة ببراءات اختراع
أكثر من 261 بحثاً علمياً

إنجازات رائدة
أول زراعة قوقعة ذكية
أول زراعة لبطانة القرنية
رقم قياسي في موسوعة غينيس: أكبر مستشفى أسنان في العالم`;

const ksumcServicesEn = `Services
Hospitals and Specialized Centers

King Saud University Medical City is a tertiary academic medical center providing specialized care through its university hospitals and medical centers.

University Hospitals
King Khalid University Hospital
King Abdulaziz University Hospital — the first teaching hospital established in the Kingdom
University Dental Hospital — the first fully integrated teaching dental hospital in the Kingdom

Specialized Medical Centers
University Family Medicine Center
University Diabetes Center
King Fahad Cardiac Center
University Oncology Center
King Abdullah Ear Specialists Center
University Center for Sleep Medicine and Research
Center of Excellence in Sports Medicine
HAYAT Center — for combating sudden cardiac death

Key services include oncology, family medicine, diabetes care, cardiac care, sleep medicine and cochlear implant surgery.`;

const ksumcServicesAr = `الخدمات
المستشفيات والمراكز التخصصية

المدينة الطبية الجامعية مركز طبي أكاديمي من المستوى الثالث، يقدّم الرعاية التخصصية من خلال مستشفياته الجامعية ومراكزه الطبية.

المستشفيات الجامعية
مستشفى الملك خالد الجامعي
مستشفى الملك عبدالعزيز الجامعي — أول مستشفى تعليمي في المملكة
مستشفى طب الأسنان الجامعي — أول مستشفى تعليمي متكامل لطب الأسنان في المملكة

المراكز الطبية التخصصية
مركز طب الأسرة الجامعي
المركز الجامعي للسكري
مركز الملك فهد لطب وجراحة القلب
المركز الجامعي للأورام
مركز الملك عبدالله التخصصي للأذن
المركز الجامعي لطب وأبحاث النوم
مركز التميز في الطب الرياضي
مركز حياة — لمكافحة الوفاة القلبية المفاجئة

ومن أبرز خدماتنا: علاج الأورام، وطب الأسرة، ورعاية مرضى السكري، وأمراض القلب، وطب النوم، وجراحات زراعة القوقعة.`;

const ksumcDigitalEn = `Digital Services
SiHi — KSUMC Patient Portal

SiHi (صحي) is the official patient app of King Saud University Medical City, available on the App Store and Google Play in Arabic and English.

In the App
Appointments and visits
Laboratory results
Medications
Radiology images
Medical reports
Health education
Sign-in with Nafath

Download SiHi to stay up to date with your medical file at the Medical City.`;

const ksumcDigitalAr = `الخدمات الرقمية
تطبيق صحي — بوابة المرضى

تطبيق "صحي" هو التطبيق الرسمي لمرضى المدينة الطبية الجامعية بجامعة الملك سعود، ومتاح على متجر App Store وGoogle Play باللغتين العربية والإنجليزية.

خدمات التطبيق
المواعيد والزيارات
نتائج المختبر
الأدوية
صور الأشعة
التقارير الطبية
التثقيف الصحي
تسجيل الدخول عبر نفاذ

حمّل تطبيق "صحي" لتبقى على اطلاع دائم بملفك الطبي في المدينة الطبية.`;

const getSections = (themeId: string, isRTL: boolean, locale: string): AboutSection[] => [
  {
    id: "hospital",
    title: themeId === "dallah" ? "About Dallah" : "Our Hospital",
    titleKey: themeId === "dallah" ? "about.aboutDallah" : "about.ourHospital",
    video: themeId === "burjeel" ? "OH71A4YxCG4" : themeId === "imc" ? imcVideo : themeId === "careinn" ? (locale === "ar" ? "5ZQofr0sVn4" : "pbnYEIewk6Q") : themeId === "caremed" ? "HW7Od_8C3_I" : themeId === "dallah" ? "JPgxKaOQf3s" : themeId === "prime" ? "qM3E7ALQ4TM" : themeId === "kauh" ? "DlQlpgq8Z0s" : themeId === "andalusia" ? "_YdW8et9WSw" : themeId === "qumc" ? "YroBXrQ-Vb4" : themeId === "ksumc" ? "BO_CSH1fUH0" : "4VXy7_qn608",
  },
  {
    id: "dna",
    title: themeId === "caremed" ? "CareMed InBrief" : themeId === "dallah" ? "Dallah DNA" : themeId === "prime" ? "Prime DNA" : themeId === "kauh" ? "شفاء — هويتنا" : themeId === "andalusia" ? "Andalusia DNA" : themeId === "qumc" ? "QUMC DNA" : themeId === "ksumc" ? "KSUMC DNA" : "Fakeeh Care DNA",
    titleKey: themeId === "caremed" ? "about.caremedInBrief" : themeId === "dallah" ? "about.dallahDna" : "about.dna",
    ...(themeId === "prime"
      ? { content: primeDna }
      : themeId === "kauh"
      ? { content: locale === "ar" ? kauhDnaAr : kauhDnaEn }
      : themeId === "andalusia"
      ? { content: andalusiaDna }
      : themeId === "qumc"
      ? { content: locale === "ar" ? qumcDnaAr : qumcDnaEn }
      : themeId === "ksumc"
      ? { content: locale === "ar" ? ksumcDnaAr : ksumcDnaEn }
      : { image: themeId === "burjeel" ? burjeelDna : themeId === "careinn" ? (isRTL ? careinnDnaAr : careinnDna) : themeId === "imc" ? imcDna : themeId === "dallah" ? dallahDna : themeId === "caremed" ? (isRTL ? careMedInBriefAr : careMedInBriefEn) : dnaImg }),
  },
  ...(themeId === "careinn" ? [] : [{
    id: "numbers",
    title: themeId === "imc" ? "IMC History" : themeId === "caremed" ? "CareMed In Numbers" : themeId === "dallah" ? "Accreditations" : themeId === "prime" ? "Prime In Numbers" : themeId === "kauh" ? "شفاء — أرقام وإنجازات" : themeId === "andalusia" ? "Andalusia In Numbers" : themeId === "qumc" ? "QUMC In Numbers" : themeId === "ksumc" ? "KSUMC In Numbers" : "Fakeeh In Numbers",
    titleKey: themeId === "imc" ? "about.imcHistory" : themeId === "dallah" ? "about.accreditations" : "about.numbers",
    ...(themeId === "prime"
      ? { content: primeNumbers }
      : themeId === "kauh"
      ? { content: locale === "ar" ? kauhNumbersAr : kauhNumbersEn }
      : themeId === "andalusia"
      ? { content: andalusiaNumbers }
      : themeId === "qumc"
      ? { content: locale === "ar" ? qumcNumbersAr : qumcNumbersEn }
      : themeId === "ksumc"
      ? { content: locale === "ar" ? ksumcNumbersAr : ksumcNumbersEn }
      : { image: themeId === "burjeel" ? burjeelNumbers : themeId === "imc" ? imcHistory : themeId === "dallah" ? (isRTL ? dallahAccredsAr : dallahAccredsEn) : themeId === "caremed" ? (isRTL ? numbersAr : numbersEn) : numbersImg }),
  }]),
  {
    id: "services",
    title: "Services",
    titleKey: "about.services",
    image: themeId === "burjeel" ? burjeelServices : undefined,
    content: themeId === "burjeel" ? undefined : themeId === "andalusia" ? andalusiaServices : themeId === "qumc" ? (locale === "ar" ? qumcServicesAr : qumcServicesEn) : themeId === "ksumc" ? (locale === "ar" ? ksumcServicesAr : ksumcServicesEn) : themeId === "kauh" ? (locale === "ar" ? kauhServicesAr : kauhServicesEn) : themeId === "prime" ? primeServices : themeId === "careinn"
      ? (locale === "ar" ? `• CareInn15
شاشة تفاعلية بجانب السرير تتيح للمرضى سهولة الوصول إلى خدمات المستشفى والترفيه والطلبات والمعلومات الأساسية أثناء إقامتهم. توفر تجربة أكثر تواصلاً وراحة داخل الغرفة.

• CareTV
تجربة تلفزيون ذكية في المستشفى تجلب خدمات المرضى والمعلومات والترفيه إلى شاشة الغرفة. تساعد المستشفيات على تحويل التلفزيون إلى نقطة اتصال أكثر فائدة وتتمحور حول المريض.

• CareSign
حل لافتات رقمية لغرف المرضى وأبواب العيادات، يعرض معلومات الغرفة أو الطبيب أو الزيارة بوضوح. يحسن التواصل ويدعم بيئة رعاية أكثر تنظيماً.

• CareSuite
منصة تشغيلية تساعد فرق المستشفى على إدارة حالة الغرف وطلبات الخدمة والتدبير المنزلي وسير العمل اليومي. تحسن التنسيق بين الأقسام وتدعم أوقات استجابة أسرع.

• CareConnect
حل تواصل افتراضي يربط المرضى بفرق الرعاية من خلال تفاعلات رقمية منظمة. يدعم الاستشارة عن بُعد والمتابعة وتسهيل التواصل خلال رحلة المريض.` : `• CareInn15
An interactive bedside screen that gives patients easy access to hospital services, entertainment, requests, and key information during their stay. It supports a more connected and comfortable in-room experience.

• CareTV
A smart hospital TV experience that brings patient services, information, and entertainment to the room screen. It helps hospitals turn the TV into a more useful and patient-centered touchpoint.

• CareSign
A digital signage solution for patient rooms and clinic doors, displaying relevant room, doctor, or visit information clearly. It improves communication and supports a more organized care environment.

• CareSuite
An operational platform that helps hospital teams manage room status, service requests, housekeeping, and daily workflows. It improves coordination between departments and supports faster response times.

• CareConnect
A virtual communication solution that connects patients with care teams through structured digital interactions. It supports remote consultation, follow-up, and easier communication during the patient journey.`)
      : `Comprehensive Medical & Surgical Services

Emergency & Critical Care
• 24/7 Emergency Department
• Intensive Care Units (ICU/NICU/PICU)
• Advanced Life Support

Specialty Centers
• Cardiac Care & Interventional Cardiology
• Oncology & Cancer Treatment
• Orthopedics & Joint Replacement
• Neurology & Neurosurgery
• Women's Health & Maternity
• Pediatrics & Neonatology

Diagnostic Services
• Advanced Imaging (MRI, CT, PET-CT)
• Laboratory Medicine
• Interventional Radiology

Support Services
• Pharmacy Services
• Rehabilitation & Physical Therapy
• Nutrition & Dietary Counseling
• Home Healthcare`,
  },
  {
    id: "accreditations",
    title: themeId === "careinn" ? "Certifications" : themeId === "dallah" ? "Awards" : themeId === "kauh" ? "الاعتمادات والجوائز" : "Accreditations",
    titleKey: themeId === "careinn" ? "about.certifications" : themeId === "dallah" ? "about.awards" : "about.accreditations",
    image: themeId === "burjeel" ? burjeelAccreds : themeId === "careinn" ? careinnCertifications : themeId === "imc" ? imcAccreds : themeId === "dallah" ? (isRTL ? dallahAwardsAr : dallahAwardsEn) : themeId === "caremed" ? accredsImg : themeId === "prime" ? primeAccreds : themeId === "kauh" ? shifaaAccreds : themeId === "andalusia" ? andalusiaAccreds : themeId === "qumc" ? qumcAccreds : themeId === "ksumc" ? ksumcAccreds : accreditationsImg,
  },
  {
    id: "digital",
    title: themeId === "careinn" ? "Participations" : themeId === "dallah" ? "Patient Rights" : themeId === "kauh" ? "بوابة شفاء الرقمية" : "Digital Services",
    titleKey: themeId === "careinn" ? "about.participations" : themeId === "dallah" ? "about.patientRights" : "about.digital",
    ...(themeId === "careinn"
      ? { image: careinnParticipations }
      : { content: themeId === "andalusia" ? andalusiaDigital : themeId === "qumc" ? (locale === "ar" ? qumcDigitalAr : qumcDigitalEn) : themeId === "ksumc" ? (locale === "ar" ? ksumcDigitalAr : ksumcDigitalEn) : themeId === "kauh" ? (locale === "ar" ? kauhDigitalAr : kauhDigitalEn) : themeId === "dallah" ? (isRTL ? dallahPatientRightsAr : dallahPatientRightsEn) : themeId === "prime" ? primeDigital : `Connected Care at Your Fingertips

Patient Portal
• View lab results & medical records
• Schedule appointments online
• Communicate with your care team
• Access educational resources

Mobile Health App
• Track medications & vital signs
• Receive appointment reminders
• Virtual consultations (telemedicine)
• Health & wellness content

In-Room Technology
• Bedside entertainment system
• Digital meal ordering
• Real-time care team communication
• Educational videos & resources

Smart Hospital Features
• Electronic Health Records (EHR)
• AI-assisted diagnostics
• Robotic surgery capabilities
• Advanced patient monitoring systems` }),
  },
  ...(themeId === "dsfh"
    ? [
        {
          id: "patientRights",
          title: "Patient Rights",
          titleKey: "about.patientRights",
          content: isRTL ? dsfhPatientRightsAr : dsfhPatientRightsEn,
        },
        {
          id: "patientResponsibilities",
          title: "Patient Responsibilities",
          titleKey: "about.patientResponsibilities",
          content: isRTL ? dsfhPatientResponsibilitiesAr : dsfhPatientResponsibilitiesEn,
        },
      ]
    : []),
  ...(themeId === "dsfh" || themeId === "kauh"
    ? [
        {
          id: "achievements",
          title: themeId === "kauh" ? "إنجازات شفاء" : "Achievements",
          titleKey: "about.achievements",
        },
      ]
    : []),
  ...(themeId === "careinn"
    ? [
        {
          id: "clients",
          title: "Clients",
          titleKey: "about.clients",
          image: careinnClients,
        },
      ]
    : []),
];

export function AboutUs({ onClose }: { onClose: () => void }) {
  useCloseWhenHidden("about-hospital", onClose);
  const { theme } = useTheme();
  const { t, isRTL, locale } = useLocale();
  const { compact, portrait } = useCanvasSize();
  /* Portrait (every size): the sections run across the top as a strip, so
     the pictures and video get the screen's full width. */
  const strip = portrait;
  const sections = getSections(theme.id, isRTL, locale);
  const [activeSection, setActiveSection] = useState(sections[0].id);
  const [videoPlaying, setVideoPlaying] = useState(false);

  const currentSection = sections.find((s) => s.id === activeSection) || sections[0];
  // Bundled video file (path/extension) vs. a bare YouTube video ID
  const isFileVideo = !!currentSection.video && /[/.]/.test(currentSection.video);

  // Reset video playing state when switching sections
  const handleSectionChange = (id: string) => {
    setActiveSection(id);
    setVideoPlaying(false);
  };

  const cmsHospital = useCmsHospital();
  const aboutUsCms = useCmsAboutUs(cmsHospital.data?.documentId, locale as any);

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col"
      style={{
        background: theme.pageGradient,
        animation: "aboutUsIn 0.2s ease-out",
      }}
    >
      {/* Hospital background image */}
      <ApiImage
        src={theme.heroImageUrl}
        alt=""
        aria-hidden
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
        style={{ opacity: 0.08, mixBlendMode: "luminosity", userSelect: "none" }}
      />
      <style>{`
        @keyframes aboutUsIn {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes contentFadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .about-tabs-sidebar::-webkit-scrollbar {
          display: none;
        }
        .about-tabs-sidebar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .about-content-wrapper {
          animation: contentFadeIn 0.3s ease-out;
        }
        .about-content-wrapper::-webkit-scrollbar {
          width: 4px;
        }
        .about-content-wrapper::-webkit-scrollbar-track {
          background: transparent;
          margin: 4px 0;
        }
        .about-content-wrapper::-webkit-scrollbar-thumb {
          background: var(--hbs-primary-subtle);
          border-radius: 100px;
        }
        .about-content-wrapper::-webkit-scrollbar-thumb:active {
          background: var(--hbs-primary);
          opacity: 0.35;
        }
        .about-content-wrapper {
          scrollbar-width: thin;
          scrollbar-color: var(--hbs-primary-subtle) transparent;
        }
        .about-scrollable-content::-webkit-scrollbar {
          width: 4px;
        }
        .about-scrollable-content::-webkit-scrollbar-track {
          background: transparent;
          margin: 4px 0;
        }
        .about-scrollable-content::-webkit-scrollbar-thumb {
          background: var(--hbs-primary-subtle);
          border-radius: 100px;
        }
        .about-scrollable-content::-webkit-scrollbar-thumb:active {
          background: var(--hbs-primary);
          opacity: 0.35;
        }
        .about-scrollable-content {
          scrollbar-width: thin;
          scrollbar-color: var(--hbs-primary-subtle) transparent;
        }
      `}</style>

      {/* Header */}
      <InternalPageHeader
        title={t("about.title")}
        icon={<Info size={26} strokeWidth={2} />}
        onClose={onClose}
      />

      {/* Main Content Area */}
      {/* Phones: the section buttons become a sideways strip above the
          content sheet (pageRail), and the logo plate is left out. */}
      <div className={`flex-1 min-h-0 relative z-10 ${compact ? "gap-3 px-4 pb-4" : strip ? "gap-4 px-12 pb-8" : "gap-8 px-16 pb-10"}`} style={pageRailCard(strip)}>
        {/* Left Sidebar — Vertical Tabs */}
        <div
          className="shrink-0 flex flex-col gap-6"
          style={{
            width: strip ? "100%" : "280px",
          }}
        >
          {/* Hospital Logo */}
          {!strip && <a
            href={theme.id === "imc" ? `https://www.imc.med.sa/${locale}` : theme.hospitalWebsiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-3xl overflow-hidden flex items-center justify-center transition-transform hover:scale-[1.02] active:scale-[0.98]"
            style={{
              // Must follow the theme: theme.logoUrl serves the white mark in
              // dark mode, which would be invisible on a hardcoded white plate.
              backgroundColor: theme.surface,
              border: theme.engagementCardBorder,
              boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
              padding: "20px 28px",
              height: "140px",
              display: "flex",
              textDecoration: "none",
            }}
          >
            <ApiImage
              src={theme.logoUrl}
              alt={theme.hospitalName}
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
                objectFit: "contain",
              }}
            />
          </a>}

          {/* Tabs Container */}
          <div
            className={strip ? "about-tabs-sidebar" : "flex-1 flex flex-col gap-3 overflow-y-auto about-tabs-sidebar"}
            style={strip ? { ...pageRail(true, 280, "transparent"), padding: 0 } : undefined}
          >
            {sections.map((section) => {
              const isActive = section.id === activeSection;
              return (
                <button
                  key={section.id}
                  onClick={() => handleSectionChange(section.id)}
                  className="flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-transform cursor-pointer hover:scale-[1.01] active:scale-[0.98]"
                  style={{
                    backgroundColor: isActive
                      ? "rgba(255,255,255,0.2)"
                      : "rgba(255,255,255,0.08)",
                    border: "2px solid transparent",
                    borderColor: isActive ? "rgba(255,255,255,0.35)" : "transparent",
                    textAlign: isRTL ? "right" : "left",
                    ...pageRailItem(strip),
                  }}
                >
                  <div
                    className="shrink-0 flex items-center justify-center"
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "12px",
                      backgroundColor: isActive ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.12)",
                      color: isActive ? "#FFFFFF" : "rgba(255,255,255,0.7)",
                    }}
                  >
                    <FileText size={22} />
                  </div>
                  <span
                    className="flex-1"
                    style={{
                      fontFamily: theme.fontFamily,
                      fontSize: TYPE_SCALE.md,
                      fontWeight: isActive ? 700 : 600,
                      color: isActive ? "#FFFFFF" : "rgba(255,255,255,0.8)",
                      lineHeight: "20px",
                    }}
                  >
                    {t(section.titleKey, theme.hospitalShortName)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center Content Area */}
        <div
          className={`${portrait ? "min-h-0" : "flex-1"} rounded-3xl overflow-hidden relative`}
          style={{
            /* Portrait: the sheet is as tall as what it holds (a video is a
               16:9 strip, not a white page with a picture adrift in it), and
               scrolls once that is taller than the screen. */
            ...(portrait ? { flex: "0 1 auto" } : {}),
            /* Token, not a white wash: this sheet is the page's reading
               surface, and a literal white kept the content light while the
               rest of the app went dark. */
            backgroundColor: theme.surface,
            boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
          }}
        >
          <div
            key={currentSection.id}
            className={`${portrait ? "max-h-full overflow-y-auto" : "h-full"} flex flex-col about-content-wrapper ${compact ? "" : "px-12 py-6"}`}
            style={compact ? { padding: pageRailContentPad(true) } : undefined}
          >
            {/* Section Title - Only show for text-based sections */}
            {currentSection.content && (
              <h3
                style={{
                  fontFamily: theme.fontFamily,
                  fontSize: TYPE_SCALE["2xl"],
                  fontWeight: WEIGHT.bold,
                  color: theme.primaryOn,
                  marginBottom: "24px",
                  letterSpacing: "-0.5px",
                  flexShrink: 0,
                }}
              >
                {currentSection.id === "hospital" 
                  ? (aboutUsCms.data?.title ?? t(currentSection.titleKey, theme.hospitalShortName))
                  : t(currentSection.titleKey, theme.hospitalShortName)}
              </h3>
            )}

            {/* Section Image (if exists). Portrait: full width at its own
                height — the sheet sizes itself around it. */}
            {currentSection.image && (
              <div className={`rounded-2xl overflow-hidden flex items-center justify-center ${portrait ? "shrink-0" : "flex-1"}`}>
                <ApiImage
                  src={currentSection.image}
                  alt={currentSection.title}
                  className={portrait ? "w-full h-auto" : "w-full h-full object-contain"}
                />
              </div>
            )}

            {/* Section Video (if exists) */}
            {currentSection.video && (
              <div className={`rounded-2xl overflow-hidden relative ${portrait ? "shrink-0 w-full" : "flex-1"}`} style={{ backgroundColor: "#0a0a14", ...(portrait ? { aspectRatio: "16 / 9" } : {}) }}>
                {!videoPlaying ? (
                  /* Thumbnail with play button */
                  <button
                    onClick={() => setVideoPlaying(true)}
                    className="absolute inset-0 w-full h-full cursor-pointer group"
                    style={{ border: "none", padding: 0, background: "none" }}
                    aria-label="Play video"
                  >
                    {/* Cover image taken from the video itself — YouTube poster frame,
                        or the first frame for bundled video files. */}
                    {isFileVideo ? (
                      <video
                        src={currentSection.video}
                        className="absolute inset-0 w-full h-full object-cover"
                        style={{ filter: "brightness(0.7)" }}
                        preload="metadata"
                        muted
                        playsInline
                      />
                    ) : (
                      <img
                        src={`https://img.youtube.com/vi/${currentSection.video}/maxresdefault.jpg`}
                        alt={currentSection.title}
                        className="absolute inset-0 w-full h-full object-cover"
                        style={{ filter: "brightness(0.7)" }}
                        onError={(e) => {
                          // maxresdefault is missing for some uploads — fall back to hqdefault
                          const img = e.currentTarget;
                          if (!img.src.endsWith("hqdefault.jpg")) {
                            img.src = `https://img.youtube.com/vi/${currentSection.video}/hqdefault.jpg`;
                          }
                        }}
                      />
                    )}
                    {/* Dark gradient overlay */}
                    <div
                      className="absolute inset-0"
                      style={{ background: "linear-gradient(transparent 40%, rgba(0,0,0,0.5) 100%)" }}
                    />
                    {/* Play button */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                      <div
                        className="flex items-center justify-center rounded-full transition-transform group-hover:scale-110 group-active:scale-95"
                        style={{
                          width: "80px",
                          height: "80px",
                          backgroundColor: theme.primary,
                          boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
                        }}
                      >
                        <Play size={36} fill="#fff" style={{ color: "#fff", marginLeft: "4px" }} />
                      </div>
                      <span
                        style={{
                          fontFamily: theme.fontFamily,
                          fontSize: TYPE_SCALE.lg,
                          fontWeight: WEIGHT.semibold,
                          color: "#fff",
                          textShadow: "0 2px 8px rgba(0,0,0,0.4)",
                        }}
                      >
                        {t("about.watchVideo")}
                      </span>
                    </div>
                    {/* Film icon badge */}
                    <div
                      className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full"
                      style={{ backgroundColor: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)" }}
                    >
                      <Film size={14} style={{ color: "#fff" }} />
                      <span style={{ fontFamily: theme.fontFamily, fontSize: "12px", fontWeight: WEIGHT.semibold, color: "#fff" }}>
                        {t("about.video")}
                      </span>
                    </div>
                  </button>
                ) : (
                  isFileVideo ? (
                    <video
                      className="absolute inset-0 w-full h-full object-contain bg-black"
                      src={currentSection.video}
                      controls
                      autoPlay
                    />
                  ) : (
                    <iframe
                      className="absolute inset-0 w-full h-full"
                      src={`https://www.youtube.com/embed/${currentSection.video}?autoplay=1&rel=0`}
                      title={currentSection.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  )
                )}
              </div>
            )}

            {/* Section Content */}
            {currentSection.id === "achievements" && (theme.id === "dsfh" || theme.id === "kauh") ? (
              <div className="flex-1 overflow-y-auto about-scrollable-content flex flex-col gap-6 pt-2">
                {/* Achievement Banner — DSFH uses banner image, KAUH uses hero photo */}
                <div className="shrink-0 rounded-3xl overflow-hidden shadow-sm border border-gray-100" style={{ height: compact ? "160px" : "240px" }}>
                  <ApiImage
                    src={theme.id === "kauh" ? kauhHeroImg : dsfhAchievementBanner}
                    alt="Latest achievements"
                    className="w-full h-full object-cover"
                    style={theme.id === "kauh" ? { objectPosition: "50% 35%" } : undefined}
                  />
                </div>

                <div className={`grid gap-6 ${compact ? "grid-cols-1" : "grid-cols-2"}`}>
                  {theme.id === "kauh" ? (
                    [
                      { icon: <Trophy size={28} color={theme.primaryOn} />, title: locale === "ar" ? "اعتماد JCI الدولي" : "International JCI Accreditation", desc: locale === "ar" ? "اعتماد مستشفى جامعة الملك عبدالعزيز من قِبل المنظمة الدولية لاعتماد المستشفيات (JCI)، تأكيداً لأعلى معايير الجودة والسلامة." : "Accreditation of King Abdulaziz University Hospital by Joint Commission International (JCI), affirming the highest standards of quality and safety." },
                      { icon: <Star size={28} color={theme.primaryOn} />, title: locale === "ar" ? "مركز للتميز الأكاديمي" : "A Centre of Academic Excellence", desc: locale === "ar" ? "الحصول على تصنيف متقدم ضمن مراكز التميز الأكاديمي والطبي على مستوى المملكة العربية السعودية." : "Achieving an advanced ranking among centres of academic and medical excellence across the Kingdom of Saudi Arabia." },
                      { icon: <Zap size={28} color={theme.primaryOn} />, title: locale === "ar" ? "إنتاج بحثي دولي متميز" : "Distinguished International Research Output", desc: locale === "ar" ? "نشر مئات الأبحاث الطبية المحكّمة في مجلات دولية مرموقة سنوياً، ترسّخاً لمكانة المستشفى كمرجع علمي." : "Publishing hundreds of peer-reviewed medical papers in prestigious international journals each year, cementing the hospital's standing as a scientific reference." },
                      { icon: <Medal size={28} color={theme.primaryOn} />, title: locale === "ar" ? "ريادة الصحة الرقمية" : "Digital Health Leadership", desc: locale === "ar" ? "تطوير وتطبيق بوابة شفاء الرقمية لخدمة المرضى، ضمن مبادرات رؤية المملكة 2030 للتحول الرقمي في القطاع الصحي." : "Developing and deploying the Shifaa digital portal to serve patients, as part of Saudi Vision 2030 initiatives for digital transformation in the health sector." },
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        className={`${compact ? "p-5" : "p-8"} rounded-3xl flex flex-col gap-4 transition-transform hover:scale-[1.02]`}
                        style={{
                          backgroundColor: theme.surfaceElevated,
                          border: `1px solid ${theme.borderCardColor}`,
                          boxShadow: "0 4px 20px rgba(0,0,0,0.04)",
                          direction: isRTL ? "rtl" : "ltr",
                        }}
                      >
                        <div
                          className="w-14 h-14 rounded-2xl flex items-center justify-center"
                          style={{ backgroundColor: theme.primaryLight }}
                        >
                          {item.icon}
                        </div>
                        <div>
                          <h4
                            style={{
                              fontFamily: isRTL ? theme.fontFamilyAr : theme.fontFamily,
                              fontSize: TYPE_SCALE.lg,
                              fontWeight: 700,
                              color: theme.primaryOnLight,
                              marginBottom: "8px",
                            }}
                          >
                            {item.title}
                          </h4>
                          <p
                            style={{
                              fontFamily: isRTL ? theme.fontFamilyAr : theme.fontFamily,
                              fontSize: "14px",
                              fontWeight: 500,
                              color: theme.textBody,
                              lineHeight: 1.7,
                            }}
                          >
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    [1, 2, 3, 4].map((num) => (
                    <div
                      key={num}
                      className={`${compact ? "p-5" : "p-8"} rounded-3xl flex flex-col gap-4 transition-transform hover:scale-[1.02]`}
                      style={{
                        backgroundColor: theme.surfaceElevated,
                        border: `1px solid ${theme.borderCardColor}`,
                        boxShadow: "0 4px 20px rgba(0,0,0,0.04)"
                      }}
                    >
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center"
                      style={{ backgroundColor: theme.primaryLight }}
                    >
                      {num === 1 && <Trophy size={28} color={theme.primaryOnLight} />}
                      {num === 2 && <Star size={28} color={theme.primaryOnLight} />}
                      {num === 3 && <Zap size={28} color={theme.primaryOnLight} />}
                      {num === 4 && <Medal size={28} color={theme.primaryOnLight} />}
                    </div>
                    <div>
                      <h4
                        style={{
                          fontFamily: theme.fontFamily,
                          fontSize: TYPE_SCALE.lg,
                          fontWeight: 700,
                          color: theme.primaryOn,
                          marginBottom: "8px"
                        }}
                      >
                        {t(`about.dsfh.achievement${num}.title`)}
                      </h4>
                      <p
                        style={{
                          fontFamily: theme.fontFamily,
                          fontSize: "14px",
                          fontWeight: 500,
                          color: theme.textBody,
                          lineHeight: 1.6
                        }}
                      >
                        {t(`about.dsfh.achievement${num}.desc`)}
                      </p>
                    </div>
                  </div>
                )))}
              </div>
              </div>
            ) : currentSection.content ? (
              <div
                className="flex-1 overflow-y-auto about-scrollable-content"
                style={{
                  fontFamily: theme.fontFamily,
                  fontSize: TYPE_SCALE.md,
                  fontWeight: WEIGHT.medium,
                  color: theme.textHeading,
                  lineHeight: 1.8,
                  whiteSpace: "pre-line",
                }}
              >
                {currentSection.id === "hospital" 
                  ? (aboutUsCms.data?.body ?? currentSection.content)
                  : currentSection.content}
              </div>
            ) : null}

            {/* Prime Hospital — contact footer */}
            {theme.id === "prime" && (
              <div
                className="shrink-0 flex items-center gap-8 flex-wrap pt-4 mt-4"
                style={{ borderTop: `1px solid ${theme.primarySubtle}`, fontFamily: theme.fontFamily }}
              >
                <a
                  href={theme.hospitalWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2"
                  style={{ textDecoration: "none" }}
                >
                  <Globe size={18} color={theme.primaryOn} />
                  <span style={{ fontSize: TYPE_SCALE.sm, fontWeight: WEIGHT.semibold, color: theme.primaryOn }}>
                    {theme.hospitalWebsiteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                  </span>
                </a>
                <div className="flex items-center gap-2">
                  <MapPin size={18} color={theme.primaryOn} />
                  <span style={{ fontSize: TYPE_SCALE.sm, fontWeight: WEIGHT.medium, color: theme.textBody }}>
                    {theme.location}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}