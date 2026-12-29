'use client';
import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { API_ROUTES } from '@/routes';
import { stages, vouchers } from './catalog';
import { initial, parseSession, basketLines, notifyOrder, type Order, type Session } from './mock-state';
const storageKey = 'songkran-market-v2';
let fallback = '';
function subscribe(callback: () => void) {
  window.addEventListener(storageKey, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(storageKey, callback);
    window.removeEventListener('storage', callback);
  };
}
function read() {
  try {
    const stored = localStorage.getItem(storageKey);
    if (stored !== null) return stored;
    if (fallback) return fallback;
    const legacy = JSON.parse(sessionStorage.getItem('songkran-mockup-v1') || 'null');
    if (legacy) {
      const migrated = {
        ...initial,
        basket: legacy.basket ?? {},
        favorites: legacy.favorites ?? [],
        location: legacy.location ?? initial.location,
        wallet: legacy.coupon ? ['ship'] : [],
        selected: legacy.coupon ? 'ship' : '',
      };
      if (legacy.order)
        migrated.orders = [
          {
            ...initial.orders[0],
            ...legacy.order,
            id: 'SK-1043',
            items: [],
            step: legacy.step ?? 0,
            times: Array.from({ length: (legacy.step ?? 0) + 1 }, () => new Date().toISOString()),
          },
          ...initial.orders,
        ];
      return (fallback = JSON.stringify(migrated));
    }
    return '';
  } catch {
    return fallback;
  }
}
function update(change: (s: Session) => Session) {
  fallback = JSON.stringify(change(parseSession(read())));
  try {
    localStorage.setItem(storageKey, fallback);
  } catch {}
  window.dispatchEvent(new Event(storageKey));
}
function totals(s: Session) {
  const lines = basketLines(s);
  const count = lines.reduce((sum, p) => sum + p.qty, 0),
    subtotal = lines.reduce((sum, p) => sum + p.qty * p.price, 0);
  const voucher = vouchers.find((v) => v.id === s.selected && s.wallet.includes(v.id) && subtotal >= v.min);
  return { lines, count, subtotal, voucher, discount: voucher?.value ?? 0 };
}
function useStateModel() {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const s = useMemo(() => parseSession(raw), [raw]);
  const { lines, count, subtotal, voucher, discount } = totals(s);
  function change(key: string, n: number, note?: string) {
    update((v) => ({
      ...v,
      basket: { ...v.basket, [key]: Math.max(0, (v.basket[key] ?? 0) + n) },
      notes: note === undefined ? v.notes : { ...v.notes, [key]: note },
    }));
  }
  function markNoticeRead(id: string) {
    update((s) => ({ ...s, notices: s.notices.map((n) => (n.id === id ? { ...n, read: true } : n)) }));
  }
  function favorite(id: string) {
    update((v) => ({
      ...v,
      favorites: v.favorites.includes(id) ? v.favorites.filter((f) => f !== id) : [...v.favorites, id],
    }));
  }
  function collectCoupon(id = 'ship') {
    update((v) =>
      v.used.includes(id) || id === 'winter'
        ? v
        : { ...v, wallet: [...new Set([...v.wallet, id])], selected: id },
    );
  }
  function placeOrder(info: Pick<Order, 'recipient' | 'address' | 'message' | 'payment' | 'slot'>) {
    const id = 'SK-' + crypto.randomUUID().slice(0, 8).toUpperCase();
    const now = new Date().toISOString();
    let placed = false;
    update((v) => {
      const { lines, count, subtotal, discount, voucher } = totals(v);
      if (!count || lines.some((l) => v.soldOut.includes(l.key.split(':')[0]))) return v;
      placed = true;
      const order: Order = {
        ...info,
        id,
        total: subtotal + 25 - discount,
        count,
        step: 0,
        times: [now],
        items: lines,
        discount,
        cancelled: false,
        problem: '',
      };
      const used = voucher?.id;
      return notifyOrder(
        {
          ...v,
          basket: {},
          notes: {},
          orders: [order, ...v.orders],
          selected: '',
          wallet: v.wallet.filter((w) => w !== used),
          used: used ? [...v.used, used] : v.used,
        },
        order,
        'ร้านค้ารับออเดอร์แล้ว',
        now,
      );
    });
    return placed ? id : null;
  }
  function setOrder(id: string, patch: Partial<Order>, event?: string) {
    const oldOrder = s.orders.find((o) => o.id === id);
    if (oldOrder?.share && ('step' in patch || 'cancelled' in patch || 'problem' in patch)) {
      const changed = { ...oldOrder, ...patch };
      void fetch(API_ROUTES.DEMO_SHARES, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...oldOrder.share,
          step: changed.step,
          cancelled: changed.cancelled,
          delayed: !!changed.problem,
        }),
      }).catch(() => {});
    }
    update((v) => {
      const old = v.orders.find((o) => o.id === id);
      if (!old) return v;
      const order = { ...old, ...patch };
      const next = { ...v, orders: v.orders.map((o) => (o.id === id ? order : o)) };
      return event ? notifyOrder(next, order, event, new Date().toISOString()) : next;
    });
  }
  function advance(o: Order) {
    if (o.cancelled || o.step >= 3) return;
    const step = o.step + 1;
    setOrder(o.id, { step, problem: '', times: [...o.times, new Date().toISOString()] }, stages[step]);
  }
  return {
    ...s,
    ready: raw !== null,
    lines,
    count,
    subtotal,
    discount,
    voucher,
    change,
    favorite,
    markNoticeRead,
    collectCoupon,
    placeOrder,
    setOrder,
    advance,
    update,
    setLocation: (location: string) => update((v) => ({ ...v, location })),
  };
}
const Context = createContext<ReturnType<typeof useStateModel> | null>(null);
export function DeliveryProvider({ children }: { children: ReactNode }) {
  const value = useStateModel();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useDelivery() {
  const state = useContext(Context);
  if (!state) throw new Error('DeliveryProvider is required');
  return state;
}
