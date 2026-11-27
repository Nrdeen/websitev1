import { useEffect, useRef, useState } from 'react';
import {
  BadgePercent,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Globe,
  Heart,
  LayoutGrid,
  LogOut,
  MessageCircle,
  MessageSquare,
  Moon,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  ThumbsUp,
  User as UserIcon,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import type { AppNotification, User } from '../types/marketplace';
import { formatRelativeArabicTime } from '../lib/format';
import { LANGUAGE_OPTIONS, useI18n } from '../lib/i18n';
import type { DirectoryFilters } from '../lib/listing-search';
import { getRoleAwareNavItems } from '../lib/marketplace-helpers';
import type { AuthMode, DashboardTab, PageView } from '../lib/router';
import { OCCASION_DEFINITIONS, type OccasionSlug } from '../lib/occasions';
import {
  SAUDI_CATEGORY_TREE,
  getSaudiCategoryText,
  type SaudiMainCategory,
} from '../lib/saudi-categories';
import { MedallionLivestockIcon } from './HomeCategoriesSection';
import { SafeImage } from './SafeImage';

export type { PageView };

interface HeaderProps {
  currentPage: PageView;
  activeDashboardTab?: DashboardTab | null;
  onNavigate: (
    page: PageView,
    options?: {
      authMode?: AuthMode;
      dashboardTab?: DashboardTab;
      hash?: string;
      listingFilters?: Partial<DirectoryFilters>;
      occasionSlug?: OccasionSlug | null;
    }
  ) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  notifications: AppNotification[];
  onOpenNotification: (notification: AppNotification) => void;
  onMarkAllNotificationsRead: () => void;
  unreadMessagesCount?: number;
  currentUser: User | null;
  onLogout: () => void;
}

function getUserInitials(name: string | undefined): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 1);
  return `${parts[0].slice(0, 1)}${parts[parts.length - 1].slice(0, 1)}`;
}

type EditorialMegaMenuKey = 'listings' | 'breeders' | 'services' | 'about';
type MegaMenuKey = 'categories' | EditorialMegaMenuKey;

interface EditorialTile {
  key: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  page: PageView;
  hash?: string;
  listingFilters?: Partial<DirectoryFilters>;
  occasionSlug?: OccasionSlug | null;
}

interface EditorialMenuConfig {
  key: MegaMenuKey;
  id: string;
  labelAr: string;
  labelEn: string;
  primaryPage: PageView;
  asideTagAr: string;
  asideTagEn: string;
  asideTitleAr: string;
  asideTitleEn: string;
  asideBodyAr: string;
  asideBodyEn: string;
  asideCtaAr: string;
  asideCtaEn: string;
  asideTarget: {
    page: PageView;
    hash?: string;
    listingFilters?: Partial<DirectoryFilters>;
  };
  tiles: EditorialTile[];
  secondaryColumnTitleAr?: string;
  secondaryColumnTitleEn?: string;
  secondaryTiles?: EditorialTile[];
  mobileItems?: Array<{
    key: string;
    labelAr: string;
    labelEn: string;
    page: PageView;
    hash?: string;
    listingFilters?: Partial<DirectoryFilters>;
    occasionSlug?: OccasionSlug | null;
  }>;
}

const MEGA_MENUS: Record<EditorialMegaMenuKey, EditorialMenuConfig> = {
  listings: {
    key: 'listings',
    id: 'drop-listings',
    labelAr: 'الإعلانات',
    labelEn: 'Listings',
    primaryPage: 'listings',
    asideTagAr: 'السوق المباشر',
    asideTagEn: 'Marketplace',
    asideTitleAr: 'إعلانات المواشي في المملكة',
    asideTitleEn: 'Livestock across Saudi Arabia',
    asideBodyAr:
      'فرز سريع حسب الغرض أو المناسبة مع تواصل مباشر مع المربين في جميع المناطق.',
    asideBodyEn:
      'Filter by purpose or seasonal occasion and connect directly with breeders nationwide.',
    asideCtaAr: 'عرض جميع الإعلانات',
    asideCtaEn: 'Browse All Listings',
    asideTarget: { page: 'listings' },
    tiles: [
      {
        key: 'all-listings',
        titleAr: 'جميع الإعلانات المتاحة',
        titleEn: 'All Active Listings',
        descAr: 'كافة الإعلانات المنشورة في مناطق المملكة',
        descEn: 'Every active listing nationwide',
        page: 'listings',
      },
      {
        key: 'slaughter-purpose',
        titleAr: 'ذبائح وهرفي للولائم',
        titleEn: 'Slaughter & Feasts',
        descAr: 'إعلانات جاهزة للذبح والمناسبات والعزائم',
        descEn: 'Ready stock for feasts & occasions',
        page: 'listings',
        listingFilters: { subCategoryId: 'sub_slaughter' },
      },
      {
        key: 'breeding-purpose',
        titleAr: 'مواشي للتربية والإنتاج',
        titleEn: 'Breeding & Herd Stock',
        descAr: 'دفيع ومتابيع وإناث لتنمية القطيع',
        descEn: 'Pregnant & nursing stock for herds',
        page: 'listings',
        listingFilters: { subCategoryId: 'sub_breeding' },
      },
      {
        key: 'show-purpose',
        titleAr: 'فحول وإعلانات الصنف',
        titleEn: 'Show & Pedigree Sires',
        descAr: 'فحول صنف ومزاين بأعلى المواصفات',
        descEn: 'Top-grade exhibition and breeding sires',
        page: 'listings',
        listingFilters: { subCategoryId: 'sub_show' },
      },
    ],
    secondaryColumnTitleAr: 'المناسبات والمواسم',
    secondaryColumnTitleEn: 'Occasions & Seasons',
  },
  breeders: {
    key: 'breeders',
    id: 'drop-breeders',
    labelAr: 'المربون',
    labelEn: 'Breeders',
    primaryPage: 'breeders',
    asideTagAr: 'المراحات السعودية',
    asideTagEn: 'Saudi Ranches',
    asideTitleAr: 'المربون الموثقون',
    asideTitleEn: 'Verified Livestock Breeders',
    asideBodyAr:
      'تعرّف على تقييمات المشترين وسنوات الخبرة والتخصص في السلالات الأصيلة.',
    asideBodyEn:
      'Review buyer ratings, years of experience, and breed specialties by region.',
    asideCtaAr: 'استعراض دليل المربين',
    asideCtaEn: 'View Breeders Directory',
    asideTarget: { page: 'breeders' },
    tiles: [
      {
        key: 'breeders-dir',
        titleAr: 'دليل المربين الكامل',
        titleEn: 'All Breeders Directory',
        descAr: 'تصفح المراحات المعتمدة في مناطق المملكة',
        descEn: 'Browse ranch profiles nationwide',
        page: 'breeders',
      },
      {
        key: 'breeders-verified',
        titleAr: 'إعلانات المربين الموثقين',
        titleEn: 'Verified Ranch Listings',
        descAr: 'إعلانات الحسابات الموثقة فقط',
        descEn: 'Listings from verified breeders only',
        page: 'listings',
        listingFilters: { verifiedOnly: true },
      },
    ],
  },
  services: {
    key: 'services',
    id: 'drop-services',
    labelAr: 'أدواتنا',
    labelEn: 'Our Tools',
    primaryPage: 'services',
    asideTagAr: 'الأدوات والخدمات',
    asideTagEn: 'Tools & Services',
    asideTitleAr: 'حاسبات دقيقة وخدمات مساندة',
    asideTitleEn: 'Smart Calculators & Support',
    asideBodyAr:
      'قدّر الأوزان والولائم والنقل والأعلاف ومواعيد الولادة في مكان واحد.',
    asideBodyEn:
      'Estimate weights, feast headcount, gestation, transport, and feed budgets.',
    asideCtaAr: 'مركز الأدوات والخدمات',
    asideCtaEn: 'Open Tools & Services',
    asideTarget: { page: 'services' },
    tiles: [
      {
        key: 'feast',
        titleAr: 'حاسبة الولائم الذكية',
        titleEn: 'Feast Calculator',
        descAr: 'تقدير عدد الذبائح والأرز للضيوف',
        descEn: 'Estimate heads & rice by guest count',
        page: 'feast',
      },
      {
        key: 'weights',
        titleAr: 'حاسبة وزن المواشي والتصافي',
        titleEn: 'Livestock Weight & Yield',
        descAr: 'حساب الوزن بالشريط وصافي الذبيحة',
        descEn: 'Tape-measure live weight & carcass yield',
        page: 'weights',
      },
      {
        key: 'gestation',
        titleAr: 'حاسبة الحمل وموعد الولادة',
        titleEn: 'Gestation & Due Date',
        descAr: 'موعد الولادة المتوقع والجدول البيطري',
        descEn: 'Delivery window & veterinary schedule',
        page: 'gestation',
      },
      {
        key: 'transport',
        titleAr: 'حاسبة تكلفة النقل',
        titleEn: 'Transport Cost Estimator',
        descAr: 'تقدير تكلفة الشحن بين المناطق',
        descEn: 'Estimate inter-region delivery cost',
        page: 'transport',
      },
      {
        key: 'feed',
        titleAr: 'مخطط الأعلاف والقطيع',
        titleEn: 'Herd & Feed Planner',
        descAr: 'كميات الشعير والبرسيم والميزانية الشهرية',
        descEn: 'Estimate barley, hay & monthly cost',
        page: 'feed',
      },
      {
        key: 'breeds-guide-link',
        titleAr: 'مؤشر الأسعار الموسمي',
        titleEn: 'Seasonal Price Index',
        descAr: 'أسعار المواشي والأعلاف في السوق السعودي',
        descEn: 'Regional SAR livestock & feed benchmarks',
        page: 'breeds',
      },
    ],
    secondaryColumnTitleAr: 'خدمات المنصة المساندة',
    secondaryColumnTitleEn: 'Support & Platform Actions',
    secondaryTiles: [
      {
        key: 'services-hub',
        titleAr: 'طلب خدمات مساندة',
        titleEn: 'Request Support Services',
        descAr: 'نقل مواشي، فحص بيطري، وتوريد أعلاف',
        descEn: 'Book transport, vet checkup, or feed supply',
        page: 'services',
        hash: 'service-request',
      },
      {
        key: 'add-listing-srv',
        titleAr: 'نشر إعلان ماشية جديد',
        titleEn: 'Post a Livestock Listing',
        descAr: 'اعرض حلالك بصور واضحة ومواصفات دقيقة',
        descEn: 'Publish your livestock with specs & photos',
        page: 'add',
      },
      {
        key: 'commission-calc',
        titleAr: 'حاسبة وسداد رسوم المنصة',
        titleEn: 'Platform Fee & IBAN Payment',
        descAr: 'احسب العمولة الميسّرة وارفع تأكيد الحوالة',
        descEn: 'Calculate fees and submit bank transfers',
        page: 'commission',
      },
    ],
  },
  about: {
    key: 'about',
    id: 'drop-about',
    labelAr: 'من نحن',
    labelEn: 'About Us',
    primaryPage: 'about',
    asideTagAr: 'عن مِرباح',
    asideTagEn: 'Platform',
    asideTitleAr: 'منصة سعودية لتجارة المواشي',
    asideTitleEn: 'Saudi Livestock Marketplace',
    asideBodyAr:
      'تعرّف على آلية البيع والشراء الآمن، مركز المساعدة، وضوابط النشر المعتمدة.',
    asideBodyEn:
      'Explore our 4-step workflow, help center, FAQ, and publishing standards.',
    asideCtaAr: 'اقرأ عن مِرباح',
    asideCtaEn: 'About Mirbah',
    asideTarget: { page: 'about' },
    tiles: [
      {
        key: 'about-page',
        titleAr: 'عن مِرباح',
        titleEn: 'About Mirbah',
        descAr: 'رؤيتنا لخدمة المربين والمشترين في المملكة',
        descEn: 'Our mission and regional standards',
        page: 'about',
      },
      {
        key: 'how',
        titleAr: 'كيف يعمل السوق؟',
        titleEn: 'How It Works',
        descAr: 'خطوات الشراء والبيع الآمن في 4 مراحل',
        descEn: '4-step safe buying & selling workflow',
        page: 'how',
      },
      {
        key: 'help',
        titleAr: 'مركز المساعدة والأسئلة الشائعة',
        titleEn: 'Help Center & FAQ',
        descAr: 'إجابات وافية لأبرز الاستفسارات',
        descEn: 'Searchable buyer & seller Q&A',
        page: 'help',
      },
      {
        key: 'rules',
        titleAr: 'شروط النشر والسياسات',
        titleEn: 'Listing Rules & Policies',
        descAr: 'معايير قبول الإعلانات والخصوصية',
        descEn: 'Moderation standards, privacy & terms',
        page: 'rules',
      },
    ],
  },
};

export function Header({
  currentPage,
  activeDashboardTab,
  onNavigate,
  theme,
  onToggleTheme,
  notifications,
  onOpenNotification,
  onMarkAllNotificationsRead,
  unreadMessagesCount = 0,
  currentUser,
  onLogout,
}: HeaderProps) {
  const { lang, dir, setLanguage, t } = useI18n();
  const isEn = lang === 'en';

  const [openMenu, setOpenMenu] = useState<MegaMenuKey | null>(null);
  const [activeCategoryId, setActiveCategoryId] = useState<string>(SAUDI_CATEGORY_TREE[0].id);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [mobileExpandedCategoryId, setMobileExpandedCategoryId] = useState<string | null>(null);
  const [mobileExpandedMenu, setMobileExpandedMenu] = useState<MegaMenuKey | null>(null);
  const [mobileOccasionsOpen, setMobileOccasionsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const notifContainerRef = useRef<HTMLDivElement | null>(null);
  const accountContainerRef = useRef<HTMLDivElement | null>(null);
  const langContainerRef = useRef<HTMLDivElement | null>(null);
  const menuPinnedRef = useRef(false);
  const hoverCloseTimerRef = useRef<number | null>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const roleNavItems = getRoleAwareNavItems(currentUser?.role ?? null);
  const hasAdminNav = roleNavItems.some((item) => item.dashboardTab === 'admin');
  const userInitials = getUserInitials(currentUser?.name);

  const formatRoleLabel = (role: User['role']) => {
    if (role === 'admin') return t.roleAdmin;
    return t.memberBadge;
  };

  const accountMenuItems: Array<{
    key: string;
    label: string;
    dashboardTab: DashboardTab;
    page?: PageView;
    icon: typeof UserIcon;
    badge?: number;
  }> = currentUser
    ? [
        {
          key: 'profile',
          label: t.menuProfile,
          dashboardTab: 'profile',
          icon: UserIcon,
        },
        {
          key: 'my-listings',
          label: t.menuMyListings,
          dashboardTab: 'my-listings',
          icon: LayoutGrid,
        },
        {
          key: 'financials',
          label: t.menuFinancials,
          dashboardTab: 'financials',
          icon: Wallet,
        },
        {
          key: 'favorites',
          label: t.menuFavorites,
          dashboardTab: 'favorites',
          icon: Heart,
        },
        {
          key: 'messages',
          label: t.menuMessages,
          dashboardTab: 'messages',
          icon: MessageSquare,
          badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined,
        },
        {
          key: 'subscription',
          label: t.menuSubscription,
          dashboardTab: 'subscription',
          icon: CreditCard,
        },
        {
          key: 'settings',
          label: t.menuSettings,
          dashboardTab: 'settings',
          icon: Settings,
        },
        ...(hasAdminNav
          ? [
              {
                key: 'admin',
                label: isEn ? 'Admin Control Portal' : 'لوحة الإدارة',
                dashboardTab: 'admin' as DashboardTab,
                page: 'admin' as PageView,
                icon: ShieldCheck,
              },
            ]
          : []),
      ]
    : [];

  const cancelHoverClose = () => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const dismissDesktopMenu = () => {
    cancelHoverClose();
    menuPinnedRef.current = false;
    setOpenMenu(null);
  };

  const closeAll = () => {
    dismissDesktopMenu();
    setMobileCategoriesOpen(false);
    setMobileExpandedCategoryId(null);
    setMobileExpandedMenu(null);
    setMobileOpen(false);
    setSearchOpen(false);
    setNotifOpen(false);
    setAccountOpen(false);
    setLangOpen(false);
  };

  const handleNav = (
    page: PageView,
    options?: {
      authMode?: AuthMode;
      dashboardTab?: DashboardTab;
      hash?: string;
      listingFilters?: Partial<DirectoryFilters>;
      occasionSlug?: OccasionSlug | null;
    }
  ) => {
    onNavigate(page, options);
    closeAll();
  };

  useEffect(() => {
    if (!currentUser) {
      setNotifOpen(false);
      setAccountOpen(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (searchOpen) {
      window.requestAnimationFrame(() => searchInputRef.current?.focus());
    }
  }, [searchOpen]);

  useEffect(() => {
    const handleDocumentPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (headerRef.current && !headerRef.current.contains(target)) {
        menuPinnedRef.current = false;
        setOpenMenu(null);
        setMobileOpen(false);
        setSearchOpen(false);
        setNotifOpen(false);
        setAccountOpen(false);
        setLangOpen(false);
        return;
      }
      if (notifContainerRef.current && !notifContainerRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (accountContainerRef.current && !accountContainerRef.current.contains(target)) {
        setAccountOpen(false);
      }
      if (langContainerRef.current && !langContainerRef.current.contains(target)) {
        setLangOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeAll();
      }
    };

    const handleResize = () => {
      if (window.innerWidth > 1080) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleDocumentPointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      cancelHoverClose();
      document.removeEventListener('mousedown', handleDocumentPointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const isMenuActive = (key: MegaMenuKey) => {
    if (key === 'categories') return false;
    if (key === 'listings') {
      return (
        currentPage === 'listings' ||
        currentPage === 'detail' ||
        currentPage === 'occasions'
      );
    }
    if (key === 'breeders') {
      return currentPage === 'breeders' || currentPage === 'seller';
    }
    if (key === 'services') {
      return (
        currentPage === 'services' ||
        currentPage === 'commission' ||
        currentPage === 'weights' ||
        currentPage === 'gestation' ||
        currentPage === 'breeds' ||
        currentPage === 'feast' ||
        currentPage === 'transport' ||
        currentPage === 'feed' ||
        currentPage === 'add'
      );
    }
    if (key === 'about') {
      return (
        currentPage === 'about' ||
        currentPage === 'how' ||
        currentPage === 'help' ||
        currentPage === 'rules' ||
        currentPage === 'privacy' ||
        currentPage === 'terms'
      );
    }
    return false;
  };

  const activeSaudiCategory: SaudiMainCategory =
    SAUDI_CATEGORY_TREE.find((c) => c.id === activeCategoryId) || SAUDI_CATEGORY_TREE[0];

  const DirArrow = isEn ? ChevronRight : ChevronLeft;

  const handleDesktopMenuHover = (key: MegaMenuKey) => {
    cancelHoverClose();
    if (typeof window !== 'undefined' && window.innerWidth > 1080) {
      if (menuPinnedRef.current && openMenu === key) return;
      menuPinnedRef.current = false;
      setOpenMenu(key);
      setNotifOpen(false);
      setAccountOpen(false);
      setLangOpen(false);
    }
  };

  const scheduleHoverClose = (key?: MegaMenuKey) => {
    if (menuPinnedRef.current) return;
    cancelHoverClose();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setOpenMenu((prev) => {
        if (!key || prev === key) return null;
        return prev;
      });
      hoverCloseTimerRef.current = null;
    }, 150);
  };

  const handleDesktopMenuClick = (menu: EditorialMenuConfig) => {
    handleNav(menu.primaryPage);
  };

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    handleNav('listings', {
      listingFilters: trimmed ? { q: trimmed } : undefined,
    });
    setSearchQuery('');
  };

  const renderMegaMenu = (menu: EditorialMenuConfig) => {
    const isOpen = openMenu === menu.key;
    const isActive = isMenuActive(menu.key);
    return (
      <div
        key={menu.key}
        className={`souq-nav-item ${isOpen ? 'open' : ''}`}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'touch') {
            handleDesktopMenuHover(menu.key);
          }
        }}
        onMouseEnter={() => handleDesktopMenuHover(menu.key)}
        onMouseLeave={() => scheduleHoverClose(menu.key)}
      >
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={menu.id}
          aria-current={currentPage === menu.primaryPage ? 'page' : undefined}
          onFocus={() => handleDesktopMenuHover(menu.key)}
          onClick={() => handleDesktopMenuClick(menu)}
          className={`souq-nav-link ${isActive ? 'active' : ''}`}
        >
          <span>{isEn ? menu.labelEn : menu.labelAr}</span>
          <ChevronDown className="souq-chevron" size={13} aria-hidden="true" />
        </button>

        <div
          className="souq-editorial-menu"
          id={menu.id}
          onMouseEnter={() => handleDesktopMenuHover(menu.key)}
          onMouseLeave={() => scheduleHoverClose(menu.key)}
        >
          <div className="souq-editorial-shell">
            <div className="souq-mega-intro">
              <span className="souq-mega-kicker">
                {isEn ? menu.asideTagEn : menu.asideTagAr}
              </span>
              <h2>{isEn ? menu.asideTitleEn : menu.asideTitleAr}</h2>
              <p>{isEn ? menu.asideBodyEn : menu.asideBodyAr}</p>
              <button
                type="button"
                className="souq-mega-cta"
                onClick={() =>
                  handleNav(menu.asideTarget.page, {
                    hash: menu.asideTarget.hash,
                    listingFilters: menu.asideTarget.listingFilters,
                  })
                }
              >
                <span>{isEn ? menu.asideCtaEn : menu.asideCtaAr}</span>
                <DirArrow size={14} aria-hidden="true" />
              </button>
            </div>

            <div className="souq-editorial-content">
              {menu.key === 'listings' ? (
                <div className="souq-services-mega-columns">
                  <div>
                    <p className="souq-services-col-title">
                      {isEn ? 'Browse by Purpose' : 'حسب الغرض'}
                    </p>
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-5 gap-y-0.5">
                      {menu.tiles.map((tile) => (
                        <button
                          key={tile.key}
                          type="button"
                          className="souq-mega-link"
                          onClick={() =>
                            handleNav(tile.page, {
                              hash: tile.hash,
                              listingFilters: tile.listingFilters,
                            })
                          }
                        >
                          <strong>{isEn ? tile.titleEn : tile.titleAr}</strong>
                          <small>{isEn ? tile.descEn : tile.descAr}</small>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="souq-mega-col-divider">
                    <p className="souq-services-col-title">
                      {isEn ? menu.secondaryColumnTitleEn : menu.secondaryColumnTitleAr}
                    </p>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-5 gap-y-0.5">
                      <button
                        type="button"
                        onClick={() => handleNav('occasions', { occasionSlug: null })}
                        className="souq-mega-link"
                      >
                        <strong>
                          {isEn ? 'All Occasions & Seasons' : 'جميع المناسبات والمواسم'}
                        </strong>
                        <small>
                          {isEn
                            ? 'Aqiqa, Eid Al-Adha & feasts'
                            : 'العقيقة والأضحى والولائم'}
                        </small>
                      </button>

                      {OCCASION_DEFINITIONS.map((occ) => (
                        <button
                          key={`mega-occ-${occ.slug}`}
                          type="button"
                          onClick={() => handleNav('occasions', { occasionSlug: occ.slug })}
                          className="souq-mega-link"
                        >
                          <strong>{isEn ? occ.navLabelEn : occ.navLabelAr}</strong>
                          <small>{isEn ? occ.navDescEn : occ.navDescAr}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : menu.secondaryTiles && menu.secondaryTiles.length > 0 ? (
                <div className="souq-services-mega-columns">
                  <div>
                    <p className="souq-services-col-title">{t.toolsColTitle}</p>
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-5 gap-y-0.5">
                      {menu.tiles.map((tile) => (
                        <button
                          key={tile.key}
                          type="button"
                          className="souq-mega-link"
                          onClick={() =>
                            handleNav(tile.page, {
                              hash: tile.hash,
                              listingFilters: tile.listingFilters,
                            })
                          }
                        >
                          <strong>{isEn ? tile.titleEn : tile.titleAr}</strong>
                          <small>{isEn ? tile.descEn : tile.descAr}</small>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="souq-mega-col-divider">
                    <p className="souq-services-col-title">
                      {isEn ? menu.secondaryColumnTitleEn : menu.secondaryColumnTitleAr}
                    </p>
                    <div className="space-y-0.5">
                      {menu.secondaryTiles.map((tile) => (
                        <button
                          key={tile.key}
                          type="button"
                          className="souq-mega-link"
                          onClick={() =>
                            handleNav(tile.page, {
                              hash: tile.hash,
                              listingFilters: tile.listingFilters,
                            })
                          }
                        >
                          <strong>{isEn ? tile.titleEn : tile.titleAr}</strong>
                          <small>{isEn ? tile.descEn : tile.descAr}</small>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className={`souq-editorial-grid ${
                    menu.tiles.length === 2
                      ? 'cols-2'
                      : 'cols-3'
                  }`}
                >
                  {menu.tiles.map((tile) => (
                    <button
                      key={tile.key}
                      type="button"
                      className="souq-mega-link"
                      onClick={() =>
                        handleNav(tile.page, {
                          hash: tile.hash,
                          listingFilters: tile.listingFilters,
                        })
                      }
                    >
                      <strong>{isEn ? tile.titleEn : tile.titleAr}</strong>
                      <small>{isEn ? tile.descEn : tile.descAr}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <header
        ref={headerRef}
        id="header"
        dir={dir}
        className="souq-header"
        onMouseLeave={() => scheduleHoverClose()}
      >
        <div className="souq-header-inner">
          {/* Compact Saudi Heritage Brand Area */}
          <button
            type="button"
            className="souq-brand"
            aria-label={isEn ? 'Mirbah - Home' : 'مِرباح - الرئيسية'}
            onClick={() => handleNav('home')}
          >
            <span className="souq-mark" aria-hidden="true">
              <svg
                viewBox="0 0 48 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M13 21c-4-8 3-13 8-10 2-4 8-4 10 0 6-3 12 3 8 10 4 5 0 13-6 13H16c-7 0-11-8-3-13Z" />
                <path d="M17 34v6m14-6v6M16 23l-5 4m22-4 5 4M20 20h.1M29 20h.1M22 26q2 3 4 0" />
              </svg>
            </span>
            <span className="souq-brand-title">{t.brandName}</span>
          </button>

          {/* Organized Saudi Marketplace Navigation */}
          <nav className="souq-desktop-nav" aria-label={t.navAriaLabel}>
            {/* 1. الرئيسية */}
            <button
              type="button"
              onClick={() => handleNav('home')}
              aria-current={currentPage === 'home' ? 'page' : undefined}
              className={`souq-nav-link ${currentPage === 'home' ? 'active' : ''}`}
            >
              {t.navHome}
            </button>

            {/* 2. الفئات — نفس شكل القوائم الأخرى مع القوائم الفرعية لكل فئة */}
            <div
              className={`souq-nav-item ${openMenu === 'categories' ? 'open' : ''}`}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'touch') {
                  handleDesktopMenuHover('categories');
                }
              }}
              onMouseEnter={() => handleDesktopMenuHover('categories')}
              onMouseLeave={() => scheduleHoverClose('categories')}
            >
              <button
                type="button"
                id="allCategoriesToggle"
                aria-expanded={openMenu === 'categories'}
                aria-controls="drop-categories"
                onFocus={() => handleDesktopMenuHover('categories')}
                onClick={() => {
                  cancelHoverClose();
                  setNotifOpen(false);
                  setAccountOpen(false);
                  setLangOpen(false);
                  setSearchOpen(false);
                  setOpenMenu((prev) => {
                    const next = prev === 'categories' && menuPinnedRef.current ? null : 'categories';
                    menuPinnedRef.current = next === 'categories';
                    return next;
                  });
                }}
                className={`souq-nav-link ${openMenu === 'categories' || isMenuActive('categories') ? 'active' : ''}`}
              >
                <span>{t.navCategories}</span>
                <ChevronDown className="souq-chevron" size={13} aria-hidden="true" />
              </button>

              <div
                className="souq-editorial-menu"
                id="drop-categories"
                onMouseEnter={() => handleDesktopMenuHover('categories')}
                onMouseLeave={() => scheduleHoverClose('categories')}
              >
                <div className="souq-categories-mega-shell">
                  {/* العمود الأول: الفئات الرئيسية (روابط نظيفة دون صناديق) */}
                  <div className="souq-categories-list-col">
                    <p className="souq-services-col-title">
                      {isEn ? 'Livestock Categories' : 'الأقسام الرئيسية'}
                    </p>

                    {SAUDI_CATEGORY_TREE.map((cat) => {
                      const isSelected = activeSaudiCategory.id === cat.id;
                      const catText = getSaudiCategoryText(cat, lang);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          aria-expanded={isSelected}
                          onMouseEnter={() => setActiveCategoryId(cat.id)}
                          onFocus={() => setActiveCategoryId(cat.id)}
                          onClick={() => setActiveCategoryId(cat.id)}
                          className={`souq-categories-row ${isSelected ? 'active' : ''}`}
                        >
                          <span className="souq-categories-row-title text-[13.5px] font-bold truncate">
                            {catText.name}
                          </span>
                          <span className="text-[11px] text-[var(--nav-muted)] truncate">
                            {catText.subtitle}
                          </span>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      className="souq-categories-all-row"
                      onClick={() => handleNav('listings')}
                    >
                      <span>{t.navAllLivestock}</span>
                      <DirArrow size={14} aria-hidden="true" />
                    </button>
                  </div>

                  {/* العمود الثاني: الفروع والسلالات السعودية للفئة المحددة */}
                  <div className="souq-editorial-content">
                    <p className="souq-services-col-title">
                      {isEn
                        ? `${getSaudiCategoryText(activeSaudiCategory, lang).name} — Subcategories & Breeds`
                        : `الفروع والسلالات — ${getSaudiCategoryText(activeSaudiCategory, lang).name}`}
                    </p>

                    <div className="souq-categories-subgrid">
                      {activeSaudiCategory.subBranches.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => handleNav('listings', { listingFilters: sub.filterPatch })}
                          className="souq-mega-link"
                        >
                          <strong>{isEn ? sub.nameEn : sub.nameAr}</strong>
                          <small>{isEn ? sub.descEn : sub.descAr}</small>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* العمود الثالث: معاينة بصرية هادئة للفئة النشطة */}
                  <div className="souq-categories-preview">
                    <div className="souq-categories-preview-media">
                      {activeSaudiCategory.imageUrl ? (
                        <SafeImage
                          src={activeSaudiCategory.imageUrl}
                          alt={getSaudiCategoryText(activeSaudiCategory, lang).name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <MedallionLivestockIcon
                            kind={activeSaudiCategory.emblem}
                            className="w-12 h-12 text-[var(--color-green-ink)]"
                          />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-[13.5px] font-extrabold text-[var(--nav-text)]">
                        {getSaudiCategoryText(activeSaudiCategory, lang).name}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-[var(--nav-muted)] leading-relaxed">
                        {getSaudiCategoryText(activeSaudiCategory, lang).subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleNav('listings', { listingFilters: activeSaudiCategory.filterPatch })
                      }
                      className="souq-mega-cta"
                    >
                      <span>
                        {isEn
                          ? `Browse ${getSaudiCategoryText(activeSaudiCategory, lang).name}`
                          : `تصفح إعلانات ${getSaudiCategoryText(activeSaudiCategory, lang).name}`}
                      </span>
                      <DirArrow size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. الإعلانات */}
            {renderMegaMenu(MEGA_MENUS.listings)}

            {/* 4. المربون */}
            {renderMegaMenu(MEGA_MENUS.breeders)}

            {/* 5. الخدمات */}
            {renderMegaMenu(MEGA_MENUS.services)}

            {/* 6. امتيازاتنا */}
            <button
              type="button"
              onClick={() => handleNav('pricing')}
              aria-current={currentPage === 'pricing' ? 'page' : undefined}
              className={`souq-nav-link ${currentPage === 'pricing' ? 'active' : ''}`}
            >
              {t.navPricing}
            </button>

            {/* 7. من نحن (تضم عن مِرباح، كيف يعمل السوق، الأدلة، المساعدة، الشروط) */}
            {renderMegaMenu(MEGA_MENUS.about)}

            {/* 8. تواصل معنا */}
            <button
              type="button"
              onClick={() => handleNav('contact')}
              aria-current={currentPage === 'contact' ? 'page' : undefined}
              className={`souq-nav-link ${currentPage === 'contact' ? 'active' : ''}`}
            >
              {t.navContact}
            </button>
          </nav>

          {/* Right/End Utility Controls & Auth Actions */}
          <div className="souq-actions">
            <button
              type="button"
              id="searchToggle"
              className="souq-icon-btn"
              aria-label={isEn ? 'Search' : 'البحث'}
              aria-expanded={searchOpen}
              aria-controls="searchOverlay"
              onClick={() => {
                dismissDesktopMenu();
                setMobileOpen(false);
                setNotifOpen(false);
                setAccountOpen(false);
                setLangOpen(false);
                setSearchOpen((prev) => !prev);
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="10.8" cy="10.8" r="6.6" />
                <path d="m16 16 4.5 4.5" />
              </svg>
            </button>

            <button
              type="button"
              id="themeToggle"
              className="souq-icon-btn"
              aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
              title={theme === 'dark' ? t.themeLight : t.themeDark}
              aria-pressed={theme === 'dark'}
              onClick={onToggleTheme}
            >
              {theme === 'dark' ? (
                <Sun size={17} style={{ color: 'var(--nav-gold)' }} aria-hidden="true" />
              ) : (
                <Moon size={17} aria-hidden="true" />
              )}
            </button>

            {/* Compact Globe + Chevron Language Dropdown */}
            <div className="relative" ref={langContainerRef}>
              <button
                type="button"
                id="languageToggle"
                className="souq-lang-trigger"
                aria-label={t.langMenuLabel}
                aria-expanded={langOpen}
                aria-haspopup="menu"
                onClick={() => {
                  dismissDesktopMenu();
                  setSearchOpen(false);
                  setNotifOpen(false);
                  setAccountOpen(false);
                  setLangOpen((prev) => !prev);
                }}
              >
                <Globe size={16} aria-hidden="true" />
                <ChevronDown
                  size={13}
                  className={`transition-transform duration-150 ${langOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {langOpen && (
                <div
                  role="menu"
                  aria-label={t.langMenuLabel}
                  className="header-dropdown-enter absolute end-0 top-full mt-2 w-40 rounded-xl bg-[var(--nav-surface)] border border-[var(--nav-border)] shadow-[0_18px_40px_rgba(0,0,0,0.24)] p-1.5 z-50 space-y-0.5 text-[var(--nav-text)]"
                >
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const active = lang === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        onClick={() => {
                          setLanguage(opt.code);
                          setLangOpen(false);
                        }}
                        className={`w-full text-start px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--nav-hover)] text-[var(--nav-gold)] font-bold'
                            : 'hover:bg-[var(--nav-hover)]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {active && <Check size={14} aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <span className="souq-separator" aria-hidden="true" />

            {currentUser ? (
              <>
                <button
                  type="button"
                  className="souq-post"
                  onClick={() => handleNav('add')}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  {t.addListing}
                </button>

                <div className="relative" ref={notifContainerRef}>
                  <button
                    type="button"
                    onClick={() => {
                      dismissDesktopMenu();
                      setSearchOpen(false);
                      setAccountOpen(false);
                      setLangOpen(false);
                      setNotifOpen((prev) => !prev);
                    }}
                    aria-label={`${t.notificationsTitle}${unreadCount > 0 ? ` (${unreadCount})` : ''}`}
                    aria-expanded={notifOpen}
                    aria-haspopup="true"
                    className="souq-icon-btn"
                  >
                    {unreadCount > 0 ? (
                      <BellRing size={17} style={{ color: 'var(--nav-gold)' }} aria-hidden="true" />
                    ) : (
                      <Bell size={17} aria-hidden="true" />
                    )}
                    {unreadCount > 0 && (
                      <span className="absolute -top-1.5 -end-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[var(--nav-gold)] text-[#15251c] text-[10px] font-extrabold tabular-nums flex items-center justify-center ring-2 ring-[var(--nav-surface)]">
                        {unreadCount > 99 ? '+99' : unreadCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div
                      role="region"
                      aria-label={t.notificationsTitle}
                      className="header-dropdown-enter fixed inset-x-3 top-[82px] w-auto sm:absolute sm:inset-x-auto sm:end-0 sm:top-full sm:mt-2 sm:w-[380px] max-w-[calc(100vw-1.5rem)] bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border)] shadow-[0_20px_48px_-12px_rgba(11,61,46,0.28)] overflow-hidden z-50 text-[var(--color-ink)]"
                    >
                      <div className="px-4 py-3 border-b border-[var(--color-border)] flex items-center justify-between gap-2">
                        <span className="font-display text-sm sm:text-base font-extrabold text-[var(--color-ink)]">
                          {t.notificationsTitle}
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={onMarkAllNotificationsRead}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-green-ink)] hover:underline cursor-pointer"
                          >
                            <CheckCheck size={14} aria-hidden="true" />
                            <span>{t.markAllRead}</span>
                          </button>
                        )}
                      </div>

                      <div className="max-h-[65vh] sm:max-h-[400px] overflow-y-auto divide-y divide-[var(--color-border)]/70 p-1">
                        {notifications.length === 0 ? (
                          <div className="p-8 text-center space-y-2">
                            <Bell
                              size={28}
                              className="mx-auto text-[var(--color-muted)]/70"
                              aria-hidden="true"
                            />
                            <p className="text-sm font-medium text-[var(--color-muted)]">
                              {t.notificationsEmpty}
                            </p>
                          </div>
                        ) : (
                          notifications.slice(0, 10).map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                onOpenNotification(item);
                                setNotifOpen(false);
                              }}
                              className={`w-full text-start rounded-xl p-3 transition-colors flex items-start gap-3 cursor-pointer ${
                                item.read
                                  ? 'bg-[var(--color-surface)] hover:bg-[var(--color-cream)]/50'
                                  : 'bg-[var(--color-cream)]/85 hover:bg-[var(--color-cream)]'
                              }`}
                            >
                              <div className="w-9 h-9 rounded-full bg-[var(--color-cream)] border border-[var(--color-border)] flex items-center justify-center mt-0.5 shrink-0">
                                {item.type === 'listing_approved' ||
                                item.type === 'commission_approved' ? (
                                  <CheckCircle2
                                    size={16}
                                    className="text-[var(--color-green-ink)]"
                                    aria-hidden="true"
                                  />
                                ) : item.type === 'featured_approved' ? (
                                  <Sparkles
                                    size={16}
                                    className="text-[var(--color-gold)]"
                                    aria-hidden="true"
                                  />
                                ) : item.type === 'commission_due' ||
                                  item.type === 'commission_submitted' ? (
                                  <BadgePercent
                                    size={16}
                                    className="text-[var(--color-green-ink)]"
                                    aria-hidden="true"
                                  />
                                ) : item.type === 'listing_rejected' ||
                                  item.type === 'commission_rejected' ? (
                                  <XCircle
                                    size={16}
                                    className="text-red-700 dark:text-red-400"
                                    aria-hidden="true"
                                  />
                                ) : item.type === 'seller_verified' ? (
                                  <ShieldCheck
                                    size={16}
                                    className="text-[var(--color-green-ink)]"
                                    aria-hidden="true"
                                  />
                                ) : item.type === 'seller_verification_rejected' ? (
                                  <ShieldAlert
                                    size={16}
                                    className="text-red-700 dark:text-red-400"
                                    aria-hidden="true"
                                  />
                                ) : item.type === 'new_comment' ||
                                  item.type === 'comment_reply' ? (
                                  <MessageCircle
                                    size={16}
                                    className="text-[var(--color-green-ink)]"
                                    aria-hidden="true"
                                  />
                                ) : item.type === 'listing_liked' ? (
                                  <ThumbsUp
                                    size={16}
                                    className="text-[var(--color-gold)]"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <MessageSquare
                                    size={16}
                                    className="text-[var(--color-gold)]"
                                    aria-hidden="true"
                                  />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <p className="text-[13px] font-bold text-[var(--color-ink)] line-clamp-1">
                                    {item.title}
                                  </p>
                                  {!item.read && (
                                    <span className="px-1.5 py-0.5 rounded bg-[var(--color-gold-soft)] text-[var(--color-ink)] text-[10px] font-bold shrink-0">
                                      {t.newBadge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-[var(--color-muted)] mt-0.5 line-clamp-2 leading-5">
                                  {item.body}
                                </p>
                                <p className="text-[11px] text-[var(--color-muted)]/80 mt-1 tabular-nums">
                                  {formatRelativeArabicTime(item.createdAt, undefined, lang)}
                                </p>
                              </div>
                            </button>
                          ))
                        )}
                      </div>

                      <div className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
                        <button
                          type="button"
                          onClick={() => handleNav('dashboard', { dashboardTab: 'notifications' })}
                          className="w-full px-4 py-3 text-center text-xs sm:text-sm font-bold text-[var(--color-green-ink)] hover:bg-[var(--color-cream)]/60 transition-colors cursor-pointer"
                        >
                          {t.viewAllNotifications}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative souq-login-wrap" ref={accountContainerRef}>
                  <button
                    type="button"
                    onClick={() => {
                      dismissDesktopMenu();
                      setSearchOpen(false);
                      setNotifOpen(false);
                      setLangOpen(false);
                      setAccountOpen((prev) => !prev);
                    }}
                    aria-label={`${t.myAccount}: ${currentUser.name}`}
                    aria-expanded={accountOpen}
                    aria-haspopup="menu"
                    title={`${currentUser.name} — ${formatRoleLabel(currentUser.role)}`}
                    className="souq-login souq-avatar-trigger"
                  >
                    <span
                      aria-hidden="true"
                      className="w-full h-full flex items-center justify-center text-xs font-extrabold tracking-wide text-[var(--nav-gold)]"
                    >
                      {userInitials || <UserIcon size={15} />}
                    </span>
                    <span className="sr-only">
                      <span>{t.myAccount}</span>
                    </span>
                  </button>

                  {accountOpen && (
                    <div
                      role="menu"
                      aria-label={t.myAccount}
                      className="header-dropdown-enter absolute end-0 top-full mt-2 w-56 sm:w-60 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-[0_20px_48px_-12px_rgba(11,61,46,0.28)] overflow-hidden z-50 text-[var(--color-ink)]"
                    >
                      <div className="px-4 py-3 border-b border-[var(--color-border)]">
                        <p className="text-sm font-extrabold text-[var(--color-ink)] truncate">
                          {currentUser.name}
                        </p>
                      </div>

                      <div className="p-1.5 space-y-0.5">
                        {accountMenuItems.map((item) => {
                          const Icon = item.icon;
                          const isAdminEntry = item.key === 'admin';
                          const active = isAdminEntry
                            ? currentPage === 'admin' ||
                              (currentPage === 'dashboard' && activeDashboardTab === 'admin')
                            : currentPage === 'dashboard' && activeDashboardTab === item.dashboardTab;
                          return (
                            <button
                              key={item.key}
                              type="button"
                              role="menuitem"
                              onClick={() =>
                                isAdminEntry
                                  ? handleNav('admin')
                                  : handleNav('dashboard', { dashboardTab: item.dashboardTab })
                              }
                              className={`w-full text-start px-3 py-2.5 rounded-xl text-[13.5px] font-medium flex items-center gap-3 transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[var(--color-cream)] text-[var(--color-green-ink)] font-bold'
                                  : isAdminEntry
                                  ? 'mt-1 border-t border-[var(--color-border)] pt-2.5 text-[var(--color-green-ink)] font-bold hover:bg-[var(--color-cream)]/80'
                                  : 'text-[var(--color-ink)] hover:bg-[var(--color-cream)]/70'
                              }`}
                            >
                              <Icon
                                size={16}
                                className={
                                  active || isAdminEntry
                                    ? 'text-[var(--color-green-ink)] shrink-0'
                                    : 'text-[var(--color-muted)] shrink-0'
                                }
                                aria-hidden="true"
                              />
                              <span className="flex-1 truncate">{item.label}</span>
                              {typeof item.badge === 'number' && item.badge > 0 && (
                                <span className="px-1.5 py-0.5 rounded-md bg-[var(--color-gold-soft)] text-[var(--color-ink)] text-[11px] font-bold tabular-nums shrink-0">
                                  {item.badge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      <div className="p-1.5 border-t border-[var(--color-border)]">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onLogout();
                            closeAll();
                          }}
                          className="w-full text-start px-3 py-2.5 rounded-xl text-[13.5px] font-medium text-[var(--color-ink)] hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/30 dark:hover:text-red-400 flex items-center gap-3 transition-colors cursor-pointer"
                        >
                          <LogOut size={16} className="shrink-0 text-[var(--color-muted)]" aria-hidden="true" />
                          <span>{t.menuLogout}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="souq-login-wrap">
                  <button
                    type="button"
                    className="souq-login"
                    onClick={() => handleNav('login', { authMode: 'login' })}
                  >
                    {t.signIn}
                  </button>
                </div>

                <button
                  type="button"
                  className="souq-post"
                  onClick={() => handleNav('add')}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  {t.addListing}
                </button>
              </>
            )}

            <button
              type="button"
              id="mobileToggle"
              className="souq-icon-btn souq-mobile-toggle"
              aria-label={mobileOpen ? t.mobileMenuClose : t.mobileMenuOpen}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => {
                dismissDesktopMenu();
                setSearchOpen(false);
                setNotifOpen(false);
                setAccountOpen(false);
                setLangOpen(false);
                setMobileOpen((prev) => !prev);
              }}
            >
              {mobileOpen ? (
                <X size={18} aria-hidden="true" />
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Search Overlay */}
        <div className={`souq-search-overlay ${searchOpen ? 'open' : ''}`} id="searchOverlay">
          <form className="souq-search-form" onSubmit={handleSearchSubmit}>
            <input
              ref={searchInputRef}
              name="q"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label={isEn ? 'Search for a listing' : 'ابحث عن إعلان'}
              placeholder={
                isEn
                  ? 'Search by breed, city, or listing...'
                  : 'ابحث عن سلالة أو مدينة أو إعلان...'
              }
              required
            />
            <button type="submit">{isEn ? 'Search' : 'بحث'}</button>
          </form>
        </div>

        {/* Mobile Drawer Panel (Zero horizontal overflow, structured Categories & Reorganized Menus) */}
        <nav
          id="mobile-nav-drawer"
          className={`souq-mobile-panel ${mobileOpen ? 'open' : ''}`}
          aria-label={isEn ? 'Mobile navigation' : 'القائمة على الجوال'}
        >
          <button
            type="button"
            className="souq-mobile-link"
            onClick={() => handleNav('home')}
          >
            {t.navHome}
          </button>

          {/* Mobile "الفئات" Cascading Accordion */}
          <div className="souq-mobile-details">
            <div className="souq-mobile-summary">
              <button
                type="button"
                onClick={() => setMobileCategoriesOpen((prev) => !prev)}
                className="flex-1 text-start bg-transparent border-0 text-inherit font-inherit cursor-pointer"
              >
                {t.navCategories}
              </button>
              <button
                type="button"
                aria-expanded={mobileCategoriesOpen}
                aria-label={isEn ? 'Toggle Categories' : 'عرض الفئات'}
                onClick={() => setMobileCategoriesOpen((prev) => !prev)}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--nav-hover)] cursor-pointer shrink-0"
              >
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-150 ${mobileCategoriesOpen ? 'rotate-180 text-[var(--nav-gold)]' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            {mobileCategoriesOpen && (
              <div className="py-1.5 divide-y divide-[var(--nav-border)]">
                <button
                  type="button"
                  onClick={() => handleNav('listings')}
                  className="w-full flex items-center justify-between px-2 py-2.5 text-xs font-extrabold text-[var(--color-green-ink)] hover:bg-[var(--nav-hover)] rounded-lg transition-colors cursor-pointer"
                >
                  <span>{t.navAllLivestock}</span>
                  <DirArrow size={14} aria-hidden="true" />
                </button>

                {SAUDI_CATEGORY_TREE.map((cat) => {
                  const catExpanded = mobileExpandedCategoryId === cat.id;
                  const catText = getSaudiCategoryText(cat, lang);
                  return (
                    <div key={`mob-cat-${cat.id}`} className="py-0.5">
                      <button
                        type="button"
                        aria-expanded={catExpanded}
                        onClick={() =>
                          setMobileExpandedCategoryId((prev) => (prev === cat.id ? null : cat.id))
                        }
                        className="w-full flex items-center justify-between gap-2.5 px-2 py-2.5 text-start rounded-lg hover:bg-[var(--nav-hover)] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 flex-1 min-w-0">
                          <span className="w-9 h-9 rounded-lg overflow-hidden border border-[var(--nav-border)] bg-[var(--nav-panel)] shrink-0">
                            <SafeImage
                              src={cat.imageUrl}
                              alt={catText.name}
                              width={72}
                              height={72}
                              className="w-full h-full object-cover"
                            />
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="block text-[13px] font-extrabold text-[var(--nav-text)]">
                              {catText.name}
                            </span>
                            <span className="block text-[11px] text-[var(--nav-muted)] truncate">
                              {catText.subtitle}
                            </span>
                          </span>
                        </span>
                        <ChevronDown
                          size={14}
                          className={`shrink-0 transition-transform duration-150 ${
                            catExpanded ? 'rotate-180 text-[var(--nav-gold)]' : 'text-[var(--nav-muted)]'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {catExpanded && (
                        <div className="ps-3 pb-2 pt-0.5 flex flex-col gap-0.5">
                          {cat.subBranches.map((sub) => (
                            <button
                              key={`mob-sub-${sub.id}`}
                              type="button"
                              onClick={() => handleNav('listings', { listingFilters: sub.filterPatch })}
                              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-[var(--nav-hover)] text-xs font-semibold text-[var(--nav-text)] text-start transition-colors cursor-pointer"
                            >
                              <span>{isEn ? sub.nameEn : sub.nameAr}</span>
                              <DirArrow size={12} className="text-[var(--nav-muted)] shrink-0" aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {(['listings', 'breeders'] as EditorialMegaMenuKey[]).map((menuKey) => {
            const menu = MEGA_MENUS[menuKey];
            const isExpanded = mobileExpandedMenu === menu.key;
            const subItems =
              menu.mobileItems ??
              menu.tiles.map((tile) => ({
                key: tile.key,
                labelAr: tile.titleAr,
                labelEn: tile.titleEn,
                page: tile.page,
                hash: tile.hash,
                listingFilters: tile.listingFilters,
              }));

            return (
              <div key={menu.key} className="souq-mobile-details">
                <div className="souq-mobile-summary">
                  <button
                    type="button"
                    onClick={() => handleNav(menu.primaryPage)}
                    className="flex-1 text-start bg-transparent border-0 text-inherit font-inherit cursor-pointer"
                  >
                    {isEn ? menu.labelEn : menu.labelAr}
                  </button>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-label={
                      isEn
                        ? `Toggle ${menu.labelEn} submenu`
                        : `عرض القائمة الفرعية لـ ${menu.labelAr}`
                    }
                    onClick={() =>
                      setMobileExpandedMenu((prev) => (prev === menu.key ? null : menu.key))
                    }
                    className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--nav-hover)] cursor-pointer shrink-0"
                  >
                    <ChevronDown
                      size={14}
                      className={`transition-transform duration-150 ${isExpanded ? 'rotate-180 text-[var(--nav-gold)]' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
                {isExpanded && (
                  <div className="souq-mobile-sub">
                    {subItems.map((sub) => (
                      <button
                        key={sub.key}
                        type="button"
                        onClick={() =>
                          handleNav(sub.page, {
                            hash: sub.hash,
                            listingFilters: sub.listingFilters,
                          })
                        }
                      >
                        {isEn ? sub.labelEn : sub.labelAr}
                      </button>
                    ))}

                    {menu.key === 'listings' && (
                      <div className="pt-1.5 mt-1 border-t border-[var(--nav-border)]">
                        <button
                          type="button"
                          aria-expanded={mobileOccasionsOpen}
                          onClick={() => setMobileOccasionsOpen((prev) => !prev)}
                          className="w-full flex items-center justify-between font-bold text-[var(--nav-gold)]"
                        >
                          <span>{isEn ? 'Occasions & Seasons' : 'المناسبات (قوائم فرعية)'}</span>
                          <ChevronDown
                            size={13}
                            className={`transition-transform duration-150 ${
                              mobileOccasionsOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {mobileOccasionsOpen && (
                          <div className="ps-3 mt-1 space-y-1 border-s border-[var(--nav-border)]">
                            {OCCASION_DEFINITIONS.map((occ) => (
                              <button
                                key={`mob-occ-${occ.slug}`}
                                type="button"
                                onClick={() =>
                                  handleNav('occasions', { occasionSlug: occ.slug })
                                }
                              >
                                {isEn ? occ.navLabelEn : occ.navLabelAr}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <div className="souq-mobile-details">
            <div className="souq-mobile-summary">
              <button
                type="button"
                onClick={() => handleNav('services')}
                className="flex-1 text-start bg-transparent border-0 text-inherit font-inherit cursor-pointer"
              >
                {t.navServices}
              </button>
              <button
                type="button"
                aria-expanded={mobileExpandedMenu === 'services'}
                aria-label={
                  isEn ? 'Toggle Our Tools submenu' : 'عرض القائمة الفرعية لأدواتنا'
                }
                onClick={() =>
                  setMobileExpandedMenu((prev) => (prev === 'services' ? null : 'services'))
                }
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--nav-hover)] cursor-pointer shrink-0"
              >
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-150 ${mobileExpandedMenu === 'services' ? 'rotate-180 text-[var(--nav-gold)]' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
            {mobileExpandedMenu === 'services' && (
              <div className="souq-mobile-sub">
                {[...MEGA_MENUS.services.tiles, ...(MEGA_MENUS.services.secondaryTiles || [])].map(
                  (sub) => (
                    <button
                      key={sub.key}
                      type="button"
                      onClick={() =>
                        handleNav(sub.page, {
                          hash: sub.hash,
                          listingFilters: sub.listingFilters,
                        })
                      }
                    >
                      {isEn ? sub.titleEn : sub.titleAr}
                    </button>
                  )
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="souq-mobile-link"
            onClick={() => handleNav('pricing')}
          >
            {t.navPricing}
          </button>

          <div className="souq-mobile-details">
            <div className="souq-mobile-summary">
              <button
                type="button"
                onClick={() => handleNav('about')}
                className="flex-1 text-start bg-transparent border-0 text-inherit font-inherit cursor-pointer"
              >
                {t.navAbout}
              </button>
              <button
                type="button"
                aria-expanded={mobileExpandedMenu === 'about'}
                aria-label={isEn ? 'Toggle About submenu' : 'عرض القائمة الفرعية لمن نحن'}
                onClick={() =>
                  setMobileExpandedMenu((prev) => (prev === 'about' ? null : 'about'))
                }
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-[var(--nav-hover)] cursor-pointer shrink-0"
              >
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-150 ${mobileExpandedMenu === 'about' ? 'rotate-180 text-[var(--nav-gold)]' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
            {mobileExpandedMenu === 'about' && (
              <div className="souq-mobile-sub">
                {MEGA_MENUS.about.tiles.map((sub) => (
                  <button
                    key={sub.key}
                    type="button"
                    onClick={() =>
                      handleNav(sub.page, {
                        hash: sub.hash,
                        listingFilters: sub.listingFilters,
                      })
                    }
                  >
                    {isEn ? sub.titleEn : sub.titleAr}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className="souq-mobile-link"
            onClick={() => handleNav('contact')}
          >
            {t.navContact}
          </button>

          {currentUser && (
            <div className="mt-4 pt-3 border-t border-[var(--nav-border)]">
              <p className="px-2 pb-2 text-[11px] font-bold text-[var(--nav-muted)]">
                {t.myAccount}
              </p>
              <div className="space-y-1">
                {accountMenuItems.map((item) => {
                  const Icon = item.icon;
                  const isAdminEntry = item.key === 'admin';
                  const active = isAdminEntry
                    ? currentPage === 'admin' ||
                      (currentPage === 'dashboard' && activeDashboardTab === 'admin')
                    : currentPage === 'dashboard' && activeDashboardTab === item.dashboardTab;
                  return (
                    <button
                      key={`mob-${item.key}`}
                      type="button"
                      onClick={() =>
                        isAdminEntry
                          ? handleNav('admin')
                          : handleNav('dashboard', { dashboardTab: item.dashboardTab })
                      }
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--nav-hover)] text-[var(--nav-gold)]'
                          : isAdminEntry
                          ? 'text-[var(--nav-gold)] hover:bg-[var(--nav-hover)]'
                          : 'text-[var(--nav-text)] hover:bg-[var(--nav-hover)]'
                      }`}
                    >
                      <Icon size={16} className="shrink-0" aria-hidden="true" />
                      <span className="flex-1 text-start">{item.label}</span>
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-[var(--nav-gold)]/20 text-[var(--nav-gold)] text-[11px] font-bold tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="souq-mobile-actions">
            {!currentUser && (
              <button
                type="button"
                onClick={() => handleNav('login', { authMode: 'login' })}
              >
                {t.signIn}
              </button>
            )}
            <button
              type="button"
              className="souq-post"
              onClick={() => handleNav('add')}
            >
              {isEn ? '+ Post Listing' : '+ أضف إعلانك'}
            </button>
          </div>

          {currentUser && (
            <div className="mt-4 pt-3 border-t border-[var(--nav-border)] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-10 h-10 rounded-lg bg-[var(--nav-hover)] border border-[var(--nav-border)] text-[var(--nav-gold)] text-xs font-extrabold flex items-center justify-center shrink-0">
                  {userInitials || <UserIcon size={15} />}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[var(--nav-text)] truncate">
                    {currentUser.name}
                  </p>
                  <span className="inline-block mt-0.5 text-[11px] font-semibold text-[var(--nav-gold)]">
                    {t.memberBadge}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  closeAll();
                }}
                className="min-h-[40px] px-3 py-2 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <LogOut size={14} aria-hidden="true" />
                <span>{t.menuLogout}</span>
              </button>
            </div>
          )}
        </nav>
      </header>
    </>
  );
}
