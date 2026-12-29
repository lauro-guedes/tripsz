/**
 * Cores, escalas e fontes do Vou de Arquibancada — um lugar só pra todas as telas e componentes.
 * Pra mudar uma cor do app inteiro, é só mudar aqui. Os nomes entre parênteses são os do design system.
 */
// Marca (logo): verde-limão + verde-floresta. O limão é para fundos e destaques; NUNCA é cor de texto sobre branco (use GREEN).
export const BRAND_LIME = "#53E750"; // brand/lime
export const BRAND_DARK = "#0B3D2E"; // brand/dark
export const BRAND_LIME_SOFT = "#eafbe8"; // brand/lime-soft

export const PALETTE_GREEN = { 50: "#eafbe8", 100: "#d2f7cf", 200: "#adf2a9", 300: "#85ec81", 400: "#6ae966", 500: "#53e750", 600: "#2bb43a", 700: "#168026", 800: "#0f5c22", 900: "#0b3d2e" };

export const GREEN = "#168026"; // texto, borda e número sobre claro; como fundo, pede texto BRANCO (green/dark)
export const GREEN_DARK = GREEN;
export const GREEN_BUTTON = BRAND_LIME; // botão primário: fundo limão + texto BRAND_DARK ou TEXT
export const GREEN_BUTTON2 = "#2bb43a"; // green/base: pede texto escuro
export const GREEN_BG = "rgba(83,231,80,0.12)"; // sobre branco equivale a GREEN_SOFT
export const GREEN_SOFT = "#eafbe8"; // green/soft
export const GREEN_SOFT_BORDER = "#d2f7cf"; // green/soft-border
export const GREEN_SHADOW = "rgba(11,61,46,0.08)"; // sombra leve dos cartões de destaque
export const SLATE = "#94a3b8"; // cinza das barras do time visitante
export const GOLD = "#946800"; // gold/base (texto)
export const GOLD_BG = "#fff9e6";
export const GOLD_BORDER = "#ffd700";
export const GOLD_SEAL = "#F5C233"; // gold/seal (medalhas e selos)
export const FEEDBACK_ERROR = "#e11d48";
export const FEEDBACK_ERROR_TEXT = "#dc2626";
export const BG = "#f8fafc";
export const BG_ALT = "#f1f5f9";
export const BORDER = "#e2e8f0";
export const TEXT = "#0f172a";
export const BODY = "#334155";
export const MUTED = "#606F85"; // passa AA também sobre GREEN_SOFT

// Fundos e linhas da landing (família do verde-floresta).
export const SAGE = "#f4f7f2";
export const SAGE_BORDER = "#dfe6dc";
export const SAGE_LINE = "#cfd8cb";
export const STAR_GOLD = "#f5b82e";
export const STAMP_RED = "#c0392b"; // tinta do carimbo

export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, "2xl": 32 };
export const RADIUS = { sm: 4, md: 8, lg: 12, xl: 16, full: 999 };

// Inter: interface, títulos e marketing. JetBrains Mono: tags, datas e números pequenos (caixa-alta). Lora: texto editorial longo.
// Teko Bold: só títulos grandes, números grandes e nomes de nível. Texto, botão e rótulo continuam em Inter.
export const FONT_TITLE = "'Teko', 'Inter', sans-serif";
export const FONT_DISPLAY = "'Inter', sans-serif";
export const FONT_BODY = "'Lora', serif";
export const FONT_MONO = "'JetBrains Mono', 'Courier New', monospace";
