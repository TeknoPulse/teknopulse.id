import { getCategoryUrl as categoryUrl } from './urls.mjs';

export interface Category {
  name: string;
  slug: string;
  label: string;
  color: string;
  bgColor: string;
  hoverColor: string;
  description: string;
  metaDescription: string;
}

export const categories: Record<string, Category> = {
  AI: {
    name: 'AI',
    slug: 'ai',
    label: 'AI',
    color: 'hsl(270, 80%, 60%)', // Purple
    bgColor: 'hsl(270, 80%, 60% / 0.1)',
    hoverColor: 'hsl(270, 80%, 60% / 0.2)',
    description: 'Cara memakai alat AI untuk kerja dan belajar.',
    metaDescription:
      'Panduan praktis memakai alat AI untuk kerja dan belajar: memilih asisten, memahami batas versi gratis, dan mencoba langkah yang bisa diikuti sendiri.',
  },
  Developer: {
    name: 'Developer',
    slug: 'pemrograman',
    label: 'Pemrograman',
    color: 'hsl(140, 70%, 45%)', // Green
    bgColor: 'hsl(140, 70%, 45% / 0.1)',
    hoverColor: 'hsl(140, 70%, 45% / 0.2)',
    description: 'Panduan menulis kode dan memakai asisten AI dalam proyek perangkat lunak.',
    metaDescription:
      'Panduan pemrograman TeknoPulse: menulis kode, memakai asisten AI di proyek perangkat lunak, dan menguji hasil kerja dengan langkah yang bisa diulang.',
  },
  Software: {
    name: 'Software',
    slug: 'perangkat-lunak',
    label: 'Perangkat Lunak',
    color: 'hsl(200, 80%, 55%)', // Light blue
    bgColor: 'hsl(200, 80%, 55% / 0.1)',
    hoverColor: 'hsl(200, 80%, 55% / 0.2)',
    description: 'Panduan memasang patch, mengelola sertifikat, dan mengganti kredensial.',
    metaDescription:
      'Panduan perangkat lunak TeknoPulse: memasang patch, mengelola sertifikat, mengganti kredensial, dan menjaga aplikasi tetap aman dipakai sehari-hari.',
  },
  Automation: {
    name: 'Automation',
    slug: 'otomasi',
    label: 'Otomasi',
    color: 'hsl(40, 85%, 55%)', // Yellow-orange
    bgColor: 'hsl(40, 85%, 55% / 0.1)',
    hoverColor: 'hsl(40, 85%, 55% / 0.2)',
    description: 'Cara mengotomatiskan tugas dengan n8n dan merancang alur kerja berbantuan AI.',
    metaDescription:
      'Panduan otomasi TeknoPulse: merancang alur kerja dengan n8n, menghubungkan layanan, dan memakai AI agar tugas berulang selesai lebih cepat dan rapi.',
  },
  Experiments: {
    name: 'Experiments',
    slug: 'eksperimen',
    label: 'Eksperimen',
    color: 'hsl(330, 75%, 60%)', // Pink-red
    bgColor: 'hsl(330, 75%, 60% / 0.1)',
    hoverColor: 'hsl(330, 75%, 60% / 0.2)',
    description:
      'Eksperimen dan proyek yang menggunakan teknologi secara langsung untuk melihat kemampuan dan keterbatasannya',
    metaDescription:
      'Kumpulan eksperimen TeknoPulse yang mencoba teknologi secara langsung untuk melihat kemampuan, batas, dan pelajaran praktis bagi pembaca Indonesia.',
  },
  Insights: {
    name: 'Insights',
    slug: 'studi-kasus',
    label: 'Studi Kasus',
    color: 'hsl(180, 70%, 50%)', // Teal
    bgColor: 'hsl(180, 70%, 50% / 0.1)',
    hoverColor: 'hsl(180, 70%, 50% / 0.2)',
    description:
      'Contoh penggunaan AI untuk berlatih keterampilan, membuat konten, dan menilai alat coding.',
    metaDescription:
      'Studi kasus TeknoPulse: contoh memakai AI untuk berlatih keterampilan, membuat konten, menilai alat coding, dan mengambil pelajaran yang bisa diterapkan.',
  },
};

export const getCategoryByName = (name: string): Category | undefined => {
  return categories[name];
};

export const getCategoryBySlug = (slug: string): Category | undefined => {
  return Object.values(categories).find((cat) => cat.slug === slug);
};

export const getAllCategories = (): Category[] => {
  return Object.values(categories);
};

// URL slug for a category name; falls back to lowercase name for unknown values.
export const getCategorySlug = (name: string): string => {
  return getCategoryByName(name)?.slug ?? name.toLowerCase();
};

// Display label (e.g. 'Developer' -> 'Pemrograman').
export const getCategoryLabel = (name: string): string => {
  return getCategoryByName(name)?.label ?? name;
};

// CSS tokens follow the stable content category names, not the public slugs.
export const getCategoryToken = (name: string): string => {
  return name.toLowerCase();
};

// Kanonik ber-slash (TEKAA-377) — lihat src/utils/urls.mjs.
export const getCategoryUrl = (name: string): string => {
  return categoryUrl(getCategorySlug(name));
};

export const getCategoryColorClasses = (categoryName: string): string => {
  const category = getCategoryByName(categoryName);
  if (!category) return '';

  return `category-${getCategoryToken(category.name)}`;
};

export const getCategoryTailwindClasses = (
  categoryName: string
): {
  badge: string;
  text: string;
  bg: string;
  hover: string;
} => {
  const category = getCategoryByName(categoryName);
  if (!category) {
    return {
      badge: 'bg-gray-100 text-gray-800',
      text: 'text-gray-800',
      bg: 'bg-gray-100',
      hover: 'hover:bg-gray-200',
    };
  }

  return {
    badge: `bg-[${category.bgColor}] text-[${category.color}] hover:bg-[${category.hoverColor}]`,
    text: `text-[${category.color}]`,
    bg: `bg-[${category.bgColor}]`,
    hover: `hover:bg-[${category.hoverColor}]`,
  };
};
