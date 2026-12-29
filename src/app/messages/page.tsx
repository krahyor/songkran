import { Inbox } from '@/features/delivery';
export default async function Page({ searchParams }: PageProps<'/messages'>) {
  const { to } = await searchParams;
  return <Inbox key={String(to)} to={typeof to === 'string' ? to : undefined} />;
}
