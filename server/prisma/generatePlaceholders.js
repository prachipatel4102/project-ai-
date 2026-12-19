const fs = require('fs');
const path = require('path');

const UPLOADS_PRODUCTS = path.resolve(__dirname, '../../uploads/products');
const UPLOADS_HAMPERS = path.resolve(__dirname, '../../uploads/hampers');

const PALETTES = {
  mugs: ['#4A1525', '#F7E7CE', '#C9A24D'],
  frames: ['#3B2314', '#FFF5E6', '#C9A24D'],
  cushions: ['#7C2D12', '#FDE8D7', '#E86A58'],
  keychains: ['#1E293B', '#F1F5F9', '#C9A24D'],
  hampers: ['#4A1525', '#FDF2E9', '#E86A58'],
  festival: ['#9A3412', '#FEF3C7', '#D97706'],
  corporate: ['#1E3A5F', '#F0F4F8', '#C9A24D'],
  cards: ['#831843', '#FCE7F3', '#E86A58'],
};

function getProductArtwork(slug, title, bg, gold) {
  const s = (slug + ' ' + title).toLowerCase();

  if (s.includes('mug') || s.includes('tumbler')) {
    return `
      <ellipse cx="290" cy="365" rx="95" ry="18" fill="${bg}" opacity="0.12"/>
      <path d="M365 200 C425 200, 425 295, 365 295" fill="none" stroke="${bg}" stroke-width="18" stroke-linecap="round"/>
      <rect x="205" y="165" width="160" height="190" rx="22" fill="${bg}"/>
      <rect x="205" y="165" width="160" height="22" rx="10" fill="${gold}"/>
      <rect x="225" y="215" width="120" height="90" rx="12" fill="#FFFBF5" opacity="0.92"/>
      <text x="285" y="266" font-family="Georgia, serif" font-size="18" fill="${bg}" text-anchor="middle" font-weight="bold">Your Name</text>
      <path d="M255 135 Q245 115 260 98 M290 135 Q280 112 295 95 M325 135 Q315 115 330 98" fill="none" stroke="${gold}" stroke-width="4" stroke-linecap="round"/>
    `;
  }

  if (s.includes('bottle') || s.includes('sipper') || s.includes('flask')) {
    return `
      <ellipse cx="300" cy="385" rx="75" ry="14" fill="${bg}" opacity="0.12"/>
      <rect x="268" y="105" width="64" height="36" rx="8" fill="${gold}"/>
      <rect x="255" y="140" width="90" height="24" rx="10" fill="${bg}"/>
      <rect x="242" y="160" width="116" height="215" rx="26" fill="${bg}"/>
      <rect x="260" y="210" width="80" height="110" rx="10" fill="#FFFBF5" opacity="0.18"/>
      <text x="300" y="275" font-family="Georgia, serif" font-size="18" fill="${gold}" text-anchor="middle" font-weight="bold" transform="rotate(-90 300 265)">GIFTORA</text>
    `;
  }

  if (s.includes('led') || s.includes('plaque') || s.includes('moon') || s.includes('lamp')) {
    return `
      <circle cx="300" cy="230" r="115" fill="${gold}" opacity="0.18"/>
      <rect x="215" y="130" width="170" height="190" rx="20" fill="#FFFFFF" stroke="${gold}" stroke-width="4"/>
      <circle cx="300" cy="205" r="46" fill="#FDE68A"/>
      <path d="M240 290 L280 245 L312 275 L340 250 L365 290 Z" fill="${bg}" opacity="0.7"/>
      <rect x="195" y="325" width="210" height="42" rx="10" fill="${bg}"/>
      <rect x="225" y="340" width="150" height="8" rx="4" fill="${gold}"/>
    `;
  }

  if (s.includes('frame') || s.includes('collage')) {
    return `
      <rect x="180" y="125" width="240" height="250" rx="16" fill="${bg}" stroke="${gold}" stroke-width="6"/>
      <rect x="206" y="151" width="188" height="198" rx="8" fill="#FFFBF5"/>
      <circle cx="265" cy="210" r="24" fill="${gold}" opacity="0.7"/>
      <path d="M220 325 L270 255 L315 295 L345 265 L380 325 Z" fill="${bg}" opacity="0.75"/>
    `;
  }

  if (s.includes('cushion')) {
    return `
      <path d="M185 150 Q300 130 415 150 Q435 255 415 360 Q300 380 185 360 Q165 255 185 150 Z" fill="${bg}" stroke="${gold}" stroke-width="6"/>
      <rect x="225" y="190" width="150" height="130" rx="16" fill="#FFFBF5" opacity="0.92"/>
      <circle cx="300" cy="245" r="28" fill="${gold}" opacity="0.4"/>
      <text x="300" y="295" font-family="Georgia, serif" font-size="15" fill="${bg}" text-anchor="middle" font-weight="bold">Custom Print</text>
    `;
  }

  if (s.includes('candle') || s.includes('diffuser') || s.includes('bath')) {
    return `
      <ellipse cx="300" cy="365" rx="95" ry="16" fill="${bg}" opacity="0.12"/>
      <path d="M300 120 Q320 155 300 175 Q280 155 300 120 Z" fill="#F59E0B"/>
      <rect x="297" y="170" width="6" height="18" fill="#4B5563"/>
      <rect x="225" y="188" width="150" height="165" rx="18" fill="${gold}"/>
      <rect x="242" y="228" width="116" height="75" rx="10" fill="#FFFBF5"/>
      <text x="300" y="270" font-family="Georgia, serif" font-size="16" fill="${bg}" text-anchor="middle" font-weight="bold">Aroma</text>
    `;
  }

  if (s.includes('keychain') || s.includes('tag') || s.includes('wallet') || s.includes('holder')) {
    return `
      <circle cx="300" cy="155" r="34" fill="none" stroke="${gold}" stroke-width="10"/>
      <rect x="292" y="185" width="16" height="28" rx="4" fill="${gold}"/>
      <rect x="235" y="210" width="130" height="150" rx="22" fill="${bg}" stroke="${gold}" stroke-width="4"/>
      <rect x="255" y="255" width="90" height="50" rx="8" fill="#FFFBF5" opacity="0.9"/>
      <text x="300" y="286" font-family="Georgia, serif" font-size="16" fill="${bg}" text-anchor="middle" font-weight="bold">INITIALS</text>
    `;
  }

  if (s.includes('nameplate') || s.includes('name-plate') || s.includes('name plate')) {
    return `
      <rect x="145" y="190" width="310" height="135" rx="18" fill="${bg}" stroke="${gold}" stroke-width="6"/>
      <rect x="165" y="210" width="270" height="95" rx="10" fill="none" stroke="${gold}" stroke-width="2" opacity="0.6"/>
      <text x="300" y="266" font-family="Georgia, serif" font-size="24" fill="${gold}" text-anchor="middle" font-weight="bold">THE SHARMAS</text>
    `;
  }

  if (s.includes('diya') || s.includes('urli') || s.includes('diwali') || s.includes('rakhi')) {
    return `
      <path d="M300 135 Q332 185 300 220 Q268 185 300 135 Z" fill="#F59E0B"/>
      <path d="M180 245 Q300 280 420 245 Q390 350 300 350 Q210 350 180 245 Z" fill="${gold}" stroke="${bg}" stroke-width="4"/>
      <ellipse cx="300" cy="245" rx="120" ry="22" fill="${bg}"/>
      <circle cx="245" cy="300" r="8" fill="#FFFBF5" opacity="0.7"/>
      <circle cx="300" cy="312" r="8" fill="#FFFBF5" opacity="0.7"/>
      <circle cx="355" cy="300" r="8" fill="#FFFBF5" opacity="0.7"/>
    `;
  }

  if (s.includes('chocolate') || s.includes('praline') || s.includes('truffle') || s.includes('rocher')) {
    return `
      <rect x="175" y="160" width="250" height="190" rx="20" fill="${bg}" stroke="${gold}" stroke-width="5"/>
      <circle cx="235" cy="220" r="24" fill="#5C2D16" stroke="${gold}" stroke-width="2"/>
      <circle cx="300" cy="220" r="24" fill="#78350F" stroke="${gold}" stroke-width="2"/>
      <circle cx="365" cy="220" r="24" fill="#451A03" stroke="${gold}" stroke-width="2"/>
      <circle cx="235" cy="290" r="24" fill="#78350F" stroke="${gold}" stroke-width="2"/>
      <circle cx="300" cy="290" r="24" fill="#451A03" stroke="${gold}" stroke-width="2"/>
      <circle cx="365" cy="290" r="24" fill="#5C2D16" stroke="${gold}" stroke-width="2"/>
    `;
  }

  if (s.includes('card')) {
    return `
      <rect x="195" y="140" width="210" height="230" rx="14" fill="#FFFFFF" stroke="${gold}" stroke-width="5"/>
      <rect x="215" y="160" width="170" height="190" rx="8" fill="none" stroke="${bg}" stroke-width="2" stroke-dasharray="6 4"/>
      <circle cx="300" cy="230" r="32" fill="${bg}" opacity="0.15"/>
      <text x="300" y="236" font-family="Georgia, serif" font-size="18" fill="${bg}" text-anchor="middle" font-weight="bold">Best Wishes</text>
    `;
  }

  if (s.includes('diary') || s.includes('kit') || s.includes('organizer') || s.includes('coffee') || s.includes('tea')) {
    return `
      <rect x="200" y="140" width="165" height="220" rx="14" fill="${bg}" stroke="${gold}" stroke-width="4"/>
      <rect x="220" y="140" width="14" height="220" fill="${gold}"/>
      <rect x="385" y="165" width="18" height="175" rx="9" fill="${gold}"/>
      <text x="292" y="255" font-family="Georgia, serif" font-size="16" fill="#FFFBF5" text-anchor="middle" font-weight="bold">EXECUTIVE</text>
    `;
  }

  // Default: Luxury Gift Box / Hamper with Ribbon & Bow
  return `
    <ellipse cx="300" cy="368" rx="125" ry="18" fill="${bg}" opacity="0.12"/>
    <rect x="185" y="195" width="230" height="160" rx="16" fill="${bg}"/>
    <rect x="172" y="168" width="256" height="42" rx="12" fill="${bg}" stroke="${gold}" stroke-width="3"/>
    <rect x="282" y="168" width="36" height="187" fill="${gold}"/>
    <rect x="185" y="258" width="230" height="28" fill="${gold}" opacity="0.9"/>
    <path d="M300 168 C255 120, 225 155, 275 168 M300 168 C345 120, 375 155, 325 168" fill="none" stroke="${gold}" stroke-width="10" stroke-linecap="round"/>
  `;
}

function createProductSvg(slug, title, subtitle, paletteKey = 'hampers') {
  const [bg, accent, gold] = PALETTES[paletteKey] || PALETTES.hampers;
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').slice(0, 30);
  const safeSub = subtitle.replace(/&/g, '&amp;').replace(/</g, '&lt;').slice(0, 36);
  const artwork = getProductArtwork(slug, title, bg, gold);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="#FFFBF5"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#g)" rx="24"/>
  <circle cx="300" cy="245" r="155" fill="#FFFFFF" opacity="0.72"/>
  ${artwork}
  <text x="300" y="455" font-family="Georgia, serif" font-size="24" fill="${bg}" text-anchor="middle" font-weight="bold">${safeTitle}</text>
  <text x="300" y="490" font-family="Arial, sans-serif" font-size="15" fill="#6B5B5E" text-anchor="middle">${safeSub}</text>
  <text x="300" y="542" font-family="Georgia, serif" font-size="12" fill="${gold}" text-anchor="middle" letter-spacing="3">GIFTORA ATELIER</text>
</svg>`;
}

function ensurePlaceholderImages(items) {
  fs.mkdirSync(UPLOADS_PRODUCTS, { recursive: true });
  fs.mkdirSync(UPLOADS_HAMPERS, { recursive: true });

  for (const item of items) {
    const folder = item.isHamper || item.isHamperItem ? UPLOADS_HAMPERS : UPLOADS_PRODUCTS;
    const prefix = item.isHamper || item.isHamperItem ? '/uploads/hampers/' : '/uploads/products/';
    const filename = `${item.slug}.svg`;
    const fullPath = path.join(folder, filename);
    const svg = createProductSvg(
      item.slug,
      item.name,
      item.categoryName,
      item.paletteKey
    );
    fs.writeFileSync(fullPath, svg, 'utf8');
    item.generatedImage = `${prefix}${filename}`;
  }
}

module.exports = { ensurePlaceholderImages };
