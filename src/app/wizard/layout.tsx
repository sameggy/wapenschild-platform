'use client';

import { useEffect } from 'react';
import { ProgressBar } from '@/components/shared/ProgressBar';
import { useDesignStore } from '@/store/designStore';

export default function WizardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { currentStep, initSession } = useDesignStore();

  useEffect(() => {
    initSession();
  }, [initSession]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto">
          <ProgressBar currentStep={currentStep} />
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        {children}
      </div>
    </div>
  );
}
