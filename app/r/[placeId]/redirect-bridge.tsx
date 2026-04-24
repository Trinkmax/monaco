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

function isInAppBrowser(ua: string): boolean {
  return /FBAN|FBAV|Instagram|WhatsApp|Line\/|LinkedInApp|MicroMessenger|Snapchat|TikTok/i.test(
    ua,
  );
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

function buildChromeIosUrl(placeId: string) {
  return `googlechromes://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`;
}

type Status = 'redirecting' | 'manual' | 'in-app-ios' | 'error';

export function RedirectBridge({ placeId }: { placeId: string }) {
  const [status, setStatus] = useState<Status>('redirecting');
  const manualUrlRef = useRef<string>('');
  const chromeUrlRef = useRef<string>('');

  useEffect(() => {
    if (!placeId) {
      setStatus('error');
      return;
    }

    const webUrl = buildWebReviewUrl(placeId);
    const platform = detectPlatform(navigator.userAgent);
    const inApp = isInAppBrowser(navigator.userAgent);
    manualUrlRef.current = webUrl;
    chromeUrlRef.current = buildChromeIosUrl(placeId);

    if (platform === 'ios' && inApp) {
      setStatus('in-app-ios');
      return;
    }

    const launchTimer = window.setTimeout(() => {
      try {
        if (platform === 'android') {
          window.location.replace(buildAndroidIntent(placeId, webUrl));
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
    <main className="flex min-h-dvh items-center justify-center bg-neutral-950 px-6 py-10 text-neutral-100">
      <div className="flex max-w-sm flex-col items-center gap-6 text-center">
        {status !== 'in-app-ios' && <Spinner />}

        {status === 'redirecting' && (
          <>
            <h1 className="text-lg font-medium">Redirigiendo a Google…</h1>
            <p className="text-sm text-neutral-400">
              Abrimos Google Reviews para que dejes tu reseña en segundos.
            </p>
          </>
        )}

        {status === 'in-app-ios' && (
          <>
            <h1 className="text-xl font-semibold">Abrí el link en tu navegador</h1>
            <p className="text-sm text-neutral-400">
              Para dejar la reseña con tu cuenta de Google, abrí este enlace
              en Safari o Chrome. Acá estás dentro de WhatsApp y Google no te
              reconoce.
            </p>

            <a
              href={chromeUrlRef.current}
              className="w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
            >
              Abrir en Chrome
            </a>

            <div className="w-full rounded-2xl border border-neutral-800 bg-neutral-900/60 p-4 text-left">
              <p className="text-sm font-medium text-neutral-100">
                ¿No tenés Chrome? Abrilo en Safari:
              </p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs text-neutral-400">
                <li>Tocá los tres puntitos arriba a la derecha.</li>
                <li>Elegí "Abrir en Safari".</li>
              </ol>
            </div>

            <a
              href={manualUrlRef.current}
              rel="noopener noreferrer"
              className="text-xs text-neutral-500 underline underline-offset-4"
            >
              Continuar igual dentro de WhatsApp
            </a>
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
