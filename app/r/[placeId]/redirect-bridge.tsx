'use client';

import { useEffect, useRef, useState } from 'react';

type Platform = 'android' | 'ios' | 'desktop';

function detectPlatform(ua: string): Platform {
  if (/android/i.test(ua)) return 'android';
  const isIpadOS =
    /Macintosh/i.test(ua) &&
    typeof document !== 'undefined' &&
    'ontouchend' in document;
  if (/iPhone|iPad|iPod/i.test(ua) || isIpadOS) return 'ios';
  return 'desktop';
}

function buildWebReviewUrl(placeId: string) {
  return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`;
}

function buildAndroidIntent(placeId: string, fallbackUrl: string) {
  return (
    `intent://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}` +
    `#Intent;scheme=https;` +
    `package=com.google.android.apps.maps;` +
    `S.browser_fallback_url=${encodeURIComponent(fallbackUrl)};` +
    `end`
  );
}

function buildIosUniversalUrl(placeId: string) {
  // Universal link oficial de Maps — iOS lo intercepta y abre Google Maps app
  // (sesión nativa, sin login). `query_place_id` resuelve el lugar exacto.
  // Desde ahí: tap "Reseñas" → "Escribir". Sin webview, sin login.
  return `https://www.google.com/maps/search/?api=1&query=Google&query_place_id=${encodeURIComponent(placeId)}`;
}

export function RedirectBridge({ placeId }: { placeId: string }) {
  const [status, setStatus] = useState<'redirecting' | 'manual' | 'error'>(
    'redirecting',
  );
  const manualUrlRef = useRef<string>('');

  useEffect(() => {
    if (!placeId) {
      setStatus('error');
      return;
    }

    const webUrl = buildWebReviewUrl(placeId);
    const iosUrl = buildIosUniversalUrl(placeId);
    const platform = detectPlatform(navigator.userAgent);
    manualUrlRef.current = platform === 'ios' ? iosUrl : webUrl;

    const launchTimer = window.setTimeout(() => {
      try {
        if (platform === 'android') {
          window.location.replace(buildAndroidIntent(placeId, webUrl));
          return;
        }

        if (platform === 'ios') {
          // Universal link → iOS abre Maps app nativa (logueada) directo al lugar.
          // 2 toques en Maps después: "Reseñas" → "Escribir".
          window.location.replace(iosUrl);
          return;
        }

        window.location.replace(webUrl);
      } catch (err) {
        console.error('[redirect-bridge] fallo redirección automática', err);
        setStatus('manual');
      }
    }, 50);

    const watchdog = window.setTimeout(() => setStatus('manual'), 2500);

    return () => {
      window.clearTimeout(launchTimer);
      window.clearTimeout(watchdog);
    };
  }, [placeId]);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-neutral-950 px-6 text-neutral-100">
      <div className="flex max-w-sm flex-col items-center gap-6 text-center">
        <Spinner />

        {status === 'redirecting' && (
          <>
            <h1 className="text-lg font-medium">Redirigiendo a Google…</h1>
            <p className="text-sm text-neutral-400">
              Abrimos la app de Google Maps para que dejes tu reseña en segundos.
            </p>
          </>
        )}

        {status === 'manual' && (
          <>
            <h1 className="text-lg font-medium">¿No se abrió solo?</h1>
            <p className="text-sm text-neutral-400">
              Tocá el botón para continuar a Google Reviews.
            </p>
            <a
              href={manualUrlRef.current}
              rel="noopener noreferrer"
              className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
            >
              Dejar reseña
            </a>
          </>
        )}

        {status === 'error' && (
          <>
            <h1 className="text-lg font-medium">Enlace inválido</h1>
            <p className="text-sm text-neutral-400">
              Falta el identificador del lugar. Pedí un nuevo link al centro.
            </p>
          </>
        )}
      </div>
    </main>
  );
}

function Spinner() {
  return (
    <div
      role="status"
      aria-label="Cargando"
      className="h-10 w-10 animate-spin rounded-full border-2 border-neutral-700 border-t-white"
    />
  );
}
