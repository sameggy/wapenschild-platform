'use client';

import React, { Suspense } from 'react';
import { StudioWorkspace } from '@/components/studio';
import { useLocale } from '@/lib/i18n';

function StudioLoadingFallback() {
  const { t } = useLocale();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="editorial-card flex flex-col items-center justify-center py-24 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E5E7EB] border-t-[#264B96]" />
          <p className="mt-4 font-serif text-xl font-medium text-[#111827]">
            {t.studio.loadingTitle}
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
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
