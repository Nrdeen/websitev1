import type { Breed, Listing, SellerProfile } from '../types/marketplace';
import type { DirectoryFilters } from './listing-search';

export type OccasionSlug =
  | 'aqiqa'
  | 'eid-2027'
  | 'weddings'
  | 'hospitality'
  | 'ramadan-eid';

export const DEFAULT_OCCASION_SLUG: OccasionSlug = 'aqiqa';

export interface OccasionSpecMetric {
  labelAr: string;
  labelEn: string;
  valueAr: string;
  valueEn: string;
}

export interface OccasionFaqItem {
  questionAr: string;
  questionEn: string;
  answerAr: string;
  answerEn: string;
}

export interface OccasionDefinition {
  slug: OccasionSlug;
  navLabelAr: string;
  navLabelEn: string;
  navDescAr: string;
  navDescEn: string;
  eyebrowAr: string;
  eyebrowEn: string;
  titleAr: string;
  titleAccentAr: string;
  titleEn: string;
  titleAccentEn: string;
  subtitleAr: string;
  subtitleEn: string;
  seasonTagAr: string;
  seasonTagEn: string;
  specs: OccasionSpecMetric[];
  checklistTitleAr: string;
  checklistTitleEn: string;
  checklistAr: string[];
  checklistEn: string[];
  faqs: OccasionFaqItem[];
  directoryFilterPatch: Partial<DirectoryFilters>;
  defaultAgeLabelAr: string;
  defaultAgeLabelEn: string;
}

export const OCCASION_DEFINITIONS: OccasionDefinition[] = [
  {
    slug: 'aqiqa',
    navLabelAr: 'خرفان العقيقة والسبوع',
    navLabelEn: 'Aqiqa & Newborn Lambs',
    navDescAr: 'ذبائح عقيقة مستوفية للسن الشرعي والسلامة',
    navDescEn: 'Sharia-compliant lambs & goats for newborn Aqiqa',
    eyebrowAr: 'إعلانات المناسبات · العقيقة والسبوع',
    eyebrowEn: 'Occasion Listings · Aqiqa & Newborn',
    titleAr: 'خرفان العقيقة',
    titleAccentAr: 'والمولود الجديد',
    titleEn: 'Aqiqa Lambs',
    titleAccentEn: '& Newborn Celebrations',
    subtitleAr:
      'تصفح إعلانات الخرفان والذبائح المهيأة للعقيقة والسبوع في مناطق المملكة، مستوفية للسن الشرعي والخلو من العيوب من مربين موثقين.',
    subtitleEn:
      'Browse Saudi livestock listings ready for Aqiqa and newborn celebrations, meeting Sharia age and health criteria from verified breeders.',
    seasonTagAr: 'متاح طوال العام · تسليم فوري',
    seasonTagEn: 'Year-Round · Immediate Readiness',
    specs: [
      {
        labelAr: 'العدد الشرعي',
        labelEn: 'Recommended Count',
        valueAr: 'رأس للأنثى · رأسان للذكر',
        valueEn: '1 head (girl) · 2 heads (boy)',
      },
      {
        labelAr: 'السن المعتمد شرعاً',
        labelEn: 'Minimum Sharia Age',
        valueAr: 'جذع ضأن (6 أشهر+) أو ثني ماعز',
        valueEn: '6+ mo sheep or 12+ mo goat',
      },
      {
        labelAr: 'السلالات الأكثر طلباً',
        labelEn: 'Most Requested Breeds',
        valueAr: 'حري بلدي · نعيمي · نجدي',
        valueEn: 'Harri · Naimi · Najdi',
      },
      {
        labelAr: 'النطاق السعري السائد',
        labelEn: 'Typical Market Range',
        valueAr: '1,450 – 2,200 ر.س للرأس',
        valueEn: '1,450 – 2,200 SAR / head',
      },
    ],
    checklistTitleAr: 'ضوابط اختيار خروف العقيقة قبل الشراء',
    checklistTitleEn: 'Aqiqa Livestock Selection Checklist',
    checklistAr: [
      'التأكد من بلوغ الذبيحة السن الشرعي: ستة أشهر فأكثر للضأن (الجذع)، وسنة كاملة للماعز (الثني).',
      'فحص السلامة الظاهرة: سلامة العيون والأذنين والقوائم ونشاط الحركة وخلو الصوف أو الجلد من الآفات.',
      'طلب توضيح حالة التحصين (الدموي والمعوي) وتاريخه مباشرة من المربي قبل التحميل أو الاستلام.',
      'عند اختيار خروفين للمولود الذكر، يُفضل اختيارهما من مراح واحد بتقارب في الوزن والعمر.',
    ],
    checklistEn: [
      'Verify Sharia minimum age: 6+ months for sheep (Jadha) or 12+ months for goats (Thani).',
      'Inspect visible health indicators: bright eyes, sound limbs, active posture, and clean coat.',
      'Confirm vaccination history (enterotoxemia & blood parasites) directly with the breeder.',
      'When ordering two heads for a baby boy, pick matching weights from the same herd for consistency.',
    ],
    faqs: [
      {
        questionAr: 'ما هو السن الشرعي المعتبر لخروف العقيقة؟',
        questionEn: 'What is the valid Sharia age for an Aqiqa lamb?',
        answerAr:
          'في الضأن (النعيمي والحري والنجدي) يُجزئ الجذع وهو ما أتم 6 أشهر ودخل في السابع وبدت عليه سمات السمن، أما الماعز فيُشترط فيه إتمام السنة الكاملة.',
        answerEn:
          'For sheep (Naimi, Harri, Najdi), 6 months completed (Jadha) is accepted when well-grown; goats must complete a full 12 months (Thani).',
      },
      {
        questionAr: 'كم ذبيحة تُذبح في العقيقة للمولود الذكر والأنثى؟',
        questionEn: 'How many lambs are slaughtered for a newborn boy vs. girl?',
        answerAr:
          'السنة شاتان متكافئتان عن الغلام وشاة واحدة عن الجارية، ويمكنك حجز رأسين متقاربين في الوزن من نفس الإعلان داخل مِرباح.',
        answerEn:
          'Two comparable sheep are recommended for a newborn boy and one for a newborn girl; multi-head lots on Mirbah allow matching pairs.',
      },
      {
        questionAr: 'هل تختلف الأسعار بين الحري والنعيمي للعقيقة؟',
        questionEn: 'How do prices compare between Harri and Naimi for Aqiqa?',
        answerAr:
          'الحري الحجازي يتراوح غالباً بين 1,350 و1,950 ر.س حسب الوزن والعمر، بينما يتراوح النعيمي البلدي بين 1,650 و2,250 ر.س.',
        answerEn:
          'Harri lambs typically range from 1,350 to 1,950 SAR depending on weight, while local Naimi ranges from 1,650 to 2,250 SAR.',
      },
    ],
    directoryFilterPatch: {
      categoryId: 'cat_sheep',
      subCategoryId: 'sub_slaughter',
    },
    defaultAgeLabelAr: '6 – 9 أشهر',
    defaultAgeLabelEn: '6 – 9 months',
  },
  {
    slug: 'eid-2027',
    navLabelAr: 'أضاحي عيد الأضحى 2027',
    navLabelEn: 'Eid Al-Adha 2027',
    navDescAr: 'خرفان وتيوس وأضاحي مختارة لموسم 1448 هـ / 2027',
    navDescEn: 'Early & seasonal Eid Al-Adha 2027 sacrificial stock',
    eyebrowAr: 'إعلانات المواسم · عيد الأضحى 1448 هـ / 2027 م',
    eyebrowEn: 'Seasonal Listings · Eid Al-Adha 2027',
    titleAr: 'إعلانات أضاحي',
    titleAccentAr: 'عيد الأضحى 2027',
    titleEn: 'Eid Al-Adha',
    titleAccentEn: '2027 Sacrificial Listings',
    subtitleAr:
      'استعرض إعلانات الأضاحي المؤهلة لموسم عيد الأضحى 2027 (ذو الحجة 1448 هـ) من الأغنام النعيمية والحرية والنجدية والماعز، مع مقارنة شفافة للأسعار والأوزان.',
    subtitleEn:
      'Explore qualifying Eid Al-Adha 2027 (1448H) sacrificial sheep, goats, and cattle listings with transparent pricing and breeder details.',
    seasonTagAr: 'موسم 1448 هـ / مايو 2027 م',
    seasonTagEn: '1448H Season / May 2027',
    specs: [
      {
        labelAr: 'موعد عيد الأضحى 2027',
        labelEn: 'Eid Al-Adha 2027 Date',
        valueAr: 'ذو الحجة 1448 هـ (مايو 2027)',
        valueEn: 'Dhul-Hijjah 1448H (May 2027)',
      },
      {
        labelAr: 'السن الشرعي للأضحية',
        labelEn: 'Sacrificial Age Rules',
        valueAr: 'ضأن 6 أشهر+ · ماعز سنة+ · بقر سنتان+',
        valueEn: 'Sheep 6m+ · Goats 1y+ · Cattle 2y+',
      },
      {
        labelAr: 'السلالات الرائدة',
        labelEn: 'Top Seasonal Breeds',
        valueAr: 'نعيمي · حري · نجدي · سواكني مرابي',
        valueEn: 'Naimi · Harri · Najdi · Sawakni',
      },
      {
        labelAr: 'متوسط السعر التقديري',
        labelEn: 'Expected Seasonal Range',
        valueAr: '1,600 – 2,750 ر.س للرأس',
        valueEn: '1,600 – 2,750 SAR / head',
      },
    ],
    checklistTitleAr: 'شروط الأضحية وفحص الإعلان قبل الحجز',
    checklistTitleEn: 'Eid Al-Adha Compliance & Inspection Guide',
    checklistAr: [
      'خلو الأضحية من العيوب الأربعة المانعة: العور البيّن، المرض البيّن، العرج البيّن، والهزال الشديد.',
      'مراجعة عمر الرأس بدقة عند الحجز المبكر لضمان بلوغ السن الشرعي بحلول يوم النحر.',
      'مقارنة السعر المعروض مع مؤشر الأسعار الموسمي لتفادي الارتفاعات غير المبررة قبيل الموسم.',
      'تأكيد آلية التسليم أو الاستلام من المراح أو نقاط المسلخ المعتمدة داخل مدينتك.',
    ],
    checklistEn: [
      'Ensure freedom from disqualifying defects: clear blindness, visible illness, severe lameness, or emaciation.',
      'Verify animal age against the May 2027 (Dhul-Hijjah 1448H) target date when pre-booking.',
      'Cross-check asking prices against the Seasonal Price Index before contacting the breeder.',
      'Confirm pickup or regional livestock carrier delivery arrangements in advance.',
    ],
    faqs: [
      {
        questionAr: 'ما الفرق بين حجز الأضحية مبكراً والشراء ليلة العيد؟',
        questionEn: 'Why compare and reserve Eid 2027 listings early?',
        answerAr:
          'الحجز المبكر من المراحات يتيح لك اختيار رؤوس متجانسة بتغذية معروفة وسعر مستقر قبل ذروة الطلب في العشر الأوائل من ذي الحجة.',
        answerEn:
          'Early comparison directly from ranches secures consistent weight, documented feeding, and calmer pricing prior to peak Dhul-Hijjah demand.',
      },
      {
        questionAr: 'كيف أعرف أن السلالة مناسبة للأضحية؟',
        questionEn: 'Which Saudi breeds are best suited for Eid Al-Adha?',
        answerAr:
          'النعيمي والنجدي والحري تتصدر الطلب في المملكة لجودة اللحم وبلوغ الجذعان الوزن المطلوب مبكراً، كما يتوفر السواكني المربى محلياً بأسعار اقتصادية.',
        answerEn:
          'Naimi, Najdi, and Harri lead Saudi demand for meat quality and early maturity, alongside locally finished Sawakni options.',
      },
    ],
    directoryFilterPatch: {
      subCategoryId: 'sub_slaughter',
    },
    defaultAgeLabelAr: '7 – 12 شهراً',
    defaultAgeLabelEn: '7 – 12 months',
  },
  {
    slug: 'weddings',
    navLabelAr: 'ذبائح الزواج والولائم الكبرى',
    navLabelEn: 'Weddings & Large Banquets',
    navDescAr: 'قطعان متجانسة وجذعان مختارة للمآدب والمناسبات الكبيرة',
    navDescEn: 'Uniform slaughter herds ready for weddings & large events',
    eyebrowAr: 'إعلانات المناسبات · الزواج والمآدب الكبرى',
    eyebrowEn: 'Occasion Listings · Weddings & Banquets',
    titleAr: 'ذبائح الزواج',
    titleAccentAr: 'والولائم الكبرى',
    titleEn: 'Wedding & Banquet',
    titleAccentEn: 'Livestock Lots',
    subtitleAr:
      'إعلانات مختارة للزواجات والمناسبات الكبيرة من قطعان النعيمي والحري المتجانسة في الوزن، مع جاهزية للشراء بالجملة والتنسيق المباشر مع المربي.',
    subtitleEn:
      'Handpicked uniform slaughter lots of Naimi and Harri sheep ideal for wedding banquets and bulk event orders.',
    seasonTagAr: 'إمكانية حجز كميات متعددة (5+ رؤوس)',
    seasonTagEn: 'Multi-Head & Bulk Availability',
    specs: [
      {
        labelAr: 'معدل التقديم للضيوف',
        labelEn: 'Guest Coverage Rule',
        valueAr: 'ذبيحة واحدة لكل 22 – 28 ضيفاً',
        valueEn: '1 head per 22 – 28 guests',
      },
      {
        labelAr: 'الوزن الحي المثالي',
        labelEn: 'Ideal Live Weight',
        valueAr: '45 – 62 كجم صافي لحم وفير',
        valueEn: '45 – 62 kg high carcass yield',
      },
      {
        labelAr: 'السلالات المفضلة',
        labelEn: 'Preferred Breeds',
        valueAr: 'نعيمي بلدي · نجدي · حري جملة',
        valueEn: 'Naimi · Najdi · Harri Lots',
      },
      {
        labelAr: 'نصيحة التوفير',
        labelEn: 'Planning Tip',
        valueAr: 'استخدم حاسبة الولائم لتحديد العدد الدقيق',
        valueEn: 'Verify count with Feast Calculator',
      },
    ],
    checklistTitleAr: 'إرشادات تجهيز ذبائح الزواج والمآدب',
    checklistTitleEn: 'Wedding Banquet Procurement Guide',
    checklistAr: [
      'احسب العدد الدقيق عبر حاسبة الولائم الذكية مع إضافة رأس احتياط في الولائم التي تتجاوز 50 ضيفاً.',
      'اختر إعلانات القطعان التي تحتوي على 5 رؤوس فأكثر من نفس العمر والتغذية لتوحيد جودة الطهي.',
      'اتفق مع المربي على التوصيل قبل موعد المناسبة بـ 48 ساعة لضمان راحة المواشي وجودة اللحم.',
    ],
    checklistEn: [
      'Estimate exact headcount via the Smart Feast Calculator and include 1 spare head for events over 50 guests.',
      'Favor single-ranch lots of 5+ heads with uniform age and barley/alfalfa feeding.',
      'Schedule livestock delivery 48 hours ahead of cooking to reduce animal transport stress.',
    ],
    faqs: [
      {
        questionAr: 'كيف أحسب عدد الذبائح المطلوبة لـ 150 ضيفاً؟',
        questionEn: 'How many heads are needed for a 150-guest wedding?',
        answerAr:
          'في متوسط التقديم السعودي (500–550 جم للشخص)، يحتاج 150 ضيفاً إلى نحو 5 إلى 6 ذبائح نعيمي بوزن 48–52 كجم بالإضافة إلى رأس احتياط.',
        answerEn:
          'For standard 500–550g portions, 150 guests require roughly 5–6 Naimi lambs (~50 kg live weight) plus 1 reserve head.',
      },
      {
        questionAr: 'هل تتوفر خيارات الشراء بالجملة للولائم في مِرباح؟',
        questionEn: 'Are multi-head or bulk herd orders available on Mirbah?',
        answerAr:
          'نعم، تعرض المراحات الكبرى قطعاناً متجانسة بدءاً من 5 رؤوس فأكثر ويمكنك التواصل المباشر مع المربي لتنسيق الكمية والموعد.',
        answerEn:
          'Yes, larger ranches list uniform herds of 5+ heads and you can contact the breeder directly via chat, WhatsApp, or phone to coordinate.',
      },
    ],
    directoryFilterPatch: {
      subCategoryId: 'sub_slaughter',
      minQty: '5',
    },
    defaultAgeLabelAr: '7 – 11 شهراً',
    defaultAgeLabelEn: '7 – 11 months',
  },
  {
    slug: 'hospitality',
    navLabelAr: 'العزائم والضيافة العائلية',
    navLabelEn: 'Family Gatherings & Hospitality',
    navDescAr: 'هرفي وتيوس عارضي جاهزة للذبح والشواء المنزلي',
    navDescEn: 'Tender lambs & Ardhi kids for family dining & mandi',
    eyebrowAr: 'إعلانات المناسبات · العزائم والضيافة',
    eyebrowEn: 'Occasion Listings · Hospitality & Dining',
    titleAr: 'ذبائح العزائم',
    titleAccentAr: 'والضيافة العائلية',
    titleEn: 'Family Hospitality',
    titleAccentEn: '& Dining Picks',
    subtitleAr:
      'هرفي نعيمي وحري وتيوس عارضي طرية اللحم ومثالية لعزائم نهاية الأسبوع والمندي والضيافة المنزلية بأسعار واضحة وتواصل مباشر.',
    subtitleEn:
      'Tender Harri/Naimi lambs and Ardhi goat kids suited for weekend hospitality, mandi, and home gatherings.',
    seasonTagAr: 'شراء فردي (1 – 3 رؤوس)',
    seasonTagEn: 'Single & Small-Group Purchases',
    specs: [
      {
        labelAr: 'العدد المناسب',
        labelEn: 'Typical Order Size',
        valueAr: '1 – 2 رأس (15 – 45 ضيفاً)',
        valueEn: '1 – 2 heads (15 – 45 guests)',
      },
      {
        labelAr: 'العمر المفضل للطراوة',
        labelEn: 'Ideal Age for Tenderness',
        valueAr: '4 – 7 أشهر (هرفي / تيس لباني)',
        valueEn: '4 – 7 months (young & tender)',
      },
      {
        labelAr: 'السلالات الرائجة',
        labelEn: 'Popular Choices',
        valueAr: 'حري · تيس عارضي · هرفي نعيمي',
        valueEn: 'Harri · Ardhi Goat · Young Naimi',
      },
      {
        labelAr: 'الميزانية الشائعة',
        labelEn: 'Typical Budget',
        valueAr: '1,200 – 1,850 ر.س للرأس',
        valueEn: '1,200 – 1,850 SAR / head',
      },
    ],
    checklistTitleAr: 'نصائح اختيار ذبيحة الضيافة والشواء',
    checklistTitleEn: 'Hospitality & Roasting Selection Tips',
    checklistAr: [
      'للمندي والمظبي والشواء المنزلي يفضل اختيار تيس عارضي صغير أو بهم حري بعمر 4 إلى 6 أشهر.',
      'للوليمة التقليدية بالمرق والأرز يُنصح بالهرفي النعيمي أو الحري بوزن 38 – 46 كجم.',
      'راجع متوسط سعر الكيلو الحي في السوق عبر حاسبة الوزن الذكية للتأكد من عدالة السعر.',
    ],
    checklistEn: [
      'For mandi or home grilling, choose a 4–6 month Ardhi kid or young Harri lamb.',
      'For classic rice & broth feasts, select a 38–46 kg Naimi or Harri lamb.',
      'Check live weight value in the Smart Weight Calculator before confirming.',
    ],
    faqs: [
      {
        questionAr: 'ما الفرق بين الهرفي الحري والتيس العارضي في العزائم؟',
        questionEn: 'How do Harri lamb and Ardhi goat compare for family gatherings?',
        answerAr:
          'الحري يمتاز بطراوة الألياف وتوازن الشحم للكبسة والمفطح، بينما يشتهر التيس العارضي بخفة الدهن وملاءمته للمندي والشواء.',
        answerEn:
          'Harri offers balanced marbling suited for traditional rice dishes, while Ardhi goat is leaner and favored for mandi and roasting.',
      },
    ],
    directoryFilterPatch: {
      subCategoryId: 'sub_slaughter',
    },
    defaultAgeLabelAr: '4 – 7 أشهر',
    defaultAgeLabelEn: '4 – 7 months',
  },
  {
    slug: 'ramadan-eid',
    navLabelAr: 'رمضان وعيد الفطر المبارك',
    navLabelEn: 'Ramadan & Eid Al-Fitr',
    navDescAr: 'ذبائح طازجة لإفطار الصائم وتجمعات عيد الفطر',
    navDescEn: 'Fresh slaughter stock for Ramadan iftar & Eid Al-Fitr gatherings',
    eyebrowAr: 'إعلانات المواسم · رمضان وعيد الفطر',
    eyebrowEn: 'Seasonal Listings · Ramadan & Eid Al-Fitr',
    titleAr: 'ذبائح مواسم',
    titleAccentAr: 'رمضان وعيد الفطر',
    titleEn: 'Ramadan & Eid Al-Fitr',
    titleAccentEn: 'Livestock Listings',
    subtitleAr:
      'إعلانات موسمية مختارة لموائد الإفطار العائلي ومشاريع إطعام الصائم وولائم عيد الفطر، مع توفر خيارات اقتصادية وممتازة في جميع المناطق.',
    subtitleEn:
      'Seasonal listings tailored for Ramadan family iftar tables, community banquets, and Eid Al-Fitr hospitality.',
    seasonTagAr: 'طلب موسمي مرتفع · خيارات اقتصادية',
    seasonTagEn: 'High Seasonal Demand · Value Options',
    specs: [
      {
        labelAr: 'خيارات التوريد',
        labelEn: 'Supply Options',
        valueAr: 'تفريد وجملة (إفطار صائم / عائلي)',
        valueEn: 'Single head & community lots',
      },
      {
        labelAr: 'السلالات المتوفرة',
        labelEn: 'Available Breeds',
        valueAr: 'حري · نعيمي · سواكني مربى محلياً',
        valueEn: 'Harri · Naimi · Local Sawakni',
      },
      {
        labelAr: 'الوزن الصافي',
        labelEn: 'Carcass Yield',
        valueAr: '18 – 26 كجم لحم صافي للذبيحة',
        valueEn: '18 – 26 kg dressed carcass',
      },
      {
        labelAr: 'النطاق السعري',
        labelEn: 'Price Range',
        valueAr: '1,100 – 1,950 ر.س للرأس',
        valueEn: '1,100 – 1,950 SAR / head',
      },
    ],
    checklistTitleAr: 'إرشادات الشراء في موسم رمضان والعيد',
    checklistTitleEn: 'Ramadan & Eid Al-Fitr Buying Checklist',
    checklistAr: [
      'للمبادرات الخيرية وإفطار الصائم يوفر السواكني المربى محلياً تصافي لحم عالٍ بسعر اقتصادي.',
      'لصباح عيد الفطر يُفضل الحجز قبل آخر أسبوع من رمضان لتفادي ازدحام النقل والمسالخ.',
      'تحقق من علامة المربي الموثق وإمكانية التوصيل داخل المدينة.',
    ],
    checklistEn: [
      'For large community iftars, locally finished Sawakni offers high meat yield at economical prices.',
      'For Eid Al-Fitr morning feasts, reserve before the final week of Ramadan.',
      'Look for Verified Breeder badges and local city delivery notes on listings.',
    ],
    faqs: [
      {
        questionAr: 'ما أنسب سلالة اقتصادية لموائد إفطار الصائم الكبيرة؟',
        questionEn: 'Which breed offers the best value for large community iftars?',
        answerAr:
          'السواكني المربى محلياً على الشعير والبرسيم يعطي تصافي لحم مرتفعاً وبقيمة اقتصادية ممتازة، يليه البهم الحري.',
        answerEn:
          'Locally finished Sawakni on barley and alfalfa delivers strong meat yield at economical value, followed by Harri lambs.',
      },
    ],
    directoryFilterPatch: {
      subCategoryId: 'sub_slaughter',
    },
    defaultAgeLabelAr: '6 – 11 شهراً',
    defaultAgeLabelEn: '6 – 11 months',
  },
];

export const OCCASION_BY_SLUG: Record<OccasionSlug, OccasionDefinition> =
  OCCASION_DEFINITIONS.reduce(
    (acc, item) => {
      acc[item.slug] = item;
      return acc;
    },
    {} as Record<OccasionSlug, OccasionDefinition>
  );

export function parseOccasionSlug(raw?: string | null): OccasionSlug | null {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  if (!normalized) return null;
  if (
    normalized === 'aqiqa' ||
    normalized === 'aqiqah' ||
    normalized === 'sbou' ||
    normalized === 'newborn'
  ) {
    return 'aqiqa';
  }
  if (
    normalized === 'eid-2027' ||
    normalized === 'eid-al-adha' ||
    normalized === 'eid-al-adha-2027' ||
    normalized === 'adha' ||
    normalized === 'eid'
  ) {
    return 'eid-2027';
  }
  if (normalized === 'weddings' || normalized === 'wedding' || normalized === 'banquet') {
    return 'weddings';
  }
  if (
    normalized === 'hospitality' ||
    normalized === 'family' ||
    normalized === 'feasts' ||
    normalized === 'guests'
  ) {
    return 'hospitality';
  }
  if (
    normalized === 'ramadan-eid' ||
    normalized === 'ramadan' ||
    normalized === 'eid-al-fitr' ||
    normalized === 'fitr'
  ) {
    return 'ramadan-eid';
  }
  return null;
}

export function scoreListingForOccasion(
  listing: Listing,
  slug: OccasionSlug,
  breeds: Breed[],
  sellers: SellerProfile[]
): number {
  const breed = breeds.find((b) => b.id === listing.breedId);
  const breedSlug = (breed?.slug || '').toLowerCase();
  const seller = sellers.find((s) => s.userId === listing.sellerId);
  const isVerified = seller?.verificationStatus === 'Verified';
  const haystack = `${listing.title} ${listing.description}`.toLowerCase();

  let score = 0;

  if (listing.status === 'Published') score += 40;
  if (listing.subCategoryId === 'sub_slaughter') score += 35;
  if (listing.vaccinated) score += 10;
  if (isVerified) score += 8;
  if (listing.isFeatured) score += 6;

  switch (slug) {
    case 'aqiqa': {
      if (listing.categoryId === 'cat_sheep') score += 30;
      else if (listing.categoryId === 'cat_goats') score += 18;
      if (breedSlug === 'harri' || breedSlug === 'naimi') score += 22;
      else if (breedSlug === 'najdi') score += 14;
      if (listing.ageMonths !== undefined && listing.ageMonths >= 6 && listing.ageMonths <= 14) {
        score += 18;
      }
      if (haystack.includes('جذع') || haystack.includes('بهم') || haystack.includes('عقيقة')) {
        score += 14;
      }
      break;
    }
    case 'eid-2027': {
      if (listing.categoryId === 'cat_sheep' || listing.categoryId === 'cat_goats') score += 25;
      if (breedSlug === 'naimi' || breedSlug === 'najdi' || breedSlug === 'harri') score += 20;
      if (listing.ageMonths !== undefined && listing.ageMonths >= 6) score += 16;
      if (listing.vaccinated) score += 8;
      break;
    }
    case 'weddings': {
      if (listing.quantity >= 5) score += 32;
      else if (listing.quantity >= 3) score += 16;
      if (breedSlug === 'naimi' || breedSlug === 'najdi') score += 22;
      else if (breedSlug === 'harri' || breedSlug === 'sawakni') score += 15;
      if (listing.subCategoryId === 'sub_slaughter') score += 15;
      break;
    }
    case 'hospitality': {
      if (breedSlug === 'harri' || breedSlug === 'ardhi' || breedSlug === 'naimi') score += 24;
      if (listing.categoryId === 'cat_goats' && listing.subCategoryId !== 'sub_show') score += 14;
      if (listing.ageMonths !== undefined && listing.ageMonths <= 10) score += 14;
      break;
    }
    case 'ramadan-eid': {
      if (breedSlug === 'sawakni' || breedSlug === 'harri' || breedSlug === 'naimi') score += 24;
      if (listing.subCategoryId === 'sub_slaughter') score += 20;
      if (listing.priceAmount <= 1900) score += 14;
      break;
    }
  }

  return score;
}
