import { Users, TicketPercent, ReceiptText, MessageCircle, Bell, Store } from 'lucide-react';
import { ROUTE } from '@/routes';
export const accountLinks = [
  [ROUTE.FRIENDS, 'เพื่อนของฉัน', Users],
  [ROUTE.ORDERS, 'ประวัติออเดอร์', ReceiptText],
  [ROUTE.COUPONS, 'กระเป๋าคูปอง', TicketPercent],
  [ROUTE.INBOX, 'กล่องข้อความ', MessageCircle],
  [ROUTE.ALERTS, 'การแจ้งเตือน', Bell],
  [ROUTE.OPERATIONS, 'หลังบ้านจำลอง', Store],
] as const;
