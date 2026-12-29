'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUpRight,
  Search,
  TicketPercent,
  ShoppingBasket,
  Grid2X2,
  Utensils,
  CakeSlice,
  CupSoda,
  Gift,
  Heart,
  Star,
  Clock3,
  Bike,
  Flower2,
  SlidersHorizontal,
} from 'lucide-react';
import { ROUTE } from '@/routes';
import { shops, useDelivery } from '@/features/delivery';
import Image from 'next/image';
const filters = [
  ['ทั้งหมด', Grid2X2],
  ['อาหาร', Utensils],
  ['ขนมหวาน', CakeSlice],
  ['เครื่องดื่ม', CupSoda],
  ['ของขวัญ', Gift],
  ['สินค้า', ShoppingBasket],
  ['ที่บันทึก', Heart],
] as const;
export function Home({ query }: { query: string }) {
  const [filter, setFilter] = useState('ทั้งหมด');
  const [sort, setSort] = useState('แนะนำ');
  const { favorite, favorites } = useDelivery();
  const result = shops.filter(
    (s) =>
      (filter === 'ทั้งหมด' || s.category === filter || (filter === 'ที่บันทึก' && favorites.includes(s.id))) &&
      [s.name, s.description, s.category, ...s.items.map((i) => i.name)]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  if (sort === 'คะแนนสูงสุด') result.sort((a, b) => Number(b.rating) - Number(a.rating));
  if (sort === 'จัดส่งเร็วที่สุด') result.sort((a, b) => parseInt(a.minutes) - parseInt(b.minutes));
  return (
    <main className="discover container">
      <section className="hero">
        <div className="hero-photo" />
        <div className="hero-shade" />
        <div className="hero-content">
          <span className="hero-tag">
            <Gift size={15} /> สิทธิพิเศษสำหรับมื้อนี้
          </span>
          <h1>
            ส่งความอร่อย
            <br />
            <em>ให้คนพิเศษ</em>
          </h1>
          <p>ส่งมื้อโปรดให้ตัวเองหรือเพื่อน รับส่วนลดค่าส่ง ฿25</p>
          <a className="hero-cta" href="#shops">
            เลือกร้านค้า <ArrowDown size={16} />
          </a>
        </div>
        <span className="hero-mark" aria-hidden="true">
          <Flower2 size={33} />
        </span>
      </section>
      <div className="shortcuts" aria-label="เลือกบริการ">
        <Link href={ROUTE.FOOD}>
          <i>
            <Utensils />
          </i>
          <span>เมนูอาหาร</span>
          <ArrowUpRight />
        </Link>
        <Link href={ROUTE.COUPONS}>
          <i>
            <TicketPercent />
          </i>
          <span>คูปองส่วนลด</span>
          <ArrowUpRight />
        </Link>
        <Link href={ROUTE.GOODS}>
          <i>
            <ShoppingBasket />
          </i>
          <span>สินค้าของใช้</span>
          <ArrowUpRight />
        </Link>
      </div>
      <section id="shops">
        <div className="section-head">
          <div>
            <h2>สำรวจร้านค้า</h2>
          </div>
          <span className="result-count">{result.length} ร้านค้า</span>
        </div>
        <div className="toolbar">
          <div className="chips" aria-label="หมวดหมู่ร้านค้า">
            {filters.map(([name, Icon]) => (
              <button
                key={name}
                aria-pressed={filter === name}
                className={'chip ' + (filter === name ? 'selected' : '')}
                onClick={() => setFilter(name)}
              >
                <Icon size={16} />
                {name}
              </button>
            ))}
          </div>
          <label className="sort">
            <SlidersHorizontal size={16} />
            <select aria-label="เรียงร้านค้า" value={sort} onChange={(e) => setSort(e.target.value)}>
              {['แนะนำ', 'คะแนนสูงสุด', 'จัดส่งเร็วที่สุด'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="store-grid">
          {result.map((s) => (
            <article className="store" key={s.id}>
              <div className="cover">
                <Link href={ROUTE.SHOP + '?id=' + s.id} aria-label={'เปิดร้าน ' + s.name}>
                  <Image
                    width={800}
                    height={450}
                    sizes="(max-width:500px) 92vw, (max-width:730px) 45vw, 32vw"
                    src={'/images/' + s.image + '.jpg'}
                    alt={s.items[0].name}
                  />
                </Link>
                <span className="time">
                  <Clock3 size={13} />
                  {s.minutes} นาที
                </span>
                <button
                  className={'fav ' + (favorites.includes(s.id) ? 'saved' : '')}
                  aria-label={'บันทึก ' + s.name}
                  aria-pressed={favorites.includes(s.id)}
                  onClick={() => favorite(s.id)}
                >
                  <Heart size={18} />
                </button>
              </div>
              <div className="store-body">
                <div className="store-title">
                  <Link href={ROUTE.SHOP + '?id=' + s.id}>
                    <h3>{s.name}</h3>
                  </Link>
                  <span className="rating">
                    <Star size={13} fill="currentColor" />
                    {s.rating}
                  </span>
                </div>
                <p>{s.description}</p>
                <div className="store-bottom">
                  <span>
                    <Bike size={16} /> ค่าส่ง ฿25
                  </span>
                  <Link href={ROUTE.SHOP + '?id=' + s.id} aria-label={'ดูเมนู ' + s.name}>
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        {result.length === 0 && (
          <div className="empty">
            <Search />
            <h3>{filter === 'ที่บันทึก' ? 'ยังไม่มีร้านที่ตรงกับรายการที่บันทึก' : 'ไม่พบร้านค้าที่ตรงกับการค้นหา'}</h3>
            <Link href={ROUTE.HOME} onClick={() => setFilter('ทั้งหมด')}>
              ดูร้านค้าทั้งหมด
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
