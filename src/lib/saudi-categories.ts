import type { DirectoryFilters } from './listing-search';
import type { Language } from './i18n';

export type SaudiCategoryEmblem =
  | 'sheep'
  | 'goat'
  | 'camel'
  | 'cattle'
  | 'rams'
  | 'slaughter'
  | 'breeding'
  | 'show'
  | 'naimi'
  | 'najdi'
  | 'harri'
  | 'ardhi'
  | 'sawakni';

export interface SaudiSubBranch {
  id: string;
  nameAr: string;
  nameEn: string;
  descAr: string;
  descEn: string;
  imageUrl: string;
  emblem: SaudiCategoryEmblem;
  isViewAll?: boolean;
  filterPatch: Partial<DirectoryFilters>;
}

export interface SaudiMainCategory {
  id: string;
  categoryId: string;
  nameAr: string;
  nameEn: string;
  subtitleAr: string;
  subtitleEn: string;
  imageUrl: string;
  emblem: SaudiCategoryEmblem;
  filterPatch: Partial<DirectoryFilters>;
  subBranches: SaudiSubBranch[];
}

/**
 * Saudi-adapted livestock category tree (no horses, no poultry/chickens).
 * Mirrors the intuitive cascading "All Categories -> Category -> Sub-branches" UX.
 */
export const SAUDI_CATEGORY_TREE: SaudiMainCategory[] = [
  {
    id: 'cat_sheep',
    categoryId: 'cat_sheep',
    nameAr: 'الأغنام',
    nameEn: 'Sheep',
    subtitleAr: 'نعيمي · نجدي · حري · سواكني',
    subtitleEn: 'Naimi · Najdi · Harri · Sawakni',
    imageUrl: '/src/assets/images/breed_naimi_sheep_1794608169331.jpg',
    emblem: 'sheep',
    filterPatch: { categoryId: 'cat_sheep' },
    subBranches: [
      {
        id: 'sheep_all',
        nameAr: 'عرض جميع الأغنام',
        nameEn: 'View All Sheep',
        descAr: 'كافة إعلانات الضأن في مناطق المملكة',
        descEn: 'All active sheep listings nationwide',
        imageUrl: '/src/assets/images/hero_saudi_livestock_1794608168927.jpg',
        emblem: 'sheep',
        isViewAll: true,
        filterPatch: { categoryId: 'cat_sheep' },
      },
      {
        id: 'sheep_naimi',
        nameAr: 'النعيمي',
        nameEn: 'Naimi Sheep',
        descAr: 'نجد والشمال · سلالة الولائم الأولى',
        descEn: 'Najd & North · Top feast breed',
        imageUrl: '/src/assets/images/breed_naimi_sheep_1794608169331.jpg',
        emblem: 'naimi',
        filterPatch: { categoryId: 'cat_sheep', breedId: 'brd_naimi' },
      },
      {
        id: 'sheep_najdi',
        nameAr: 'النجدي',
        nameEn: 'Najdi Sheep',
        descAr: 'وسط المملكة · الأصالة النجدية الفاخرة',
        descEn: 'Central Saudi · Authentic Najdi heritage',
        imageUrl: '/src/assets/images/breed_najdi_sheep_1794608169810.jpg',
        emblem: 'najdi',
        filterPatch: { categoryId: 'cat_sheep', breedId: 'brd_najdi' },
      },
      {
        id: 'sheep_harri',
        nameAr: 'الحري',
        nameEn: 'Harri Sheep',
        descAr: 'الحجاز والطائف · لحم طري وتصافي عالية',
        descEn: 'Hijaz & Taif · Tender high-yield meat',
        imageUrl: '/src/assets/images/breed_harri_sheep_1794608169989.jpg',
        emblem: 'harri',
        filterPatch: { categoryId: 'cat_sheep', breedId: 'brd_harri' },
      },
      {
        id: 'sheep_sawakni',
        nameAr: 'السواكني',
        nameEn: 'Sawakni Sheep',
        descAr: 'مربى محلياً · خيار اقتصادي للولائم',
        descEn: 'Locally raised · Great value for feasts',
        imageUrl: '/src/assets/images/breed_sawakni_camels_1794608171012.jpg',
        emblem: 'sawakni',
        filterPatch: { categoryId: 'cat_sheep', breedId: 'brd_sawakni' },
      },
      {
        id: 'sheep_slaughter',
        nameAr: 'ذبائح وهرفي ومناسبات',
        nameEn: 'Slaughter & Feast Lambs',
        descAr: 'جذعان وطليان جاهزة للذبح والعزائم',
        descEn: 'Ready lambs for feasts & occasions',
        imageUrl: '/src/assets/images/listings_hero_sheep_pen_1795504704605.jpg',
        emblem: 'slaughter',
        filterPatch: { categoryId: 'cat_sheep', subCategoryId: 'sub_slaughter' },
      },
      {
        id: 'sheep_breeding',
        nameAr: 'رخال ودفيع للتربية',
        nameEn: 'Breeding Ewes & Herds',
        descAr: 'إناث متابيع ومضاريع لتأسيس القطيع',
        descEn: 'Pregnant & nursing ewes for breeding',
        imageUrl: '/src/assets/images/hero_breeds_discovery_1795031278390.jpg',
        emblem: 'breeding',
        filterPatch: { categoryId: 'cat_sheep', subCategoryId: 'sub_breeding' },
      },
    ],
  },
  {
    id: 'cat_goats',
    categoryId: 'cat_goats',
    nameAr: 'الماعز',
    nameEn: 'Goats',
    subtitleAr: 'عارضي · شامي وحجازي · تيوس وجفار',
    subtitleEn: 'Ardhi · Shami & Hijazi · Dairy & Roasting',
    imageUrl: '/src/assets/images/breed_ardhi_goat_1794608169786.jpg',
    emblem: 'goat',
    filterPatch: { categoryId: 'cat_goats' },
    subBranches: [
      {
        id: 'goats_all',
        nameAr: 'عرض جميع الماعز',
        nameEn: 'View All Goats',
        descAr: 'كافة إعلانات الماعز والتيوس في السعودية',
        descEn: 'All goat and buck listings in Saudi Arabia',
        imageUrl: '/src/assets/images/breed_ardhi_goat_1794608169786.jpg',
        emblem: 'goat',
        isViewAll: true,
        filterPatch: { categoryId: 'cat_goats' },
      },
      {
        id: 'goats_ardhi',
        nameAr: 'الماعز العارضي',
        nameEn: 'Ardhi Goat',
        descAr: 'الماعز السعودي الأصيل للتربية والزينة',
        descEn: 'Authentic Saudi Ardhi for breeding & show',
        imageUrl: '/src/assets/images/breed_ardhi_goat_1794608169786.jpg',
        emblem: 'ardhi',
        filterPatch: { categoryId: 'cat_goats', breedId: 'brd_ardhi' },
      },
      {
        id: 'goats_shami_hijazi',
        nameAr: 'الماعز الشامي والحجازي',
        nameEn: 'Shami & Hijazi Goats',
        descAr: 'سلالات منتجة للحليب والتوائم',
        descEn: 'High-milk & twinning goat lines',
        imageUrl: '/src/assets/images/breed_ardhi_goat_1794608169786.jpg',
        emblem: 'goat',
        filterPatch: { categoryId: 'cat_goats', q: 'شامي' },
      },
      {
        id: 'goats_slaughter',
        nameAr: 'تيوس وجفار للذبح والمندي',
        nameEn: 'Roasting & Slaughter Goats',
        descAr: 'تيوس بلدية وجفرات طيبة للولائم',
        descEn: 'Prime local bucks for roasting & feasts',
        imageUrl: '/src/assets/images/breed_ardhi_goat_1794608169786.jpg',
        emblem: 'slaughter',
        filterPatch: { categoryId: 'cat_goats', subCategoryId: 'sub_slaughter' },
      },
      {
        id: 'goats_breeding',
        nameAr: 'معزا حلوب ودفيع للتربية',
        nameEn: 'Dairy & Breeding Goats',
        descAr: 'معزا متابيع ومضاريع وعوارض منتجة',
        descEn: 'Productive dairy and pregnant goats',
        imageUrl: '/src/assets/images/breed_ardhi_goat_1794608169786.jpg',
        emblem: 'breeding',
        filterPatch: { categoryId: 'cat_goats', subCategoryId: 'sub_breeding' },
      },
    ],
  },
  {
    id: 'cat_camels',
    categoryId: 'cat_camels',
    nameAr: 'الإبل',
    nameEn: 'Camels',
    subtitleAr: 'مجاهيم · مغاتير · حيران وقعدان · خلفات',
    subtitleEn: 'Majaheem · Maghateer · Young & Dairy',
    imageUrl: '/src/assets/images/cat_majaheem_camels_1795789306172.jpg',
    emblem: 'camel',
    filterPatch: { categoryId: 'cat_camels' },
    subBranches: [
      {
        id: 'camels_all',
        nameAr: 'عرض جميع الإبل',
        nameEn: 'View All Camels',
        descAr: 'كافة إعلانات الإبل والمزاين والحليب في المملكة',
        descEn: 'All camel listings across Saudi Arabia',
        imageUrl: '/src/assets/images/cat_majaheem_camels_1795789306172.jpg',
        emblem: 'camel',
        isViewAll: true,
        filterPatch: { categoryId: 'cat_camels' },
      },
      {
        id: 'camels_majaheem',
        nameAr: 'المجاهيم',
        nameEn: 'Majaheem Camels',
        descAr: 'الإبل السوداء الأصيلة وإدرار الحليب الوفير',
        descEn: 'Pure black Majaheem known for rich milk yield',
        imageUrl: '/src/assets/images/cat_majaheem_camels_1795789306172.jpg',
        emblem: 'camel',
        filterPatch: { categoryId: 'cat_camels', q: 'مجاهيم' },
      },
      {
        id: 'camels_maghateer',
        nameAr: 'المغاتير (الوضح والشعل والصفر)',
        nameEn: 'Maghateer (Wadh, Shaal, Sufr)',
        descAr: 'إبل الوضح والشعل والصفر والشقح للمزاين والإنتاج',
        descEn: 'Prized Wadh, Shaal, Sufr & Shuqh lines',
        imageUrl: '/src/assets/images/cat_maghateer_camels_1795789306949.jpg',
        emblem: 'show',
        filterPatch: { categoryId: 'cat_camels', q: 'وضح' },
      },
      {
        id: 'camels_hiran',
        nameAr: 'الحيران والقعدان (حاشي)',
        nameEn: 'Young Camels & Hashi',
        descAr: 'حيران وقعدان صغيرة للتربية والذبح',
        descEn: 'Young camels for rearing or feasts',
        imageUrl: '/src/assets/images/cat_maghateer_camels_1795789306949.jpg',
        emblem: 'slaughter',
        filterPatch: { categoryId: 'cat_camels', subCategoryId: 'sub_slaughter' },
      },
      {
        id: 'camels_dairy',
        nameAr: 'الخلفات والعشاير الحلوب',
        nameEn: 'Milking & Breeding She-Camels',
        descAr: 'خلفات هدايا ونوق منتجة مع حيرانها',
        descEn: 'Gentle milking camels with calves',
        imageUrl: '/src/assets/images/cat_majaheem_camels_1795789306172.jpg',
        emblem: 'breeding',
        filterPatch: { categoryId: 'cat_camels', subCategoryId: 'sub_breeding' },
      },
    ],
  },
  {
    id: 'cat_cattle',
    categoryId: 'cat_cattle',
    nameAr: 'الأبقار',
    nameEn: 'Cattle',
    subtitleAr: 'عجول تسمين · أبقار حلوب · بلدي',
    subtitleEn: 'Fattening Calves · Dairy Cows · Local',
    imageUrl: '/src/assets/images/cat_beef_cattle_1795789307135.jpg',
    emblem: 'cattle',
    filterPatch: { categoryId: 'cat_cattle' },
    subBranches: [
      {
        id: 'cattle_all',
        nameAr: 'عرض جميع الأبقار',
        nameEn: 'View All Cattle',
        descAr: 'إعلانات الأبقار والعجول في مزارع المملكة',
        descEn: 'All cattle & calf listings in Saudi farms',
        imageUrl: '/src/assets/images/cat_beef_cattle_1795789307135.jpg',
        emblem: 'cattle',
        isViewAll: true,
        filterPatch: { categoryId: 'cat_cattle' },
      },
      {
        id: 'cattle_fattening',
        nameAr: 'عجول التسمين والذبح',
        nameEn: 'Fattening & Beef Calves',
        descAr: 'عجول بلدية ومستوردة عالية اللحم',
        descEn: 'Local and beef calves ready for fattening',
        imageUrl: '/src/assets/images/cat_beef_cattle_1795789307135.jpg',
        emblem: 'slaughter',
        filterPatch: { categoryId: 'cat_cattle', subCategoryId: 'sub_slaughter' },
      },
      {
        id: 'cattle_dairy',
        nameAr: 'الأبقار الحلوب',
        nameEn: 'Dairy Cows',
        descAr: 'هولشتاين وسويسرية وبلدية منتجة للحليب',
        descEn: 'Holstein, Swiss & local dairy cows',
        imageUrl: '/src/assets/images/cat_dairy_cattle_1795789307147.jpg',
        emblem: 'cattle',
        filterPatch: { categoryId: 'cat_cattle', q: 'حلوب' },
      },
      {
        id: 'cattle_breeding',
        nameAr: 'أبقار وعجلات للتربية',
        nameEn: 'Breeding Cows & Heifers',
        descAr: 'أبقار عشار ومواليد لتنمية المزرعة',
        descEn: 'Pregnant cows and heifers for farm herds',
        imageUrl: '/src/assets/images/cat_dairy_cattle_1795789307147.jpg',
        emblem: 'breeding',
        filterPatch: { categoryId: 'cat_cattle', subCategoryId: 'sub_breeding' },
      },
    ],
  },
  {
    id: 'cat_breeding',
    categoryId: 'cat_breeding',
    nameAr: 'فحول الإنتاج والصنف',
    nameEn: 'Breeding Sires & Show',
    subtitleAr: 'فحول صنف · مزاين · تحسين القطيع',
    subtitleEn: 'Pedigree Rams · Show Stock · Herd Sires',
    imageUrl: '/src/assets/images/breed_najdi_sheep_1794608169810.jpg',
    emblem: 'rams',
    filterPatch: { categoryId: 'cat_breeding' },
    subBranches: [
      {
        id: 'breeding_all',
        nameAr: 'عرض كل فحول الإنتاج',
        nameEn: 'View All Breeding Sires',
        descAr: 'فحول السلالات الأصيلة لتحسين الإنتاج',
        descEn: 'All verified pedigree breeding sires',
        imageUrl: '/src/assets/images/breed_najdi_sheep_1794608169810.jpg',
        emblem: 'rams',
        isViewAll: true,
        filterPatch: { categoryId: 'cat_breeding' },
      },
      {
        id: 'breeding_show',
        nameAr: 'فحول صنف ومزاين للعرض',
        nameEn: 'Show & Pedigree Sires',
        descAr: 'فحول فاخرة بمواصفات النخبة والعرض',
        descEn: 'Top-grade exhibition and pedigree sires',
        imageUrl: '/src/assets/images/breed_najdi_sheep_1794608169810.jpg',
        emblem: 'show',
        filterPatch: { categoryId: 'cat_breeding', subCategoryId: 'sub_show' },
      },
      {
        id: 'breeding_najdi_naimi',
        nameAr: 'فحول نجدي ونعيمي وحري',
        nameEn: 'Najdi, Naimi & Harri Rams',
        descAr: 'فحول ضأن منتجة بأصل وساس معروف',
        descEn: 'Proven sheep sires with clear lineage',
        imageUrl: '/src/assets/images/breed_naimi_sheep_1794608169331.jpg',
        emblem: 'najdi',
        filterPatch: { categoryId: 'cat_breeding', breedId: 'brd_najdi' },
      },
      {
        id: 'breeding_ardhi',
        nameAr: 'تيوس عارضية وفحول ماعز',
        nameEn: 'Ardhi Breeding Bucks',
        descAr: 'فحول ماعز عارضي للتربية والصنف',
        descEn: 'Pedigree Ardhi bucks for herd upgrading',
        imageUrl: '/src/assets/images/breed_ardhi_goat_1794608169786.jpg',
        emblem: 'ardhi',
        filterPatch: { categoryId: 'cat_goats', breedId: 'brd_ardhi' },
      },
    ],
  },
];

export function getSaudiCategoryText(
  item: { nameAr: string; nameEn: string; subtitleAr?: string; subtitleEn?: string },
  lang: Language
) {
  return {
    name: lang === 'en' ? item.nameEn : item.nameAr,
    subtitle: lang === 'en' ? item.subtitleEn || '' : item.subtitleAr || '',
  };
}
