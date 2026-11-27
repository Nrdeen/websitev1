import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import type { Breed, Category, Listing } from '../types/marketplace';
import type { DirectoryFilters } from '../lib/listing-search';
import { useI18n, type Language } from '../lib/i18n';
import {
  trBreedName,
  trBreedOrigin,
  trCategoryDesc,
  trCategoryName,
} from '../lib/bilingual';
import {
  SAUDI_CATEGORY_TREE,
  getSaudiCategoryText,
} from '../lib/saudi-categories';

export interface HomeCategoriesSectionProps {
  categories: Category[];
  breeds?: Breed[];
  publishedListings: Listing[];
  onFilterListings: (patch: Partial<DirectoryFilters>) => void;
  onBrowseAll: () => void;
}

export type MedallionEmblemKind =
  | 'sheep'
  | 'goat'
  | 'camel'
  | 'cattle'
  | 'slaughter'
  | 'breeding'
  | 'show'
  | 'rams'
  | 'naimi'
  | 'najdi'
  | 'harri'
  | 'ardhi'
  | 'sawakni';

export type CategoryShowcaseTab = 'featured' | 'breeds' | 'purpose';

export function formatArabicListingCount(count: number, lang: Language = 'ar'): string {
  if (lang === 'en') {
    if (count <= 0) return 'Browse';
    if (count === 1) return '1 listing';
    return `${count.toLocaleString('en-US')} listings`;
  }
  if (count <= 0) return 'تصفح القسم';
  if (count === 1) return 'إعلان واحد';
  if (count === 2) return 'إعلانان';
  if (count >= 3 && count <= 10) return `${count.toLocaleString('en-US')} إعلانات`;
  return `${count.toLocaleString('en-US')} إعلان`;
}

export function MedallionLivestockIcon({
  kind,
  className = 'w-12 h-12 sm:w-14 sm:h-14',
}: {
  kind: MedallionEmblemKind;
  className?: string;
}) {
  const svgProps = {
    viewBox: '0 0 64 64',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true as const,
  };

  // Arabian Camel (الإبل): graceful U-curved neck, single rounded hump, tucked belly, long slender camel legs
  if (kind === 'camel') {
    const bodyPath =
      'M 15 32 C 14 27, 16 23, 19.5 22.5 C 22 22, 23.5 14, 28.5 14 C 33.5 14, 35 22, 39.5 23.5 C 42.5 25.5, 44.5 26, 46.5 21 C 47.5 18, 48.5 14, 51.5 13.5 C 54.5 13, 57 15, 56.5 17.5 C 56 19.2, 53.5 19.8, 51 19.5 C 49.5 24.5, 47 32, 41.5 34.5 C 38.5 36, 33 36.5, 28 36 C 23.5 35.5, 19 36, 16.5 34.5 C 15.5 34, 15 33, 15 32 Z';
    return (
      <svg {...svgProps}>
        <path d={bodyPath} fill="currentColor" fillOpacity="0.11" stroke="none" />
        <path d={bodyPath} />
        <path
          d="M 24.5 18.5 C 27 16, 30 16, 32.5 18.5"
          stroke="var(--color-gold)"
          strokeWidth="1.75"
        />
        <path d="M 49.5 14.2 L 47.8 11.5" />
        <path d="M 15 28 C 12 30, 11.5 35, 12.2 39" />
        <path d="M 21 35.5 L 22 43.5 L 21 50" opacity="0.65" />
        <path d="M 36.5 35.5 L 35.5 43.5 L 36.5 50" opacity="0.65" />
        <path d="M 17.5 35 L 16.5 43.5 L 17.5 51 H 19.3" />
        <path d="M 39.5 34.5 L 40.5 43.5 L 40 51 H 41.8" />
        <circle cx="52.6" cy="15.8" r="0.85" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // Cattle / Bull (الأبقار): strong straight back, curved horns, dewlap, thick legs & tufted tail
  if (kind === 'cattle') {
    const bodyPath =
      'M 14 35.5 C 12.5 33, 12.5 24, 15.5 21.5 C 18 20, 23 20, 29 20 L 39 20 C 42 20, 44 17.5, 46.5 16.5 C 49.5 15.5, 53 17, 54.5 20 C 55.5 22, 54.8 24.5, 52.5 25.5 C 50 26.2, 47.5 25.8, 46 25 C 45 29.5, 43.5 34.5, 40 36.5 C 35.5 37.8, 22 37.8, 16.5 36.8 C 15.2 36.5, 14.4 36.2, 14 35.5 Z';
    return (
      <svg {...svgProps}>
        <path d={bodyPath} fill="currentColor" fillOpacity="0.11" stroke="none" />
        <path d={bodyPath} />
        <path
          d="M 47 16.5 C 45.8 12.5, 43 11, 40.5 12 M 49.5 16.2 C 50.8 12.8, 53.5 11.8, 55 13"
          stroke="var(--color-gold)"
          strokeWidth="1.85"
        />
        <path d="M 45.5 19 C 43 19, 41.8 20.5, 43 22" />
        <path
          d="M 45 26 C 44.5 30, 43.2 33, 41.5 35"
          stroke="var(--color-gold)"
          strokeWidth="1.6"
        />
        <path d="M 13.5 24 C 10.5 26, 10 33, 11 39.5" />
        <path d="M 11 39.5 L 9.6 42.2 L 12.4 42.2 Z" fill="currentColor" stroke="none" />
        <path d="M 21.5 37 V 50" opacity="0.65" />
        <path d="M 35.5 37 V 50" opacity="0.65" />
        <path d="M 17 36.5 V 51 H 18.8" />
        <path d="M 39 36.2 V 51 H 40.8" />
        <circle cx="50.5" cy="19.8" r="0.85" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // Naimi Sheep (النعيمي): thick woolly fleece, signature curved fat-tail (لية), amber-gold shaded head & horn
  if (kind === 'naimi') {
    const fleeceFill =
      'M 18 38.5 C 14 38, 12.5 33.5, 14 29.5 C 13.5 25, 16.5 21.5, 21 21.5 C 23.5 18.5, 29 18.5, 32 21 C 35.5 18.5, 40.5 19.5, 42.5 23.5 L 42 35.5 C 40 38.5, 36 39.5, 32 39 C 27.5 40, 22 39.5, 18 38.5 Z';
    const headPath =
      'M 41.5 22.8 C 43 19.2, 47 18.5, 50.5 20.5 C 53.5 22, 55 24.5, 54.2 26.8 C 53.5 28.8, 50.5 29.2, 47.5 28.2 C 44.5 28.8, 42 27.2, 41.5 22.8 Z';
    const fatTailPath =
      'M 14.5 28.5 C 10.5 29, 9.5 34, 11.5 37.5 C 13 39.5, 15.5 38.5, 16 36 Z';
    return (
      <svg {...svgProps}>
        <path d={fleeceFill} fill="currentColor" fillOpacity="0.09" stroke="none" />
        <path d={fatTailPath} fill="var(--color-gold)" fillOpacity="0.28" stroke="none" />
        <path d={headPath} fill="var(--color-gold)" fillOpacity="0.26" stroke="none" />
        {/* Clean fleece contour opening at head junction */}
        <path d="M 41.8 22.5 C 39.8 19.2, 35 18.5, 32 21 C 29 18.5, 23.5 18.5, 21 21.5 C 16.5 21.5, 13.5 25, 14 29.5 C 12.5 33.5, 14 38, 18 38.5 C 22 39.5, 27.5 40, 32 39 C 36 39.5, 40.2 38.2, 42 35.5 C 43.2 33.5, 43.6 31, 43.2 28.5" />
        {/* Signature curved Naimi fat-tail (لية) */}
        <path
          d="M 14.2 28.8 C 10.5 29.2, 9.5 34, 11.5 37.5 C 13 39.2, 15.2 38.4, 15.8 36.2"
          stroke="var(--color-gold)"
          strokeWidth="1.9"
        />
        {/* Head & curled horn */}
        <path d={headPath} />
        <path
          d="M 45.2 19.5 C 44.2 16.5, 40.8 16, 39.4 18.6"
          stroke="var(--color-gold)"
          strokeWidth="1.85"
        />
        <path d="M 44.6 23.5 C 42.2 24.5, 41.6 27.2, 43 28.8" />
        <path d="M 24.5 39.2 V 49.8" opacity="0.65" />
        <path d="M 35 39 V 49.8" opacity="0.65" />
        <path d="M 19.5 38.8 L 18.5 50.8" />
        <path d="M 39.5 37.5 L 40.5 50.8" />
        <circle cx="50" cy="23.8" r="0.85" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // Najdi Sheep (النجدي): tall slender aristocratic stance, dark silky coat, curved Roman nose blaze, long ear & tail
  if (kind === 'najdi') {
    const bodyPath =
      'M 15.5 34.5 C 13.5 32.8, 13.2 27.5, 15.2 23.5 C 16.8 21, 21.5 20.5, 27.5 20.5 L 38 20.5 C 40.5 18.5, 43 16, 46 15.5 C 49.5 15, 53 17.5, 54.5 21.5 C 55 23.5, 53.5 25, 51 24.5 C 48.5 24, 46.5 23, 44.5 24 C 44 28, 42.5 32.5, 39.5 34.5 C 34 36, 21 36, 15.5 34.5 Z';
    return (
      <svg {...svgProps}>
        <path d={bodyPath} fill="currentColor" fillOpacity="0.2" stroke="none" />
        <path d={bodyPath} />
        {/* Signature white/gold Roman nose blaze */}
        <path
          d="M 47.5 16.6 C 50.5 17.3, 52.5 19.2, 53.5 21.8"
          stroke="var(--color-gold)"
          strokeWidth="1.9"
        />
        {/* Long Najdi drooping ear */}
        <path d="M 45.2 19 C 43 21.5, 42.2 26, 43.2 29.2" />
        {/* Long slender Najdi tail */}
        <path d="M 14.2 25.5 C 12 28.5, 11.5 35, 12.5 41" />
        <path d="M 22 35.5 V 50.5" opacity="0.65" />
        <path d="M 35 35.5 V 50.5" opacity="0.65" />
        <path d="M 17.5 35 L 16 51.5" />
        <path d="M 38.8 34.5 L 40.2 51.5" />
        <circle cx="49.5" cy="19.6" r="0.85" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // Harri Sheep (الحري): compact bright-fleece Hijazi silhouette, smooth hornless brow (أجم), alert ear
  if (kind === 'harri') {
    const fleeceFill =
      'M 17.5 39 C 13.5 38.5, 12 34, 13.5 30 C 12.5 26, 15.5 22, 20 22 C 22.5 19, 28 19, 31 21.5 C 34.5 19, 39.5 20, 41.5 24 L 41.5 36 C 39.5 39, 35.5 39.8, 31.5 39.2 C 27.5 40.2, 22 39.8, 17.5 39 Z';
    const headPath =
      'M 41 24 C 42.5 20.5, 46.5 19.5, 50 21 C 53 22.2, 54.5 24.5, 53.8 26.8 C 53 28.5, 50 29, 47 28 C 44 28.5, 41.5 27, 41 24 Z';
    return (
      <svg {...svgProps}>
        <path d={fleeceFill} fill="currentColor" fillOpacity="0.07" stroke="none" />
        <path d={headPath} fill="currentColor" fillOpacity="0.07" stroke="none" />
        <path d="M 41.2 23.6 C 39 20, 34.2 19, 31 21.5 C 28 19, 22.5 19, 20 22 C 15.5 22, 12.5 26, 13.5 30 C 12 34, 13.5 38.5, 17.5 39 C 22 39.8, 27.5 40.2, 31.5 39.2 C 35.5 39.8, 39.5 39, 41.5 36 C 42.8 34, 43.2 31.2, 42.6 28.6" />
        <path d={headPath} />
        {/* Alert Hijazi ear */}
        <path
          d="M 43.6 22.5 L 39.5 19.8 L 42 24.4"
          stroke="var(--color-gold)"
          strokeWidth="1.8"
        />
        <path d="M 13.2 31 C 11 32.5, 11 35.8, 13 37" />
        <path d="M 24 39.4 V 49.5" opacity="0.65" />
        <path d="M 34.8 39.2 V 49.5" opacity="0.65" />
        <path d="M 19.2 39 L 18.2 50.5" />
        <path d="M 38.8 38 L 39.8 50.5" />
        <circle cx="49.2" cy="24.2" r="0.85" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // Sawakni Sheep (السواكني): smooth short-haired athletic body, tall upright neck & long tail
  if (kind === 'sawakni') {
    const bodyPath =
      'M 16 35.5 C 13.5 34, 13.5 28.5, 15.5 25 C 17 22.5, 22 22.5, 28 22.5 L 38.5 22.5 C 40.5 20, 42.5 17, 45.5 16.5 C 48.5 16, 52 18, 53.5 21 C 54 23, 52.5 24.8, 50 24.5 C 47.5 24.2, 45.5 23.2, 44 24.2 C 43.2 28, 42 32.5, 39 35.5 C 33.5 37, 21.5 37, 16 35.5 Z';
    return (
      <svg {...svgProps}>
        <path d={bodyPath} fill="var(--color-gold)" fillOpacity="0.14" stroke="none" />
        <path d={bodyPath} />
        <path d="M 44.8 19.5 C 42.5 21, 41.5 24, 42.5 26.5" />
        <path
          d="M 14.5 26.5 C 12 29.5, 11.5 36, 12.5 42"
          stroke="var(--color-gold)"
          strokeWidth="1.85"
        />
        <path d="M 22 36.2 V 50" opacity="0.65" />
        <path d="M 34.8 36 V 50" opacity="0.65" />
        <path d="M 17.8 35.8 L 16.5 51" />
        <path d="M 38.5 35.5 L 40 51" />
        <circle cx="49" cy="20.4" r="0.85" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // Goat / Ardhi (الماعز / العارضي): proud Saudi goat with swept-back horns, long drooping ear & beard tuft
  if (kind === 'goat' || kind === 'ardhi') {
    const bodyPath =
      'M 15.5 34.5 C 14 32, 14 25.5, 16 23 C 18 21.5, 22.5 21.5, 28 22 L 37.5 22 C 40 20, 42.5 16.5, 44.5 14 C 46.5 12, 50 12.5, 53 15 C 55 16.5, 55 19, 53 20 C 50.5 20.8, 48.2 20.2, 46.8 19.5 C 45.8 24.5, 44 31.5, 40.5 35 C 35.5 36.5, 22 36.5, 17 35.5 C 16 35.2, 15.7 35, 15.5 34.5 Z';
    const accentStroke = kind === 'ardhi' ? 'var(--color-gold)' : 'currentColor';
    return (
      <svg {...svgProps}>
        <path d={bodyPath} fill="currentColor" fillOpacity="0.11" stroke="none" />
        <path d={bodyPath} />
        {/* Sweeping Saudi horns */}
        <path
          d="M 45.8 13 C 42.8 8.8, 37 8.5, 33.5 11.2 M 47.8 13 C 46 9.6, 42.5 8.5, 39 9.5"
          stroke={accentStroke}
          strokeWidth="1.85"
        />
        {/* Long drooping Ardhi ear */}
        <path
          d="M 45.5 17 C 43 20.5, 42.2 26, 43.8 29 C 45 28.5, 46.2 24.5, 46 20"
          fill={kind === 'ardhi' ? 'var(--color-gold)' : 'currentColor'}
          fillOpacity={kind === 'ardhi' ? '0.24' : '0.1'}
          stroke={accentStroke}
          strokeWidth="1.75"
        />
        {/* Goatee beard & alert upturned tail */}
        <path d="M 51.2 20.2 L 49.5 24.5 L 47.8 20.8" />
        <path d="M 15.5 24 C 13 21.5, 12 19, 13.5 17" />
        <path d="M 21.5 35.8 L 22 49.8" opacity="0.65" />
        <path d="M 35 35.8 L 34.8 49.8" opacity="0.65" />
        <path d="M 17.5 35 L 16.8 51" />
        <path d="M 38.8 35 L 39.8 51" />
        <circle cx="50.2" cy="15.8" r="0.85" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // Slaughter / Prime Lamb (ذبائح): sleek young lamb with Saudi gold quality seal above
  if (kind === 'slaughter') {
    const fleeceFill =
      'M 17.5 40 C 14 39.5, 12.5 35.5, 14 32 C 13.5 28.5, 16.5 25, 20.5 25 C 23 22.5, 28 22.5, 31 24.8 C 34.2 22.5, 39 23.5, 41 27 L 41 37.5 C 39.2 40.2, 35.2 41, 31.5 40.5 C 27.5 41.2, 21.8 41, 17.5 40 Z';
    const headPath =
      'M 40.5 26.8 C 42 23.5, 46 22.8, 49.2 24.5 C 52 25.8, 53.5 28, 52.8 30 C 52 31.8, 49.2 32.2, 46.5 31.2 C 43.8 31.6, 41.2 30.2, 40.5 26.8 Z';
    return (
      <svg {...svgProps}>
        <path d={fleeceFill} fill="currentColor" fillOpacity="0.09" stroke="none" />
        <path d={headPath} fill="currentColor" fillOpacity="0.09" stroke="none" />
        <path d="M 40.8 26.6 C 38.8 23.2, 34 22.5, 31 24.8 C 28 22.5, 23 22.5, 20.5 25 C 16.5 25, 13.5 28.5, 14 32 C 12.5 35.5, 14 39.5, 17.5 40 C 21.8 41, 27.5 41.2, 31.5 40.5 C 35.2 41, 39.2 40.2, 41 37.5 C 42.2 35.6, 42.5 33.2, 42 30.8" />
        <path d={headPath} />
        <path d="M 43.5 25.5 L 40.2 22.8 L 42.4 27" />
        <path d="M 13.5 33 C 11.5 34.5, 11.5 37.2, 13.2 38.5" />
        <path d="M 24 40.6 V 49.8" opacity="0.65" />
        <path d="M 34.5 40.5 V 49.8" opacity="0.65" />
        <path d="M 19.2 40.2 L 18.2 51" />
        <path d="M 38.5 39.5 L 39.5 51" />
        <circle cx="48.5" cy="27.5" r="0.85" fill="currentColor" stroke="none" />
        {/* Saudi gold quality diamond badge */}
        <path
          d="M 27 10.5 L 30.6 14.1 L 27 17.7 L 23.4 14.1 Z"
          fill="var(--color-gold)"
          fillOpacity="0.26"
          stroke="var(--color-gold)"
          strokeWidth="1.7"
        />
      </svg>
    );
  }

  // Breeding & Herd Production (مواشي للتربية): mother ewe on left gently facing her young lamb on right
  if (kind === 'breeding') {
    const eweFill =
      'M 13.5 37.5 C 10.5 37, 9.5 33.5, 10.8 30.2 C 10.2 27, 12.5 23.8, 16.2 23.8 C 18.5 21.2, 23 21.2, 25.5 23.5 C 28.5 21.5, 32.5 22.5, 34 25.8 L 33.5 35.5 C 31.8 38, 28.5 38.5, 25 38 C 21.5 38.8, 17 38.5, 13.5 37.5 Z';
    const eweHead =
      'M 33.2 25.2 C 34.5 22.5, 37.8 22, 40.2 23.8 C 42.2 25, 42.8 27, 41.8 28.6 C 40.8 29.8, 38.2 29.8, 36.2 28.8 C 34.2 28.8, 33 27.5, 33.2 25.2 Z';
    const lambFill =
      'M 45.2 42.5 C 44 41.5, 44 37.5, 45.5 35.8 C 46.8 34.5, 50.8 34.5, 52.8 36.2 C 54.5 37.5, 54.8 40.8, 53 42.5 C 51 43.5, 47 43.5, 45.2 42.5 Z';
    const lambHead =
      'M 45.5 36.2 C 44.5 33.8, 42.2 33.2, 40.5 34.5 C 39.2 35.5, 39 37.2, 40.2 38.2 C 41.5 39, 43.8 38.5, 45.5 37.5 Z';
    return (
      <svg {...svgProps}>
        <path d={eweFill} fill="currentColor" fillOpacity="0.09" stroke="none" />
        <path d={eweHead} fill="currentColor" fillOpacity="0.09" stroke="none" />
        <path d={lambFill} fill="var(--color-gold)" fillOpacity="0.16" stroke="none" />
        <path d={lambHead} fill="var(--color-gold)" fillOpacity="0.16" stroke="none" />
        {/* Mother ewe */}
        <path d="M 33.5 25 C 31.8 22.2, 28 21.5, 25.5 23.5 C 23 21.2, 18.5 21.2, 16.2 23.8 C 12.5 23.8, 10.2 27, 10.8 30.2 C 9.5 33.5, 10.5 37, 13.5 37.5 C 17 38.5, 21.5 38.8, 25 38 C 28.5 38.5, 31.8 38, 33.5 35.5 C 34.4 33.8, 34.5 31.2, 34 29.2" />
        <path d={eweHead} />
        <path d="M 35.5 24.5 L 33 22.8 L 34.5 26" />
        <path d="M 19.5 38 V 49.5" opacity="0.65" />
        <path d="M 28 38 V 49.5" opacity="0.65" />
        <path d="M 15.2 37.8 L 14.5 50.5" />
        <path d="M 31.5 37 L 32.2 50.5" />
        {/* Young lamb facing mother */}
        <path d="M 45.5 36.2 C 46.8 34.5, 50.8 34.5, 52.8 36.2 C 54.5 37.5, 54.8 40.8, 53 42.5 C 51 43.5, 47 43.5, 45.2 42.5 C 44.2 41.5, 44 39.2, 44.8 37.5" />
        <path d={lambHead} />
        <path d="M 44 34.8 L 46.2 33.2 L 45.2 35.8" />
        <path d="M 46.2 43 L 45.8 50.5" />
        <path d="M 52 42.8 L 52.5 50.5" />
        {/* Subtle herd-bond gold spark above */}
        <path
          d="M 39.5 14.5 L 40.4 16.6 L 42.5 17.5 L 40.4 18.4 L 39.5 20.5 L 38.6 18.4 L 36.5 17.5 L 38.6 16.6 Z"
          fill="var(--color-gold)"
          stroke="none"
        />
      </svg>
    );
  }

  // Show & Purebred Livestock (مواشي للعرض): prized showcase sheep atop a stepped gold exhibition podium
  if (kind === 'show') {
    const fleeceFill =
      'M 19.5 35.5 C 16 35, 14.8 31.2, 16 28 C 15.5 24.5, 18.2 21.5, 22 21.5 C 24.2 19, 29 19, 31.5 21.2 C 34.5 19, 39 20, 40.8 23.2 L 40.5 33 C 38.8 35.6, 35.2 36.2, 31.8 35.8 C 28 36.5, 23 36.2, 19.5 35.5 Z';
    const headPath =
      'M 40.2 23 C 41.5 20, 45 19.2, 48 20.8 C 50.5 22, 51.8 24, 51 26 C 50.2 27.6, 47.8 28, 45.2 27.2 C 42.8 27.5, 40.5 26.2, 40.2 23 Z';
    return (
      <svg {...svgProps}>
        <path d={fleeceFill} fill="currentColor" fillOpacity="0.09" stroke="none" />
        <path d={headPath} fill="currentColor" fillOpacity="0.09" stroke="none" />
        <path d="M 40.5 22.8 C 38.5 19.8, 34.2 19, 31.5 21.2 C 29 19, 24.2 19, 22 21.5 C 18.2 21.5, 15.5 24.5, 16 28 C 14.8 31.2, 16 35, 19.5 35.5 C 23 36.2, 28 36.5, 31.8 35.8 C 35.2 36.2, 38.8 35.6, 40.5 33 C 41.6 31.2, 42 28.8, 41.5 26.8" />
        <path d={headPath} />
        <path d="M 43 22 L 40 19.8 L 42 23.6" />
        <path d="M 25 36 V 45.5" opacity="0.65" />
        <path d="M 34.5 35.8 V 45.5" opacity="0.65" />
        <path d="M 21 35.6 L 20.2 46" />
        <path d="M 38 35 L 39 46" />
        <circle cx="47.2" cy="23.6" r="0.8" fill="currentColor" stroke="none" />
        {/* Stepped gold exhibition dais */}
        <path d="M 15 46.5 H 49" stroke="var(--color-gold)" strokeWidth="2.1" />
        <path d="M 11.5 51 H 52.5" stroke="var(--color-gold)" strokeWidth="1.9" />
        {/* Champion star crown accent */}
        <path
          d="M 32 10.5 L 33 13.2 L 35.8 14 L 33 14.8 L 32 17.5 L 31 14.8 L 28.2 14 L 31 13.2 Z"
          fill="var(--color-gold)"
          stroke="none"
        />
      </svg>
    );
  }

  // Champion Breeding Ram (فحول الإنتاج): broad muscular stance & bold spiral gold ram horn
  if (kind === 'rams') {
    const bodyPath =
      'M 15.5 37.5 C 12.5 35.5, 12 29.8, 14.2 25.5 C 16.2 22, 21.5 21, 27.5 21.5 L 39 21.5 C 41.5 21.5, 43.5 24, 44 28 C 44.5 32.8, 42 37, 38 38.5 C 32 39.5, 21 39, 15.5 37.5 Z';
    const headPath =
      'M 41 21.8 C 43 17.8, 47.5 16.8, 51.5 18.8 C 54.5 20.2, 56 23.2, 55 25.5 C 54 27.5, 51 28, 48 26.8 C 45 26.5, 42.5 25, 41 21.8 Z';
    return (
      <svg {...svgProps}>
        <path d={bodyPath} fill="currentColor" fillOpacity="0.11" stroke="none" />
        <path d={headPath} fill="currentColor" fillOpacity="0.11" stroke="none" />
        <path d="M 41.2 21.6 C 40 21.5, 39.2 21.5, 39 21.5 L 27.5 21.5 C 21.5 21, 16.2 22, 14.2 25.5 C 12 29.8, 12.5 35.5, 15.5 37.5 C 21 39, 32 39.5, 38 38.5 C 42 37, 44.5 32.8, 44 28 C 43.8 26.8, 43.5 25.6, 43 24.6" />
        <path d={headPath} />
        {/* Bold sculpted spiral gold ram horn */}
        <path
          d="M 47 18.2 C 47.5 13.5, 43 11.5, 39.5 14 C 37 16, 37.5 20.5, 40.5 21.5 C 42.5 22, 44 20.5, 43.2 18.8"
          stroke="var(--color-gold)"
          strokeWidth="2.15"
        />
        <path d="M 13.8 28.2 C 11.2 29.8, 11 33.5, 13 35.5" />
        <path d="M 23.5 38.8 V 50" opacity="0.65" />
        <path d="M 35 38.8 V 50" opacity="0.65" />
        <path d="M 18 38.2 L 16.8 51" />
        <path d="M 39.2 37.8 L 40.8 51" />
        <circle cx="50.5" cy="21.5" r="0.85" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  // Default Sheep / أغنام — standing Saudi sheep with clean wool cloud, smooth head, ear & 4 grounded legs
  const sheepWoolFill =
    'M 17.5 38.5 C 13.5 38, 12 34, 13.5 30 C 12 26.5, 14.5 22, 19 21.5 C 21.5 18.2, 27.5 18, 30.5 20.8 C 33.8 18, 39.5 19, 41.5 23 L 41.5 35.8 C 39.5 38.8, 35.5 39.8, 31.5 39 C 27 40, 21.5 39.8, 17.5 38.5 Z';
  const sheepHeadPath =
    'M 41 23 C 42.5 19.5, 46.5 18.5, 50 20.4 C 53 21.8, 54.5 24.2, 53.8 26.5 C 53 28.5, 50 29, 47 28.2 C 44 28.8, 41.5 27.2, 41 23 Z';
  return (
    <svg {...svgProps}>
      <path d={sheepWoolFill} fill="currentColor" fillOpacity="0.1" stroke="none" />
      <path d={sheepHeadPath} fill="currentColor" fillOpacity="0.1" stroke="none" />
      <path d="M 41.2 22.8 C 39 19, 33.6 18.2, 30.5 20.8 C 27.5 18, 21.5 18.2, 19 21.5 C 14.5 22, 12 26.5, 13.5 30 C 12 34, 13.5 38, 17.5 38.5 C 21.5 39.8, 27 40, 31.5 39 C 35.5 39.8, 39.5 38.8, 41.5 35.8 C 42.8 33.8, 43.2 31, 42.8 28.5" />
      <path d={sheepHeadPath} />
      <path d="M 44 23.2 C 41.5 24.2, 40.8 27, 42.2 28.8" />
      <path d="M 13 30.2 C 10.5 31.8, 10.5 35.2, 12.5 36.8" />
      <path d="M 24 39.2 V 49.5" opacity="0.65" />
      <path d="M 34.8 39 V 49.5" opacity="0.65" />
      <path d="M 19.2 38.8 L 18.2 50.5" />
      <path d="M 39.2 37.8 L 40.2 50.5" />
      <circle cx="49.5" cy="23.5" r="0.85" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function getEmblemKindForCategory(category: Category): MedallionEmblemKind {
  const id = category.id;
  const name = category.name.trim();
  if (id === 'cat_breeding' || category.slug === 'breeding-rams' || name.includes('فحول')) {
    return 'rams';
  }
  if (id === 'sub_slaughter' || name.includes('ذبائح')) return 'slaughter';
  if (id === 'sub_breeding' || name.includes('تربية')) return 'breeding';
  if (id === 'sub_show' || name.includes('عرض')) return 'show';
  if (name.includes('إبل') || name.includes('ابل') || name.includes('جمل')) return 'camel';
  if (name.includes('ماعز') || name.includes('تيس') || name.includes('عارضي')) return 'goat';
  if (name.includes('بقر') || name.includes('أبقار') || name.includes('عجل')) return 'cattle';
  return 'sheep';
}

export function getEmblemKindForBreed(breed: Breed): MedallionEmblemKind {
  const slug = breed.slug.toLowerCase();
  const name = breed.name.trim();
  if (breed.id === 'brd_naimi' || slug === 'naimi' || name.includes('نعيمي')) return 'naimi';
  if (breed.id === 'brd_najdi' || slug === 'najdi' || name.includes('نجدي')) return 'najdi';
  if (breed.id === 'brd_harri' || slug === 'harri' || name.includes('حري')) return 'harri';
  if (breed.id === 'brd_ardhi' || slug === 'ardhi' || name.includes('عارضي')) return 'ardhi';
  if (breed.id === 'brd_sawakni' || slug === 'sawakni' || name.includes('سواكني')) return 'sawakni';
  return 'sheep';
}

function getMainCategorySubtitle(
  category: Category,
  childNames: string[],
  lang: Language
): string {
  const isEn = lang === 'en';
  if (category.description?.trim()) return trCategoryDesc(category.description.trim(), lang);
  const name = category.name.trim();
  if (name.includes('فحول') || category.id === 'cat_breeding') {
    return isEn ? 'Pedigree rams & breeding sires' : 'فحول صنف وسلالات للإنتاج';
  }
  if (name.includes('أغنام') || name.includes('ضأن')) {
    return childNames.length > 0
      ? isEn
        ? `Naimi · Najdi · Harri · ${childNames[0]}`
        : `نعيمي · نجدي · حري · ${childNames[0]}`
      : isEn
      ? 'Naimi · Najdi · Harri · Sawakni'
      : 'نعيمي · نجدي · حري · سواكني';
  }
  if (name.includes('ماعز')) {
    return isEn ? 'Ardhi · Shami · Productive herds' : 'عارضي · شامي · سلالات منتجة';
  }
  if (childNames.length > 0) {
    return childNames.join(' · ');
  }
  return isEn ? 'Updated listings from breeders' : 'إعلانات محدثة من المربين';
}

function getBreedShortSubtitle(breed: Breed, lang: Language): string {
  const isEn = lang === 'en';
  if (breed.origin?.trim()) return trBreedOrigin(breed.origin.trim(), lang);
  const name = breed.name.trim();
  if (name.includes('نعيمي')) return isEn ? 'Najd & North · Top Demand' : 'نجد والشمال · الأكثر طلباً';
  if (name.includes('نجدي')) return isEn ? 'Central Saudi Heritage' : 'أصالة وسط المملكة';
  if (name.includes('حري')) return isEn ? 'Hijaz & Western Coast' : 'الحجاز والساحل الغربي';
  if (name.includes('عارضي')) return isEn ? 'Authentic Saudi Goat' : 'الماعز السعودي الأصيل';
  if (name.includes('سواكني')) return isEn ? 'Locally Raised for Feasts' : 'مربى محلياً للولائم';
  return isEn ? 'Purebred Line' : 'سلالة أصيلة';
}

export interface CategoryMedallionItem {
  id: string;
  name: string;
  subtitle: string;
  count: number;
  kind: MedallionEmblemKind;
  filterPatch: Partial<DirectoryFilters>;
}

export function HomeCategoriesSection({
  categories,
  breeds = [],
  publishedListings,
  onFilterListings,
  onBrowseAll,
}: HomeCategoriesSectionProps) {
  const { lang, isEn } = useI18n();
  const [activeTab, setActiveTab] = useState<CategoryShowcaseTab>('featured');
  const DirArrow = isEn ? ArrowRight : ArrowLeft;

  const mainCategories = useMemo(
    () => categories.filter((c) => c.parentId === null),
    [categories]
  );

  const subCategories = useMemo(
    () => categories.filter((c) => c.parentId !== null),
    [categories]
  );

  const countByMainCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const listing of publishedListings) {
      counts.set(listing.categoryId, (counts.get(listing.categoryId) || 0) + 1);
    }
    return counts;
  }, [publishedListings]);

  const countBySubCategory = useMemo(() => {
    const counts = new Map<string, number>();
    for (const listing of publishedListings) {
      if (listing.subCategoryId) {
        counts.set(listing.subCategoryId, (counts.get(listing.subCategoryId) || 0) + 1);
      }
    }
    return counts;
  }, [publishedListings]);

  const countByBreed = useMemo(() => {
    const counts = new Map<string, number>();
    for (const listing of publishedListings) {
      if (listing.breedId) {
        counts.set(listing.breedId, (counts.get(listing.breedId) || 0) + 1);
      }
    }
    return counts;
  }, [publishedListings]);

  const featuredMedallions = useMemo<CategoryMedallionItem[]>(() => {
    return SAUDI_CATEGORY_TREE.map((cat) => {
      const catText = getSaudiCategoryText(cat, lang);
      return {
        id: cat.id,
        name: catText.name,
        subtitle: catText.subtitle,
        count: countByMainCategory.get(cat.categoryId) || 0,
        kind: cat.emblem,
        filterPatch: cat.filterPatch,
      };
    });
  }, [countByMainCategory, lang]);

  const breedMedallions = useMemo<CategoryMedallionItem[]>(() => {
    return breeds.map((breed) => ({
      id: breed.id,
      name: trBreedName(breed.name, lang),
      subtitle: getBreedShortSubtitle(breed, lang),
      count: countByBreed.get(breed.id) || 0,
      kind: getEmblemKindForBreed(breed),
      filterPatch: { breedId: breed.id },
    }));
  }, [breeds, countByBreed, lang]);

  const purposeMedallions = useMemo<CategoryMedallionItem[]>(() => {
    const ramsMain = mainCategories.filter(
      (c) => c.id === 'cat_breeding' || c.slug === 'breeding-rams'
    );
    const items: CategoryMedallionItem[] = [];

    for (const sub of subCategories) {
      items.push({
        id: sub.id,
        name: trCategoryName(sub.name, lang),
        subtitle:
          sub.id === 'sub_slaughter'
            ? isEn
              ? 'Ready for slaughter & feasts'
              : 'جاهزة للذبح والولائم'
            : sub.id === 'sub_breeding'
            ? isEn
              ? 'Pregnant & nursing breeding stock'
              : 'دفيع ومتابيع وقطيع إنتاج'
            : sub.id === 'sub_show'
            ? isEn
              ? 'Pedigree show livestock'
              : 'سلالات فاخرة للعرض'
            : trCategoryDesc(sub.description, lang) ||
              (isEn ? 'Quick livestock filter' : 'تصفية سريعة للإعلانات'),
        count: countBySubCategory.get(sub.id) || 0,
        kind: getEmblemKindForCategory(sub),
        filterPatch: {
          categoryId: 'all',
          subCategoryId: sub.id,
        },
      });
    }

    for (const cat of ramsMain) {
      const catMeta = mainCategories.find((m) => m.id === cat.id);
      items.push({
        id: `purpose_${cat.id}`,
        name: trCategoryName(cat.name, lang),
        subtitle:
          getMainCategorySubtitle(catMeta || cat, [], lang) ||
          (isEn ? 'Pedigree breeding rams & sires' : 'فحول منتجة وسلالات أصيلة'),
        count: countByMainCategory.get(cat.id) || 0,
        kind: getEmblemKindForCategory(cat),
        filterPatch: { categoryId: cat.id },
      });
    }

    return items;
  }, [mainCategories, subCategories, countByMainCategory, countBySubCategory, lang, isEn]);

  const visibleMedallions = useMemo(() => {
    if (activeTab === 'breeds' && breedMedallions.length > 0) return breedMedallions;
    if (activeTab === 'purpose' && purposeMedallions.length > 0) return purposeMedallions;
    return featuredMedallions;
  }, [activeTab, breedMedallions, purposeMedallions, featuredMedallions]);

  const defaultSpotlightId = visibleMedallions[0]?.id ?? null;
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeSpotlightId = hoveredId ?? defaultSpotlightId;

  if (featuredMedallions.length === 0 && breedMedallions.length === 0) {
    return null;
  }

  const availableTabs: Array<{ id: CategoryShowcaseTab; label: string }> = [
    { id: 'featured', label: isEn ? 'All Categories' : 'جميع الفئات' },
    ...(breedMedallions.length > 0
      ? [{ id: 'breeds' as const, label: isEn ? 'Pure Breeds' : 'السلالات الأصيلة' }]
      : []),
    ...(purposeMedallions.length > 0
      ? [{ id: 'purpose' as const, label: isEn ? 'By Purpose' : 'حسب الغرض' }]
      : []),
  ];

  return (
    <section
      aria-labelledby="home-categories-heading"
      className="bg-[var(--color-canvas)] border-b border-[var(--color-border)] pt-5 pb-6 sm:pt-6 sm:pb-7 lg:pt-7 lg:pb-8 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Header */}
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-[11px] font-extrabold tracking-[0.14em] text-[var(--color-gold-hover)] dark:text-[var(--color-gold)] mb-1.5">
            {isEn ? 'MARKETPLACE CATEGORIES' : 'تصنيفات السوق السعودي'}
          </p>

          <h2
            id="home-categories-heading"
            className="font-display text-2xl sm:text-3xl lg:text-[2rem] font-extrabold text-[var(--color-ink)] text-balance tracking-tight"
          >
            {isEn ? 'Browse Saudi Livestock Categories' : 'تصفح الفئات والمواشي السعودية'}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm lg:text-[15px] text-[var(--color-muted)] leading-relaxed">
            {isEn
              ? 'Click any category or breed to browse active Saudi livestock listings directly'
              : 'اضغط على أي فئة أو سلالة لعرض الإعلانات المتوفرة في السوق السعودي مباشرة'}
          </p>

          {/* Interactive Filter Mode Tabs */}
          {availableTabs.length > 1 && (
            <div className="mt-3.5 flex justify-center">
              <div
                role="tablist"
                aria-label={isEn ? 'Category display filter' : 'تصنيف عرض الفئات'}
                className="inline-flex flex-wrap items-center justify-center gap-1 p-1 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-2xs"
              >
                {availableTabs.map((tab) => {
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        setHoveredId(null);
                        setActiveTab(tab.id);
                      }}
                      className={`min-h-[36px] px-2.5 min-[390px]:px-3.5 py-1.5 rounded-lg text-[11px] min-[390px]:text-xs sm:text-[13px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)] ${
                        selected
                          ? 'bg-[var(--color-green)] text-white shadow-xs'
                          : 'text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-cream)]/60'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Responsive Category Grid with Tactile Card & Medallion Hover Choreography */}
        <div
          onMouseLeave={() => setHoveredId(null)}
          className="mt-6 sm:mt-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-[repeat(auto-fit,minmax(152px,1fr))] max-w-6xl mx-auto gap-x-3 gap-y-3.5 sm:gap-x-4 sm:gap-y-4 lg:gap-3.5"
        >
          {visibleMedallions.map((item) => {
            const isActive = activeSpotlightId === item.id;
            const isHovered = hoveredId === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onFilterListings(item.filterPatch)}
                onMouseEnter={() => setHoveredId(item.id)}
                onFocus={() => setHoveredId(item.id)}
                onBlur={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                className="group relative w-full flex flex-col items-center text-center rounded-2xl px-2.5 py-3 sm:px-3 sm:py-3.5 bg-[var(--color-surface)]/80 dark:bg-[var(--color-surface)]/45 border border-[var(--color-border)]/70 shadow-[0_6px_18px_-14px_rgba(16,60,44,0.14)] dark:shadow-[0_6px_18px_-12px_rgba(0,0,0,0.45)] hover:border-[var(--color-gold)]/55 hover:bg-[var(--color-surface)] dark:hover:bg-[var(--color-surface)]/70 hover:shadow-[0_18px_40px_-14px_rgba(16,60,44,0.22)] dark:hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.65)] hover:-translate-y-1.5 hover:scale-[1.02] active:scale-[0.98] transition-[transform,background-color,border-color,box-shadow] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:transform-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)] cursor-pointer"
              >
                {/* Medallion Wrapper with Ambient Radial Aura & Sweeping Gold Crescent */}
                <span className="relative flex items-center justify-center">
                  {/* Soft Radial Emerald/Gold Ambient Aura Revealed Smoothly on Active/Hover */}
                  <span
                    aria-hidden="true"
                    className={`absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(199,154,67,0.22)_0%,rgba(16,60,44,0.12)_52%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(224,168,75,0.22)_0%,rgba(20,92,66,0.18)_52%,transparent_72%)] pointer-events-none transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                      isHovered
                        ? 'opacity-100 scale-105'
                        : isActive
                        ? 'opacity-70 scale-100'
                        : 'opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-105'
                    }`}
                  />

                  <span
                    className={`relative w-[90px] h-[90px] min-[390px]:w-[96px] min-[390px]:h-[96px] sm:w-[104px] sm:h-[104px] xl:w-[106px] xl:h-[106px] rounded-full flex items-center justify-center transition-[transform,background-color,color,box-shadow,border-color] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:transform-none group-focus-visible:ring-2 group-focus-visible:ring-[var(--color-gold)] group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-[var(--color-canvas)] ${
                      isActive
                        ? 'bg-[var(--color-green)] text-white border border-[var(--color-gold)]/75 -translate-y-1 scale-[1.02] shadow-[0_14px_28px_-10px_rgba(16,60,44,0.42)] dark:shadow-[0_14px_28px_-10px_rgba(0,0,0,0.7)]'
                        : 'bg-[var(--color-surface)] text-[var(--color-green-ink)] border border-[var(--color-border)]/95 shadow-[0_8px_20px_-12px_rgba(16,60,44,0.18)] dark:shadow-[0_8px_20px_-10px_rgba(0,0,0,0.48)] group-hover:-translate-y-1 group-hover:scale-[1.02]'
                    }`}
                  >
                    {/* Signature Saudi Gold Crescent Arc & Outer Gold Ring */}
                    <svg
                      viewBox="0 0 144 144"
                      fill="none"
                      aria-hidden="true"
                      className={`absolute -inset-[5px] w-[calc(100%+10px)] h-[calc(100%+10px)] pointer-events-none transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                        isHovered ? 'rotate-[28deg]' : 'rotate-0'
                      }`}
                    >
                      <circle
                        cx="72"
                        cy="72"
                        r="68"
                        stroke="var(--color-gold)"
                        strokeWidth={isActive ? 2.2 : 1.15}
                        opacity={isActive ? 0.92 : 0.24}
                      />
                      <circle
                        cx="72"
                        cy="72"
                        r="68"
                        stroke="var(--color-gold)"
                        strokeWidth={isActive ? 3.1 : 2.1}
                        strokeLinecap="round"
                        strokeDasharray="136 428"
                        transform="rotate(-98 72 72)"
                        opacity={isActive ? 1 : 0.78}
                        className="transition-opacity duration-200"
                      />
                    </svg>

                    {/* Delicate Inner Concentric Hairline */}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-[6px] rounded-full pointer-events-none z-[2] transition-colors duration-200 ${
                        isActive
                          ? 'border border-[var(--color-gold)]/45'
                          : 'border border-[var(--color-cream)] dark:border-white/[0.1] group-hover:border-[var(--color-gold)]/45'
                      }`}
                    />

                    <MedallionLivestockIcon
                      kind={item.kind}
                      className={`relative z-[1] w-11 h-11 sm:w-12 sm:h-12 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                        isHovered ? 'scale-110' : 'group-hover:scale-110'
                      }`}
                    />
                  </span>
                </span>

                {/* Medallion Label, Subtle Descriptor, Expanding Gold Rule & Directional Cue */}
                <span className="mt-2.5 sm:mt-3 inline-flex items-center justify-center gap-1 font-display text-sm sm:text-[15px] font-extrabold text-[var(--color-ink)] leading-snug group-hover:text-[var(--color-green-ink)] transition-colors duration-200">
                  <span>{item.name}</span>
                </span>

                <span className="mt-0.5 block text-[11px] sm:text-xs text-[var(--color-muted)] line-clamp-1 max-w-[165px]">
                  {item.subtitle}
                </span>

                <span
                  aria-hidden="true"
                  className={`mt-1.5 block h-px transition-[width,background-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isHovered
                      ? 'w-11 bg-[var(--color-gold)]'
                      : isActive
                      ? 'w-9 bg-[var(--color-gold)]'
                      : 'w-6 bg-[var(--color-gold)]/45 group-hover:w-11 group-hover:bg-[var(--color-gold)]'
                  }`}
                />

                <span className="relative mt-1 inline-flex items-center justify-center text-xs font-bold tabular-nums text-[var(--color-green-ink)] group-hover:text-[var(--color-gold-hover)] dark:group-hover:text-[var(--color-gold)] transition-colors duration-200">
                  <span>{formatArabicListingCount(item.count, lang)}</span>
                  <DirArrow
                    size={12}
                    aria-hidden="true"
                    className={`absolute ${isEn ? '-right-4' : '-left-4'} top-1/2 -translate-y-1/2 transition-[opacity,transform] duration-200 motion-reduce:transition-none ${
                      isHovered
                        ? 'opacity-100 translate-x-0'
                        : isEn
                        ? 'opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                        : 'opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>

        {/* Centered Browse-All Action */}
        <div className="mt-5 sm:mt-6 flex justify-center">
          <button
            type="button"
            onClick={onBrowseAll}
            className="min-h-[40px] px-5 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-gold)] hover:bg-[var(--color-surface-warm)] text-xs sm:text-sm font-bold text-[var(--color-ink)] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)] shadow-2xs"
          >
            <span>{isEn ? 'Browse All Categories' : 'استعراض جميع الفئات'}</span>
            <DirArrow size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
