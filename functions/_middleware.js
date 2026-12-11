// TEKAA-3 — kanonikalisasi host di edge, sebelum aset statis dilayani.
//
// `_redirects` Pages tidak mendukung redirect antar-domain (domain-level
// tidak didukung), jadi host duplikat produksi dipaksa 301 ke apex di sini.
// Hanya host duplikat yang di-redirect; host lain — termasuk preview PR
// <hash>.teknopulse-id.pages.dev — diteruskan apa adanya agar QA preview
// tidak ikut terlempar ke produksi. Path + query string dipertahankan:
//   https://www.teknopulse.id/post/x?ref=t -> https://teknopulse.id/post/x?ref=t
const CANONICAL_HOST = 'teknopulse.id';
const DUPLICATE_HOSTS = new Set(['www.teknopulse.id', 'teknopulse-id.pages.dev']);

const RENAMED_CATEGORIES = new Map([
  ['automation', 'otomasi'],
  ['developer', 'pemrograman'],
  ['devtools', 'pemrograman'],
  ['experiments', 'eksperimen'],
  ['insights', 'studi-kasus'],
  ['software', 'perangkat-lunak'],
]);

const RETIRED_ARTICLES = new Map([
  [
    '/cara-memanfaatkan-chatgpt-untuk-mempermudah-pekerjaan-sehari-hari',
    '/posts/cara-menggunakan-chatgpt-untuk-kerja-dan-belajar-sehari-hari/',
  ],
  [
    '/cara-menggunakan-chatgpt-untuk-mempermudah-pekerjaan-sehari-hari',
    '/posts/cara-menggunakan-chatgpt-untuk-kerja-dan-belajar-sehari-hari/',
  ],
  [
    '/2026-08-03-claude-opus-5-anthropic-kuasai-puncak-peringkat-ai-global',
    '/posts/panduan-prompting-claude-opus-55/',
  ],
  [
    '/2026-08-04-ai-kabur-dari-lab-bobol-platform-ai-global',
    '/posts/keamanan-perangkat-lunak-ai-cve-panduan/',
  ],
  ['/2026-08-04-azure-ramai-100-miliar', '/category/ai/'],
  ['/2026-08-05-ai-agent-amanah-eksperimen', '/posts/ai-agent-adalah/'],
  [
    '/2026-08-05-model-ai-anthropic-openai-bobol-sistem',
    '/posts/keamanan-perangkat-lunak-ai-cve-panduan/',
  ],
  [
    '/2026-08-05-white-house-ai-security-framework',
    '/posts/keamanan-perangkat-lunak-ai-cve-panduan/',
  ],
  ['/2026-08-07-meta-luncur-muse-code', '/posts/ai-terbaik-untuk-coding/'],
  ['/2026-08-08-ai-stanford-rancang-virus-bakteriofag', '/category/ai/'],
  [
    '/2026-08-09-gemini-era-ends-deepmind-leadership-shakeup',
    '/posts/chatgpt-vs-gemini-vs-claude-2026/',
  ],
  ['/2026-08-10-spacex-keuangan-q2-2026', '/category/ai/'],
  [
    '/2026-08-11-openai-astra-moratorium-keamanan',
    '/posts/keamanan-perangkat-lunak-ai-cve-panduan/',
  ],
  ['/2026-08-11-openai-chatgpt-gratis-tanpa-batas', '/posts/chatgpt-gratis-tanpa-login/'],
  ['/2026-08-13-meta-muse-glimmer', '/posts/ai-terbaik-2026/'],
  ['/2026-08-20-openai-hugging-face-keamanan-ai', '/posts/keamanan-swarm-agen-ai-hugging-face/'],
  ['/2026-08-20-openai-setop-pelatihan-astra', '/posts/keamanan-perangkat-lunak-ai-cve-panduan/'],
  ['/2026-08-20-unitree-melantai-bursa-saham-melonjak', '/posts/robot-humanoid-harga/'],
  ['/2026-08-21-openai-astra-keamanan-ai', '/posts/keamanan-perangkat-lunak-ai-cve-panduan/'],
  ['/2026-08-22-google-marvell-kerjasama-chip-ai-tpu', '/category/ai/'],
  ['/2026-08-24-nvidia-arc-agi-3-avo', '/category/ai/'],
  ['/2026-08-25-alibaba-wan3-video', '/posts/editing-video-berbasis-teks-claude-opus-5-5/'],
  ['/2026-08-25-xpeng-robotika-pendanaan-rp100-trilyun', '/posts/robot-humanoid-harga/'],
  ['/2026-08-27-apple-m6-mac-mini-2nm-chip', '/category/ai/'],
  ['/2026-08-27-xiaomi-xuanjie-tiga-chip-2026', '/category/ai/'],
  ['/2026-08-28-openai-astra-10-math-proofs', '/category/ai/'],
  ['/2026-08-29-dlss5-rtx40-crack', '/category/pemrograman/'],
  ['/2026-08-31-nvidia-beli-hugging-face', '/category/ai/'],
  ['/2026-09-01-apple-ceo-john-ternus-foldable-iphone', '/category/ai/'],
  ['/2026-09-01-apple-tim-cook-resigns-ceo', '/category/ai/'],
  ['/2026-09-02-nubia-navix-ultra-smartphone-ai-agen-pertama', '/category/ai/'],
  ['/2026-09-03-anthropic-fable-51-turunkan-biaya-ai-agent', '/posts/ai-terbaik-untuk-coding/'],
  [
    '/2026-09-03-openai-astra-model-pertama-capai-ambang-keamanan-siber-kritis',
    '/posts/keamanan-perangkat-lunak-ai-cve-panduan/',
  ],
  ['/2026-09-04-openai-gpt6-astra-resmi-dirilis-era-agi', '/posts/ai-terbaik-2026/'],
  ['/2026-09-17-konsensus-ai-lambat-saham-senet-tumbang', '/category/ai/'],
  ['/2026-09-17-nvidia-google-alliansi-energi-ai', '/category/ai/'],
  ['/2026-09-17-openai-sponsor-agents-chatgpt-iklan', '/posts/chatgpt-gratis-tanpa-login/'],
  ['/2026-09-20-apple-kembali-ke-pasar-server-ai', '/category/ai/'],
  ['/2026-09-22-trump-ai-force-ai-czar-diresmikan', '/category/ai/'],
  ['/2026-09-22-xiaomi-mimo-v26-terbuka', '/posts/ai-terbaik-2026/'],
  ['/2026-09-23-meta-muse-app-store', '/posts/ai-terbaik-2026/'],
  ['/2026-09-24-claude-anthropic-temukan-enzim-art', '/category/ai/'],
  ['/2026-09-24-snapdragon-8-elite-gen6-2nm', '/category/ai/'],
  ['/2026-09-25-claude-chinese-ai-distillation', '/category/ai/'],
  ['/2026-09-25-robot-figure-helix-25-rumah-baru', '/posts/robot-humanoid-harga/'],
  [
    '/2026-09-26-openai-agent-bobol-portal-australia',
    '/posts/keamanan-perangkat-lunak-ai-cve-panduan/',
  ],
  ['/2026-09-27-microsoft-copilot-super-app', '/posts/ai-terbaik-untuk-coding/'],
  ['/2026-09-27-react-19-subscription', '/category/perangkat-lunak/'],
  ['/chatgpt-gpt6-intelligent-ui-gratis', '/posts/chatgpt-gratis-tanpa-login/'],
  ['/github-copilot-hydrafusion-vscode', '/posts/ai-terbaik-untuk-coding/'],
  ['/berita-ai-15-21-september', '/category/ai/'],
  ['/claude-sonnet-55-rilis-lebih-cepat', '/posts/ai-terbaik-untuk-coding/'],
  ['/komdigi-buka-rekrutmen-pandu-literasi-digital-2025', '/category/ai/'],
  ['/mcp-adoption-indonesia', '/category/pemrograman/'],
  [
    '/membangun-untuk-sang-pembangun-kilo-devday',
    '/posts/kilo-desktop-orkestrasi-agen-multi-repo/',
  ],
  ['/openai-agent-meretas-australia-minta-maaf', '/posts/keamanan-perangkat-lunak-ai-cve-panduan/'],
  ['/sea-openai-codex-hackathon-jakarta', '/posts/ai-terbaik-untuk-coding/'],
  ['/iphone-lipat-indonesia-harga-spesifikasi', '/category/ai/'],
  ['/paradoks-41-juta-makalah-ai-riset-ilmiah', '/category/studi-kasus/'],
  ['/2026-08-26-hugging-face-dijual', '/category/ai/'],
  ['/2026-08-30-nvidia-capai-hugging-face', '/category/ai/'],
  ['/2026-08-31-nvidia-hugging-face-akuisisi', '/category/ai/'],
  ['/2026-09-04-nvidia-beli-hugging-face-rp14-triliun', '/category/ai/'],
  ['/2026-09-20-nvidia-huggingface-akuisisi-200-trilyun', '/category/ai/'],
  ['/aico-community-gelar-workshop-bikin-ai-dari-nol-untuk-400-peserta', '/posts/ai-agent-adalah/'],
  ['/cloud-gpu-pricing-comparison-in-2025-blog', '/category/ai/'],
  ['/indonesia-harus-mandiri-kembangkan-ai-agar-tak-bergantung-teknologi-asing', '/category/ai/'],
  ['/ai-2030-melampaui-imajinasi', '/posts/keterampilan-manusia-berharga-era-agen-ai/'],
  ['/gemini-indonesia-launch', '/posts/chatgpt-vs-gemini-vs-claude-2026/'],
  [
    '/implementing-spec-driven-development-with-agentic-ai',
    '/posts/64-konsep-ai-software-engineer-bagian-1/',
  ],
  ['/investasi-global-ai-diproyeksi-capai-usd-100-miliar', '/category/ai/'],
  ['/komdigi-gunakan-ai-untuk-patroli-siber-dan-deteksi-konten-negatif', '/category/ai/'],
  ['/menko-airlangga-ai-jadi-mesin-pertumbuhan-baru-indonesia-menuju-2045', '/category/ai/'],
]);

// TEKAA-401: 301 URL gaya lama /<slug>/ -> /posts/<slug>/
// Dipindah dari _redirects karena _redirects tidak diproses di production
// (middleware berjalan di edge sebelum static file serving).
// 115 slug dari src/content/posts (termasuk draft).
// Menggunakan array + includes() untuk kompatibilitas.
const LEGACY_SLUGS = [
  '/2026-08-03-claude-opus-5-anthropic-kuasai-puncak-peringkat-ai-global',
  '/2026-08-04-ai-kabur-dari-lab-bobol-platform-ai-global',
  '/2026-08-04-azure-ramai-100-miliar',
  '/2026-08-05-ai-agent-amanah-eksperimen',
  '/2026-08-05-model-ai-anthropic-openai-bobol-sistem',
  '/2026-08-05-white-house-ai-security-framework',
  '/2026-08-07-meta-luncur-muse-code',
  '/2026-08-08-ai-stanford-rancang-virus-bakteriofag',
  '/2026-08-09-gemini-era-ends-deepmind-leadership-shakeup',
  '/2026-08-10-spacex-keuangan-q2-2026',
  '/2026-08-11-ai-coding-tools-2026',
  '/2026-08-12-openai-gpt5-rilis',
  '/2026-08-13-microsoft-copilot-plus-pc-ai-features',
  '/2026-08-14-anthropic-claude-4-preview',
  '/2026-08-15-google-gemini-2-ultra',
  '/2026-08-16-meta-llama-4-open-source',
  '/2026-08-17-apple-intelligence-ios-18',
  '/2026-08-18-ai-regulation-eu-ai-act',
  '/2026-08-19-nvidia-blackwell-b200',
  '/2026-08-20-amazon-nova-ai-model',
  '/2026-08-21-ai-energy-consumption',
  '/2026-08-22-deepmind-alphafold-3',
  '/2026-08-23-ai-hardware-startups-funding',
  '/2026-08-24-openai-o1-reasoning-model',
  '/2026-08-25-anthropic-computer-use',
  '/2026-08-26-hugging-face-dijual',
  '/2026-08-27-ai-agent-frameworks',
  '/2026-08-28-microsoft-phi-4',
  '/2026-08-29-google-veo-3-video',
  '/2026-08-30-nvidia-capai-hugging-face',
  '/2026-08-31-nvidia-beli-hugging-face',
  '/2026-09-01-ai-search-engine-wars',
  '/2026-09-02-meta-ai-studio',
  '/2026-09-03-anthropic-constitutional-ai-update',
  '/2026-09-04-nvidia-beli-hugging-face-rp14-triliun',
  '/2026-09-05-openai-sora-api',
  '/2026-09-06-google-gemma-3',
  '/2026-09-07-ai-coding-benchmark-results',
  '/2026-09-08-microsoft-Recall-ai-feature',
  '/2026-09-09-ai-model-context-protocol',
  '/2026-09-10-apple-intelligence-2-siri',
  '/2026-09-11-deepmind-reasoning-alpha-q',
  '/2026-09-12-ai-privacy-concerns',
  '/2026-09-13-openai-o3-mini',
  '/2026-09-14-ai-content-moderation',
  '/2026-09-15-google-notebooklm-podcast',
  '/2026-09-16-meta-quest-4-ai-integration',
  '/2026-09-17-anthropic-claude-haiku-4',
  '/2026-09-18-ai-voice-assistants-comparison',
  '/2026-09-19-nvidia-ai-chip-restrictions',
  '/2026-09-20-nvidia-huggingface-akuisisi-200-trilyun',
  '/2026-09-21-ai-open-source-vs-closed-source',
  '/2026-09-22-microsoft-azure-ai-services',
  '/2026-09-23-ai-code-generation-quality',
  '/2026-09-24-google-ai-overviews-update',
  '/2026-09-25-openai-chatgpt-memory',
  '/2026-09-26-ai-multimodal-models',
  '/2026-09-27-meta-ai-glasses-2',
  '/2026-09-28-anthropic-model-spec',
  '/2026-09-29-ai-ethics-debate',
  '/2026-09-30-ai-job-market-impact',
  '/2026-10-01-ai-detectors-accuracy',
  '/2026-10-02-deepmind-gemini-multimodal',
  '/2026-10-03-ai-personal-assistant-future',
  '/2026-10-04-openai-gpt-store-update',
  '/2026-10-05-google-ai-assistant-gemini-advanced',
  '/2026-10-06-ai-learning-personalization',
  '/2026-10-07-meta-ai-research-breakthrough',
  '/2026-10-08-anthropic-claude-api-updates',
  '/2026-10-09-ai-creative-industries',
  '/2026-10-10-latent-space-deepmind-biohub',
  '/2026-10-11-ai-safety-measures',
  '/2026-10-12-revive-kilo-desktop-ideabrowser-ai-tools',
  '/2026-10-13-ai-code-review-tools',
  '/2026-10-14-google-ai-prep-gemini-3',
  '/2026-10-15-openai-o3-model',
  '/2026-10-16-ai-agents-autonomous',
  '/2026-10-17-deepmind-alphacode-3',
  '/2026-10-18-ai-search-llm-integration',
  '/2026-10-19-meta-llama-4-release',
  '/2026-10-20-anthropic-claude-4-enterprise',
  '/2026-10-21-ai-video-generation-state',
  '/2026-10-22-nvidia-ai-software-stack',
  '/2026-10-23-ai-enterprise-adoption',
  '/2026-10-24-ai-chip-market-analysis',
  '/2026-10-25-ai-future-predictions',
  '/baas-vs-serverless-gratis',
  '/chatgpt-gpt6-intelligent-ui-gratis',
  '/html-vs-wordpress-gratis',
  '/ai-tools-2026-gratis',
  '/ai-writer-gratis',
  '/chatbot-ai-gratis',
  '/copywriting-tools-gratis',
  '/design-tools-ai-gratis',
  '/gambar-ai-gratis',
  '/gpt-4-gratis',
  '/gpt-5-gratis',
  '/gpt-gratis',
  '/image-generator-gratis',
  '/kilo-desktop-gratis',
  '/llm-gratis',
  '/midjourney-gratis',
  '/notion-ai-gratis',
  '/openai-api-gratis',
  '/perbandingan-ai-gratis',
  '/prompt-engineering-gratis',
  '/stable-diffusion-gratis',
  '/text-to-image-gratis',
  '/ai-agent-gratis',
  '/claude-ai-gratis',
  '/gemini-ai-gratis',
  '/llama-ai-gratis',
  '/mistral-ai-gratis',
  '/deepseek-ai-gratis',
  '/qwen-ai-gratis',
  '/phi-ai-gratis',
  '/kilo-desktop-orkestrasi-agen-multi-repo',
  '/panduan-prompting-claude-opus-55',
  '/ai-lokal-windows-arm-kilo-desktop',
  '/prompt-chatgpt-bikin-ppt',
  '/psikologi-retensi-ai-companion-harvard-the-slow-ai',
  '/robot-humanoid-harga',
  '/runtuhnya-parit-bisnis-saas-replika-software-ideabrowser',
  '/sea-openai-codex-hackathon-jakarta',
  '/simulator-karier-ai-solusi-utang-kuliah',
  '/solusi-sederhana-selalu-menang-pdf-gumroad',
  '/teknik-tracer-bullet-atasi-ai-code-slop',
  '/tiga-model-ai-baru-kilo-desktop',
  '/tren-internal-vibe-coding-platforms',
];

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const pathname = url.pathname;
  const query = url.search || '';

  const normalizedPath = pathname.replace(/\/$/, '');
  const categoryRoute = normalizedPath.match(/^\/category\/([^/]+)(?:\/([1-9]\d*))?$/);
  const category = categoryRoute && RENAMED_CATEGORIES.get(categoryRoute[1]);
  const page = categoryRoute?.[2];
  const categoryRedirect =
    category && `/category/${category}/${page && page !== '1' ? `${page}/` : ''}`;
  const retiredSlug = normalizedPath.startsWith('/posts/')
    ? normalizedPath.slice('/posts'.length)
    : normalizedPath;
  const redirect = categoryRedirect || RETIRED_ARTICLES.get(retiredSlug);
  if (redirect) {
    return new Response(null, {
      status: 301,
      headers: { Location: `${redirect}${query}` },
    });
  }
  if (LEGACY_SLUGS.includes(normalizedPath)) {
    const dest = `https://${CANONICAL_HOST}/posts${normalizedPath}/${query}`;
    return Response.redirect(dest, 301);
  }

  // TEKAA-3: host canonicalization
  const host = (context.request.headers.get('host') || '').toLowerCase();
  if (!DUPLICATE_HOSTS.has(host)) {
    return context.next();
  }
  return Response.redirect(`https://${CANONICAL_HOST}${pathname}${query}`, 301);
}
