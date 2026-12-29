import { notFound } from 'next/navigation';
import { ShopPage, shops } from '@/features/delivery';
export default async function Page({ searchParams }: PageProps<'/shop'>) {
  const { id } = await searchParams;
  const shop = shops.find((s) => s.id === (id ?? shops[0].id));
  if (!shop) notFound();
  return <ShopPage shop={shop} />;
}
