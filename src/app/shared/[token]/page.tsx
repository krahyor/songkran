import { SharedTracking } from '@/features/delivery';
export default async function Page({ params }: PageProps<'/shared/[token]'>) {
  const { token } = await params;
  return <SharedTracking token={token} />;
}
