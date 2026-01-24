import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">W</span>
              </div>
              <span className="font-semibold text-white">Wapenschild</span>
            </div>
            <p className="text-sm">
              Ontwerp uw eigen familiewapen volgens de traditionele regels van de heraldiek.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Platform</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/wizard" className="hover:text-white transition-colors">
                  Wapenschild maken
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-white transition-colors">
                  Hoe het werkt
                </Link>
              </li>
              <li>
                <Link href="/#examples" className="hover:text-white transition-colors">
                  Voorbeelden
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Heraldiek</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <span className="text-gray-500">Kleuren & betekenis</span>
              </li>
              <li>
                <span className="text-gray-500">Elementen & symbolen</span>
              </li>
              <li>
                <span className="text-gray-500">Regels & tradities</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Contact</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <span className="text-gray-500">Hulp nodig?</span>
              </li>
              <li>
                <span className="text-gray-500">Feedback</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-sm text-center">
          <p>&copy; {new Date().getFullYear()} Wapenschild. Alle rechten voorbehouden.</p>
        </div>
      </div>
    </footer>
  );
}
