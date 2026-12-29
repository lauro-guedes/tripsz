/**
 * Preços do Passaporte de Estádios: fonte única do que aparece na tela, do que o site cobra
 * (Mercado Pago: cartão e Pix) e das contas do painel administrativo.
 * No app, quem define e cobra é a App Store / Google Play: ao mudar aqui, mude lá também.
 */
export const PLAN_AMOUNTS = { monthly: 9.9, annual: 89.9 };

const brl = (value) => `R$ ${value.toFixed(2).replace(".", ",")}`;
const YEAR_OF_MONTHLY = PLAN_AMOUNTS.monthly * 12;
const SAVING = YEAR_OF_MONTHLY - PLAN_AMOUNTS.annual;

export const PLAN_PRICES = { monthly: brl(PLAN_AMOUNTS.monthly), annual: brl(PLAN_AMOUNTS.annual) };
export const PLAN_PRICE_LABELS = { monthly: `${PLAN_PRICES.monthly}/mês`, annual: `${PLAN_PRICES.annual}/ano` };
export const YEAR_OF_MONTHLY_PRICE = brl(YEAR_OF_MONTHLY);
export const ANNUAL_SAVING_PRICE = brl(SAVING);
export const ANNUAL_SAVING_PERCENT = Math.round((SAVING / YEAR_OF_MONTHLY) * 100);

/** Assinaturas antigas sem plano gravado contam como mensais. */
export const planAmount = (plan) => (plan === "annual" ? PLAN_AMOUNTS.annual : PLAN_AMOUNTS.monthly);
export const planPriceLabel = (plan) => (plan === "annual" ? PLAN_PRICE_LABELS.annual : PLAN_PRICE_LABELS.monthly);
/** Quanto a assinatura rende por mês (o anual dividido por 12). */
export const planMonthlyAmount = (plan) => (plan === "annual" ? PLAN_AMOUNTS.annual / 12 : PLAN_AMOUNTS.monthly);
