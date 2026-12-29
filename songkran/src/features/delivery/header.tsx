'use client';
import Link from 'next/link';
import { Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  ShoppingBag,
  MapPin,
  ChevronDown,
  Search,
  MessageCircle,
  Bell,
  UserRound,
  Compass,
  ReceiptText,
  Store,
} from 'lucide-react';
import { ROUTE } from '@/routes';
import { locations } from './catalog';
import { useDelivery } from './session';
function HeaderSearch() {
  const params = useSearchParams();
  const q = params.get('q') ?? '';
  return (
    <form action={ROUTE.SEARCH} key={q} className="search">
      <button aria-label="ค้นหา">
        <Search size={18} />
      </button>
      <input
        type="search"
        name="q"
        defaultValue={q}
        placeholder="ค้นหาอาหาร สินค้า หรือร้านค้า"
        aria-label="ค้นหาร้านค้าหรือสินค้า"
      />
    </form>
  );
}
const nav = [
  [ROUTE.HOME, 'สำรวจร้านค้า', Compass],
  [ROUTE.ORDERS, 'ออเดอร์', ReceiptText],
  [ROUTE.ALERTS, 'แจ้งเตือน', Bell],
  [ROUTE.PROFILE, 'บัญชี', UserRound],
] as const;
export function Header() {
  const path = usePathname();
  const { count, location, setLocation, notices } = useDelivery();
  const shared = path.startsWith('/shared/');
  const unread = notices.filter((n) => !n.read && n.audience === 'sender').length;
  const active = (href: string) =>
    href === path ||
    (href === ROUTE.HOME &&
      [ROUTE.FOOD, ROUTE.GOODS, ROUTE.SHOP, ROUTE.SEARCH, ROUTE.COUPONS].some((p) => p === path)) ||
    (href === ROUTE.ORDERS && path === ROUTE.TRACKING);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href={ROUTE.HOME} aria-label="Songkran หน้าแรก">
          <span className="brand-icon">
            <ShoppingBag size={28} />
            <i />
          </span>
          Songkran<span className="brand-dot">.</span>
        </Link>
        {!shared && (
          <>
            <nav className="desk-nav" aria-label="เมนูหลัก">
              {nav.slice(0, 2).map(([href, label]) => (
                <Link key={href} href={href} className={active(href) ? 'active' : ''}>
                  {label}
                </Link>
              ))}
            </nav>
            <Suspense fallback={null}>
              <HeaderSearch />
            </Suspense>
            <div className="header-actions">
              <label className="location">
                <MapPin size={16} />
                <select value={location} aria-label="พื้นที่จัดส่ง" onChange={(e) => setLocation(e.target.value)}>
                  {locations.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
                <ChevronDown size={13} />
              </label>
              <Link className="icon-btn bell" href={ROUTE.ALERTS} aria-label={'แจ้งเตือน ' + unread + ' ใหม่'}>
                <Bell size={19} />
                {unread > 0 && <i />}
              </Link>
              <Link className="icon-btn account-icon" aria-label="บัญชีของฉัน" href={ROUTE.PROFILE}>
                <UserRound size={19} />
              </Link>
              <Link
                aria-label={'ตะกร้า ' + count + ' รายการ'}
                aria-current={path === ROUTE.CHECKOUT ? 'page' : undefined}
                className="cart-link"
                href={ROUTE.CHECKOUT}
              >
                <ShoppingBag size={17} />
                <span>ตะกร้า</span>
                <b>{count}</b>
              </Link>
            </div>
          </>
        )}
      </div>
      {!shared && (
        <>
          <nav className="mobile-nav" aria-label="เมนูมือถือ">
            {nav.map(([href, label, Icon]) => (
              <Link key={href} href={href} className={active(href) ? 'current' : ''}>
                <Icon size={19} />
                {label}
              </Link>
            ))}
          </nav>
          {path !== ROUTE.INBOX && path !== ROUTE.CHECKOUT && (
            <Link className="chat-action" aria-label="ข้อความ" href={ROUTE.INBOX}>
              <MessageCircle size={21} />
            </Link>
          )}
        </>
      )}
    </header>
  );
}
export function Footer() {
  const path = usePathname();
  if (path.startsWith('/shared/')) return null;
  return (
    <footer className="market-footer">
      <div className="container">
        <span>
          Songkran<span className="brand-dot">.</span>
        </span>
        <small>พื้นที่ทดลอง · ข้อมูลและธุรกรรมทั้งหมดเป็นข้อมูลจำลอง</small>
        <Link href={ROUTE.OPERATIONS}>
          <Store size={15} /> หลังบ้านจำลอง
        </Link>
      </div>
    </footer>
  );
}
