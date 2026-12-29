import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { ROUTE } from '@/routes';
export function PageHeading({
  title,
  back = ROUTE.HOME,
  parent = 'หน้าแรก',
  subtitle,
}: {
  title: string;
  back?: string;
  parent?: string;
  subtitle?: string;
}) {
  return (
    <div className="page-heading">
      <Link className="back" href={back}>
        <ChevronLeft size={16} />
        {parent}
      </Link>
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}
export function Blank({ title, href, label }: { title: string; href?: string; label?: string }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {href && (
        <Link className="secondary" href={href}>
          {label}
        </Link>
      )}
    </div>
  );
}
