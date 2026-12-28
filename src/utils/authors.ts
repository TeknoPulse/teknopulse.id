import { getAuthorUrl as authorUrl } from './urls.mjs';

// Direktori penulis — sumber byline non-generik.
//
// Setiap artikel merujuk penulis lewat `author` di frontmatter, yang harus
// sama dengan `name` (atau salah satu `aliases`) di bawah. Kalau cocok,
// byline di halaman artikel jadi tautan ke halaman profil `/authors/<slug>/`
// dan JSON-LD `Article` mendapat `author` bertipe `Person` dengan `url`.
//
// Tambahkan penulis nyata di sini (nama, slug, role, bio) saat redaksi
// bertambah — tidak perlu mengubah template.

export interface AuthorLink {
  label: string;
  url: string;
}

export interface Author {
  slug: string;
  name: string;
  role: string;
  bio: string;
  // Variasi byline lama di frontmatter yang dimapulkan ke penulis ini.
  aliases?: string[];
  links?: AuthorLink[];
  // Path publik ke avatar. Persona tanpa wajah memakai monogram SVG,
  // bukan foto orang.
  avatar?: string;
  avatarAlt?: string;
}

export const authors: Author[] = [
  {
    slug: 'ardani-farisy',
    name: 'Ardani Farisy',
    role: 'Editor TeknoPulse',
    bio: 'Nama pena editor TeknoPulse. Fokusnya uji alat AI, otomasi, pemrograman, dan produktivitas perangkat lunak agar langkahnya bisa dicoba dan sumbernya dicek.',
    links: [
      { label: 'Pedoman editorial', url: '/editorial-policy/' },
      { label: 'Tentang TeknoPulse', url: '/about/' },
    ],
    avatar: '/authors/ardani-farisy.svg',
    avatarAlt: 'Monogram AF untuk Ardani Farisy, tanpa foto wajah',
  },
  {
    slug: 'redaksi-teknopulse',
    name: 'TeknoPulse Redaksi',
    role: 'Redaksi TeknoPulse',
    bio: 'Tim redaksi TeknoPulse — menyusun panduan AI, perangkat lunak, otomasi, dan pemrograman untuk pembaca Indonesia, dengan tinjauan manusia sebelum terbit.',
    aliases: ['TeknoPulse', 'Tim Redaksi Teknopulse'],
    links: [
      { label: 'X (Twitter)', url: 'https://x.com/teknopulse_id' },
      { label: 'Threads', url: 'https://threads.net/@teknopulse.id' },
      { label: 'Pedoman editorial', url: '/editorial-policy/' },
    ],
  },
];

const normalize = (value: string) => value.trim().toLowerCase();

// Cari penulis berdasarkan byline frontmatter (cocokkan `name` atau `aliases`).
export function getAuthor(name: string | undefined): Author | undefined {
  if (!name) return undefined;
  const needle = normalize(name);
  return authors.find(
    (author) =>
      normalize(author.name) === needle ||
      (author.aliases ?? []).some((alias) => normalize(alias) === needle)
  );
}

// URL halaman profil penulis (path relatif, kanonik ber-slash — TEKAA-377).
export function getAuthorUrl(author: Author): string {
  return authorUrl(author.slug);
}

// Cari penulis berdasarkan slug profil (dipakai breadcrumb halaman penulis).
export function getAuthorBySlug(slug: string): Author | undefined {
  return authors.find((author) => author.slug === slug);
}
