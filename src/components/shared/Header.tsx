'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Header() {
  const pathname = usePathname();
  const isWizard = pathname?.startsWith('/wizard');

  return (
    <header className="border-b bg-white">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">W</span>
          </div>
          <span className="font-semibold text-xl">Wapenschild</span>
        </Link>

        {!isWizard && (
          <nav className="flex items-center gap-6">
            <Link
              href="/#how-it-works"
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Hoe het werkt
            </Link>
            <Link
              href="/#examples"
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Voorbeelden
            </Link>
            <Link
              href="/wizard"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Start nu
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
