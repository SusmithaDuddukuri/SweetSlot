export type Design = 'simple' | 'topper' | 'fondant' | 'sculpted';
export type DeliveryType = 'Pickup' | 'Home Delivery' | 'Courier';

export interface QuoteInput {
  weightKg: number;
  tiers: number;
  design: Design;
  eggless: boolean;
  sugarFree: boolean;
  rush: boolean;
  delivery: DeliveryType;
  pricePerKg: number;
}

export interface QuoteLine {
  label: string;
  amount: number;
}

export const DESIGN_PRICE: Record<Design, number> = { simple: 0, topper: 450, fondant: 1400, sculpted: 3500 };
export const DESIGN_LABEL: Record<Design, string> = { simple: 'Simple finish', topper: 'Custom topper', fondant: 'Fondant artwork', sculpted: 'Sculpted 3D cake' };
export const DELIVERY_FEE: Record<DeliveryType, number> = { Pickup: 0, 'Home Delivery': 150, Courier: 350 };

/** Returns itemised price lines plus GST (5%) and the grand total, all rounded to whole rupees. */
export function buildQuote(q: QuoteInput): { lines: QuoteLine[]; gst: number; total: number } {
  const weight = Math.max(0.5, q.weightKg);
  const base = weight * q.pricePerKg;
  const lines: QuoteLine[] = [{ label: `Cake base (${weight} kg × ₹${q.pricePerKg}/kg)`, amount: base }];
  if (q.tiers > 1) lines.push({ label: `Extra tiers (${q.tiers - 1} × 18%)`, amount: base * 0.18 * (q.tiers - 1) });
  if (DESIGN_PRICE[q.design] > 0) lines.push({ label: DESIGN_LABEL[q.design], amount: DESIGN_PRICE[q.design] });
  if (q.eggless) lines.push({ label: 'Eggless recipe (8%)', amount: base * 0.08 });
  if (q.sugarFree) lines.push({ label: 'Sugar-free recipe (12%)', amount: base * 0.12 });
  if (q.rush) lines.push({ label: 'Rush order, under 24 hours (25%)', amount: base * 0.25 });
  if (DELIVERY_FEE[q.delivery] > 0) lines.push({ label: `${q.delivery} fee`, amount: DELIVERY_FEE[q.delivery] });
  const rounded = lines.map((l) => ({ ...l, amount: Math.round(l.amount) }));
  const subtotal = rounded.reduce((a, l) => a + l.amount, 0);
  const gst = Math.round(subtotal * 0.05);
  return { lines: rounded, gst, total: subtotal + gst };
}
