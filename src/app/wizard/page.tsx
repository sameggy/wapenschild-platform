'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDesignStore } from '@/store/designStore';

export default function WizardPage() {
  const router = useRouter();
  const currentStep = useDesignStore((state) => state.currentStep);

  useEffect(() => {
    // Redirect to the current step
    router.replace(`/wizard/step-${currentStep}`);
  }, [currentStep, router]);

  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
    </div>
  );
}
