'use client';

import { DropdownMenu } from 'radix-ui';
import { useRouter } from 'next/navigation';
import { ArrowRight, Bell, ChevronRight, UserRound } from 'lucide-react';
import { ROUTE } from '@/routes';
import { accountLinks } from './account-links';
import { displayTime } from './mock-state';
import { useDelivery } from './session';

type MenuProps = { kind: 'notifications' | 'profile'; mobile?: boolean; current?: boolean };

export function AccountMenu({ kind, mobile = false, current = false }: MenuProps) {
  const { name, notices, markNoticeRead } = useDelivery();
  const router = useRouter();
  const notifications = kind === 'notifications';
  const senderNotices = notices.filter((n) => n.audience === 'sender');
  const unread = senderNotices.filter((n) => !n.read).length;
  const label = notifications ? 'การแจ้งเตือน' : 'บัญชีของฉัน';
  const Icon = notifications ? Bell : UserRound;
  const desktopClass = notifications ? 'icon-btn bell' : 'icon-btn account-icon';
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className={mobile ? 'mobile-menu-trigger' + (current ? ' current' : '') : desktopClass}
          aria-label={notifications && unread ? label + ' · ยังไม่ได้อ่าน ' + unread + ' รายการ' : label}
        >
          <span className="trigger-glyph">
            <Icon size={19} />
            {notifications && unread > 0 && <i aria-hidden="true" />}
          </span>
          {mobile && (notifications ? 'แจ้งเตือน' : 'บัญชี')}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="account-menu"
          aria-label={label}
          side={mobile ? 'top' : 'bottom'}
          align="end"
          sideOffset={10}
          collisionPadding={12}
        >
          <DropdownMenu.Label className="menu-heading">
            {notifications ? (
              <>
                <strong>{label}</strong>
                {unread > 0 && <small>ยังไม่ได้อ่าน {unread}</small>}
              </>
            ) : (
              <>
                <span className="avatar">
                  <UserRound size={20} />
                </span>
                <strong>{name}</strong>
              </>
            )}
          </DropdownMenu.Label>
          <DropdownMenu.Separator className="menu-rule" />
          {notifications ? (
            <>
              {senderNotices.slice(0, 5).map((n) => (
                <DropdownMenu.Item
                  key={n.id}
                  className="menu-entry menu-notice"
                  textValue={n.text}
                  onSelect={() => {
                    markNoticeRead(n.id);
                    router.push(ROUTE.ORDER(n.orderId));
                  }}
                >
                  <Bell size={16} />
                  <span>
                    {n.text}
                    <small>
                      {n.orderId} · {displayTime(n.time)} น.
                    </small>
                  </span>
                  {!n.read && <i className="unread-dot" aria-label="ยังไม่ได้อ่าน" />}
                </DropdownMenu.Item>
              ))}
              {!senderNotices.length && <p className="menu-empty">ยังไม่มีการแจ้งเตือน</p>}
              <DropdownMenu.Separator className="menu-rule" />
              <DropdownMenu.Item className="menu-entry menu-all" onSelect={() => router.push(ROUTE.ALERTS)}>
                ดูการแจ้งเตือนทั้งหมด <ArrowRight size={16} />
              </DropdownMenu.Item>
            </>
          ) : (
            <>
              <DropdownMenu.Item className="menu-entry" onSelect={() => router.push(ROUTE.PROFILE)}>
                <UserRound size={17} /> ดูโปรไฟล์ <ChevronRight className="menu-next" size={15} />
              </DropdownMenu.Item>
              {accountLinks.map(([href, title, ItemIcon]) => (
                <DropdownMenu.Item key={href} className="menu-entry" onSelect={() => router.push(href)}>
                  <ItemIcon size={17} />
                  {title}
                </DropdownMenu.Item>
              ))}
            </>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
