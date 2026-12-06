'use client';

import Link from 'next/link';
import { useLocale } from '@/lib/i18n';

export default function CheckoutCancelPage() {
  const { t } = useLocale();
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-16">
      <p className="text-xs font-medium tracking-[0.14em] text-zinc-500 uppercase">Atelier</p>
      <h1 className="mt-2 font-serif text-3xl tracking-[-0.03em] text-zinc-950 sm:text-4xl">
        {t.shop.cancelled.title}
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-600">{t.shop.cancelled.subtitle}</p>
      <Link
        href="/shop"
        className="mt-8 inline-flex h-10 items-center rounded-lg bg-[#09090B] px-4 text-sm font-medium text-white"
      >
        {t.shop.cancelled.backToShop}
      </Link>
    </div>
  );
}
