'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Clock3,
  Star,
  Bike,
  Minus,
  Plus,
  Gift,
  UserRound,
  ReceiptText,
} from 'lucide-react';
import { ROUTE } from '@/routes';
import { directory, shops, itemKey, vouchers } from './catalog';
import { useDelivery } from './session';

function Back({ href = ROUTE.HOME, label = 'สำรวจร้านค้า' }: { href?: string; label?: string }) {
  return (
    <Link href={href} className="back">
      <ArrowLeft size={16} />
      {label}
    </Link>
  );
}
function Quantity({ qty, change, name }: { qty: number; change: (amount: number) => void; name: string }) {
  return (
    <div className="quantity">
      <button type="button" aria-label={'ลด ' + name} disabled={qty === 0} onClick={() => change(-1)}>
        <Minus size={15} />
      </button>
      <b aria-live="polite">{qty}</b>
      <button type="button" aria-label={'เพิ่ม ' + name} onClick={() => change(1)}>
        <Plus size={15} />
      </button>
    </div>
  );
}
export function ShopPage({ shop }: { shop: (typeof shops)[number] }) {
  const { basket, change, count, subtotal, soldOut } = useDelivery();
  return (
    <main className="inner-page container">
      <Back />
      <div className="shop-banner">
        <Image width={800} height={450} src={'/images/' + shop.image + '.jpg'} alt={shop.items[0].name} />
        <div>
          <span className="pill">{shop.category}</span>
          <h1>{shop.name}</h1>
          <p>{shop.description}</p>
          <div className="metrics">
            <span>
              <Star size={16} />
              {shop.rating}
            </span>
            <span>
              <Clock3 size={16} />
              {shop.minutes} นาที
            </span>
            <span>
              <Bike size={17} />
              ค่าส่ง ฿25
            </span>
          </div>
        </div>
      </div>
      <div className="two-col">
        <section className="panel">
          <h2>รายการสินค้า</h2>
          {shop.items.map((p, i) => {
            const key = itemKey(shop.id, i);
            return (
              <div className="product-row" key={key}>
                <div>
                  <Link href={ROUTE.PRODUCT(key)}>
                    <h3>{p.name} ↗</h3>
                  </Link>
                  <strong>฿{p.price}</strong>
                </div>
                {soldOut.includes(key) ? (
                  <span className="pill">สินค้าหมด</span>
                ) : (
                  <Quantity qty={basket[key] ?? 0} name={p.name} change={(n) => change(key, n)} />
                )}
              </div>
            );
          })}
        </section>
        <aside className="panel summary">
          <ShoppingBag />
          <h2>ตะกร้าของคุณ</h2>
          <div className="stat">
            <span>{count} รายการ</span>
            <b>฿{subtotal}</b>
          </div>
          <Link className="primary" href={ROUTE.CHECKOUT}>
            ดูตะกร้าและเลือกผู้รับ <ArrowRight size={16} />
          </Link>
        </aside>
      </div>
    </main>
  );
}
export function CheckoutPage() {
  const {
    lines,
    count,
    change,
    subtotal,
    location,
    addresses,
    contacts,
    placeOrder,
    ready,
    soldOut,
    wallet,
    used,
    discount,
    selected,
    collectCoupon,
    update,
  } = useDelivery();
  const router = useRouter();
  const fee = 25;
  const friends = directory.filter((f) => contacts.includes(f.name));
  const [payment, setPayment] = useState('กระเป๋าเงินจำลอง'),
    [slot, setSlot] = useState('ส่งทันที');
  const [payError, setPayError] = useState(false);
  const [gift, setGift] = useState(false);
  const [friend, setFriend] = useState(friends[0]);
  const [ownAddress, setOwnAddress] = useState<string | null>(null);
  const [giftAddress, setGiftAddress] = useState(friends[0].address);
  const [message, setMessage] = useState('');
  const address = gift ? giftAddress : (ownAddress ?? addresses[0] ?? location);
  return (
    <main className="inner-page container">
      <Back />
      <h1>ตะกร้าและผู้รับ</h1>
      {!ready ? (
        <p>กำลังโหลดตะกร้า…</p>
      ) : !count ? (
        <div className="empty">
          <ShoppingBag />
          <h2>ตะกร้าของคุณยังว่างอยู่</h2>
          <Link className="primary" href={ROUTE.HOME}>
            เลือกร้านค้า <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <form
          className="two-col"
          onSubmit={(e) => {
            e.preventDefault();
            if (!address.trim()) return;
            if (payment === 'ทดลองชำระไม่สำเร็จ') {
              setPayError(true);
              return;
            }
            const id = placeOrder({
              payment,
              slot,
              recipient: gift ? friend.name : 'ตัวฉัน',
              address: address.trim(),
              message: gift ? message.trim() : '',
            });
            if (id) router.push(ROUTE.ORDER(id));
          }}
        >
          <div className="stack">
            <section className="panel">
              <h2>รายการในตะกร้า</h2>
              {lines.map((p) => (
                <div className="product-row" key={p.key}>
                  <Image
                    width={70}
                    height={70}
                    className="thumb"
                    src={'/images/' + p.image + '.jpg'}
                    alt=""
                  />
                  <div className="grow">
                    <small>{p.shop}</small>
                    <h3>{p.name}</h3>
                    <strong>฿{p.price * p.qty}</strong>
                    {soldOut.includes(p.key.split(':')[0]) && <b>สินค้าหมด</b>}
                    {p.note && <p className="muted">{p.note}</p>}
                  </div>
                  <Quantity name={p.name} qty={p.qty} change={(n) => change(p.key, n)} />
                </div>
              ))}
            </section>
            <section className="panel">
              <h2>ส่งให้ใคร?</h2>
              <div className="toggle">
                {(
                  [
                    [false, UserRound, 'ส่งให้ตัวเอง'],
                    [true, Gift, 'ส่งให้เพื่อน'],
                  ] as const
                ).map(([value, Icon, text]) => {
                  return (
                    <button
                      type="button"
                      aria-pressed={gift === value}
                      key={text}
                      className={gift === value ? 'chosen' : ''}
                      onClick={() => setGift(value)}
                    >
                      <Icon size={18} />
                      {text}
                    </button>
                  );
                })}
              </div>
              {gift && (
                <label className="field">
                  เลือกเพื่อน
                  <select
                    value={friend.name}
                    onChange={(e) => {
                      const selected = friends.find((f) => f.name === e.target.value)!;
                      setFriend(selected);
                      setGiftAddress(selected.address);
                    }}
                  >
                    {friends.map((f) => (
                      <option key={f.name}>{f.name}</option>
                    ))}
                  </select>
                </label>
              )}
              {!gift && addresses.length > 0 && (
                <label className="field">
                  ที่อยู่ที่บันทึกไว้
                  <select
                    value={addresses.includes(address) ? address : ''}
                    onChange={(e) => setOwnAddress(e.target.value)}
                  >
                    <option value="">ระบุที่อยู่อื่น</option>
                    {addresses.map((a, i) => (
                      <option key={i}>{a}</option>
                    ))}
                  </select>
                </label>
              )}
              <label className="field">
                ที่อยู่จัดส่ง
                <input
                  required
                  pattern=".*\S.*"
                  value={address}
                  onChange={(e) => (gift ? setGiftAddress : setOwnAddress)(e.target.value)}
                />
              </label>
              {gift && (
                <label className="field">
                  ข้อความถึงผู้รับ (ถ้ามี)
                  <textarea
                    placeholder="เขียนข้อความแนบของขวัญ"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={300}
                  />
                </label>
              )}
            </section>
            <section className="panel">
              <h2>การส่งและชำระเงิน</h2>
              <label className="field">
                เวลาจัดส่ง
                <select value={slot} onChange={(e) => setSlot(e.target.value)}>
                  {['ส่งทันที', 'พรุ่งนี้ 09:00–10:00', 'พรุ่งนี้ 12:00–13:00', 'พรุ่งนี้ 17:00–18:00'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                วิธีชำระเงิน
                <select
                  value={payment}
                  onChange={(e) => {
                    setPayment(e.target.value);
                    setPayError(false);
                  }}
                >
                  {['กระเป๋าเงินจำลอง', 'จ่ายปลายทางจำลอง', 'ทดลองชำระไม่สำเร็จ'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            </section>
          </div>
          <aside className="panel summary">
            <ReceiptText />
            <h2>สรุปคำสั่งซื้อ</h2>
            <div className="stat">
              <span>ค่าสินค้า ({count} รายการ)</span>
              <b>฿{subtotal}</b>
            </div>
            <div className="stat">
              <span>ค่าจัดส่ง</span>
              <b>฿{fee}</b>
            </div>
            <label className="field">
              คูปองส่วนลด
              <select value={selected} onChange={(e) => update((s) => ({ ...s, selected: e.target.value }))}>
                <option value="">ไม่ใช้คูปอง</option>
                {vouchers
                  .filter((v) => wallet.includes(v.id))
                  .map((v) => (
                    <option key={v.id} value={v.id} disabled={subtotal < v.min}>
                      {v.title} · ขั้นต่ำ ฿{v.min}
                    </option>
                  ))}
              </select>
            </label>
            {!wallet.includes('ship') && !used.includes('ship') && (
              <button type="button" className="coupon" onClick={() => collectCoupon('ship')}>
                ใช้คูปองส่งฟรี ฿25
              </button>
            )}
            {selected && !discount && <p className="muted">ยอดสินค้ายังไม่ถึงขั้นต่ำของคูปอง</p>}
            {discount > 0 && (
              <div className="stat">
                <span>ส่วนลด</span>
                <b>−฿{discount}</b>
              </div>
            )}
            <div className="stat total">
              <span>ยอดรวม</span>
              <b>฿{subtotal + fee - discount}</b>
            </div>
            {payError && (
              <p role="alert" className="payment-error">
                ชำระไม่สำเร็จ กรุณาเลือกวิธีชำระเงินอื่นแล้วลองอีกครั้ง
              </p>
            )}
            {lines.some((l) => soldOut.includes(l.key.split(':')[0])) && (
              <p role="alert">กรุณานำสินค้าที่หมดออกจากตะกร้า</p>
            )}
            <button className="primary" disabled={lines.some((l) => soldOut.includes(l.key.split(':')[0]))}>
              ยืนยันออเดอร์จำลอง <ArrowRight size={16} />
            </button>
          </aside>
        </form>
      )}
    </main>
  );
}
