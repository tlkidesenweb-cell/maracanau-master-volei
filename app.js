const EXACT_TEAM_LOGO = './assets/img/logo-maracanau-master.jpg';
const EXACT_ANTERO_LOGO = './assets/img/logo-antero-consultoria.jpg';

let currentDirectorUser = null;
let pendingSponsorLogoData = null;
let pendingGalleryPhotoData = null;
let pendingCoachPhotoData = null;
let currentGalleryFilter = 'Todas';
let heroSlideIndex = 0;
let heroSlideTimer = null;
let sponsorSlideIndex = 0;
let sponsorSlideTimer = null;

// PERMISSÕES POR PERFIL (RBAC):
// - adm_site: acesso mestre total (todas as abas + exclusão de atletas + senhas + patrocinadores + configurações)
// - presidente: atletas (com exclusão) + tesouraria/prestação de contas
// - tesoureiro: tesouraria (PIX, comprovantes dos atletas, custos de manutenção e prestação de contas)
// - diretor_tecnico: treinador + fotos + materiais
// - secretario: atletas (apenas visualização/homologação, sem excluir) + fotos + materiais
const ROLE_PERMISSIONS = {
  adm_site: {
    label: 'ADM Site (Master)',
    tabs: ['atletas', 'tesouraria', 'fotos', 'treinador', 'patrocinadores', 'arquivos', 'diretoria', 'integracoes'],
    canDeleteAthletes: true
  },
  presidente: {
    label: 'Presidente',
    tabs: ['atletas', 'tesouraria'],
    canDeleteAthletes: true
  },
  tesoureiro: {
    label: 'Tesoureiro',
    tabs: ['tesouraria'],
    canDeleteAthletes: false
  },
  diretor_tecnico: {
    label: 'Diretor Técnico',
    tabs: ['treinador', 'fotos', 'arquivos'],
    canDeleteAthletes: false
  },
  secretario: {
    label: 'Secretário',
    tabs: ['atletas', 'fotos', 'arquivos'],
    canDeleteAthletes: false
  }
};

// CREDENCIAIS INDIVIDUAIS INICIAIS DA DIRETORIA
const DEFAULT_DIRECTORS = [
  { id: 'dir-0', name: 'Administrador Geral do Site', roleKey: 'adm_site', role: 'ADM Site (Master)', username: 'adm.site', password: 'MM@Master2026' },
  { id: 'dir-1', name: 'Presidente – Maracanaú Master', roleKey: 'presidente', role: 'Presidente', username: 'presidente', password: 'MM@Pres2026' },
  { id: 'dir-2', name: 'Tesoureiro – Maracanaú Master', roleKey: 'tesoureiro', role: 'Tesoureiro', username: 'tesoureiro', password: 'MM@Tes2026' },
  { id: 'dir-3', name: 'Diretor Técnico & Esportivo', roleKey: 'diretor_tecnico', role: 'Diretor Técnico', username: 'diretor.tecnico', password: 'MM@Tec2026' },
  { id: 'dir-4', name: 'Secretário Geral', roleKey: 'secretario', role: 'Secretário', username: 'secretario', password: 'MM@Sec2026' }
];

// PERFIL PADRÃO DO TREINADOR
const DEFAULT_COACH = {
  name: 'Prof. [Nome do Treinador]',
  role: 'Treinador Principal • Maracanaú Master Vôlei Masculino',
  photo: './assets/img/logo-maracanau-master.jpg',
  bio: 'Profissional dedicado ao desenvolvimento técnico, tático e físico do voleibol masculino master em Maracanaú – Ceará. Atua na preparação das categorias 40+, 45+ e 50+ com foco em desempenho competitivo, prevenção de lesões e fortalecimento do espírito de equipe.',
  history: [
    'Experiência na formação e condução de equipes masculinas de voleibol em Maracanaú e Região Metropolitana de Fortaleza.',
    'Planejamento técnico-tático voltado para competições municipais, estaduais e nacionais na categoria Master.',
    'Coordenação dos treinos coletivos, fundamentos e preparação física preventiva.'
  ],
  achievements: [
    'Comandante técnico na fundação do Maracanaú Master Vôlei Masculino (09/12/2026).',
    'Participações de destaque em torneios e copas regionais de voleibol masculino no Ceará.',
    'Referência na integração e valorização dos atletas Master 40+, 45+ e 50+.'
  ]
};

// FOTOS INICIAIS (CARROSSEL AUTOMÁTICO DA HOME + GALERIA)
const DEFAULT_PHOTOS = [
  {
    id: 'ph-1',
    title: 'Identidade Oficial Maracanaú Master',
    category: 'Campeonatos',
    description: 'Categorias 40+, 45+ e 50+ representando Maracanaú – Ceará dentro e fora das quadras.',
    url: './assets/img/logo-maracanau-master.jpg',
    inHero: true
  },
  {
    id: 'ph-2',
    title: 'Preparação Técnica & Treinos Master',
    category: 'Treinos & Rachas',
    description: 'Compromisso, aquecimento articular e evolução tática nos ginásios de Maracanaú.',
    url: './assets/img/logo-maracanau-master.jpg',
    inHero: true
  },
  {
    id: 'ph-3',
    title: 'Parceria Oficial – Antero Consultoria',
    category: 'Confraternização',
    description: 'Patrocinador Master apoiando a estrutura e governança do voleibol masculino master.',
    url: './assets/img/logo-antero-consultoria.jpg',
    inHero: true
  }
];

const DEFAULT_ATHLETES = [
  {
    id: 1,
    nome: "Tiago Antero Batista",
    cpf: "***.458.913-**",
    categoria: "Master 40+",
    posicao: "Ponteiro",
    telefone: "(85) 99812-3401",
    emergencia: "Luciana Antero - (85) 99744-1120",
    saude: "Nenhuma",
    status: "Aprovado",
    protocolo: "MM-2026-001"
  },
  {
    id: 2,
    nome: "Marcos Vinícius Almeida",
    cpf: "***.712.304-**",
    categoria: "Master 45+",
    posicao: "Levantador",
    telefone: "(85) 98845-2219",
    emergencia: "Patrícia Almeida - (85) 98711-0932",
    saude: "Nenhuma",
    status: "Aprovado",
    protocolo: "MM-2026-002"
  }
];

const DEFAULT_PAYMENTS = [
  {
    id: 101,
    atleta: "Tiago Antero Batista",
    mes: "Dezembro / 2026",
    valor: "R$ 50,00",
    valorNum: 50.00,
    comprovanteNome: "Comprovante_PIX_Dez2026.pdf",
    status: "Confirmado",
    dataEnvio: "09/12/2026"
  }
];

const DEFAULT_EXPENSES = [
  {
    id: 201,
    categoria: "Compra de Materiais (Bolas/Redes/Uniformes)",
    descricao: "Aquisição inicial de bolas oficiais para treinos Master",
    valorNum: 0.00,
    data: "2026-12-09",
    comprovanteNome: "Aguardando lançamento"
  }
];

const DEFAULT_SPONSORS = [
  {
    id: 'sp-master-1',
    nome: 'Antero Consultoria de Aceleração e Internacionalização de Marcas',
    tier: 'PATROCINADOR MASTER',
    descricao: 'Especialista em registro de marcas junto ao INPI, proteção jurídica de ativos intelectuais e expansão empresarial Brasil–Paraguai. Apoiadora oficial da identidade e governança do Maracanaú Master Vôlei Masculino.',
    tags: ['Registro de Marcas INPI', 'Internacionalização de Negócios', 'Assessoria Extrajudicial'],
    logo: EXACT_ANTERO_LOGO
  },
  {
    id: 'sp-2',
    nome: 'Clínica FisioMaster CE',
    tier: 'PATROCINADOR OURO',
    descricao: 'Fisioterapia Esportiva & Prevenção Articular Master',
    logo: null
  },
  {
    id: 'sp-3',
    nome: 'Arena Sport Maracanaú',
    tier: 'APOIADOR OFICIAL',
    descricao: 'Material Esportivo, Bolas Oficiais & Uniformes',
    logo: null
  },
  {
    id: 'sp-4',
    nome: 'Cota Ouro Disponível',
    tier: 'SEJA PARCEIRO',
    descricao: 'Sua marca nas mangas e costas dos uniformes oficiais',
    logo: null,
    available: true
  },
  {
    id: 'sp-5',
    nome: 'Cota Apoiador',
    tier: 'SEJA PARCEIRO',
    descricao: 'Divulgação nos banners de ginásio e redes sociais',
    logo: null,
    available: true
  }
];

const DEFAULT_MATERIALS = [
  {
    id: 'mat-1',
    titulo: 'Código de Ética, LGPD e Termo de Adesão (Editável)',
    categoria: 'Regulamento & LGPD',
    descricao: 'Documento oficial em papel timbrado com a logomarca da equipe, tabela de penalidades disciplinares e ficha editável para assinatura.',
    formato: 'DOCX / WORD',
    data: 'Atualizado • 2026',
    fileData: './docs/Codigo_Etica_e_Termo_Adesao_Maracanau_Master_Volei.docx',
    fileName: 'Codigo_Etica_e_Termo_Adesao_Maracanau_Master_Volei.docx'
  },
  {
    id: 'mat-midia-kit',
    titulo: 'Mídia Kit Oficial & Cotas de Patrocínio (Editável)',
    categoria: 'Patrocínios & Parcerias',
    descricao: 'Apresentação comercial timbrada com histórico institucional, cotas Master, Ouro e Apoiador Oficial e ficha de adesão.',
    formato: 'DOCX / WORD',
    data: 'Temporada 2026/2027',
    fileData: './docs/Midia_Kit_e_Cotas_Patrocinio_Maracanau_Master.docx',
    fileName: 'Midia_Kit_e_Cotas_Patrocinio_Maracanau_Master.docx'
  },
  {
    id: 'mat-2',
    titulo: 'Calendário de Treinos, Rachas e Torneios Master',
    categoria: 'Calendário & Jogos',
    descricao: 'Cronograma mensal de atividades nos ginásios de Maracanaú, horários de aquecimento e datas de competições municipais, estaduais e nacionais.',
    formato: 'PDF / TXT',
    data: 'Temporada 2026/2027',
    type: 'calendar_doc'
  }
];

function safeLoad(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function safeSave(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Storage quota warning:', e);
  }
}

let directors = safeLoad('mm_master_directors_v3', DEFAULT_DIRECTORS);
let coachProfile = safeLoad('mm_master_coach_v3', DEFAULT_COACH);
let photos = safeLoad('mm_master_photos_v3', DEFAULT_PHOTOS);
let athletes = safeLoad('mm_master_athletes_v3', DEFAULT_ATHLETES);
let payments = safeLoad('mm_master_payments_v3', DEFAULT_PAYMENTS);
let expenses = safeLoad('mm_master_expenses_v3', DEFAULT_EXPENSES);
let sponsors = safeLoad('mm_master_sponsors_v3', DEFAULT_SPONSORS);
let materials = safeLoad('mm_master_materials_v3', DEFAULT_MATERIALS);
let pixConfig = safeLoad('mm_master_pix_v3', {
  key: 'tesouraria@maracanaumastervolei.com.br',
  value: 'R$ 50,00',
  holder: 'Maracanaú Master Vôlei Masculino'
});
let integrationConfig = safeLoad('mm_master_int_v3', {
  whatsapp: '5585999990000',
  webhookUrl: ''
});

// Garante que a logo da Antero Consultoria sempre aponte para o arquivo local correto
sponsors = sponsors.map(s => s.id === 'sp-master-1' ? { ...s, logo: s.logo || EXACT_ANTERO_LOGO } : s);

function saveAll() {
  safeSave('mm_master_directors_v3', directors);
  safeSave('mm_master_coach_v3', coachProfile);
  safeSave('mm_master_photos_v3', photos);
  safeSave('mm_master_athletes_v3', athletes);
  safeSave('mm_master_payments_v3', payments);
  safeSave('mm_master_expenses_v3', expenses);
  safeSave('mm_master_sponsors_v3', sponsors);
  safeSave('mm_master_materials_v3', materials);
  safeSave('mm_master_pix_v3', pixConfig);
  safeSave('mm_master_int_v3', integrationConfig);
}

function parseBRL(str) {
  if (typeof str === 'number') return str;
  if (!str) return 0;
  const clean = String(str).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.');
  const val = parseFloat(clean);
  return isNaN(val) ? 0 : val;
}

function formatBRL(num) {
  return Number(num || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function compressImageFile(file, maxWidth, callback) {
  const reader = new FileReader();
  reader.onload = function(evt) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement('canvas');
      let w = img.width;
      let h = img.height;
      if (w > maxWidth) {
        h = Math.round(h * (maxWidth / w));
        w = maxWidth;
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      callback(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.src = evt.target.result;
  };
  reader.readAsDataURL(file);
}

function toggleMobileMenu() {
  const menu = document.getElementById('mobileNavMenu');
  if (menu) menu.classList.toggle('hidden');
}

// ==========================================
// 1. CARROSSEL AUTOMÁTICO DE FOTOS NA HOME
// ==========================================
function getHeroPhotos() {
  const active = photos.filter(p => p.inHero);
  return active.length > 0 ? active : photos;
}

function renderHeroSlide() {
  const list = getHeroPhotos();
  if (list.length === 0) return;
  if (heroSlideIndex >= list.length) heroSlideIndex = 0;
  if (heroSlideIndex < 0) heroSlideIndex = list.length - 1;

  const item = list[heroSlideIndex];
  const imgEl = document.getElementById('heroCarouselImg');
  const tagEl = document.getElementById('heroCarouselTag');
  const titleEl = document.getElementById('heroCarouselTitle');
  const descEl = document.getElementById('heroCarouselDesc');
  const dotsEl = document.getElementById('heroCarouselDots');

  if (!imgEl) return;
  imgEl.classList.remove('slide-fade');
  void imgEl.offsetWidth;
  imgEl.src = item.url;
  imgEl.alt = item.title;
  imgEl.classList.add('slide-fade');

  tagEl.textContent = item.category;
  titleEl.textContent = item.title;
  descEl.textContent = item.description || '';

  dotsEl.innerHTML = list.map((_, idx) => `
    <button type="button" onclick="goToHeroSlide(${idx})" class="h-2.5 rounded-full transition-all cursor-pointer ${idx === heroSlideIndex ? 'w-7 bg-trophy-400' : 'w-2.5 bg-white/50 hover:bg-white'}" aria-label="Slide ${idx + 1}"></button>
  `).join('');
}

function nextHeroSlide() {
  heroSlideIndex++;
  renderHeroSlide();
  restartHeroAutoplay();
}

function prevHeroSlide() {
  heroSlideIndex--;
  renderHeroSlide();
  restartHeroAutoplay();
}

function goToHeroSlide(idx) {
  heroSlideIndex = idx;
  renderHeroSlide();
  restartHeroAutoplay();
}

function restartHeroAutoplay() {
  if (heroSlideTimer) clearInterval(heroSlideTimer);
  heroSlideTimer = setInterval(() => {
    heroSlideIndex++;
    renderHeroSlide();
  }, 4500);
}

// ==========================================
// 2. CARROSSEL AUTOMÁTICO DE PATROCINADORES
// ==========================================
function getActiveSponsorsForRotator() {
  const active = sponsors.filter(s => !s.available);
  return active.length > 0 ? active : sponsors;
}

function renderSponsorRotator() {
  const list = getActiveSponsorsForRotator();
  if (list.length === 0) return;
  if (sponsorSlideIndex >= list.length) sponsorSlideIndex = 0;
  if (sponsorSlideIndex < 0) sponsorSlideIndex = list.length - 1;

  const sp = list[sponsorSlideIndex];
  const logoWrap = document.getElementById('spRotatorLogoWrap');
  const tierEl = document.getElementById('spRotatorTier');
  const nameEl = document.getElementById('spRotatorName');
  const descEl = document.getElementById('spRotatorDesc');
  const dotsEl = document.getElementById('spRotatorDots');

  if (!logoWrap) return;
  logoWrap.innerHTML = sp.logo
    ? `<img src="${sp.logo}" alt="${sp.nome}" class="max-h-full max-w-full object-contain slide-fade" />`
    : `<span class="font-display text-lg font-extrabold uppercase text-sapphire-900 text-center leading-tight">${sp.nome}</span>`;

  tierEl.textContent = sp.tier;
  nameEl.textContent = sp.nome;
  descEl.textContent = sp.descricao;

  dotsEl.innerHTML = list.map((_, idx) => `
    <button type="button" onclick="goToSponsorSlide(${idx})" class="h-2 rounded-full transition-all cursor-pointer ${idx === sponsorSlideIndex ? 'w-6 bg-cyanbrand-600' : 'w-2 bg-slate-300 hover:bg-slate-400'}" aria-label="Patrocinador ${idx + 1}"></button>
  `).join('');
}

function nextSponsorSlide() {
  sponsorSlideIndex++;
  renderSponsorRotator();
  restartSponsorAutoplay();
}

function prevSponsorSlide() {
  sponsorSlideIndex--;
  renderSponsorRotator();
  restartSponsorAutoplay();
}

function goToSponsorSlide(idx) {
  sponsorSlideIndex = idx;
  renderSponsorRotator();
  restartSponsorAutoplay();
}

function restartSponsorAutoplay() {
  if (sponsorSlideTimer) clearInterval(sponsorSlideTimer);
  sponsorSlideTimer = setInterval(() => {
    sponsorSlideIndex++;
    renderSponsorRotator();
  }, 4000);
}

// ==========================================
// 3. GALERIA PÚBLICA DE FOTOS & LIGHTBOX
// ==========================================
function filterGallery(category) {
  currentGalleryFilter = category;
  ['Todas', 'Treinos & Rachas', 'Campeonatos', 'Confraternização'].forEach(cat => {
    const btn = document.getElementById(`galFilter-${cat}`);
    if (!btn) return;
    btn.className = (cat === category)
      ? "px-4 py-2 rounded-xl bg-sapphire-900 text-white text-xs font-extrabold uppercase cursor-pointer"
      : "px-4 py-2 rounded-xl bg-slate-100 hover:bg-cyanbrand-50 text-ink-700 text-xs font-extrabold uppercase cursor-pointer";
  });
  renderPublicGallery();
}

function renderPublicGallery() {
  const grid = document.getElementById('publicGalleryGrid');
  if (!grid) return;
  const filtered = currentGalleryFilter === 'Todas'
    ? photos
    : photos.filter(p => p.category === currentGalleryFilter);

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="col-span-full p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center text-sm text-ink-500">Nenhuma foto publicada nesta categoria ainda.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => `
    <div onclick="openLightbox('${p.id}')" class="elevated-card rounded-2xl overflow-hidden cursor-pointer group flex flex-col">
      <div class="relative aspect-[16/10] bg-slate-100 overflow-hidden">
        <img src="${p.url}" alt="${p.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
        <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-sapphire-900/90 text-trophy-400 text-[10px] font-extrabold uppercase tracking-wider">
          ${p.category}
        </span>
        ${p.inHero ? `<span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-cyanbrand-600 text-white text-[10px] font-extrabold uppercase">Home</span>` : ''}
      </div>
      <div class="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 class="font-display text-2xl font-extrabold uppercase text-sapphire-950 group-hover:text-cyanbrand-600 transition">${p.title}</h3>
          <p class="text-xs sm:text-sm text-ink-700 mt-1.5 leading-relaxed">${p.description || ''}</p>
        </div>
        <span class="text-[11px] font-extrabold text-cyanbrand-600 mt-4 inline-block">Ampliar Foto &rarr;</span>
      </div>
    </div>
  `).join('');
}

function openLightbox(photoId) {
  const item = photos.find(p => p.id === photoId);
  if (!item) return;
  document.getElementById('lbCat').textContent = item.category;
  document.getElementById('lbTitle').textContent = item.title;
  document.getElementById('lbImg').src = item.url;
  document.getElementById('lbDesc').textContent = item.description || '';
  document.getElementById('photoLightbox').classList.remove('hidden');
}

function closeLightbox() {
  document.getElementById('photoLightbox').classList.add('hidden');
}

// ==========================================
// 4. SEÇÃO PÚBLICA DO TREINADOR
// ==========================================
function renderPublicCoach() {
  const container = document.getElementById('coachPublicContainer');
  if (!container) return;

  const historyItems = (coachProfile.history || []).map(h => `
    <li class="flex items-start gap-2.5 text-sm text-blue-50 leading-relaxed">
      <span class="w-2 h-2 rounded-full bg-cyanbrand-500 mt-2 shrink-0"></span>
      <span>${h}</span>
    </li>
  `).join('');

  const achievementItems = (coachProfile.achievements || []).map(a => `
    <li class="flex items-start gap-2.5 text-sm text-amber-50 leading-relaxed">
      <svg class="w-4 h-4 text-trophy-400 mt-1 shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
      </svg>
      <span>${a}</span>
    </li>
  `).join('');

  container.innerHTML = `
    <div class="rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-6 sm:p-10 shadow-2xl">
      <div class="grid lg:grid-cols-12 gap-8 items-start">
        <div class="lg:col-span-4 flex flex-col items-center text-center">
          <div class="w-56 h-64 sm:w-64 sm:h-72 rounded-3xl bg-white p-1.5 border-4 border-trophy-400 shadow-2xl overflow-hidden">
            <img src="${coachProfile.photo || EXACT_TEAM_LOGO}" alt="${coachProfile.name}" class="w-full h-full object-cover rounded-2xl" />
          </div>
          <span class="mt-4 px-3.5 py-1 rounded-full bg-trophy-400 text-sapphire-950 text-xs font-extrabold uppercase tracking-wider">
            Comissão Técnica
          </span>
          <h3 class="font-display text-3xl sm:text-4xl font-extrabold uppercase text-white mt-2">
            ${coachProfile.name}
          </h3>
          <p class="text-xs sm:text-sm text-cyanbrand-100 font-semibold mt-1">
            ${coachProfile.role}
          </p>
        </div>

        <div class="lg:col-span-8 space-y-6">
          <div class="p-5 rounded-2xl bg-sapphire-950/50 border border-white/10">
            <h4 class="font-display text-2xl font-extrabold uppercase text-trophy-400 mb-2">Trajetória &amp; História</h4>
            <p class="text-sm sm:text-base text-blue-50 leading-relaxed">
              ${coachProfile.bio}
            </p>
          </div>

          <div class="grid md:grid-cols-2 gap-5">
            <div class="p-5 rounded-2xl bg-sapphire-950/50 border border-white/10">
              <h4 class="font-display text-2xl font-extrabold uppercase text-cyanbrand-500 mb-3">Histórico Profissional</h4>
              <ul class="space-y-2.5">${historyItems}</ul>
            </div>

            <div class="p-5 rounded-2xl bg-sapphire-950/50 border border-trophy-400/30">
              <h4 class="font-display text-2xl font-extrabold uppercase text-trophy-400 mb-3">Títulos &amp; Conquistas</h4>
              <ul class="space-y-2.5">${achievementItems}</ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ==========================================
// 5. PATROCINADORES, PIX, CADASTRO & MATERIAIS
// ==========================================
function applyIntegrationConfigUI() {
  const waEl = document.getElementById('cfgAdminWhatsapp');
  const whEl = document.getElementById('cfgWebhookUrl');
  if (waEl) waEl.value = integrationConfig.whatsapp || '';
  if (whEl) whEl.value = integrationConfig.webhookUrl || '';
}

function saveIntegrationConfig() {
  const rawWa = document.getElementById('cfgAdminWhatsapp').value.replace(/\D/g, '');
  const rawWh = document.getElementById('cfgWebhookUrl').value.trim();
  integrationConfig = {
    whatsapp: rawWa || '5585999990000',
    webhookUrl: rawWh
  };
  saveAll();
  const fb = document.getElementById('intSaveFeedback');
  fb.classList.remove('hidden');
  setTimeout(() => fb.classList.add('hidden'), 3000);
}

function copyAppsScriptCode() {
  const ta = document.getElementById('appsScriptSnippet');
  ta.select();
  if (navigator.clipboard) {
    navigator.clipboard.writeText(ta.value).catch(() => document.execCommand('copy'));
  } else {
    document.execCommand('copy');
  }
  alert('Código Google Apps Script copiado!');
}

function sendToGoogleSheets(payload) {
  if (!integrationConfig.webhookUrl) return;
  try {
    fetch(integrationConfig.webhookUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(err => console.warn('Webhook error:', err));
  } catch (e) {
    console.warn('Webhook exception:', e);
  }
}

function applyPixConfigUI() {
  document.getElementById('pixKeyField').value = pixConfig.key;
  document.getElementById('displayMonthlyFee').textContent = pixConfig.value;
  document.getElementById('payValor').value = pixConfig.value;
  document.getElementById('displayPixBeneficiary').textContent = pixConfig.holder;
  document.getElementById('cfgPixKey').value = pixConfig.key;
  document.getElementById('cfgPixValue').value = pixConfig.value;
  document.getElementById('cfgPixHolder').value = pixConfig.holder;
}

function copyPixKey() {
  const input = document.getElementById('pixKeyField');
  input.select();
  input.setSelectionRange(0, 99999);
  if (navigator.clipboard) {
    navigator.clipboard.writeText(input.value).catch(() => document.execCommand('copy'));
  } else {
    document.execCommand('copy');
  }
  const alertEl = document.getElementById('pixCopyAlert');
  alertEl.classList.remove('hidden');
  setTimeout(() => alertEl.classList.add('hidden'), 3000);
}

function savePixConfig() {
  pixConfig = {
    key: document.getElementById('cfgPixKey').value.trim() || pixConfig.key,
    value: document.getElementById('cfgPixValue').value.trim() || pixConfig.value,
    holder: document.getElementById('cfgPixHolder').value.trim() || pixConfig.holder
  };
  saveAll();
  applyPixConfigUI();
  alert('Dados de cobrança PIX atualizados no site!');
}

function maskCPF(input) {
  let v = input.value.replace(/\D/g, '');
  v = v.replace(/(\d{3})(\d)/, '$1.$2');
  v = v.replace(/(\d{3})(\d)/, '$1.$2');
  v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  input.value = v;
}

function maskPhone(input) {
  let v = input.value.replace(/\D/g, '');
  v = v.replace(/^(\d{2})(\d)/g, '($1) $2');
  v = v.replace(/(\d)(\d{4})$/, '$1-$2');
  input.value = v;
}

function renderSponsors() {
  const masterContainer = document.getElementById('masterSponsorsContainer');
  const grid = document.getElementById('sponsorsGrid');

  const masters = sponsors.filter(s => s.tier === 'PATROCINADOR MASTER' && !s.available);
  const others = sponsors.filter(s => s.tier !== 'PATROCINADOR MASTER' || s.available);

  masterContainer.innerHTML = masters.map(sp => `
    <div class="rounded-3xl bg-white border-2 border-cyanbrand-600/30 shadow-xl shadow-cyanbrand-600/10 p-6 sm:p-10 relative overflow-hidden">
      <div class="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-cyanbrand-500 to-sapphire-800"></div>
      <div class="grid lg:grid-cols-12 gap-8 items-center">
        <div class="lg:col-span-5 flex flex-col items-center justify-center bg-white rounded-2xl p-6 border border-slate-100 shadow-inner">
          <span class="px-3 py-1 rounded-full bg-cyanbrand-100 text-cyanbrand-600 text-[10px] font-extrabold uppercase tracking-widest mb-4">
            Patrocinador Master Oficial
          </span>
          ${sp.logo
            ? `<img src="${sp.logo}" alt="${sp.nome}" class="max-h-28 sm:max-h-32 w-auto object-contain" />`
            : `<div class="px-6 py-4 rounded-2xl bg-sapphire-50 border border-sapphire-100 font-display text-3xl font-extrabold uppercase text-sapphire-900 text-center">${sp.nome}</div>`
          }
        </div>
        <div class="lg:col-span-7 space-y-3 text-center lg:text-left">
          <div class="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-trophy-600">
            <span>Parceiro Oficial • Maracanaú Master Vôlei Masculino</span>
          </div>
          <h3 class="font-display text-3xl sm:text-4xl font-extrabold uppercase text-sapphire-950">
            ${sp.nome}
          </h3>
          <p class="text-sm sm:text-base text-ink-700 leading-relaxed">
            ${sp.descricao}
          </p>
          ${sp.tags ? `
            <div class="pt-2 flex flex-wrap justify-center lg:justify-start gap-2.5">
              ${sp.tags.map(t => `<span class="px-3 py-1 rounded-lg bg-slate-100 text-ink-700 text-xs font-bold">${t}</span>`).join('')}
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `).join('');

  grid.innerHTML = others.map(sp => {
    if (sp.available) {
      return `
        <div onclick="openSponsorModal()" class="cursor-pointer rounded-2xl p-6 border-2 border-dashed border-trophy-500/60 bg-white hover:bg-trophy-50 hover:border-trophy-500 transition flex flex-col items-center justify-center text-center min-h-[215px] shadow-sm">
          <div class="w-12 h-12 rounded-2xl bg-trophy-100 text-trophy-600 flex items-center justify-center mb-3">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
            </svg>
          </div>
          <span class="text-[10px] font-extrabold uppercase tracking-widest text-trophy-600">${sp.tier}</span>
          <h3 class="font-display text-2xl font-extrabold uppercase text-sapphire-950 mt-1">${sp.nome}</h3>
          <p class="text-xs text-ink-500 mt-1.5">${sp.descricao}</p>
        </div>
      `;
    }
    return `
      <div class="elevated-card rounded-2xl p-6 flex flex-col justify-between text-center min-h-[215px]">
        <div>
          <span class="inline-block px-3 py-1 rounded-full bg-sapphire-100 text-sapphire-800 text-[10px] font-extrabold uppercase tracking-wider">
            ${sp.tier}
          </span>
          <div class="mt-4 mb-3 flex items-center justify-center h-20">
            ${sp.logo
              ? `<img src="${sp.logo}" alt="${sp.nome}" class="max-h-20 max-w-full object-contain rounded-lg" />`
              : `<div class="px-4 py-2.5 rounded-xl bg-sapphire-50 border border-sapphire-100 font-display text-2xl font-extrabold uppercase tracking-wide text-sapphire-900">${sp.nome}</div>`
            }
          </div>
        </div>
        <p class="text-xs text-ink-700 font-medium leading-relaxed border-t border-slate-100 pt-3">
          ${sp.descricao}
        </p>
      </div>
    `;
  }).join('');
}

document.getElementById('athleteForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const feedback = document.getElementById('formFeedback');

  const novoAtleta = {
    id: Date.now(),
    nome: document.getElementById('nome').value.trim(),
    cpf: document.getElementById('cpf').value.trim(),
    categoria: document.getElementById('categoriaMaster').value,
    posicao: document.getElementById('posicao').value,
    telefone: document.getElementById('telefone').value.trim(),
    emergencia: document.getElementById('emergencia').value.trim(),
    saude: document.getElementById('saude').value.trim() || "Nenhuma",
    imagemAutorizada: document.getElementById('aceiteImagem').checked,
    status: "Pendente",
    protocolo: `MM-2026-${String(athletes.length + 1).padStart(3, '0')}`
  };

  athletes.unshift(novoAtleta);
  saveAll();
  renderAdminAthletes();

  sendToGoogleSheets({
    tipo: 'Atletas_Master',
    dataHora: new Date().toLocaleString('pt-BR'),
    protocolo: novoAtleta.protocolo,
    nome: novoAtleta.nome,
    cpf: novoAtleta.cpf,
    categoria: novoAtleta.categoria,
    posicao: novoAtleta.posicao,
    whatsapp: novoAtleta.telefone,
    emergencia: novoAtleta.emergencia,
    saude: novoAtleta.saude
  });

  const waMsg = `*NOVO CADASTRO - MARACANAÚ MASTER VÔLEI*%0A` +
    `• *Protocolo:* ${novoAtleta.protocolo}%0A` +
    `• *Atleta:* ${novoAtleta.nome}%0A` +
    `• *Categoria:* ${novoAtleta.categoria}%0A` +
    `• *Posição:* ${novoAtleta.posicao}%0A` +
    `• *WhatsApp:* ${novoAtleta.telefone}%0A` +
    `• *Emergência:* ${novoAtleta.emergencia}`;
  const waHref = `https://wa.me/${(integrationConfig.whatsapp || '5585999990000').replace(/\D/g, '')}?text=${waMsg}`;

  feedback.className = "p-5 rounded-xl text-sm bg-emerald-50 text-emerald-900 border border-emerald-300 space-y-3";
  feedback.innerHTML = `
    <div>
      <p class="font-extrabold text-base">Cadastro Registrado com Sucesso!</p>
      <p class="mt-1">Protocolo LGPD &amp; Adesão: <strong class="font-mono bg-emerald-200 px-2 py-0.5 rounded">${novoAtleta.protocolo}</strong></p>
    </div>
    <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider shadow-sm transition">
      <span>Enviar Ficha no WhatsApp da Diretoria</span>
    </a>
  `;
  feedback.classList.remove('hidden');
  this.reset();
});

document.getElementById('paymentForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const fb = document.getElementById('paymentFeedback');
  const fileInput = document.getElementById('payReceipt');
  const file = fileInput.files && fileInput.files[0];

  const registrarPagamento = (fileData = null, fileName = 'Comprovante_Anexado') => {
    const valStr = document.getElementById('payValor').value.trim();
    const novoPagamento = {
      id: Date.now(),
      atleta: document.getElementById('payAtleta').value.trim(),
      mes: document.getElementById('payMes').value,
      valor: valStr,
      valorNum: parseBRL(valStr),
      comprovanteNome: fileName,
      comprovanteData: fileData,
      status: 'Em Análise',
      dataEnvio: new Date().toLocaleDateString('pt-BR')
    };

    payments.unshift(novoPagamento);
    saveAll();
    renderAdminPayments();

    sendToGoogleSheets({
      tipo: 'Mensalidades_PIX',
      dataHora: new Date().toLocaleString('pt-BR'),
      atleta: novoPagamento.atleta,
      mesReferencia: novoPagamento.mes,
      valorPago: novoPagamento.valor,
      arquivoComprovante: novoPagamento.comprovanteNome
    });

    const waPayMsg = `*COMPROVANTE TAXA ASSOCIATIVA - MARACANAÚ MASTER*%0A` +
      `• *Atleta:* ${novoPagamento.atleta}%0A` +
      `• *Mês:* ${novoPagamento.mes}%0A` +
      `• *Valor:* ${novoPagamento.valor}%0A` +
      `_(Comprovante PIX em anexo logo abaixo)_`;
    const waPayHref = `https://wa.me/${(integrationConfig.whatsapp || '5585999990000').replace(/\D/g, '')}?text=${waPayMsg}`;

    fb.className = "p-4 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-50 text-emerald-900 border border-emerald-300 space-y-2.5";
    fb.innerHTML = `
      <p>Comprovante registrado para <strong>${novoPagamento.atleta}</strong> (${novoPagamento.mes} — ${novoPagamento.valor}).</p>
      <a href="${waPayHref}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider shadow-sm transition">
        <span>Enviar Comprovante no WhatsApp</span>
      </a>
    `;
    fb.classList.remove('hidden');
    document.getElementById('payAtleta').value = '';
    fileInput.value = '';
  };

  if (file) {
    const reader = new FileReader();
    reader.onload = evt => registrarPagamento(evt.target.result, file.name);
    reader.readAsDataURL(file);
  } else {
    registrarPagamento();
  }
});

document.getElementById('sponsorInterestForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const empresa = document.getElementById('spEmpresa').value.trim();
  const contato = document.getElementById('spContato').value.trim();
  const cota = document.getElementById('spCota').value;

  sendToGoogleSheets({
    tipo: 'Propostas_Patrocinio',
    dataHora: new Date().toLocaleString('pt-BR'),
    empresa,
    contato,
    cota
  });

  const waSpMsg = `*INTERESSE EM PATROCÍNIO - MARACANAÚ MASTER VÔLEI*%0A` +
    `• *Empresa:* ${empresa}%0A` +
    `• *Contato:* ${contato}%0A` +
    `• *Cota:* ${cota}`;
  const waSpHref = `https://wa.me/${(integrationConfig.whatsapp || '5585999990000').replace(/\D/g, '')}?text=${waSpMsg}`;

  const fb = document.getElementById('sponsorFeedback');
  fb.innerHTML = `Proposta registrada! <a href="${waSpHref}" target="_blank" rel="noopener noreferrer" class="underline font-extrabold text-sapphire-900 ml-1">Falar agora no WhatsApp da Diretoria &rarr;</a>`;
  fb.classList.remove('hidden');
});

function renderMaterials() {
  const grid = document.getElementById('materialsGrid');
  grid.innerHTML = materials.map(mat => `
    <div class="elevated-card rounded-2xl p-6 flex flex-col justify-between group">
      <div>
        <div class="flex items-center justify-between gap-2 mb-4">
          <span class="px-3 py-1 rounded-full bg-cyanbrand-100 text-cyanbrand-600 text-[11px] font-extrabold uppercase tracking-wider">
            ${mat.categoria}
          </span>
          <span class="text-[11px] font-extrabold text-trophy-600">${mat.formato}</span>
        </div>
        <h3 class="font-display text-2xl font-extrabold uppercase text-sapphire-950 group-hover:text-cyanbrand-600 transition">
          ${mat.titulo}
        </h3>
        <p class="text-sm text-ink-700 mt-2.5 leading-relaxed">
          ${mat.descricao}
        </p>
      </div>
      <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
        <span class="text-xs font-semibold text-ink-500">${mat.data}</span>
        <button type="button" onclick="handleMaterialDownload('${mat.id}')" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sapphire-800 hover:bg-cyanbrand-600 text-white font-extrabold text-xs uppercase tracking-wider transition shadow-sm cursor-pointer">
          <svg class="w-4 h-4 text-trophy-400" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
          </svg>
          <span>Baixar</span>
        </button>
      </div>
    </div>
  `).join('');
}

function handleMaterialDownload(id) {
  const item = materials.find(m => m.id === id);
  if (!item) return;

  if (item.fileData) {
    const a = document.createElement('a');
    a.href = item.fileData;
    a.download = item.fileName || `${item.titulo}.pdf`;
    a.click();
  } else {
    const content = `MARACANAÚ MASTER VÔLEI MASCULINO\n========================================\nDOCUMENTO: ${item.titulo}\nCATEGORIA: ${item.categoria}\n\n${item.descricao}\n\nDocumento institucional emitido pela Diretoria - Maracanaú/CE.`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.titulo.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
    a.click();
  }
}

// ==========================================
// 6. PAINEL DA DIRETORIA (LOGIN & PERMISSÕES)
// ==========================================
function openSponsorModal() { document.getElementById('sponsorModal').classList.remove('hidden'); }
function closeSponsorModal() { document.getElementById('sponsorModal').classList.add('hidden'); }
function openEthicsModal() { document.getElementById('ethicsModal').classList.remove('hidden'); }
function closeEthicsModal() { document.getElementById('ethicsModal').classList.add('hidden'); }

function openAdminModal(desiredTab = null) {
  document.getElementById('adminModal').classList.remove('hidden');
  if (currentDirectorUser) {
    applyRolePermissionsUI(desiredTab);
  } else {
    window._desiredAdminTab = desiredTab;
  }
}
function closeAdminModal() { document.getElementById('adminModal').classList.add('hidden'); }

function authenticateAdmin() {
  const userIn = document.getElementById('adminUserInput').value.trim().toLowerCase();
  const passIn = document.getElementById('adminPassInput').value.trim();

  const found = directors.find(d => d.username.toLowerCase() === userIn && d.password === passIn);
  if (found) {
    currentDirectorUser = found;
    document.getElementById('adminLoginView').classList.add('hidden');
    document.getElementById('adminDashboardView').classList.remove('hidden');
    document.getElementById('logoutAdminBtn').classList.remove('hidden');
    document.getElementById('changeOwnPassBtn').classList.remove('hidden');
    document.getElementById('adminLoginError').classList.add('hidden');

    const perm = ROLE_PERMISSIONS[found.roleKey] || ROLE_PERMISSIONS.secretario;
    document.getElementById('adminLoggedBadge').textContent = `Conectado: ${found.name} • Perfil: ${perm.label}`;
    document.getElementById('headerAdminLabel').textContent = perm.label;

    applyRolePermissionsUI(window._desiredAdminTab);
  } else {
    document.getElementById('adminLoginError').classList.remove('hidden');
  }
}

function applyRolePermissionsUI(desiredTab = null) {
  if (!currentDirectorUser) return;
  const perm = ROLE_PERMISSIONS[currentDirectorUser.roleKey] || ROLE_PERMISSIONS.secretario;
  const allowedTabs = perm.tabs;

  const allTabs = ['atletas', 'tesouraria', 'fotos', 'treinador', 'patrocinadores', 'arquivos', 'diretoria', 'integracoes'];
  allTabs.forEach(t => {
    const btn = document.getElementById(`tabBtn-${t}`);
    if (btn) {
      if (allowedTabs.includes(t)) {
        btn.classList.remove('hidden');
      } else {
        btn.classList.add('hidden');
      }
    }
  });

  renderAdminAthletes();
  renderAdminPayments();
  renderAdminExpenses();
  renderAdminPhotos();
  loadCoachFormUI();
  renderAdminSponsors();
  renderAdminMaterials();
  renderAdminDirectors();

  const targetTab = (desiredTab && allowedTabs.includes(desiredTab)) ? desiredTab : allowedTabs[0];
  switchAdminTab(targetTab);
}

function logoutAdmin() {
  currentDirectorUser = null;
  document.getElementById('adminDashboardView').classList.add('hidden');
  document.getElementById('logoutAdminBtn').classList.add('hidden');
  document.getElementById('changeOwnPassBtn').classList.add('hidden');
  document.getElementById('ownPasswordBox').classList.add('hidden');
  document.getElementById('adminLoginView').classList.remove('hidden');
  document.getElementById('adminPassInput').value = '';
  document.getElementById('adminLoggedBadge').textContent = 'Acesso individualizado por perfil • Maracanaú Master';
  document.getElementById('headerAdminLabel').textContent = 'Área da Diretoria';
}

function openChangeOwnPasswordBox() {
  document.getElementById('ownPasswordBox').classList.remove('hidden');
  document.getElementById('newOwnPasswordInput').focus();
}

function closeChangeOwnPasswordBox() {
  document.getElementById('ownPasswordBox').classList.add('hidden');
  document.getElementById('newOwnPasswordInput').value = '';
}

function saveOwnPassword() {
  if (!currentDirectorUser) return;
  const newPass = document.getElementById('newOwnPasswordInput').value.trim();
  if (newPass.length < 4) {
    alert('A nova senha deve ter pelo menos 4 caracteres.');
    return;
  }
  directors = directors.map(d => d.id === currentDirectorUser.id ? { ...d, password: newPass } : d);
  currentDirectorUser.password = newPass;
  saveAll();
  renderAdminDirectors();
  closeChangeOwnPasswordBox();
  alert('Sua senha pessoal foi alterada com sucesso!');
}

function switchAdminTab(tabName) {
  ['atletas', 'tesouraria', 'fotos', 'treinador', 'patrocinadores', 'arquivos', 'diretoria', 'integracoes'].forEach(t => {
    const tabEl = document.getElementById(`adminTab-${t}`);
    const btnEl = document.getElementById(`tabBtn-${t}`);
    if (tabEl) tabEl.classList.add('hidden');
    if (btnEl) btnEl.className = btnEl.classList.contains('hidden')
      ? "hidden px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-ink-700 text-xs font-extrabold uppercase cursor-pointer"
      : "px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-ink-700 hover:text-cyanbrand-600 text-xs font-extrabold uppercase cursor-pointer";
  });
  const activeTab = document.getElementById(`adminTab-${tabName}`);
  const activeBtn = document.getElementById(`tabBtn-${tabName}`);
  if (activeTab) activeTab.classList.remove('hidden');
  if (activeBtn) {
    activeBtn.classList.remove('hidden');
    activeBtn.className = "px-3.5 py-2 rounded-xl bg-sapphire-800 text-white text-xs font-extrabold uppercase shadow-sm cursor-pointer";
  }
}

// ==========================================
// 7. ATLETAS (EXCLUSÃO APENAS ADM SITE E PRESIDENTE)
// ==========================================
function renderAdminAthletes() {
  document.getElementById('countAtletas').textContent = athletes.length;
  const perm = currentDirectorUser ? (ROLE_PERMISSIONS[currentDirectorUser.roleKey] || ROLE_PERMISSIONS.secretario) : { canDeleteAthletes: false };
  const noteEl = document.getElementById('athletePermNote');
  if (noteEl) {
    noteEl.textContent = perm.canDeleteAthletes
      ? "Permissão completa: você pode homologar e excluir registros de atletas."
      : "Permissão de consulta e homologação (exclusão restrita ao Presidente e ADM Site).";
  }

  const tbody = document.getElementById('adminAthletesTable');
  tbody.innerHTML = athletes.map(a => `
    <tr class="hover:bg-slate-50">
      <td class="p-3">
        <div class="font-bold text-sapphire-950">${a.nome}</div>
        <div class="text-[11px] text-ink-500">${a.protocolo} • CPF: ${a.cpf}</div>
      </td>
      <td class="p-3">
        <span class="font-extrabold text-cyanbrand-600">${a.categoria || 'Master'}</span><br/>
        <span class="text-ink-700">${a.posicao}</span>
      </td>
      <td class="p-3 text-ink-700 font-medium">${a.telefone}</td>
      <td class="p-3">
        <div class="text-ink-700">${a.emergencia}</div>
        <div class="text-[11px] text-amber-700 font-semibold">Saúde: ${a.saude}</div>
      </td>
      <td class="p-3">
        <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${a.status === 'Aprovado' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
          ${a.status}
        </span>
      </td>
      <td class="p-3 text-right space-x-1">
        ${a.status !== 'Aprovado' ? `<button type="button" onclick="approveAthlete(${a.id})" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer">Homologar</button>` : ''}
        ${perm.canDeleteAthletes ? `<button type="button" onclick="removeAthlete(${a.id})" class="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer">Excluir</button>` : ''}
      </td>
    </tr>
  `).join('');
}

function approveAthlete(id) {
  athletes = athletes.map(a => a.id === id ? { ...a, status: 'Aprovado' } : a);
  saveAll();
  renderAdminAthletes();
}

function removeAthlete(id) {
  const perm = currentDirectorUser ? ROLE_PERMISSIONS[currentDirectorUser.roleKey] : null;
  if (!perm || !perm.canDeleteAthletes) {
    alert('Apenas o Presidente ou o ADM Site possuem permissão para excluir atletas.');
    return;
  }
  athletes = athletes.filter(a => a.id !== id);
  saveAll();
  renderAdminAthletes();
}

// ==========================================
// 8. TESOURARIA, CUSTOS DE MANUTENÇÃO & PRESTAÇÃO DE CONTAS
// ==========================================
function updateFinancialSummary() {
  const totalRec = payments
    .filter(p => p.status === 'Confirmado')
    .reduce((acc, p) => acc + (typeof p.valorNum === 'number' ? p.valorNum : parseBRL(p.valor)), 0);

  const totalDesp = expenses
    .reduce((acc, e) => acc + (typeof e.valorNum === 'number' ? e.valorNum : parseBRL(e.valorNum)), 0);

  const saldo = totalRec - totalDesp;

  const elRec = document.getElementById('finTotalReceitas');
  const elDesp = document.getElementById('finTotalDespesas');
  const elSaldo = document.getElementById('finSaldoAtual');
  if (elRec) elRec.textContent = formatBRL(totalRec);
  if (elDesp) elDesp.textContent = formatBRL(totalDesp);
  if (elSaldo) elSaldo.textContent = formatBRL(saldo);
}

function renderAdminPayments() {
  document.getElementById('countPagamentos').textContent = payments.length;
  const tbody = document.getElementById('adminPaymentsTable');
  tbody.innerHTML = payments.map(p => `
    <tr class="hover:bg-slate-50">
      <td class="p-3">
        <div class="font-bold text-sapphire-950">${p.atleta}</div>
        <div class="text-[11px] text-ink-500">Enviado em ${p.dataEnvio}</div>
      </td>
      <td class="p-3">
        <span class="font-extrabold text-sapphire-800">${p.mes}</span><br/>
        <span class="text-emerald-700 font-bold">${p.valor}</span>
      </td>
      <td class="p-3">
        ${p.comprovanteData
          ? `<a href="${p.comprovanteData}" download="${p.comprovanteNome}" class="text-cyanbrand-600 underline font-bold">${p.comprovanteNome}</a>`
          : `<span class="text-ink-500">${p.comprovanteNome}</span>`
        }
      </td>
      <td class="p-3">
        <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${p.status === 'Confirmado' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">
          ${p.status}
        </span>
      </td>
      <td class="p-3 text-right space-x-1">
        ${p.status !== 'Confirmado' ? `<button type="button" onclick="confirmPayment(${p.id})" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer">Dar Baixa</button>` : ''}
        <button type="button" onclick="removePayment(${p.id})" class="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer">Excluir</button>
      </td>
    </tr>
  `).join('');
  updateFinancialSummary();
}

function confirmPayment(id) {
  payments = payments.map(p => p.id === id ? { ...p, status: 'Confirmado' } : p);
  saveAll();
  renderAdminPayments();
}

function removePayment(id) {
  payments = payments.filter(p => p.id !== id);
  saveAll();
  renderAdminPayments();
}

function addExpenseEntry() {
  const categoria = document.getElementById('expCatInput').value;
  const descricao = document.getElementById('expDescInput').value.trim();
  const valorNum = parseFloat(document.getElementById('expValInput').value);
  const data = document.getElementById('expDateInput').value || new Date().toISOString().slice(0, 10);
  const fileInput = document.getElementById('expReceiptInput');

  if (!descricao || isNaN(valorNum) || valorNum <= 0) {
    alert('Informe a descrição e um valor válido para o custo de manutenção.');
    return;
  }

  const finishAdd = (fileData = null, fileName = 'Sem anexo') => {
    expenses.unshift({
      id: Date.now(),
      categoria,
      descricao,
      valorNum,
      data,
      comprovanteData: fileData,
      comprovanteNome: fileName,
      lancadoPor: currentDirectorUser ? currentDirectorUser.name : 'Tesouraria'
    });
    saveAll();
    renderAdminExpenses();
    document.getElementById('expDescInput').value = '';
    document.getElementById('expValInput').value = '';
    fileInput.value = '';
  };

  if (fileInput.files && fileInput.files[0]) {
    const file = fileInput.files[0];
    const reader = new FileReader();
    reader.onload = evt => finishAdd(evt.target.result, file.name);
    reader.readAsDataURL(file);
  } else {
    finishAdd();
  }
}

function removeExpense(id) {
  expenses = expenses.filter(e => e.id !== id);
  saveAll();
  renderAdminExpenses();
}

function renderAdminExpenses() {
  const tbody = document.getElementById('adminExpensesTable');
  if (!tbody) return;
  if (expenses.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="p-4 text-center text-ink-500">Nenhum custo de manutenção lançado ainda.</td></tr>`;
    updateFinancialSummary();
    return;
  }
  tbody.innerHTML = expenses.map(e => `
    <tr class="hover:bg-slate-50">
      <td class="p-3">
        <div class="font-bold text-sapphire-950">${e.data}</div>
        <div class="text-[11px] text-cyanbrand-600 font-semibold">${e.categoria}</div>
      </td>
      <td class="p-3">
        <div class="text-ink-800 font-medium">${e.descricao}</div>
        ${e.comprovanteData
          ? `<a href="${e.comprovanteData}" download="${e.comprovanteNome}" class="text-[11px] text-cyanbrand-600 underline font-bold">${e.comprovanteNome}</a>`
          : `<span class="text-[10px] text-ink-400">${e.comprovanteNome || ''}</span>`
        }
      </td>
      <td class="p-3 font-extrabold text-red-600">${formatBRL(e.valorNum)}</td>
      <td class="p-3 text-right">
        <button type="button" onclick="removeExpense(${e.id})" class="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer">Excluir</button>
      </td>
    </tr>
  `).join('');
  updateFinancialSummary();
}

function exportFinancialReportCSV() {
  const lines = [
    ['TIPO', 'DATA', 'ATLETA / CATEGORIA', 'REFERENCIA / DESCRICAO', 'VALOR (R$)', 'STATUS / ANEXO']
  ];
  payments.forEach(p => {
    const val = typeof p.valorNum === 'number' ? p.valorNum : parseBRL(p.valor);
    lines.push(['RECEITA (MENSALIDADE)', p.dataEnvio, p.atleta, p.mes, val.toFixed(2).replace('.', ','), `${p.status} (${p.comprovanteNome})`]);
  });
  expenses.forEach(e => {
    lines.push(['DESPESA (MANUTENCAO)', e.data, e.categoria, e.descricao, (-Math.abs(e.valorNum)).toFixed(2).replace('.', ','), e.comprovanteNome || '']);
  });

  const csvContent = "data:text/csv;charset=utf-8," + lines.map(r => r.join(";")).join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "Prestacao_de_Contas_Maracanau_Master.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ==========================================
// 9. FOTOS, TREINADOR, PATROCINADORES, MATERIAIS & SENHAS
// ==========================================
function previewGalleryUpload(input) {
  if (input.files && input.files[0]) {
    compressImageFile(input.files[0], 1100, dataUrl => {
      pendingGalleryPhotoData = dataUrl;
      document.getElementById('photoPreviewImg').src = dataUrl;
      document.getElementById('photoPreviewBox').classList.remove('hidden');
    });
  }
}

function editPhoto(id) {
  const p = photos.find(x => x.id === id);
  if (!p) return;
  document.getElementById('editPhotoId').value = p.id;
  document.getElementById('photoTitleInput').value = p.title;
  document.getElementById('photoCatInput').value = p.category;
  document.getElementById('photoDescInput').value = p.description || '';
  document.getElementById('photoUrlInput').value = p.url.startsWith('data:') ? '' : p.url;
  document.getElementById('photoInHeroInput').checked = !!p.inHero;
  document.getElementById('photoFormTitle').textContent = 'Editar Foto Existente';
  document.getElementById('savePhotoBtn').textContent = 'Atualizar Foto';
  document.getElementById('cancelEditPhotoBtn').classList.remove('hidden');

  pendingGalleryPhotoData = p.url;
  document.getElementById('photoPreviewImg').src = p.url;
  document.getElementById('photoPreviewBox').classList.remove('hidden');
}

function resetPhotoForm() {
  document.getElementById('editPhotoId').value = '';
  document.getElementById('photoTitleInput').value = '';
  document.getElementById('photoCatInput').value = 'Treinos & Rachas';
  document.getElementById('photoDescInput').value = '';
  document.getElementById('photoFileInput').value = '';
  document.getElementById('photoUrlInput').value = '';
  document.getElementById('photoInHeroInput').checked = true;
  document.getElementById('photoFormTitle').textContent = 'Adicionar / Editar Foto';
  document.getElementById('savePhotoBtn').textContent = 'Salvar Foto na Galeria e Home';
  document.getElementById('cancelEditPhotoBtn').classList.add('hidden');
  document.getElementById('photoPreviewBox').classList.add('hidden');
  pendingGalleryPhotoData = null;
}

function savePhotoEntry() {
  const editId = document.getElementById('editPhotoId').value;
  const title = document.getElementById('photoTitleInput').value.trim();
  const category = document.getElementById('photoCatInput').value;
  const description = document.getElementById('photoDescInput').value.trim();
  const urlTyped = document.getElementById('photoUrlInput').value.trim();
  const inHero = document.getElementById('photoInHeroInput').checked;

  const finalUrl = pendingGalleryPhotoData || urlTyped;
  if (!title || !finalUrl) {
    alert('Informe o título da foto e selecione uma imagem (ou caminho/URL).');
    return;
  }

  if (editId) {
    photos = photos.map(p => p.id === editId ? { ...p, title, category, description, url: finalUrl, inHero } : p);
  } else {
    photos.unshift({ id: 'ph-' + Date.now(), title, category, description, url: finalUrl, inHero });
  }

  saveAll();
  renderHeroSlide();
  renderPublicGallery();
  renderAdminPhotos();
  resetPhotoForm();
}

function togglePhotoHero(id) {
  photos = photos.map(p => p.id === id ? { ...p, inHero: !p.inHero } : p);
  saveAll();
  renderHeroSlide();
  renderPublicGallery();
  renderAdminPhotos();
}

function deletePhoto(id) {
  photos = photos.filter(p => p.id !== id);
  saveAll();
  renderHeroSlide();
  renderPublicGallery();
  renderAdminPhotos();
}

function renderAdminPhotos() {
  document.getElementById('countFotos').textContent = photos.length;
  const list = document.getElementById('adminPhotosList');
  list.innerHTML = photos.map(p => `
    <div class="p-3 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <img src="${p.url}" alt="${p.title}" class="w-16 h-12 rounded-lg object-cover border border-slate-200 shrink-0" />
        <div class="min-w-0">
          <div class="flex items-center gap-1.5">
            <span class="text-[10px] font-extrabold uppercase text-cyanbrand-600">${p.category}</span>
            ${p.inHero ? `<span class="px-2 py-0.5 rounded bg-trophy-100 text-trophy-600 text-[9px] font-extrabold uppercase">Home</span>` : ''}
          </div>
          <p class="font-bold text-sm text-sapphire-950 truncate">${p.title}</p>
        </div>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button type="button" onclick="togglePhotoHero('${p.id}')" class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-trophy-100 text-sapphire-900 text-[11px] font-bold cursor-pointer">
          ${p.inHero ? 'Tirar da Home' : 'Por na Home'}
        </button>
        <button type="button" onclick="editPhoto('${p.id}')" class="px-2.5 py-1.5 rounded-lg bg-sapphire-800 hover:bg-cyanbrand-600 text-white text-[11px] font-bold cursor-pointer">
          Editar
        </button>
        <button type="button" onclick="deletePhoto('${p.id}')" class="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold cursor-pointer">
          Excluir
        </button>
      </div>
    </div>
  `).join('');
}

function loadCoachFormUI() {
  document.getElementById('coachNameInput').value = coachProfile.name || '';
  document.getElementById('coachRoleInput').value = coachProfile.role || '';
  document.getElementById('coachBioInput').value = coachProfile.bio || '';
  document.getElementById('coachHistoryInput').value = (coachProfile.history || []).join('\n');
  document.getElementById('coachAchievementsInput').value = (coachProfile.achievements || []).join('\n');
  document.getElementById('coachAdminPreviewImg').src = coachProfile.photo || EXACT_TEAM_LOGO;
  pendingCoachPhotoData = coachProfile.photo || EXACT_TEAM_LOGO;
}

function previewCoachPhoto(input) {
  if (input.files && input.files[0]) {
    compressImageFile(input.files[0], 700, dataUrl => {
      pendingCoachPhotoData = dataUrl;
      document.getElementById('coachAdminPreviewImg').src = dataUrl;
    });
  }
}

function saveCoachProfile() {
  const name = document.getElementById('coachNameInput').value.trim();
  const role = document.getElementById('coachRoleInput').value.trim();
  const bio = document.getElementById('coachBioInput').value.trim();
  const history = document.getElementById('coachHistoryInput').value.split('\n').map(s => s.trim()).filter(Boolean);
  const achievements = document.getElementById('coachAchievementsInput').value.split('\n').map(s => s.trim()).filter(Boolean);

  if (!name || !bio) {
    alert('Preencha o nome e a trajetória do treinador.');
    return;
  }

  coachProfile = {
    name,
    role: role || 'Treinador Principal',
    photo: pendingCoachPhotoData || coachProfile.photo || EXACT_TEAM_LOGO,
    bio,
    history,
    achievements
  };

  saveAll();
  renderPublicCoach();
  alert('Informações e foto do Treinador atualizadas com sucesso no site!');
}

function saveDirectorAccount() {
  const name = document.getElementById('dirMemberName').value.trim();
  const roleKey = document.getElementById('dirMemberRoleKey').value;
  const username = document.getElementById('dirMemberUser').value.trim().toLowerCase();
  const password = document.getElementById('dirMemberPass').value.trim();

  if (!name || !username || !password) {
    alert('Preencha nome, login e senha única.');
    return;
  }

  const roleLabel = (ROLE_PERMISSIONS[roleKey] || ROLE_PERMISSIONS.secretario).label;
  const existingIdx = directors.findIndex(d => d.username.toLowerCase() === username);
  if (existingIdx !== -1) {
    directors[existingIdx] = { ...directors[existingIdx], name, roleKey, role: roleLabel, password };
  } else {
    directors.push({ id: 'dir-' + Date.now(), name, roleKey, role: roleLabel, username, password });
  }

  saveAll();
  renderAdminDirectors();
  document.getElementById('dirMemberName').value = '';
  document.getElementById('dirMemberUser').value = '';
  document.getElementById('dirMemberPass').value = '';
}

function deleteDirectorAccount(id) {
  const target = directors.find(d => d.id === id);
  if (target && target.roleKey === 'adm_site' && directors.filter(d => d.roleKey === 'adm_site').length <= 1) {
    alert('É obrigatório manter pelo menos um acesso ADM Site ativo.');
    return;
  }
  directors = directors.filter(d => d.id !== id);
  saveAll();
  renderAdminDirectors();
}

function renderAdminDirectors() {
  const list = document.getElementById('adminDirectorsList');
  list.innerHTML = directors.map(d => `
    <div class="p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-3">
      <div>
        <span class="text-[10px] font-extrabold uppercase text-cyanbrand-600">${d.role}</span>
        <p class="font-bold text-sm text-sapphire-950">${d.name}</p>
        <p class="text-xs text-ink-600 font-mono mt-0.5">Login: <strong>${d.username}</strong> • Senha: <strong>${d.password}</strong></p>
      </div>
      <button type="button" onclick="deleteDirectorAccount('${d.id}')" class="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer">
        Remover
      </button>
    </div>
  `).join('');
}

function previewSponsorLogo(input) {
  const box = document.getElementById('spLogoPreviewBox');
  const img = document.getElementById('spLogoPreviewImg');
  if (input.files && input.files[0]) {
    compressImageFile(input.files[0], 600, dataUrl => {
      pendingSponsorLogoData = dataUrl;
      img.src = dataUrl;
      box.classList.remove('hidden');
    });
  }
}

function editSponsor(id) {
  const sp = sponsors.find(s => s.id === id);
  if (!sp) return;
  document.getElementById('editSpId').value = sp.id;
  document.getElementById('newSpName').value = sp.nome;
  document.getElementById('newSpTier').value = sp.tier === 'SEJA PARCEIRO' ? 'PATROCINADOR OURO' : sp.tier;
  document.getElementById('newSpDesc').value = sp.descricao;
  document.getElementById('spFormTitle').textContent = "Editar Empresa / Trocar Logo";
  document.getElementById('saveSpBtn').textContent = "Atualizar Empresa e Logo";
  document.getElementById('cancelEditSpBtn').classList.remove('hidden');

  pendingSponsorLogoData = sp.logo || null;
  const box = document.getElementById('spLogoPreviewBox');
  const img = document.getElementById('spLogoPreviewImg');
  if (sp.logo) {
    img.src = sp.logo;
    box.classList.remove('hidden');
  } else {
    box.classList.add('hidden');
  }
}

function resetSponsorForm() {
  document.getElementById('editSpId').value = '';
  document.getElementById('newSpName').value = '';
  document.getElementById('newSpTier').value = 'PATROCINADOR MASTER';
  document.getElementById('newSpDesc').value = '';
  document.getElementById('newSpLogo').value = '';
  document.getElementById('spFormTitle').textContent = "Cadastrar Empresa & Logo";
  document.getElementById('saveSpBtn').textContent = "Salvar Patrocinador no Site";
  document.getElementById('cancelEditSpBtn').classList.add('hidden');
  document.getElementById('spLogoPreviewBox').classList.add('hidden');
  pendingSponsorLogoData = null;
}

function saveSponsorEntry() {
  const editId = document.getElementById('editSpId').value;
  const nome = document.getElementById('newSpName').value.trim();
  const tier = document.getElementById('newSpTier').value;
  const descricao = document.getElementById('newSpDesc').value.trim();

  if (!nome || !descricao) {
    alert('Informe o nome e a descrição da empresa.');
    return;
  }

  if (editId) {
    sponsors = sponsors.map(s => s.id === editId ? { ...s, nome, tier, descricao, logo: pendingSponsorLogoData, available: false } : s);
  } else {
    sponsors.unshift({ id: 'sp-' + Date.now(), nome, tier, descricao, logo: pendingSponsorLogoData, available: false });
  }

  saveAll();
  renderSponsors();
  renderSponsorRotator();
  renderAdminSponsors();
  resetSponsorForm();
}

function renderAdminSponsors() {
  const list = document.getElementById('adminSponsorsList');
  list.innerHTML = sponsors.map(s => `
    <div class="p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-3">
      <div class="flex items-center gap-3.5 min-w-0">
        <div class="w-16 h-12 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center p-1 shrink-0 overflow-hidden">
          ${s.logo
            ? `<img src="${s.logo}" alt="${s.nome}" class="max-h-full max-w-full object-contain" />`
            : `<span class="text-[9px] font-bold text-slate-400 uppercase text-center leading-tight">Sem Logo</span>`
          }
        </div>
        <div class="min-w-0">
          <span class="text-[10px] font-extrabold uppercase text-trophy-600">${s.tier}</span>
          <p class="font-bold text-sm text-sapphire-950 truncate">${s.nome}</p>
        </div>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <button type="button" onclick="editSponsor('${s.id}')" class="px-3 py-1.5 rounded-lg bg-sapphire-800 hover:bg-cyanbrand-600 text-white text-xs font-bold transition cursor-pointer">
          Trocar Logo / Editar
        </button>
        <button type="button" onclick="deleteSponsor('${s.id}')" class="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer">
          Excluir
        </button>
      </div>
    </div>
  `).join('');
}

function deleteSponsor(id) {
  sponsors = sponsors.filter(s => s.id !== id);
  saveAll();
  renderSponsors();
  renderSponsorRotator();
  renderAdminSponsors();
}

function renderAdminMaterials() {
  const list = document.getElementById('adminMaterialsList');
  list.innerHTML = materials.map(m => `
    <div class="p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-between gap-3">
      <div>
        <span class="text-[10px] font-extrabold uppercase text-cyanbrand-600">${m.categoria}</span>
        <p class="font-bold text-sm text-sapphire-950">${m.titulo}</p>
      </div>
      <button type="button" onclick="deleteMaterial('${m.id}')" class="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer">
        Remover
      </button>
    </div>
  `).join('');
}

function publishNewMaterial() {
  const titulo = document.getElementById('newMatTitle').value.trim();
  const categoria = document.getElementById('newMatCat').value;
  const descricao = document.getElementById('newMatDesc').value.trim();
  const fileInput = document.getElementById('newMatFile');

  if (!titulo || !descricao) {
    alert('Preencha o título e a descrição do documento.');
    return;
  }

  const addMat = (fileData = null, fileName = null, ext = 'ARQUIVO') => {
    materials.unshift({
      id: 'mat-' + Date.now(),
      titulo,
      categoria,
      descricao,
      formato: ext.toUpperCase(),
      data: 'Publicado Hoje',
      fileData,
      fileName
    });
    saveAll();
    renderMaterials();
    renderAdminMaterials();
    document.getElementById('newMatTitle').value = '';
    document.getElementById('newMatDesc').value = '';
    fileInput.value = '';
  };

  if (fileInput.files && fileInput.files[0]) {
    const file = fileInput.files[0];
    const ext = file.name.split('.').pop();
    const reader = new FileReader();
    reader.onload = function(evt) { addMat(evt.target.result, file.name, ext); };
    reader.readAsDataURL(file);
  } else {
    addMat(null, null, 'COMUNICADO');
  }
}

function deleteMaterial(id) {
  materials = materials.filter(m => m.id !== id);
  saveAll();
  renderMaterials();
  renderAdminMaterials();
}

function exportAthletesCSV() {
  const headers = ['Protocolo', 'Nome', 'CPF', 'Categoria', 'Posicao', 'WhatsApp', 'Emergencia', 'Saude', 'Status'];
  const rows = athletes.map(a => [a.protocolo, a.nome, a.cpf, a.categoria, a.posicao, a.telefone, a.emergencia, a.saude, a.status]);
  const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(";")).join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "Elenco_Maracanau_Master.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// INICIALIZAÇÃO
document.addEventListener('DOMContentLoaded', () => {
  applyPixConfigUI();
  applyIntegrationConfigUI();
  renderHeroSlide();
  restartHeroAutoplay();
  renderSponsorRotator();
  restartSponsorAutoplay();
  renderPublicCoach();
  renderPublicGallery();
  renderSponsors();
  renderMaterials();
});
