import { Tracking } from '@/features/delivery';
export default async function Page({ searchParams }: PageProps<'/tracking'>) {
  const { id, view } = await searchParams;
  return (
    <Tracking
      key={String(id)}
      id={typeof id === 'string' ? id : undefined}
      recipient={view === 'recipient'}
    />
  );
}
