import React, { Suspense } from 'react';
import { StudioWorkspace } from '@/components/studio';

function StudioLoadingFallback() {
  return (
    <div className="bg-paper-grain min-h-[calc(100vh-4rem)] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="archival-card flex flex-col items-center justify-center rounded-xl py-24 text-center">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-gold/30 border-t-burgundy" />
          <p className="font-heraldic mt-4 text-xl font-semibold text-ink">
            Wapenstudio wordt geopend…
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Uw familiewapen en heraldische kleurenregel worden klaargezet.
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
