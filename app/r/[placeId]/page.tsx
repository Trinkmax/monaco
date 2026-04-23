import type { Metadata } from 'next';
import { resolvePlaceId } from '../places';
import { RedirectBridge } from './redirect-bridge';

export const metadata: Metadata = {
  title: 'Redirigiendo…',
  robots: { index: false, follow: false },
};

export default async function Page({
  params,
}: {
  params: Promise<{ placeId: string }>;
}) {
  const { placeId } = await params;
  const resolved = resolvePlaceId(placeId);
  return <RedirectBridge placeId={resolved ?? ''} />;
}
