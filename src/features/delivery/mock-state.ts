import { friends, locations, products } from './catalog';
export type OrderLine = {
  key: string;
  name: string;
  qty: number;
  price: number;
  image: string;
  shop: string;
  note: string;
};
export type Order = {
  id: string;
  recipient: string;
  address: string;
  message: string;
  total: number;
  count: number;
  payment: string;
  slot: string;
  step: number;
  times: string[];
  items: OrderLine[];
  discount: number;
  cancelled: boolean;
  problem: string;
  ticket?: { reason: string; state: string };
  share?: { token: string; edit: string };
};
export type Notice = {
  id: string;
  orderId: string;
  text: string;
  time: string;
  read: boolean;
  audience: 'sender' | 'recipient';
};
export type Chat = { who: string; text: string; mine: boolean; at: string };
export type Session = {
  soldOut: string[];
  basket: Record<string, number>;
  notes: Record<string, string>;
  favorites: string[];
  location: string;
  addresses: string[];
  name: string;
  contacts: string[];
  requests: string[];
  orders: Order[];
  wallet: string[];
  used: string[];
  selected: string;
  notices: Notice[];
  chats: Chat[];
  notify: boolean;
};
const starterItem = products[0];
const recent = new Date();
recent.setHours(11, 30, 0, 0);
const timestamp = (minutes: number) => new Date(recent.getTime() + minutes * 60000).toISOString();
const sample: Order = {
  id: 'SK-1042',
  recipient: 'มิน',
  message: 'มื้อเที่ยงนี้ฝากด้วยนะ',
  address: friends[0].address,
  total: 140,
  count: 1,
  payment: 'กระเป๋าเงินจำลอง',
  slot: 'ส่งทันที',
  step: 2,
  times: [timestamp(0), timestamp(4), timestamp(12)],
  items: [
    {
      key: starterItem.key,
      name: starterItem.name,
      qty: 1,
      price: 115,
      image: 'noodles',
      shop: starterItem.shop,
      note: '',
    },
  ],
  discount: 0,
  cancelled: false,
  problem: '',
};
export const initial: Session = {
  soldOut: [],
  basket: {},
  notes: {},
  favorites: [],
  location: locations[0],
  addresses: ['บ้าน · ซอยอารีย์ 1 กรุงเทพฯ', 'ที่ทำงาน · ถนนพหลโยธิน กรุงเทพฯ'],
  name: 'คุณอารีย์',
  contacts: friends.map((f) => f.name),
  requests: ['พลอย'],
  orders: [
    sample,
    {
      ...sample,
      id: 'SK-1041',
      step: 3,
      times: [-1440, -1436, -1428, -1411].map(timestamp),
      recipient: 'ตัวฉัน',
      address: 'บ้าน · ซอยอารีย์ 1 กรุงเทพฯ',
      message: '',
    },
  ],
  wallet: [],
  used: ['welcome'],
  selected: '',
  notices: [
    {
      id: 'seed-rider',
      orderId: sample.id,
      text: 'ไรเดอร์กำลังนำอาหารไปส่งให้มิน',
      time: timestamp(12),
      read: false,
      audience: 'sender',
    },
    {
      id: 'seed-gift',
      orderId: sample.id,
      text: 'มีของฝากจากคุณอารีย์กำลังเดินทางมาถึง',
      time: timestamp(12),
      read: false,
      audience: 'recipient',
    },
  ],
  chats: [
    { who: 'มิน', text: 'ขอบคุณสำหรับมื้อเที่ยงนะ!', mine: false, at: timestamp(13) },
    { who: 'ต้น', text: 'วันนี้อยู่ที่ออฟฟิศนะ', mine: false, at: timestamp(1) },
  ],
  notify: true,
};
export const displayTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bangkok' });
export function parseSession(raw: string | null): Session {
  try {
    return { ...initial, ...JSON.parse(raw || '{}') };
  } catch {
    return initial;
  }
}
export function basketLines(s: Session): OrderLine[] {
  return Object.entries(s.basket).flatMap(([key, qty]) => {
    const [id, variant] = key.split(':');
    const item = products.find((p) => p.key === id);
    if (!item || qty < 1) return [];
    return [
      {
        key,
        qty,
        name: item.name + (variant === 'extra' ? ' (พิเศษ)' : ''),
        price: item.price + (variant === 'extra' ? 20 : 0),
        image: item.image,
        shop: item.shop,
        note: s.notes[key] ?? '',
      },
    ];
  });
}
export function notifyOrder(s: Session, o: Order, text: string, time: string): Session {
  if (!s.notify) return s;
  const audience: Notice['audience'][] = o.recipient === 'ตัวฉัน' ? ['sender'] : ['sender', 'recipient'];
  const fresh = audience.map((a) => ({
    id: crypto.randomUUID(),
    orderId: o.id,
    text,
    time,
    read: false,
    audience: a,
  }));
  return { ...s, notices: [...fresh, ...s.notices] };
}
