'use client';

import React, { Suspense } from 'react';
import { StudioWorkspace } from '@/components/studio';
import { useLocale } from '@/lib/i18n';

function StudioLoadingFallback() {
  const { t } = useLocale();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAFAFA] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200/80 bg-white py-24 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-zinc-200 border-t-zinc-950" />
          <p className="mt-4 text-base font-semibold tracking-[-0.02em] text-zinc-950">
            {t.studio.loadingTitle}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {t.studio.loadingSubtitle}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ConfiguratorPage() {
  return (
    <Suspense fallback={<StudioLoadingFallback />}>
      <StudioWorkspace />
    </Suspense>
  );
}
