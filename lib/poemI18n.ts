import { localizedPoemTitles } from "@/content/localizedPoemTitles";

export const LOCALE_LABELS: Record<string, string> = {
  en: "English",
  ar: "العربية",
  bn: "বাংলা",
  es: "Español",
  fr: "Français",
  hi: "हिन्दी",
  id: "Bahasa Indonesia",
  ko: "한국어",
  ur: "اردو",
  zh: "中文",
};

export interface PoemUiStrings {
  previousPoem: string;
  nextPoem: string;
  readIn: string;
  navigationLabel: string;
  languageEditionsLabel: string;
  discussionLoading: string;
  doveHeading: string;
  doveParagraphs: [string, string, string];
  povertyData: string;
  freeBook: string;
  allChapters: string;
  supportingVersesHeading: string;
}

export const POEM_UI_STRINGS: Record<string, PoemUiStrings> = {
  en: {
    previousPoem: "Previous Poem",
    nextPoem: "Next Poem",
    readIn: "Read this poem in:",
    navigationLabel: "Poem navigation",
    languageEditionsLabel: "Language editions",
    discussionLoading: "Loading discussions...",
    doveHeading: "Are you called to be a Dove?",
    doveParagraphs: [
      "We cannot be lukewarm and argumentative like the others. Adopt Our Virtue and become like Doves.",
      "The others only concern themselves with dogma and tradition. They care more about Jesus supernatural qualities than they do about love, peace, and forgiveness. They concern themselves with Jesus resurrection, but ignore the precepts of God.",
      "Rather, if you hunger for righteousness, yet hate obligation, rituals, and false unity, then Our Virtue could be a home for you.",
    ],
    povertyData: "Poverty Data",
    freeBook: "Free Book",
    allChapters: "All Chapters",
    supportingVersesHeading: "Supporting Verses",
  },
  es: {
    previousPoem: "Poema anterior",
    nextPoem: "Siguiente poema",
    readIn: "Leer este poema en:",
    navigationLabel: "Navegación de poemas",
    languageEditionsLabel: "Ediciones por idioma",
    discussionLoading: "Cargando discusiones...",
    doveHeading: "¿Estás llamado a ser una Paloma?",
    doveParagraphs: [
      "No podemos ser tibios ni discutidores como los demás. Adopta Nuestra Virtud y sé como una Paloma.",
      "Los demás solo se preocupan por el dogma y la tradición. Se fijan más en las cualidades sobrenaturales de Jesús que en el amor, la paz y el perdón. Se enfocan en su resurrección, pero ignoran los preceptos de Dios.",
      "En cambio, si tienes hambre de justicia, pero rechazas la obligación, los rituales y la falsa unidad, entonces Nuestra Virtud puede ser un hogar para ti.",
    ],
    povertyData: "Datos sobre la pobreza",
    freeBook: "Libro gratis",
    allChapters: "Todos los capítulos",
    supportingVersesHeading: "Versículos de apoyo",
  },
  fr: {
    previousPoem: "Poème précédent",
    nextPoem: "Poème suivant",
    readIn: "Lire ce poème en :",
    navigationLabel: "Navigation des poèmes",
    languageEditionsLabel: "Éditions linguistiques",
    discussionLoading: "Chargement des discussions...",
    doveHeading: "Êtes-vous appelé à être une Colombe ?",
    doveParagraphs: [
      "Nous ne pouvons pas être tièdes et querelleurs comme les autres. Adoptez Notre Vertu et devenez comme des Colombes.",
      "Les autres ne se soucient que du dogme et de la tradition. Ils se préoccupent davantage des qualités surnaturelles de Jésus que de l'amour, de la paix et du pardon. Ils se concentrent sur sa résurrection, mais ignorent les préceptes de Dieu.",
      "Au contraire, si vous avez faim de justice, tout en rejetant l'obligation, les rituels et la fausse unité, alors Notre Vertu peut être une maison pour vous.",
    ],
    povertyData: "Données sur la pauvreté",
    freeBook: "Livre gratuit",
    allChapters: "Tous les chapitres",
    supportingVersesHeading: "Versets de référence",
  },
  ar: {
    previousPoem: "القصيدة السابقة",
    nextPoem: "القصيدة التالية",
    readIn: "اقرأ هذه القصيدة بـ:",
    navigationLabel: "التنقل بين القصائد",
    languageEditionsLabel: "النسخ اللغوية",
    discussionLoading: "جارٍ تحميل النقاشات...",
    doveHeading: "هل أنت مدعو لتكون حمامة؟",
    doveParagraphs: [
      "لا يمكننا أن نكون فاترين ومجادلين كالآخرين. تبنَّ فضيلتنا وكن مثل الحمام.",
      "الآخرون لا يهتمون إلا بالعقيدة والتقاليد. إنهم يهتمون بصفات يسوع الخارقة للطبيعة أكثر من اهتمامهم بالمحبة والسلام والمغفرة. يركزون على قيامته ويتجاهلون وصايا الله.",
      "أما إذا كنت جائعًا إلى البر، وتكره الإلزام والطقوس والوحدة الزائفة، فقد تكون فضيلتنا بيتًا لك.",
    ],
    povertyData: "بيانات الفقر",
    freeBook: "كتاب مجاني",
    allChapters: "جميع الفصول",
    supportingVersesHeading: "آيات داعمة",
  },
  zh: {
    previousPoem: "上一首诗",
    nextPoem: "下一首诗",
    readIn: "用以下语言阅读这首诗：",
    navigationLabel: "诗歌导航",
    languageEditionsLabel: "语言版本",
    discussionLoading: "正在加载讨论...",
    doveHeading: "你是否蒙召成为一只鸽子？",
    doveParagraphs: [
      "我们不能像其他人那样不冷不热、好争辩。采纳我们的美德，成为像鸽子一样的人。",
      "其他人只关心教条和传统。他们更在意耶稣的超自然特质，而不是爱、和平与宽恕。他们专注于他的复活，却忽视了神的诫命。",
      "相反，如果你渴慕公义，却厌恶强迫、仪式与虚假的合一，那么我们的美德或许就是你的归属。",
    ],
    povertyData: "贫困数据",
    freeBook: "免费书籍",
    allChapters: "所有章节",
    supportingVersesHeading: "支持经文",
  },
  ko: {
    previousPoem: "이전 시",
    nextPoem: "다음 시",
    readIn: "이 시를 다른 언어로 읽기:",
    navigationLabel: "시 탐색",
    languageEditionsLabel: "언어별 버전",
    discussionLoading: "토론을 불러오는 중...",
    doveHeading: "비둘기가 되도록 부르심을 받으셨나요?",
    doveParagraphs: [
      "우리는 다른 사람들처럼 미지근하고 다투는 자가 될 수 없습니다. 우리의 미덕을 받아들이고 비둘기처럼 되십시오.",
      "다른 사람들은 오직 교리와 전통에만 관심을 둡니다. 그들은 사랑과 평화, 용서보다 예수의 초자연적 속성에 더 신경을 씁니다. 부활에는 집착하지만 하나님의 계명은 무시합니다.",
      "반면 의에 주리고 목마르면서도 의무와 의식, 거짓된 연합을 싫어한다면, 우리의 미덕이 당신의 안식처가 될 수 있습니다.",
    ],
    povertyData: "빈곤 데이터",
    freeBook: "무료 책",
    allChapters: "모든 장",
    supportingVersesHeading: "관련 성경 구절",
  },
  id: {
    previousPoem: "Puisi sebelumnya",
    nextPoem: "Puisi berikutnya",
    readIn: "Baca puisi ini dalam:",
    navigationLabel: "Navigasi puisi",
    languageEditionsLabel: "Edisi bahasa",
    discussionLoading: "Memuat diskusi...",
    doveHeading: "Apakah Anda dipanggil menjadi seekor Merpati?",
    doveParagraphs: [
      "Kita tidak boleh menjadi suam-suam kuku dan suka berdebat seperti yang lain. Terimalah Kebajikan Kami dan jadilah seperti Merpati.",
      "Yang lain hanya peduli pada dogma dan tradisi. Mereka lebih memperhatikan sifat supranatural Yesus daripada kasih, damai, dan pengampunan. Mereka sibuk dengan kebangkitan-Nya, tetapi mengabaikan perintah Tuhan.",
      "Sebaliknya, jika Anda haus akan kebenaran namun membenci paksaan, ritual, dan persatuan palsu, maka Kebajikan Kami bisa menjadi rumah bagi Anda.",
    ],
    povertyData: "Data Kemiskinan",
    freeBook: "Buku Gratis",
    allChapters: "Semua Bab",
    supportingVersesHeading: "Ayat Pendukung",
  },
  bn: {
    previousPoem: "পূর্ববর্তী কবিতা",
    nextPoem: "পরবর্তী কবিতা",
    readIn: "এই কবিতাটি পড়ুন:",
    navigationLabel: "কবিতা নেভিগেশন",
    languageEditionsLabel: "ভাষা সংস্করণ",
    discussionLoading: "আলোচনা লোড হচ্ছে...",
    doveHeading: "আপনি কি কবুতরের মতো হতে আহূত?",
    doveParagraphs: [
      "আমরা অন্যদের মতো উষ্ণ-নিরুত্তাপ ও তর্কপ্রিয় হতে পারি না। আমাদের সদ্গুণ গ্রহণ করুন এবং কবুতরের মতো হোন।",
      "অন্যরা কেবল মতবাদ ও প্রথা নিয়েই ব্যস্ত। তারা ভালোবাসা, শান্তি ও ক্ষমার চেয়ে যিশুর অলৌকিক গুণাবলি নিয়ে বেশি ভাবে। তারা পুনরুত্থানে মনোযোগ দেয়, কিন্তু ঈশ্বরের বিধান উপেক্ষা করে।",
      "বরং আপনি যদি ধার্মিকতার জন্য ক্ষুধার্ত হন, অথচ বাধ্যবাধকতা, আচার-অনুষ্ঠান ও মেকি ঐক্যকে ঘৃণা করেন, তবে আমাদের সদ্গুণ আপনার আশ্রয় হতে পারে।",
    ],
    povertyData: "দারিদ্র্যের তথ্য",
    freeBook: "বিনামূল্যে বই",
    allChapters: "সকল অধ্যায়",
    supportingVersesHeading: "সহায়ক পদসমূহ",
  },
  hi: {
    previousPoem: "पिछली कविता",
    nextPoem: "अगली कविता",
    readIn: "इस कविता को इसमें पढ़ें:",
    navigationLabel: "कविता नेविगेशन",
    languageEditionsLabel: "भाषा संस्करण",
    discussionLoading: "चर्चाएँ लोड हो रही हैं...",
    doveHeading: "क्या आपको कबूतर बनने के लिए बुलाया गया है?",
    doveParagraphs: [
      "हम दूसरों की तरह गुनगुने और बहस करने वाले नहीं हो सकते। हमारे सद्गुण को अपनाएँ और कबूतर जैसे बनें।",
      "अन्य लोग केवल सिद्धांतों और परंपराओं की चिंता करते हैं। वे प्रेम, शांति और क्षमा से अधिक यीशु के अलौकिक गुणों की परवाह करते हैं। वे पुनरुत्थान पर ध्यान देते हैं, लेकिन ईश्वर के उपदेशों की अनदेखी करते हैं।",
      "बल्कि, यदि आप धार्मिकता के लिए भूखे हैं, फिर भी बाध्यता, कर्मकांड और झूठी एकता से घृणा करते हैं, तो हमारा सद्गुण आपके लिए एक घर हो सकता है।",
    ],
    povertyData: "गरीबी के आँकड़े",
    freeBook: "निःशुल्क पुस्तक",
    allChapters: "सभी अध्याय",
    supportingVersesHeading: "सहायक पद",
  },
  ur: {
    previousPoem: "پچھلی نظم",
    nextPoem: "اگلی نظم",
    readIn: "یہ نظم پڑھیں:",
    navigationLabel: "نظم کی رہنمائی",
    languageEditionsLabel: "زبان کے ایڈیشن",
    discussionLoading: "مباحث لوڈ ہو رہے ہیں...",
    doveHeading: "کیا آپ کو کبوتر بننے کے لیے بلایا گیا ہے؟",
    doveParagraphs: [
      "ہم دوسروں کی طرح سرد مہر اور بحث کرنے والے نہیں ہو سکتے۔ ہماری نیکی کو اپنائیں اور کبوتروں کی مانند بن جائیں۔",
      "دوسرے صرف عقیدے اور روایات کی فکر کرتے ہیں۔ وہ محبت، امن اور معافی سے زیادہ یسوع کی مافوق الفطرت صفات کی پروا کرتے ہیں۔ وہ قیامت پر توجہ دیتے ہیں مگر خدا کے احکام کو نظر انداز کرتے ہیں۔",
      "بلکہ، اگر آپ نیکی کے بھوکے ہیں لیکن زبردستی، رسومات اور جھوٹے اتحاد سے نفرت کرتے ہیں، تو ہماری نیکی آپ کے لیے ایک گھر ہو سکتی ہے۔",
    ],
    povertyData: "غربت کے اعداد و شمار",
    freeBook: "مفت کتاب",
    allChapters: "تمام ابواب",
    supportingVersesHeading: "معاون آیات",
  },
};

export const CHAPTER_TITLES_BY_LOCALE: Record<string, Record<string, string>> = {
  es: {
    salvation: "Salvación",
    "being-together": "Estar Juntos",
    "the-straight-path": "El Camino Recto",
    "the-way": "El Camino",
    "the-people": "El Pueblo",
    authority: "Autoridad",
    "his-design": "Su Diseño",
    "substances-and-health": "Sustancias y Salud",
    suffering: "Sufrimiento",
    "worry-and-painful-thoughts": "Preocupaciones y Pensamientos Dolorosos",
    "evildoers-and-wicked-people": "Malhechores y Personas Malvadas",
  },
  fr: {
    salvation: "Salut",
    "being-together": "Être Ensemble",
    "the-straight-path": "Le Droit Chemin",
    "the-way": "La Voie",
    "the-people": "Le Peuple",
    authority: "Autorité",
    "his-design": "Son Dessein",
    "substances-and-health": "Substances et Santé",
    suffering: "Souffrance",
    "worry-and-painful-thoughts": "Inquiétude et Pensées Douloureuses",
    "evildoers-and-wicked-people": "Malfaiteurs et Méchants",
  },
  ar: {
    salvation: "الخلاص",
    "being-together": "العيش معًا",
    "the-straight-path": "الصراط المستقيم",
    "the-way": "الطريق",
    "the-people": "الشعب",
    authority: "السلطة",
    "his-design": "تصميمه",
    "substances-and-health": "المواد والصحة",
    suffering: "المعاناة",
    "worry-and-painful-thoughts": "القلق والأفكار المؤلمة",
    "evildoers-and-wicked-people": "فاعلو الشر والأشرار",
  },
  zh: {
    salvation: "救恩",
    "being-together": "共处之道",
    "the-straight-path": "正直之路",
    "the-way": "道路",
    "the-people": "子民",
    authority: "权柄",
    "his-design": "祂的设计",
    "substances-and-health": "物质与健康",
    suffering: "苦难",
    "worry-and-painful-thoughts": "忧虑与痛苦的念头",
    "evildoers-and-wicked-people": "作恶者与恶人",
  },
  ko: {
    salvation: "구원",
    "being-together": "함께 살아가기",
    "the-straight-path": "곧은 길",
    "the-way": "그 길",
    "the-people": "백성",
    authority: "권위",
    "his-design": "그분의 설계",
    "substances-and-health": "물질과 건강",
    suffering: "고난",
    "worry-and-painful-thoughts": "걱정과 괴로운 생각",
    "evildoers-and-wicked-people": "악행자와 악인",
  },
  id: {
    salvation: "Keselamatan",
    "being-together": "Hidup Bersama",
    "the-straight-path": "Jalan Lurus",
    "the-way": "Jalan-Nya",
    "the-people": "Umat-Nya",
    authority: "Otoritas",
    "his-design": "Rancangan-Nya",
    "substances-and-health": "Zat dan Kesehatan",
    suffering: "Penderitaan",
    "worry-and-painful-thoughts": "Kekhawatiran dan Pikiran Menyakitkan",
    "evildoers-and-wicked-people": "Pelaku Kejahatan dan Orang Jahat",
  },
  bn: {
    salvation: "পরিত্রাণ",
    "being-together": "একসাথে থাকা",
    "the-straight-path": "সোজা পথ",
    "the-way": "পথ",
    "the-people": "জনগণ",
    authority: "কর্তৃত্ব",
    "his-design": "তাঁর নকশা",
    "substances-and-health": "দ্রব্য ও স্বাস্থ্য",
    suffering: "দুঃখকষ্ট",
    "worry-and-painful-thoughts": "দুশ্চিন্তা ও বেদনাদায়ক ভাবনা",
    "evildoers-and-wicked-people": "দুষ্কৃতকারী ও দুষ্ট লোক",
  },
  hi: {
    salvation: "उद्धार",
    "being-together": "साथ रहना",
    "the-straight-path": "सीधा मार्ग",
    "the-way": "मार्ग",
    "the-people": "लोग",
    authority: "अधिकार",
    "his-design": "उनकी रचना",
    "substances-and-health": "पदार्थ और स्वास्थ्य",
    suffering: "कष्ट",
    "worry-and-painful-thoughts": "चिंता और दुखद विचार",
    "evildoers-and-wicked-people": "दुष्कर्मी और दुष्ट लोग",
  },
  ur: {
    salvation: "نجات",
    "being-together": "ایک ساتھ رہنا",
    "the-straight-path": "سیدھا راستہ",
    "the-way": "راستہ",
    "the-people": "لوگ",
    authority: "اختیار",
    "his-design": "ان کا منصوبہ",
    "substances-and-health": "مواد اور صحت",
    suffering: "تکلیف",
    "worry-and-painful-thoughts": "پریشانی اور تکلیف دہ خیالات",
    "evildoers-and-wicked-people": "بدکار اور شریر لوگ",
  },
};

export function getPoemUiStrings(locale: string): PoemUiStrings {
  return POEM_UI_STRINGS[locale] ?? POEM_UI_STRINGS.en;
}

export function getLocalizedChapterTitle(
  chapterKey: string,
  locale: string,
  fallback: string
): string {
  if (locale === "en") return fallback;
  return CHAPTER_TITLES_BY_LOCALE[locale]?.[chapterKey] ?? fallback;
}

export function getLocalizedPoemTitle(
  poemPath: string,
  locale: string,
  fallback: string
): string {
  if (locale === "en") return fallback;
  return localizedPoemTitles[locale]?.[poemPath] ?? fallback;
}
