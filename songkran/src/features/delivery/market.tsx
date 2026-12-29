'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Clock3, Heart, Search, Star, TicketPercent, Plus, Minus } from 'lucide-react';
import { ROUTE } from '@/routes';
import { products, vouchers, matchesProduct, optionFor } from './catalog';
import { PageHeading, Blank } from './ui';
import { useDelivery } from './session';
export function Market({ mode, query = '' }: { mode: 'food' | 'goods' | 'search'; query?: string }) {
  const [category, setCategory] = useState('ทั้งหมด'),
    [sort, setSort] = useState('แนะนำ'),
    [quick, setQuick] = useState(false),
    [budget, setBudget] = useState(false);
  const food = mode === 'food',
    goods = mode === 'goods';
  const cats = food
    ? ['อาหาร', 'ขนมหวาน', 'เครื่องดื่ม']
    : goods
      ? ['สินค้า', 'ของขวัญ']
      : ['อาหาร', 'ขนมหวาน', 'เครื่องดื่ม', 'สินค้า', 'ของขวัญ'];
  const list = products.filter(
    (p) =>
      cats.includes(p.category) &&
      (category === 'ทั้งหมด' || category === p.category) &&
      matchesProduct(p, query) &&
      (!quick || parseInt(p.minutes.split('–')[1]) <= 30) &&
      (!budget || p.price <= 150),
  );
  if (sort === 'ราคาน้อยไปมาก') list.sort((a, b) => a.price - b.price);
  if (sort === 'คะแนนสูงสุด') list.sort((a, b) => Number(b.rating) - Number(a.rating));
  const { favorite, favorites } = useDelivery();
  return (
    <main className="inner-page container">
      <PageHeading title={food ? 'เมนูอาหาร' : goods ? 'สินค้าและของฝาก' : 'ค้นหาอาหารและสินค้า'} />
      {mode === 'search' ? (
        <form action={ROUTE.SEARCH} className="market-search" key={query}>
          <Search />
          <input
            aria-label="คำค้นหา"
            name="q"
            defaultValue={query}
            list="queries"
            placeholder="ลองค้นหา กาแฟเย็น หรือ ของขวัญให้เพื่อน"
          />
          <datalist id="queries">
            {['กาแฟเย็น', 'ของขวัญให้เพื่อน', 'อาหารไม่เผ็ด', 'สบู่'].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </datalist>
          <button className="primary">ค้นหา</button>
        </form>
      ) : (
        <div className={'collection ' + (goods ? 'collection-goods' : 'collection-food')}>
          <div>
            <span>{goods ? 'GIFT MARKET' : 'FOOD MARKET'}</span>
            <h2>{goods ? 'ของฝากที่เลือกด้วยใจ' : 'มื้อโปรดจากร้านใกล้บ้าน'}</h2>
          </div>
        </div>
      )}
      <div className="toolbar">
        <div className="chips">
          {['ทั้งหมด', ...cats].map((c) => (
            <button
              key={c}
              className={'chip ' + (c === category ? 'selected' : '')}
              aria-pressed={c === category}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <select className="chip" aria-label="เรียงสินค้า" value={sort} onChange={(e) => setSort(e.target.value)}>
          {['แนะนำ', 'ราคาน้อยไปมาก', 'คะแนนสูงสุด'].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      <div className="filter-line">
        <label>
          <input type="checkbox" checked={quick} onChange={(e) => setQuick(e.target.checked)} /> ถึงใน 30 นาที
        </label>
        <label>
          <input type="checkbox" checked={budget} onChange={(e) => setBudget(e.target.checked)} /> ไม่เกิน ฿150
        </label>
        <span>{list.length} รายการ</span>
      </div>
      <div className="product-grid">
        {list.map((p) => (
          <article className="store" key={p.key}>
            <div className="cover">
              <Link href={ROUTE.PRODUCT(p.key)}>
                <Image width={600} height={380} src={'/images/' + p.image + '.jpg'} alt={p.name} />
              </Link>
              <button
                className={'fav ' + (favorites.includes(p.key) ? 'saved' : '')}
                onClick={() => favorite(p.key)}
                aria-pressed={favorites.includes(p.key)}
                aria-label={'บันทึก ' + p.name}
              >
                <Heart size={17} />
              </button>
            </div>
            <div className="store-body">
              <small>{p.shop}</small>
              <Link href={ROUTE.PRODUCT(p.key)}>
                <h3>{p.name}</h3>
              </Link>
              <div className="store-bottom">
                <b>฿{p.price}</b>
                <span>
                  <Clock3 size={13} />
                  {p.minutes} นาที
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!list.length && <Blank title="ไม่พบรายการที่ตรงกับตัวกรอง" />}
    </main>
  );
}
export function ProductDetail({ item }: { item: (typeof products)[number] }) {
  const { change, favorites, favorite, soldOut } = useDelivery();
  const [extra, setExtra] = useState(false),
    [qty, setQty] = useState(1),
    [note, setNote] = useState(''),
    [added, setAdded] = useState(false);
  const goods = ['สินค้า', 'ของขวัญ'].includes(item.category);
  const amount = (item.price + (extra ? 20 : 0)) * qty;
  return (
    <main className="inner-page container">
      <PageHeading
        title={item.name}
        back={goods ? ROUTE.GOODS : ROUTE.FOOD}
        parent={goods ? 'สินค้าและของฝาก' : 'เมนูอาหาร'}
      />
      <div className="detail-layout">
        <div>
          <Image
            className="detail-image"
            width={800}
            height={580}
            src={'/images/' + item.image + '.jpg'}
            alt={item.name}
          />
          <div className="panel review">
            <Star size={19} />
            <div>
              <b>{item.rating} · รีวิวจากลูกค้า</b>
              <p>{goods ? '“แพ็กมาดี เปิดกล่องแล้วประทับใจ”' : '“จัดส่งตรงเวลา ได้รับอาหารตอนยังอุ่นอยู่”'}</p>
              <small>มิน · รีวิวตัวอย่าง</small>
            </div>
          </div>
        </div>
        <section className="panel detail-options">
          <div className="stat">
            <Link className="text-link" href={ROUTE.SHOP + '?id=' + item.shopId}>
              {item.shop} ↗
            </Link>
            <button
              className="icon-btn"
              aria-label="บันทึกรายการ"
              aria-pressed={favorites.includes(item.key)}
              onClick={() => favorite(item.key)}
            >
              <Heart size={19} fill={favorites.includes(item.key) ? 'currentColor' : 'none'} />
            </button>
          </div>
          <h2>{item.name}</h2>
          <p className="muted">
            {item.category} · จัดส่งประมาณ {item.minutes} นาที
          </p>
          <h3>เลือกตัวเลือก</h3>
          {[
            [false, 'มาตรฐาน', 0],
            [true, optionFor(item.category), 20],
          ].map(([value, label, price]) => (
            <label className="option-line" key={String(label)}>
              <input
                type="radio"
                name="variant"
                checked={extra === value}
                onChange={() => {
                  setExtra(value === true);
                  setAdded(false);
                }}
              />
              {label}
              <b>{price ? '＋฿20' : '฿' + item.price}</b>
            </label>
          ))}
          <label className="field">
            หมายเหตุถึงร้าน
            <textarea
              value={note}
              maxLength={200}
              onChange={(e) => setNote(e.target.value)}
              placeholder="ระบุรายละเอียดเพิ่มเติม"
            />
          </label>
          <div className="stat">
            <b>จำนวน</b>
            <div className="quantity">
              <button aria-label="ลดจำนวน" disabled={qty < 2} onClick={() => setQty(qty - 1)}>
                <Minus size={15} />
              </button>
              {qty}
              <button aria-label="เพิ่มจำนวน" onClick={() => setQty(qty + 1)}>
                <Plus size={15} />
              </button>
            </div>
          </div>
          <button
            className="primary"
            disabled={soldOut.includes(item.key)}
            onClick={() => {
              const key =
                item.key +
                (extra ? ':extra' : '') +
                (note.trim() ? ':note-' + encodeURIComponent(note.trim()) : '');
              change(key, qty, note.trim());
              setAdded(true);
            }}
          >
            {soldOut.includes(item.key) ? 'สินค้าหมด' : 'เพิ่มลงตะกร้า · ฿' + amount}
          </button>
          {added && (
            <Link className="text-link" href={ROUTE.CHECKOUT}>
              เพิ่มแล้ว · ดูตะกร้า →
            </Link>
          )}
        </section>
      </div>
    </main>
  );
}
export function CouponPage() {
  const { wallet, used, collectCoupon } = useDelivery();
  const [tab, setTab] = useState('ทั้งหมด');
  const state = (id: string) =>
    id === 'winter' ? 'หมดอายุ' : used.includes(id) ? 'ใช้แล้ว' : wallet.includes(id) ? 'เก็บไว้' : 'พร้อมเก็บ';
  const list = vouchers.filter((v) => tab === 'ทั้งหมด' || tab === state(v.id));
  return (
    <main className="inner-page container">
      <PageHeading title="กระเป๋าคูปอง" />
      <div className="chips tab-line">
        {['ทั้งหมด', 'เก็บไว้', 'ใช้แล้ว', 'หมดอายุ'].map((t) => (
          <button key={t} className={'chip ' + (tab === t ? 'selected' : '')} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="voucher-grid">
        {list.map((v) => (
          <article className="voucher-card" key={v.id}>
            <div className="voucher-face">
              <TicketPercent size={27} />
              <strong>฿{v.value}</strong>
              <span>{v.label}</span>
            </div>
            <div className="voucher-body">
              <span className="pill">{state(v.id)}</span>
              <h2>{v.title}</h2>
              <p>{v.description}</p>
              {state(v.id) === 'พร้อมเก็บ' ? (
                <button className="text-link" onClick={() => collectCoupon(v.id)}>
                  เก็บคูปอง <Plus size={15} />
                </button>
              ) : state(v.id) === 'เก็บไว้' ? (
                <Link href={ROUTE.CHECKOUT} className="text-link">
                  ใช้ที่ตะกร้า <ArrowRight size={15} />
                </Link>
              ) : null}
            </div>
          </article>
        ))}
      </div>
      {!list.length && <Blank title="ยังไม่มีคูปองในหมวดนี้" />}
    </main>
  );
}
