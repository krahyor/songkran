import { ProductDetail, products } from '@/features/delivery';
import { notFound } from 'next/navigation';
export default async function Page({ params }: PageProps<'/products/[id]'>) {
  const { id } = await params;
  const item = products.find((p) => p.key === id);
  if (!item) notFound();
  return <ProductDetail key={item.key} item={item} />;
}
