import { getRepository } from '../core/repository';
import { haversineKm, num, str } from '../core/rowutil';
import type { Row } from '../core/types';
import type { CartLine } from './cart';
import { CITIES, type City } from './cities';

export interface Coupon {
  code: string;
  label: string;
  kind: 'percent' | 'flat' | 'freeship';
  value: number;
  minOrder: number;
}

const BUILTIN: Coupon[] = [
  { code: 'SWEET10', label: '10% off your order', kind: 'percent', value: 10, minOrder: 0 },
  { code: 'FREESHIP', label: 'Free delivery', kind: 'freeship', value: 0, minOrder: 0 },
];

export async function findCoupon(raw: string): Promise<Coupon | null> {
  const code = raw.trim().toUpperCase();
  if (!code) return null;
  const b = BUILTIN.find((c) => c.code === code);
  if (b) return b;
  try {
    const repo = await getRepository('coupons');
    const row = repo.rows.find((r) => str(r.code).toUpperCase() === code && str(r.status) === 'Active');
    if (!row) return null;
    const type = str(row.type);
    const value = num(row.value) ?? 0;
    const minOrder = num(row.minOrder) ?? 0;
    if (type === 'Percent') return { code, label: `${Math.min(value, 50)}% off`, kind: 'percent', value: Math.min(value, 50), minOrder };
    if (type === 'Flat') return { code, label: `₹${value} off`, kind: 'flat', value, minOrder };
    if (type === 'Free Delivery') return { code, label: 'Free delivery', kind: 'freeship', value: 0, minOrder };
    return null;
  } catch {
    return null;
  }
}

export interface Totals {
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
  couponError: string | null;
}

export function computeTotals(subtotal: number, mode: 'Pickup' | 'Home Delivery', coupon: Coupon | null): Totals {
  let discount = 0;
  let couponError: string | null = null;
  let delivery = mode === 'Pickup' ? 0 : subtotal >= 999 || subtotal === 0 ? 0 : 99;
  if (coupon) {
    if (subtotal < coupon.minOrder) {
      couponError = `${coupon.code} needs a minimum order of ₹${coupon.minOrder}.`;
    } else if (coupon.kind === 'percent') discount = Math.round((subtotal * coupon.value) / 100);
    else if (coupon.kind === 'flat') discount = Math.min(subtotal, coupon.value);
    else if (coupon.kind === 'freeship') delivery = 0;
  }
  return { subtotal, discount, delivery, total: Math.max(0, subtotal - discount + delivery), couponError };
}

export function nearestCity(lat: number, lng: number): City {
  return CITIES.reduce((best, c) => (haversineKm(lat, lng, c.lat, c.lng) < haversineKm(lat, lng, best.lat, best.lng) ? c : best), CITIES[0]);
}

export interface PlaceInput {
  customerId: string | null;
  lines: CartLine[];
  totals: Totals;
  mode: 'Pickup' | 'Home Delivery';
  city: City;
  address: string;
  deliveryDate: string;
  slot: string;
  occasion: string;
  giftWrap: boolean;
  messageOnCake: string;
  payment: 'UPI' | 'Card' | 'Cash';
  couponCode: string | null;
}

const linesKey = (orderId: string) => `sweetslot:v1:lines:${orderId}`;

export function savedLines(orderId: string): CartLine[] {
  try {
    return JSON.parse(localStorage.getItem(linesKey(orderId)) ?? '[]') as CartLine[];
  } catch {
    return [];
  }
}

export async function placeOrder(i: PlaceInput): Promise<Row> {
  const orders = await getRepository('orders');
  const stores = await getRepository('stores');
  const open = stores.rows.filter((s) => ['Open', 'Temporarily Closed'].includes(str(s.status)) && num(s.lat) !== null);
  let storeId: string | null = null;
  let best = Infinity;
  for (const s of open) {
    const d = haversineKm(i.city.lat, i.city.lng, num(s.lat) ?? 0, num(s.lng) ?? 0);
    if (d < best) {
      best = d;
      storeId = s.id;
    }
  }
  const ref = `ORD-${Date.now().toString(36).toUpperCase()}`;
  const today = new Date().toISOString().slice(0, 10);
  const paid = i.payment !== 'Cash';
  const summary = i.lines.map((l) => `${l.qty} x ${l.name} (${l.option})`).join('; ');
  const order = orders.create({
    reference: ref,
    customer: i.customerId,
    store: storeId,
    status: 'Placed',
    orderDate: today,
    deliveryDate: i.deliveryDate,
    deliveryType: i.mode,
    occasion: i.occasion,
    items: Math.min(12, Math.max(1, i.lines.reduce((a, l) => a + l.qty, 0))),
    total: i.totals.total,
    advancePaid: paid ? i.totals.total : 0,
    paymentStatus: paid ? 'Paid' : 'Unpaid',
    slot: i.slot,
    giftWrap: i.giftWrap,
    messageOnCake: i.messageOnCake,
    state: i.city.state,
    district: i.city.district,
    lat: i.city.lat,
    lng: i.city.lng,
    notes: `${summary}. ${i.mode === 'Pickup' ? 'Store pickup' : `Deliver to: ${i.address}, ${i.city.name}`}.${i.couponCode ? ` Coupon ${i.couponCode}.` : ''}`,
  });
  try {
    localStorage.setItem(linesKey(order.id), JSON.stringify(i.lines));
  } catch {
    /* ignore */
  }
  try {
    const pay = await getRepository('payments');
    pay.create({
      reference: `PAY-${ref.slice(4)}`,
      order: order.id,
      customer: i.customerId,
      amount: Math.max(100, i.totals.total),
      status: paid ? 'Success' : 'Pending',
      method: i.payment === 'Cash' ? 'Pay on Delivery' : i.payment,
    });
  } catch {
    /* payment record is best effort */
  }
  if (i.customerId) {
    try {
      const cust = await getRepository('customers');
      const c = cust.rows.find((r) => r.id === i.customerId);
      if (c) cust.update(c.id, { ordersCount: Math.min(120, (num(c.ordersCount) ?? 0) + 1), lifetimeValue: Math.min(400000, (num(c.lifetimeValue) ?? 0) + i.totals.total) });
    } catch {
      /* ignore */
    }
  }
  return order;
}

export const STATUS_FLOW = ['Placed', 'Confirmed', 'Baking', 'Ready', 'Out for Delivery', 'Delivered'];

export function statusTone(s: string): string {
  if (s === 'Delivered') return 'ok';
  if (s === 'Cancelled') return 'bad';
  if (s === 'Placed' || s === 'Confirmed') return 'info';
  return 'warn';
}
