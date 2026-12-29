'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  TicketPercent,
  ReceiptText,
  ChevronRight,
  MapPin,
  Heart,
  Store,
  MessageCircle,
  Send,
  Bell,
  Check,
  Plus,
  Trash2,
  Settings2,
} from 'lucide-react';
import { ROUTE } from '@/routes';
import { directory, shops, products } from './catalog';
import { displayTime } from './mock-state';
import { useDelivery } from './session';
import { Blank, PageHeading } from './ui';

export function Profile() {
  const { name, addresses, update, favorites, notify } = useDelivery();
  const [address, setAddress] = useState(''),
    [edit, setEdit] = useState<number | null>(null),
    [editingName, setEditingName] = useState(false),
    [draft, setDraft] = useState(name);
  const links = [
    [ROUTE.FRIENDS, 'เพื่อนของฉัน', Users],
    [ROUTE.ORDERS, 'ประวัติออเดอร์', ReceiptText],
    [ROUTE.COUPONS, 'กระเป๋าคูปอง', TicketPercent],
    [ROUTE.INBOX, 'กล่องข้อความ', MessageCircle],
    [ROUTE.ALERTS, 'การแจ้งเตือน', Bell],
    [ROUTE.OPERATIONS, 'หลังบ้านจำลอง', Store],
  ] as const;
  return (
    <main className="inner-page container">
      <PageHeading title="บัญชีของฉัน" />
      <div className="profile-banner">
        <div className="avatar large">{name.slice(0, 1)}</div>
        <div>
          <h2>{name}</h2>
          <span>@ari · บัญชีตัวอย่าง</span>
        </div>
        <button
          className="secondary"
          onClick={() => {
            setDraft(name);
            setEditingName(!editingName);
          }}
        >
          <Settings2 size={15} />
          แก้ไขชื่อ
        </button>
      </div>
      {editingName && (
        <form
          className="inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (draft.trim()) update((s) => ({ ...s, name: draft.trim() }));
            setEditingName(false);
          }}
        >
          <input
            required
            maxLength={40}
            aria-label="ชื่อโปรไฟล์"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button className="primary">บันทึกชื่อ</button>
        </form>
      )}
      <div className="account-links">
        {links.map(([href, label, Icon]) => (
          <Link key={href} href={href}>
            <Icon size={21} />
            {label}
            <ChevronRight size={16} />
          </Link>
        ))}
      </div>
      <div className="two-col">
        <section className="panel">
          <h2>
            <MapPin /> ที่อยู่ของฉัน
          </h2>
          {addresses.map((a, i) => (
            <div className="row-list" key={i}>
              <span>{a}</span>
              <button
                className="text-link"
                onClick={() => {
                  setEdit(i);
                  setAddress(a);
                }}
              >
                แก้ไข
              </button>
              <button
                aria-label={'ลบ ' + a}
                onClick={() => {
                  update((s) => ({ ...s, addresses: s.addresses.filter((_, j) => j !== i) }));
                  setEdit(null);
                  setAddress('');
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
          <form
            className="inline-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!address.trim()) return;
              update((s) => ({
                ...s,
                addresses:
                  edit === null
                    ? [...s.addresses, address.trim()]
                    : s.addresses.map((a, i) => (i === edit ? address.trim() : a)),
              }));
              setAddress('');
              setEdit(null);
            }}
          >
            <input
              required
              aria-label="ที่อยู่"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="ชื่อสถานที่และที่อยู่"
            />
            <button className="secondary">{edit === null ? 'เพิ่มที่อยู่' : 'บันทึก'}</button>
          </form>
        </section>
        <section className="panel">
          <h2>
            <Heart /> รายการโปรด
          </h2>
          {favorites.length ? (
            favorites.map((id) => {
              const shop = shops.find((s) => s.id === id),
                item = products.find((p) => p.key === id);
              return (
                <Link
                  className="row-list"
                  key={id}
                  href={item ? ROUTE.PRODUCT(id) : ROUTE.SHOP + '?id=' + id}
                >
                  {item?.name ?? shop?.name}
                  <ChevronRight size={16} />
                </Link>
              );
            })
          ) : (
            <p className="muted">กดหัวใจที่ร้านค้าหรือสินค้าเพื่อบันทึกไว้ที่นี่</p>
          )}
          <label className="option-line">
            <Bell size={16} /> รับการแจ้งเตือนออเดอร์
            <input
              type="checkbox"
              checked={notify}
              onChange={(e) => update((s) => ({ ...s, notify: e.target.checked }))}
            />
          </label>
        </section>
      </div>
    </main>
  );
}
export function FriendsPage({ query, initialTab }: { query: string; initialTab: string }) {
  const { contacts, requests, update } = useDelivery();
  const [tab, setTab] = useState(initialTab);
  const list = directory.filter((p) =>
    tab === 'เพื่อน'
      ? contacts.includes(p.name)
      : tab === 'คำขอ'
        ? requests.includes(p.name)
        : !contacts.includes(p.name),
  );
  const add = (who: string) =>
    update((s) => ({
      ...s,
      contacts: [...new Set([...s.contacts, who])],
      requests: s.requests.filter((x) => x !== who),
    }));
  return (
    <main className="inner-page container">
      <PageHeading title="เพื่อนของฉัน" back={ROUTE.PROFILE} parent="บัญชีของฉัน" />
      <div className="chips tab-line">
        {['เพื่อน', 'คำขอ', 'เพิ่มเพื่อน'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={'chip ' + (tab === t ? 'selected' : '')}>
            {t}
            {t === 'คำขอ' ? ' (' + requests.length + ')' : ''}
          </button>
        ))}
      </div>
      <form className="market-search" action={ROUTE.FRIENDS} key={query}>
        <input type="hidden" name="tab" value={tab} />
        <input name="q" aria-label="ค้นหาเพื่อน" defaultValue={query} placeholder="ค้นหาชื่อเพื่อน" />
        <button className="secondary">ค้นหา</button>
      </form>
      <section className="panel">
        {list
          .filter((p) => p.name.includes(query))
          .map((p) => (
            <div className="person-row" key={p.name}>
              <span className="avatar">{p.name.slice(0, 1)}</span>
              <div className="grow">
                <h3>{p.name}</h3>
                <small>{contacts.includes(p.name) ? p.address : 'บัญชีตัวอย่างใน Songkran'}</small>
              </div>
              {contacts.includes(p.name) ? (
                <Link className="secondary" href={ROUTE.INBOX + '?to=' + encodeURIComponent(p.name)}>
                  ข้อความ
                </Link>
              ) : (
                <button className="secondary" onClick={() => add(p.name)}>
                  {tab === 'คำขอ' ? <Check size={14} /> : <Plus size={14} />}{' '}
                  {tab === 'คำขอ' ? 'ยอมรับ' : 'เพิ่มเพื่อน'}
                </button>
              )}
              {tab === 'คำขอ' && (
                <button
                  className="text-link"
                  onClick={() => update((s) => ({ ...s, requests: s.requests.filter((x) => x !== p.name) }))}
                >
                  ปฏิเสธ
                </button>
              )}
            </div>
          ))}
        {!list.some((p) => p.name.includes(query)) && <p className="muted">ไม่มีรายชื่อในรายการนี้</p>}
      </section>
    </main>
  );
}
export function Inbox({ to }: { to?: string }) {
  const { contacts, chats, update } = useDelivery();
  const who = contacts.includes(to ?? '') ? to! : contacts[0];
  const [text, setText] = useState('');
  return (
    <main className="inner-page container">
      <PageHeading title="กล่องข้อความ" />
      <div className="inbox-layout">
        <aside className="panel threads">
          <h2>บทสนทนา</h2>
          {contacts.map((p) => (
            <Link
              key={p}
              className={'person-row ' + (who === p ? 'current' : '')}
              href={ROUTE.INBOX + '?to=' + encodeURIComponent(p)}
            >
              <span className="avatar">{p.slice(0, 1)}</span>
              <div>
                <b>{p}</b>
                <small>{chats.filter((c) => c.who === p).at(-1)?.text ?? 'เริ่มบทสนทนา'}</small>
              </div>
            </Link>
          ))}
        </aside>
        <section className="panel conversation">
          <h2>
            <MessageCircle size={20} /> {who}
          </h2>
          <div className="bubbles">
            {chats
              .filter((c) => c.who === who)
              .map((c, i) => (
                <div key={i} className={'bubble ' + (c.mine ? 'mine' : '')}>
                  <p>{c.text}</p>
                  <small>{displayTime(c.at)}</small>
                </div>
              ))}
          </div>
          <form
            className="inline-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!text.trim()) return;
              const at = new Date().toISOString();
              update((s) => ({
                ...s,
                chats: [
                  ...s.chats,
                  { who, text: text.trim(), mine: true, at },
                  { who, text: 'ได้รับข้อความแล้ว ขอบคุณนะ', mine: false, at },
                ],
              }));
              setText('');
            }}
          >
            <input
              required
              maxLength={500}
              aria-label="ข้อความถึงเพื่อน"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={'พิมพ์ข้อความถึง' + who}
            />
            <button className="primary" aria-label="ส่งข้อความ">
              <Send size={17} />
            </button>
          </form>
          <small className="muted">แชตจำลอง · ตอบกลับอัตโนมัติ</small>
        </section>
      </div>
    </main>
  );
}
export function Notifications() {
  const { notices, update } = useDelivery();
  const [audience, setAudience] = useState<'sender' | 'recipient'>('sender');
  const router = useRouter();
  const list = notices.filter((n) => n.audience === audience);
  return (
    <main className="inner-page container">
      <PageHeading title="การแจ้งเตือน" />
      <div className="toolbar">
        <div className="chips">
          {(['sender', 'recipient'] as const).map((a) => (
            <button
              key={a}
              className={'chip ' + (audience === a ? 'selected' : '')}
              onClick={() => setAudience(a)}
            >
              {a === 'sender' ? 'มุมมองผู้ส่ง' : 'มุมมองผู้รับ'}
            </button>
          ))}
        </div>
        <button
          className="text-link"
          onClick={() =>
            update((s) => ({
              ...s,
              notices: s.notices.map((n) => (n.audience === audience ? { ...n, read: true } : n)),
            }))
          }
        >
          อ่านทั้งหมด
        </button>
      </div>
      <section className="panel">
        {list.map((n) => (
          <button
            key={n.id}
            className={'notice-row ' + (!n.read ? 'unread' : '')}
            onClick={() => {
              update((s) => ({
                ...s,
                notices: s.notices.map((x) => (x.id === n.id ? { ...x, read: true } : x)),
              }));
              router.push(ROUTE.ORDER(n.orderId) + (audience === 'recipient' ? '&view=recipient' : ''));
            }}
          >
            <Bell size={19} />
            <span>
              <b>{n.text}</b>
              <small>
                {n.orderId} · {displayTime(n.time)} น.
              </small>
            </span>
            <ChevronRight size={16} />
          </button>
        ))}
        {!list.length && <Blank title="ยังไม่มีการแจ้งเตือน" />}
      </section>
    </main>
  );
}
