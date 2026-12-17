import type { Media } from "./content.types";

// Company/logo groups identified visually from the sector archive (142 images
// shown; owner removed companies with fewer than 3 images on 2026-12-14,
// keeping the Egyptian Charity Association despite its single image)
// images (2026-12-13). Names are only shown when the logo itself is
// legible; owner-confirmed names include Dr. Nader Dawoud (the M eye mark).
// NOVÉ Clinic and Rosel are confirmed separate companies despite a shared phone in some artwork.
// Admin overrides: media.brand_slug / brand_name_en / brand_name_ar /
// brand_logo_crop (db/brand-groups-columns.sql) win over this map.

export type BrandGroup = {
  slug: string;
  sectorSlug: string;
  name_en: string;
  name_ar: string;
  confirmed: boolean;
  logoPath: string;
  logoCrop: [number, number, number, number];
};

export const BRAND_GROUPS: BrandGroup[] = [
  {
    slug: "anchor-construction",
    sectorSlug: "construction",
    name_en: "ANCHOR Construction",
    name_ar: "أنكور للمقاولات",
    confirmed: true,
    logoPath: "originals/construction/whatsapp-image-2026-12-07-at-11-07-25-pm-a916c835.jpg",
    logoCrop: [0.02, 0.01, 0.17, 0.13],
  },
  {
    slug: "majaz",
    sectorSlug: "construction",
    name_en: "Majaz",
    name_ar: "مجاز",
    confirmed: true,
    logoPath: "originals/construction/qout4-a2f4492a.jpg",
    logoCrop: [0.4, 0.87, 0.2, 0.11],
  },
  {
    slug: "osg",
    sectorSlug: "construction",
    name_en: "OSG",
    name_ar: "OSG",
    confirmed: true,
    logoPath: "originals/construction/osg1-8b144c9f.jpg",
    logoCrop: [0.38, 0.02, 0.24, 0.15],
  },
  {
    slug: "elharam",
    sectorSlug: "construction",
    name_en: "Elharam",
    name_ar: "الهرم",
    confirmed: true,
    logoPath: "originals/construction/work-0f360c38.jpg",
    logoCrop: [0.02, 0.02, 0.22, 0.14],
  },
  {
    slug: "marvy-clinic",
    sectorSlug: "beauty-aesthetics",
    name_en: "MARVY Clinic",
    name_ar: "عيادة مارفي",
    confirmed: true,
    logoPath: "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-52-11-pm-ce5edfd1.jpg",
    logoCrop: [0.02, 0.015, 0.16, 0.12],
  },
  {
    slug: "ever-young",
    sectorSlug: "beauty-aesthetics",
    name_en: "Ever Young",
    name_ar: "إيفر يونج",
    confirmed: true,
    logoPath: "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-11-06-58-pm-880c1834.jpg",
    logoCrop: [0.42, 0.015, 0.4, 0.08],
  },
  {
    slug: "alkhalid-clinic",
    sectorSlug: "beauty-aesthetics",
    name_en: "AlKhalid Clinic",
    name_ar: "الخالد كلينك",
    confirmed: true,
    logoPath: "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-43-pm-1-390857a1.jpg",
    logoCrop: [0.36, 0.015, 0.28, 0.11],
  },
  {
    slug: "angy-clinics",
    sectorSlug: "beauty-aesthetics",
    name_en: "ANGY Clinics",
    name_ar: "عيادات أنجي",
    confirmed: true,
    logoPath: "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-41-pm-2-dd4df1bc.jpg",
    logoCrop: [0.02, 0.015, 0.2, 0.14],
  },
  {
    slug: "rosel",
    sectorSlug: "beauty-aesthetics",
    name_en: "Rosel",
    name_ar: "روزيل",
    confirmed: true,
    logoPath: "originals/beauty-aesthetics/work-3b3c9c6c.jpg",
    logoCrop: [0.02, 0.015, 0.22, 0.08],
  },
  {
    slug: "dr-marwa-el-sayed",
    sectorSlug: "beauty-aesthetics",
    name_en: "Dr. Marwa El Sayed",
    name_ar: "د. مروة السيد",
    confirmed: true,
    logoPath: "originals/beauty-aesthetics/work-e8afc833.jpg",
    logoCrop: [0.38, 0.02, 0.28, 0.16],
  },
  {
    slug: "dr-ahmed-gamal",
    sectorSlug: "medical-clinics",
    name_en: "Dr. Ahmed Gamal",
    name_ar: "د. أحمد جمال",
    confirmed: true,
    logoPath: "originals/medical-clinics/whatsapp-image-2026-12-07-at-11-07-02-pm-1-289f753a.jpg",
    logoCrop: [0.015, 0.01, 0.2, 0.09],
  },
  {
    slug: "monsef-eye-clinic",
    sectorSlug: "medical-clinics",
    name_en: "Monsef Eye Clinic",
    name_ar: "عيادة منصف للعيون",
    confirmed: true,
    logoPath: "originals/medical-clinics/whatsapp-image-2026-12-07-at-11-07-01-pm-191c81da.jpg",
    logoCrop: [0.7, 0.9, 0.28, 0.09],
  },
  {
    slug: "dr-nader-dawoud",
    sectorSlug: "medical-clinics",
    name_en: "Dr. Nader Dawoud",
    name_ar: "دكتور نادر داوود",
    confirmed: true,
    logoPath: "originals/medical-clinics/work-0fdc8bad.jpg",
    logoCrop: [0.02, 0.015, 0.18, 0.11],
  },
  {
    slug: "dr-mohamed-hegazy",
    sectorSlug: "medical-clinics",
    name_en: "Dr. Mohamed Hegazy",
    name_ar: "د. محمد حجازي",
    confirmed: true,
    logoPath: "originals/medical-clinics/work-3c164df3.jpg",
    logoCrop: [0.015, 0.01, 0.22, 0.12],
  },
  {
    slug: "youth",
    sectorSlug: "medical-clinics",
    name_en: "YOUTH",
    name_ar: "يوث",
    confirmed: true,
    logoPath: "originals/medical-clinics/youth1-1-61e5b957.jpg",
    logoCrop: [0.02, 0.015, 0.26, 0.09],
  },
  {
    slug: "pure-cosmetics",
    sectorSlug: "products-ecommerce",
    name_en: "Pure Cosmetics",
    name_ar: "بيور كوزمتكس",
    confirmed: true,
    logoPath: "originals/products-ecommerce/whatsapp-image-2026-12-07-at-11-59-56-pm-5305eb22.jpg",
    logoCrop: [0.02, 0.015, 0.24, 0.09],
  },
  {
    slug: "coterie",
    sectorSlug: "products-ecommerce",
    name_en: "Coterie",
    name_ar: "كوتري",
    confirmed: true,
    logoPath: "originals/products-ecommerce/work-49af2f8f.jpg",
    logoCrop: [0.36, 0.01, 0.28, 0.07],
  },
  {
    slug: "geely",
    sectorSlug: "automotive",
    name_en: "Geely",
    name_ar: "جيلي",
    confirmed: true,
    logoPath: "originals/automotive/eew-recovered-fe3de5d2.jpg",
    logoCrop: [0.015, 0.02, 0.18, 0.1],
  },
  {
    slug: "weboost",
    sectorSlug: "agency-b2b",
    name_en: "WEBOOST",
    name_ar: "وي بوست",
    confirmed: true,
    logoPath: "originals/agency-b2b/whatsapp-image-2026-12-07-at-11-57-39-pm-2-27cf424a.jpg",
    logoCrop: [0.015, 0.015, 0.3, 0.07],
  },
  {
    slug: "comfort-serve",
    sectorSlug: "business-management",
    name_en: "Comfort Serve",
    name_ar: "كومفورت سيرف",
    confirmed: true,
    logoPath: "originals/business-management/1-04e06566.jpg",
    logoCrop: [0.36, 0.015, 0.28, 0.15],
  },
  {
    slug: "liver-kidney-association",
    sectorSlug: "nonprofit-charity",
    name_en: "Egyptian Charity Association for Liver & Kidney Patients",
    name_ar: "الجمعية المصرية الخيرية لمرضى الكبد والكلى",
    confirmed: true,
    logoPath: "originals/nonprofit-charity/whatsapp-image-2026-12-07-at-11-07-27-pm-6750ee11.jpg",
    logoCrop: [0.015, 0.01, 0.22, 0.12],
  },
  {
    slug: "baqiyat",
    sectorSlug: "nonprofit-charity",
    name_en: "Baqiyat — Friends of Leprosy Patients",
    name_ar: "باقيات — أصدقاء مرضى الجذام",
    confirmed: true,
    logoPath: "originals/nonprofit-charity/work-c0fa3872.jpg",
    logoCrop: [0.02, 0.015, 0.26, 0.11],
  },
];

export const MEDIA_BRAND: Record<string, string> = {
  "originals/construction/whatsapp-image-2026-12-07-at-11-07-25-pm-a916c835.jpg":
    "anchor-construction",
  "originals/construction/whatsapp-image-2026-12-07-at-11-07-02-pm-2b9c8e35.jpg":
    "anchor-construction",
  "originals/construction/work-b1d1d691.jpg": "anchor-construction",
  "originals/construction/work-9314ce42.jpg": "anchor-construction",
  "originals/construction/master-35171b87.jpg": "anchor-construction",
  "originals/construction/work-d376593f.jpg": "anchor-construction",
  "originals/construction/1-1-37981eb3.jpg": "anchor-construction",
  "originals/construction/3-a2d450b0.jpg": "anchor-construction",
  "originals/construction/1-34f9f791.jpg": "anchor-construction",
  "originals/construction/3-61157fd2.jpg": "anchor-construction",
  "originals/construction/8-26511cdf.jpg": "anchor-construction",
  "originals/construction/work-dee4b6de.jpg": "anchor-construction",
  "originals/construction/work-168a180d.jpg": "anchor-construction",
  "originals/construction/qout4-a2f4492a.jpg": "majaz",
  "originals/construction/qout10-5e4b3d88.jpg": "majaz",
  "originals/construction/qout8-6a54b907.jpg": "majaz",
  "originals/construction/qout7-39aa3261.jpg": "majaz",
  "originals/construction/qout6-84182b57.jpg": "majaz",
  "originals/construction/qout3-191abc21.jpg": "majaz",
  "originals/construction/qout2-c6fd2775.jpg": "majaz",
  "originals/construction/quote1-6a694b04.jpg": "majaz",
  "originals/construction/osg1-8b144c9f.jpg": "osg",
  "originals/construction/work-ef93596e.jpg": "osg",
  "originals/construction/work-6602b444.jpg": "osg",
  "originals/construction/work-453a0dcd.jpg": "osg",
  "originals/construction/work-2941b719.jpg": "elharam",
  "originals/construction/work-1625821b.jpg": "elharam",
  "originals/construction/work-2cbaf4fb.jpg": "elharam",
  "originals/construction/work-0f360c38.jpg": "elharam",
  "originals/construction/work-db033a07.jpg": "elharam",
  "originals/construction/4-1-07baefa6.jpg": "elharam",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-52-11-pm-ce5edfd1.jpg":
    "marvy-clinic",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-52-10-pm-e7ca9052.jpg":
    "marvy-clinic",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-11-07-01-pm-2-bb160ca1.jpg":
    "marvy-clinic",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-11-07-01-pm-1-086770f2.jpg":
    "marvy-clinic",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-11-06-58-pm-880c1834.jpg": "ever-young",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-11-06-59-pm-9dfe7354.jpg": "ever-young",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-40-pm-1-76da76b6.jpg":
    "ever-young",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-40-pm-c89e4591.jpg": "ever-young",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-11-07-00-pm-45f6ee7c.jpg":
    "alkhalid-clinic",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-43-pm-1-390857a1.jpg":
    "alkhalid-clinic",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-43-pm-f9a14aee.jpg":
    "alkhalid-clinic",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-42-pm-1-aaa00a8d.jpg":
    "alkhalid-clinic",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-42-pm-2a281dc6.jpg":
    "alkhalid-clinic",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-41-pm-972af4b4.jpg":
    "alkhalid-clinic",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-41-pm-2-dd4df1bc.jpg":
    "angy-clinics",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-41-pm-1-761c9e04.jpg":
    "angy-clinics",
  "originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-45-pm-f7e335bf.jpg":
    "angy-clinics",
  "originals/beauty-aesthetics/work-3b3c9c6c.jpg": "rosel",
  "originals/beauty-aesthetics/work-68688913.jpg": "rosel",
  "originals/beauty-aesthetics/work-32f6e32a.jpg": "rosel",
  "originals/beauty-aesthetics/work-446d1b2c.jpg": "rosel",
  "originals/beauty-aesthetics/work-e8afc833.jpg": "dr-marwa-el-sayed",
  "originals/beauty-aesthetics/2-dbc40b5b.jpg": "dr-marwa-el-sayed",
  "originals/beauty-aesthetics/work-e6aa06df.jpg": "dr-marwa-el-sayed",
  "originals/beauty-aesthetics/ud-hgjvighj-08a109ca.jpg": "dr-marwa-el-sayed",
  "originals/beauty-aesthetics/work-1d8a43bf.jpg": "dr-marwa-el-sayed",
  "originals/medical-clinics/whatsapp-image-2026-12-07-at-11-07-02-pm-1-289f753a.jpg":
    "dr-ahmed-gamal",
  "originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-03-pm-12842560.jpg":
    "dr-ahmed-gamal",
  "originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-04-pm-0296df1d.jpg":
    "dr-ahmed-gamal",
  "originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-05-pm-1-ba228e1d.jpg":
    "dr-ahmed-gamal",
  "originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-05-pm-7274e871.jpg":
    "dr-ahmed-gamal",
  "originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-08-pm-1-66583e35.jpg":
    "dr-ahmed-gamal",
  "originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-08-pm-07569cb8.jpg":
    "dr-ahmed-gamal",
  "originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-13-pm-a7bb1ef1.jpg":
    "dr-ahmed-gamal",
  "originals/medical-clinics/whatsapp-image-2026-07-18-at-12-05-19-pm-26c91879.jpg":
    "dr-ahmed-gamal",
  "originals/medical-clinics/whatsapp-image-2026-07-18-at-12-05-18-pm-1-17487b28.jpg":
    "dr-ahmed-gamal",
  "originals/medical-clinics/whatsapp-image-2026-07-18-at-12-05-18-pm-71e92fc2.jpg":
    "dr-ahmed-gamal",
  "originals/medical-clinics/whatsapp-image-2026-12-07-at-11-07-01-pm-191c81da.jpg":
    "monsef-eye-clinic",
  "originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-02-pm-90cca3e3.jpg":
    "monsef-eye-clinic",
  "originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-06-pm-f54a2342.jpg":
    "monsef-eye-clinic",
  "originals/medical-clinics/work-0fdc8bad.jpg": "dr-nader-dawoud",
  "originals/medical-clinics/work-fe6db06f.jpg": "dr-nader-dawoud",
  "originals/medical-clinics/8-3040724a.jpg": "dr-nader-dawoud",
  "originals/medical-clinics/work-cf1b716f.jpg": "dr-nader-dawoud",
  "originals/medical-clinics/work-62a0946a.jpg": "dr-nader-dawoud",
  "originals/medical-clinics/work-3c164df3.jpg": "dr-mohamed-hegazy",
  "originals/medical-clinics/4-aab6d9ca.jpg": "dr-mohamed-hegazy",
  "originals/medical-clinics/work-86577e97.jpg": "dr-mohamed-hegazy",
  "originals/medical-clinics/work-a83a37a7.jpg": "dr-mohamed-hegazy",
  "originals/medical-clinics/youth1-1-61e5b957.jpg": "youth",
  "originals/medical-clinics/youth1-22bcd9e9.jpg": "youth",
  "originals/medical-clinics/youth1-3-1-f8fdd197.jpg": "youth",
  "originals/medical-clinics/youth1-1-7c32274f.jpg": "youth",
  "originals/products-ecommerce/whatsapp-image-2026-12-07-at-11-59-56-pm-5305eb22.jpg":
    "pure-cosmetics",
  "originals/products-ecommerce/3-1-417ac639.jpg": "pure-cosmetics",
  "originals/products-ecommerce/7-d1f8035a.jpg": "pure-cosmetics",
  "originals/products-ecommerce/work-49af2f8f.jpg": "coterie",
  "originals/products-ecommerce/work-45fede61.jpg": "coterie",
  "originals/products-ecommerce/work-841e16d8.jpg": "coterie",
  "originals/products-ecommerce/work-309d0f15.jpg": "coterie",
  "originals/products-ecommerce/work-036506fc.jpg": "coterie",
  "originals/products-ecommerce/work-14f0aed0.jpg": "coterie",
  "originals/products-ecommerce/12-96c7e01d.jpg": "coterie",
  "originals/products-ecommerce/work-699cd04e.jpg": "coterie",
  "originals/products-ecommerce/3-12-a1e3d14e.jpg": "coterie",
  "originals/products-ecommerce/2-12-3959cfdc.jpg": "coterie",
  "originals/products-ecommerce/2-11f006e9.jpg": "coterie",
  "originals/products-ecommerce/bf-1-1-f9c8021b.jpg": "coterie",
  "originals/products-ecommerce/work-28c3877c.jpg": "coterie",
  "originals/products-ecommerce/3-914dfb34.jpg": "coterie",
  "originals/products-ecommerce/2-25b402d3.jpg": "coterie",
  "originals/products-ecommerce/1-473ab72b.jpg": "coterie",
  "originals/products-ecommerce/work-14e85d07.jpg": "coterie",
  "originals/products-ecommerce/2-11b4da01.jpg": "coterie",
  "originals/products-ecommerce/work-78a3f294.jpg": "coterie",
  "originals/products-ecommerce/2-2a63a5d3.jpg": "coterie",
  "originals/automotive/uuuuuuuuuuuuu-d282738f.jpg": "geely",
  "originals/automotive/dsdfd-l-752b5d21.jpg": "geely",
  "originals/automotive/eew-recovered-fe3de5d2.jpg": "geely",
  "originals/automotive/eew-recovered-xxxxxxxxxxxpp-e2659805.jpg": "geely",
  "originals/automotive/xxxxxxxxxxxxxxx-cb9dec20.jpg": "geely",
  "originals/automotive/545-70dc8e62.jpg": "geely",
  "originals/automotive/3-e536608d.jpg": "geely",
  "originals/automotive/untitled00fcc-1a9bf3cf.jpg": "geely",
  "originals/agency-b2b/whatsapp-image-2026-12-07-at-11-57-39-pm-2-27cf424a.jpg": "weboost",
  "originals/agency-b2b/whatsapp-image-2026-12-07-at-11-57-39-pm-1-bebe29b1.jpg": "weboost",
  "originals/agency-b2b/whatsapp-image-2026-12-07-at-11-57-39-pm-579e8457.jpg": "weboost",
  "originals/agency-b2b/whatsapp-image-2026-12-07-at-10-47-39-pm-1-8b56fdbf.jpg": "weboost",
  "originals/agency-b2b/whatsapp-image-2026-12-07-at-10-47-40-pm-2-19afafbc.jpg": "weboost",
  "originals/agency-b2b/whatsapp-image-2026-12-07-at-10-47-41-pm-3-d1ca590f.jpg": "weboost",
  "originals/agency-b2b/whatsapp-image-2026-12-07-at-10-47-42-pm-3-3fc3ff1f.jpg": "weboost",
  "originals/agency-b2b/whatsapp-image-2026-12-07-at-10-47-42-pm-2-a817aefa.jpg": "weboost",
  "originals/agency-b2b/whatsapp-image-2026-12-07-at-10-47-43-pm-3-f535377b.jpg": "weboost",
  "originals/agency-b2b/whatsapp-image-2026-12-07-at-10-47-43-pm-2-4887d275.jpg": "weboost",
  "originals/agency-b2b/whatsapp-image-2026-12-07-at-11-07-00-pm-1-73cf017f.jpg": "weboost",
  "originals/business-management/1-04e06566.jpg": "comfort-serve",
  "originals/business-management/1-450e4d2d.jpg": "comfort-serve",
  "originals/business-management/work-763032da.jpg": "comfort-serve",
  "originals/business-management/work-e3468641.jpg": "comfort-serve",
  "originals/business-management/work-ace67147.jpg": "comfort-serve",
  "originals/business-management/work-d6f07a8c.jpg": "comfort-serve",
  "originals/business-management/work-98b81c0c.jpg": "comfort-serve",
  "originals/business-management/work-8095eefb.jpg": "comfort-serve",
  "originals/business-management/work-de3ccdc2.jpg": "comfort-serve",
  "originals/business-management/12-be35766b.jpg": "comfort-serve",
  "originals/nonprofit-charity/whatsapp-image-2026-12-07-at-11-07-27-pm-6750ee11.jpg":
    "liver-kidney-association",
  "originals/nonprofit-charity/work-c0fa3872.jpg": "baqiyat",
  "originals/nonprofit-charity/work-16b28756.jpg": "baqiyat",
  "originals/nonprofit-charity/work-072bb89d.jpg": "baqiyat",
  "originals/nonprofit-charity/whatsapp-image-2026-04-16-at-3-41-19-pm-1-3a6957a0.jpg": "baqiyat",
  "originals/nonprofit-charity/whatsapp-image-2026-04-16-at-3-41-19-pm-cb0a2d86.jpg": "baqiyat",
};

// Owner decision 2026-12-14: companies with fewer than 3 archive images are
// removed from the site entirely (group, logo, images, counters, search),
// except the Egyptian Charity Association (liver-kidney-association, 1 image),
// which stays. Their media rows still exist in the database, so every
// server read filters them out through isRemovedMedia().
export const REMOVED_BRAND_SLUGS = new Set([
  "nove-clinic",
  "petro-group",
  "top-car-dubai",
  "alghadeer",
]);
export const REMOVED_MEDIA_PATHS = new Set([
  "originals/beauty-aesthetics/work-fb90900f.jpg",
  "originals/beauty-aesthetics/work-8f8f4aca.jpg",
  "originals/automotive/11-9780571f.jpg",
  "originals/automotive/work-05908db0.jpg",
  "originals/automotive/1-0f57466b.jpg",
  "originals/automotive/patrol-0-83b99871.jpg",
]);

export function isRemovedMedia(item: {
  storage_path: string;
  brand_slug?: string | null;
}): boolean {
  return (
    REMOVED_MEDIA_PATHS.has(item.storage_path) ||
    (!!item.brand_slug && REMOVED_BRAND_SLUGS.has(item.brand_slug))
  );
}

type BrandFields = {
  brand_slug?: string | null;
  brand_name_en?: string | null;
  brand_name_ar?: string | null;
  brand_logo_crop?: string | null;
};

export function brandForMedia(item: Media, sectorSlug: string): BrandGroup | null {
  const ext = item as Media & BrandFields;
  if (isRemovedMedia(item)) return null;
  const slug = ext.brand_slug || MEDIA_BRAND[item.storage_path];
  if (!slug) return null;
  const known = BRAND_GROUPS.find((g) => g.slug === slug);
  const crop = ext.brand_logo_crop ? ext.brand_logo_crop.split(",").map(Number) : null;
  return {
    slug,
    sectorSlug,
    name_en: ext.brand_name_en || known?.name_en || slug,
    name_ar: ext.brand_name_ar || known?.name_ar || slug,
    confirmed: known?.confirmed ?? true,
    logoPath: known?.logoPath ?? item.storage_path,
    logoCrop:
      crop && crop.length === 4 && crop.every((n) => Number.isFinite(n))
        ? (crop as [number, number, number, number])
        : (known?.logoCrop ?? [0.02, 0.02, 0.25, 0.12]),
  };
}

export function brandsForSector(sectorSlug: string) {
  return BRAND_GROUPS.filter((g) => g.sectorSlug === sectorSlug);
}

/**
 * Whether a localised caption next to the logo would repeat a name that
 * is already legible inside the rendered asset. Mark-cropped and
 * mark-only assets need the caption; wordmark assets do not, and the
 * Majaz calligraphy already reads مجاز in Arabic (the English caption
 * is a transliteration, not a repeat). Dr Marwa, MARVY, Baqiyat and
 * the liver & kidney association render their full asset because no
 * crop rectangle separates mark from baked name without cutting the
 * mark, so their caption is suppressed in both languages. Ever Young,
 * YOUTH and Geely also render full (crop-edge fragments confirmed on
 * real devices 2026-12-17), so their caption is suppressed too and
 * the baked name is the single visible name.
 */
export function brandCaptionRepeatsLogo(slug: string, lang: "ar" | "en"): boolean {
  if (slug === "majaz") return lang === "ar";
  return (
    slug === "rosel" ||
    slug === "coterie" ||
    slug === "weboost" ||
    slug === "dr-marwa-el-sayed" ||
    slug === "marvy-clinic" ||
    slug === "baqiyat" ||
    slug === "liver-kidney-association" ||
    slug === "ever-young" ||
    slug === "youth" ||
    slug === "geely"
  );
}
