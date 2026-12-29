'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bike,
  Check,
  Clock3,
  Gift,
  Home,
  MapPin,
  Share2,
  Store,
  PackageCheck,
  ReceiptText,
  ShoppingBag,
} from 'lucide-react';
import { API_ROUTES, ROUTE } from '@/routes';
import { displayTime, type Order } from './mock-state';
import { stages, products } from './catalog';
import { useDelivery } from './session';
import { Blank, PageHeading } from './ui';
function status(o: Order) {
  return o.cancelled ? 'ยกเลิกแล้ว' : o.problem || stages[o.step];
}
function RouteMap({ step, delayed = false }: { step: number; delayed?: boolean }) {
  return (
    <div className="route-map" aria-label={'เส้นทางจำลอง · ' + stages[step]}>
      <div className="park p1" />
      <div className="park p2" />
      <span className="map-area">อารีย์</span>
      <div className="map-road" />
      <span className="map-pin from">
        <Store size={17} />
      </span>
      <span className="map-pin to">
        <Home size={17} />
      </span>
      <span className="map-rider" style={{ left: [18, 27, 62, 82][step] + '%' }}>
        <Bike size={21} />
      </span>
      <small>แผนที่จำลอง</small>
      <b>
        {delayed
          ? 'ล่าช้ากว่ากำหนด'
          : step === 3
            ? 'ถึงจุดหมายแล้ว'
            : 'ประมาณ ' + ['25–35', '15–25', '5–10'][step] + ' นาที'}
      </b>
    </div>
  );
}
export function Orders() {
  const { orders, update } = useDelivery();
  const [filter, setFilter] = useState('ทั้งหมด');
  const router = useRouter();
  const list = orders.filter(
    (o) => filter === 'ทั้งหมด' || (filter === 'ส่งให้เพื่อน' ? o.recipient !== 'ตัวฉัน' : o.recipient === 'ตัวฉัน'),
  );
  return (
    <main className="inner-page container">
      <PageHeading title="ประวัติออเดอร์" />
      <div className="chips tab-line">
        {['ทั้งหมด', 'ส่งให้ตัวเอง', 'ส่งให้เพื่อน'].map((t) => (
          <button className={'chip ' + (filter === t ? 'selected' : '')} onClick={() => setFilter(t)} key={t}>
            {t}
          </button>
        ))}
      </div>
      <div className="history-grid">
        {list.map((o) => (
          <article className="panel order-card" key={o.id}>
            <div className="stat">
              <small>{o.id}</small>
              <span className="pill">{status(o)}</span>
            </div>
            <div className="person-row">
              <Image
                src={'/images/' + (o.items[0]?.image ?? 'hero') + '.jpg'}
                width={65}
                height={65}
                alt=""
              />
              <div>
                <h2>{o.items[0]?.name ?? 'ออเดอร์ก่อนหน้า'}</h2>
                <p>
                  {o.count} รายการ · ฿{o.total}
                </p>
              </div>
            </div>
            <p>
              <Gift size={15} /> ส่งให้{o.recipient}
            </p>
            <div className="actions">
              <Link className="primary" href={ROUTE.ORDER(o.id)}>
                ดูออเดอร์
              </Link>
              {o.items.length > 0 && (
                <button
                  className="secondary"
                  onClick={() => {
                    update((s) => {
                      const basket = { ...s.basket },
                        notes = { ...s.notes };
                      for (const line of o.items) {
                        basket[line.key] = (basket[line.key] ?? 0) + line.qty;
                        notes[line.key] = line.note;
                      }
                      return { ...s, basket, notes };
                    });
                    router.push(ROUTE.CHECKOUT);
                  }}
                >
                  สั่งอีกครั้ง
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      {!list.length && <Blank title="ยังไม่มีออเดอร์ในหมวดนี้" />}
    </main>
  );
}
function SharePanel({ order }: { order: Order }) {
  const { setOrder } = useDelivery();
  const [msg, setMsg] = useState(''),
    [busy, setBusy] = useState(false);
  const share = order.share;
  async function toggle() {
    setBusy(true);
    setMsg('');
    try {
      const res = await fetch(API_ROUTES.DEMO_SHARES, {
        method: share ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          share ?? { step: order.step, cancelled: order.cancelled, delayed: !!order.problem },
        ),
      });
      if (!res.ok && !(share && res.status === 404)) throw Error();
      setOrder(order.id, { share: share ? undefined : await res.json() });
    } catch {
      setMsg('เชื่อมต่อไม่ได้ กรุณาลองอีกครั้ง');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel">
      <h2>
        <Share2 size={19} /> แชร์สถานะให้เพื่อน
      </h2>
      <p className="muted">ลิงก์มีอายุ 24 ชั่วโมง ผู้เปิดลิงก์เห็นสถานะและเส้นทางจำลอง</p>
      {share && (
        <div className="actions">
          <Link className="text-link" href={ROUTE.SHARED(share.token)} target="_blank">
            เปิดมุมมองเพื่อน ↗
          </Link>
          <button
            className="text-link"
            onClick={async () => {
              const url = location.origin + ROUTE.SHARED(share.token);
              try {
                await navigator.clipboard.writeText(url);
                setMsg('คัดลอกลิงก์แล้ว');
              } catch {
                setMsg(url);
              }
            }}
          >
            คัดลอกลิงก์
          </button>
        </div>
      )}
      <button className="secondary" disabled={busy} onClick={toggle}>
        {share ? 'ยกเลิกลิงก์แชร์' : 'สร้างลิงก์แชร์'}
      </button>
      <p role="status" className="wrap">
        {msg}
      </p>
    </section>
  );
}
export function Tracking({ id, recipient = false }: { id?: string; recipient?: boolean }) {
  const { orders, ready, advance, setOrder } = useDelivery();
  const order = id ? orders.find((o) => o.id === id) : orders[0];
  const [confirm, setConfirm] = useState(false);
  const [reason, setReason] = useState('');
  if (!ready) return <main className="inner-page container">กำลังโหลดออเดอร์…</main>;
  if (!order)
    return (
      <main className="inner-page container">
        <Blank title="ไม่พบออเดอร์นี้" href={ROUTE.ORDERS} label="ดูออเดอร์ทั้งหมด" />
      </main>
    );
  const icons = [Store, ShoppingBag, Bike, PackageCheck];
  return (
    <main className="inner-page container">
      <PageHeading
        title={recipient ? 'ติดตามของฝาก' : 'ติดตามออเดอร์'}
        parent="ประวัติออเดอร์"
        back={ROUTE.ORDERS}
      />
      <div className="two-col">
        <div className="stack">
          <section className="panel">
            <div className="stat">
              <span className="pill">{order.id}</span>
              <Link className="text-link" href={ROUTE.ORDER(order.id) + (recipient ? '' : '&view=recipient')}>
                {recipient ? 'มุมมองผู้ส่ง' : 'ดูมุมมองผู้รับ'}
              </Link>
            </div>
            <h2 className="tracking-title">{status(order)}</h2>
            {!order.cancelled && <RouteMap step={order.step} delayed={!!order.problem} />}
            <ol className="timeline">
              {stages.map((stage, i) => {
                const Icon = icons[i];
                return (
                  <li className={i <= order.step ? 'done' : ''} key={stage}>
                    <span>{i < order.step ? <Check size={18} /> : <Icon size={18} />}</span>
                    {stage}
                    <small>{order.times[i] ? displayTime(order.times[i]) + ' น.' : '—'}</small>
                  </li>
                );
              })}
            </ol>
            {!recipient && !order.cancelled && order.step < 3 && (
              <button className="secondary" onClick={() => advance(order)}>
                จำลองสถานะถัดไป
              </button>
            )}
          </section>
          {!recipient && <SharePanel order={order} />}
        </div>
        <aside className="stack">
          <section className="panel summary">
            <MapPin />
            <h2>ข้อมูลการจัดส่ง</h2>
            <div className="stat">
              <span>ผู้รับ</span>
              <b>{order.recipient}</b>
            </div>
            <p>{order.address}</p>
            <div className="stat">
              <Clock3 size={16} />
              {order.slot}
            </div>
            {order.message && <blockquote>“{order.message}”</blockquote>}
            {order.step === 2 && !order.cancelled && (
              <div className="rider">
                <Bike /> ไรเดอร์สมชาย · รถหมายเลข 24
              </div>
            )}
          </section>
          {!recipient && (
            <section className="panel">
              <h2>
                <ReceiptText /> สรุปออเดอร์
              </h2>
              {order.items.map((i) => (
                <div className="stat" key={i.key}>
                  <span>
                    {i.qty} × {i.name}
                  </span>
                  <b>฿{i.qty * i.price}</b>
                </div>
              ))}
              {order.discount > 0 && (
                <div className="stat">
                  <span>ส่วนลด</span>−฿{order.discount}
                </div>
              )}
              <div className="stat total">
                <b>ยอดรวม</b>
                <b>฿{order.total}</b>
              </div>
              <p className="muted">{order.payment}</p>
              {!order.cancelled &&
                order.step === 0 &&
                (confirm ? (
                  <div className="actions">
                    <button
                      onClick={() => {
                        setOrder(order.id, { cancelled: true }, 'ยกเลิกออเดอร์แล้ว');
                        setConfirm(false);
                      }}
                      className="secondary"
                    >
                      ยืนยันการยกเลิก
                    </button>
                    <button onClick={() => setConfirm(false)}>กลับ</button>
                  </div>
                ) : (
                  <button className="text-link" onClick={() => setConfirm(true)}>
                    ยกเลิกออเดอร์
                  </button>
                ))}
            </section>
          )}
          {!recipient && (
            <section className="panel">
              <h2>ติดต่อฝ่ายช่วยเหลือ</h2>
              {order.ticket ? (
                <>
                  <span className="pill">{order.ticket.state}</span>
                  <p>{order.ticket.reason}</p>
                </>
              ) : (
                <form
                  className="stack"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!reason.trim()) return;
                    setOrder(
                      order.id,
                      { ticket: { reason: reason.trim(), state: 'รอตรวจสอบ' } },
                      'ฝ่ายช่วยเหลือได้รับคำร้องแล้ว',
                    );
                    setReason('');
                  }}
                >
                  <label className="field">
                    ปัญหาของออเดอร์
                    <input
                      required
                      maxLength={250}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="เช่น ได้รับสินค้าไม่ครบ"
                    />
                  </label>
                  <button className="secondary">ส่งคำร้องจำลอง</button>
                </form>
              )}
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}
type Preview = { step: number; cancelled: boolean; delayed: boolean };
export function SharedTracking({ token }: { token: string }) {
  const [data, setData] = useState<Preview | null>(null),
    [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    const controller = new AbortController();
    async function refresh() {
      try {
        const r = await fetch(API_ROUTES.DEMO_SHARES + '?id=' + encodeURIComponent(token), {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!r.ok) throw Error(r.status === 404 ? 'ลิงก์หมดอายุหรือถูกยกเลิกแล้ว' : 'เชื่อมต่อไม่สำเร็จ');
        const v = await r.json();
        if (alive) {
          setData(v);
          setError('');
        }
      } catch (e) {
        if (alive) {
          setData(null);
          setError((e as Error).message);
        }
      }
    }
    void refresh();
    const timer = setInterval(refresh, 2500);
    return () => {
      alive = false;
      controller.abort();
      clearInterval(timer);
    };
  }, [token]);
  return (
    <main className="inner-page shared container">
      <h1>ติดตามของฝาก</h1>
      <section className="panel">
        {error ? (
          <Blank title={error} />
        ) : data ? (
          <>
            <span className="pill">ผู้รับลิงก์ · สถานะจำลอง</span>
            <h2>{data.cancelled ? 'ยกเลิกออเดอร์แล้ว' : data.delayed ? 'จัดส่งล่าช้า' : stages[data.step]}</h2>
            {!data.cancelled && <RouteMap step={data.step} delayed={data.delayed} />}
          </>
        ) : (
          <p>กำลังโหลดสถานะ…</p>
        )}
      </section>
    </main>
  );
}
export function Operations() {
  const { orders, advance, setOrder, update, soldOut } = useDelivery();
  const [role, setRole] = useState('ผู้ดูแล'),
    [mode, setMode] = useState('กำลังดำเนินการ');
  const active = orders.filter((o) => !o.cancelled && o.step < 3);
  const visible = orders
    .filter((o) => (role === 'ฝ่ายช่วยเหลือ' ? !!o.ticket : mode === 'ทั้งหมด' || active.includes(o)))
    .filter((o) => (role === 'ไรเดอร์' ? o.step >= 1 : true));
  return (
    <main className="inner-page container">
      <PageHeading title="หลังบ้านจำลอง" back={ROUTE.PROFILE} parent="บัญชีของฉัน" />
      <div className="ops-stats">
        {[
          ['ออเดอร์ทั้งหมด', orders.length],
          ['กำลังดำเนินการ', active.length],
          [
            'ยอดจัดส่งสำเร็จ',
            '฿' + orders.filter((o) => o.step === 3 && !o.cancelled).reduce((sum, o) => sum + o.total, 0),
          ],
        ].map(([l, v]) => (
          <div className="panel" key={l}>
            <small>{l}</small>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <div className="toolbar">
        <div className="chips">
          {['ผู้ดูแล', 'ร้านค้า', 'ไรเดอร์', 'ฝ่ายช่วยเหลือ'].map((r) => (
            <button key={r} onClick={() => setRole(r)} className={'chip ' + (role === r ? 'selected' : '')}>
              {r}
            </button>
          ))}
        </div>
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          aria-label="กรองออเดอร์"
          className="chip"
        >
          <option>กำลังดำเนินการ</option>
          <option>ทั้งหมด</option>
        </select>
      </div>
      <section className="panel">
        <h2>คิวงาน{role}</h2>
        {visible.map((o) => (
          <div className="ops-row" key={o.id}>
            <div>
              <Link className="text-link" href={ROUTE.ORDER(o.id)}>
                {o.id}
              </Link>
              <p>
                {o.recipient} · {status(o)}
              </p>
            </div>
            {role === 'ฝ่ายช่วยเหลือ' && o.ticket && (
              <div>
                <p>
                  {o.ticket.reason} · {o.ticket.state}
                </p>
                {o.ticket.state === 'รอตรวจสอบ' && (
                  <div className="actions">
                    {['คืนเงินจำลองแล้ว', 'แก้ไขคำร้องแล้ว'].map((state) => (
                      <button
                        className="secondary"
                        key={state}
                        onClick={() => setOrder(o.id, { ticket: { reason: o.ticket!.reason, state } }, state)}
                      >
                        {state === 'คืนเงินจำลองแล้ว' ? 'อนุมัติคืนเงิน' : 'ปิดคำร้อง'}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {role !== 'ฝ่ายช่วยเหลือ' && !o.cancelled && o.step < 3 && (
              <div className="actions">
                <button
                  className="text-link"
                  onClick={() =>
                    setOrder(
                      o.id,
                      { problem: o.problem ? '' : 'การจัดส่งล่าช้า' },
                      o.problem ? 'กลับมาจัดส่งตามปกติ' : 'การจัดส่งล่าช้า',
                    )
                  }
                >
                  {o.problem ? 'แก้ไขเหตุล่าช้า' : 'แจ้งล่าช้า'}
                </button>
                {(role === 'ผู้ดูแล' ||
                  (role === 'ร้านค้า' && o.step < 2) ||
                  (role === 'ไรเดอร์' && o.step >= 1)) && (
                  <button className="secondary" onClick={() => advance(o)}>
                    {stages[o.step + 1]}
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
        {!visible.length && <Blank title="ไม่มีออเดอร์ในคิวนี้" />}
      </section>
      {role === 'ร้านค้า' && (
        <section className="panel ops-extra">
          <h2>สต็อกสินค้า</h2>
          {products.map((p) => (
            <div className="row-list" key={p.key}>
              <div>
                <b>{p.name}</b>
                <small>{p.shop}</small>
              </div>
              <button
                className="chip"
                onClick={() =>
                  update((s) => ({
                    ...s,
                    soldOut: s.soldOut.includes(p.key)
                      ? s.soldOut.filter((id) => id !== p.key)
                      : [...s.soldOut, p.key],
                  }))
                }
              >
                {soldOut.includes(p.key) ? 'สินค้าหมด · เปิดขาย' : 'เปิดขาย · ตั้งเป็นหมด'}
              </button>
            </div>
          ))}
        </section>
      )}
      {role === 'ผู้ดูแล' && (
        <section className="panel ops-extra">
          <h2>รายงานยอดขายแยกตามร้าน</h2>
          {Object.entries(
            orders
              .filter((o) => o.step === 3 && !o.cancelled)
              .flatMap((o) => o.items)
              .reduce<Record<string, number>>(
                (acc, p) => ({ ...acc, [p.shop]: (acc[p.shop] ?? 0) + p.qty * p.price }),
                {},
              ),
          ).map(([shop, value]) => (
            <div key={shop} className="stat">
              <span>{shop}</span>
              <b>฿{value}</b>
            </div>
          ))}
          <div className="stat total">
            <span>ส่วนลดที่ใช้กับออเดอร์</span>
            <b>฿{orders.filter((o) => !o.cancelled).reduce((sum, o) => sum + o.discount, 0)}</b>
          </div>
        </section>
      )}
    </main>
  );
}
