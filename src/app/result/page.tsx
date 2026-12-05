import React, { Suspense } from 'react';
import { WapenbriefView } from '@/components/wapenbrief';

function WapenbriefLoadingFallback() {
  return (
    <div className="bg-paper-grain min-h-[calc(100vh-4rem)] py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="archival-card flex flex-col items-center justify-center rounded-xl py-24 text-center">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-gold/30 border-t-burgundy" />
          <p className="font-heraldic mt-4 text-xl font-semibold text-ink">
            Wapenbrief wordt opgesteld…
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Uw familiewapen, blazoenering en kleurenpalet worden klaargezet.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ResultPage() {
  return (
    <Suspense fallback={<WapenbriefLoadingFallback />}>
      <WapenbriefView />
    </Suspense>
  );
}
