import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 bg-gradient-to-br from-blue-50 via-white to-amber-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Ontwerp uw eigen{' '}
              <span className="text-blue-600">Familiewapen</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Creëer een uniek wapenschild dat de geschiedenis, waarden en identiteit van uw familie weerspiegelt.
              Volgens de traditionele regels van de heraldiek.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/wizard">
                <Button size="lg" className="text-lg px-8 py-6">
                  Start uw ontwerp
                </Button>
              </Link>
              <Link href="#how-it-works">
                <Button variant="outline" size="lg" className="text-lg px-8 py-6">
                  Hoe het werkt
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Decorative shield illustration */}
        <div className="absolute right-10 top-1/2 -translate-y-1/2 hidden xl:block opacity-10">
          <svg width="300" height="360" viewBox="0 0 100 120" className="text-blue-600">
            <path
              fill="currentColor"
              d="M50 0 L100 20 L100 60 Q100 100 50 120 Q0 100 0 60 L0 20 Z"
            />
          </svg>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Hoe het werkt
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              In vijf eenvoudige stappen naar uw persoonlijke familiewapen
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="relative border-2 hover:border-blue-200 transition-colors">
              <div className="absolute -top-4 left-6 bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">
                1
              </div>
              <CardHeader className="pt-8">
                <CardTitle>Vertel over uw familie</CardTitle>
                <CardDescription>
                  Deel uw familienaam, oorsprong en kernwaarden
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  We beginnen met het verzamelen van informatie over uw familiegeschiedenis,
                  tradities en de waarden die belangrijk voor u zijn.
                </p>
              </CardContent>
            </Card>

            <Card className="relative border-2 hover:border-blue-200 transition-colors">
              <div className="absolute -top-4 left-6 bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">
                2
              </div>
              <CardHeader className="pt-8">
                <CardTitle>Kies uw symbolen</CardTitle>
                <CardDescription>
                  Selecteer elementen die uw familie vertegenwoordigen
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Op basis van de etymologie van uw naam en uw waarden krijgt u
                  gepersonaliseerde suggesties voor symbolen, kleuren en motto&apos;s.
                </p>
              </CardContent>
            </Card>

            <Card className="relative border-2 hover:border-blue-200 transition-colors">
              <div className="absolute -top-4 left-6 bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">
                3
              </div>
              <CardHeader className="pt-8">
                <CardTitle>Ontvang uw wapen</CardTitle>
                <CardDescription>
                  Download en deel uw unieke familiewapen
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Uw wapenschild wordt gegenereerd volgens heraldische regels,
                  compleet met een presentatie die de betekenis uitlegt.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Traditionele heraldiek,{' '}
                <span className="text-blue-600">moderne technologie</span>
              </h2>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                    <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <strong className="text-gray-900">Heraldische regels</strong>
                    <p className="text-gray-600">Elk ontwerp volgt de traditionele tinctuur-regel en heraldische conventies</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                    <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <strong className="text-gray-900">Etymologie-analyse</strong>
                    <p className="text-gray-600">Ontdek de betekenis van uw familienaam en krijg relevante suggesties</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                    <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <strong className="text-gray-900">Blazoen in 3 talen</strong>
                    <p className="text-gray-600">Ontvang de officiële heraldische beschrijving in Nederlands, Engels en Frans</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1">
                    <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <strong className="text-gray-900">Presentatie inbegrepen</strong>
                    <p className="text-gray-600">Een professionele presentatie die elk element van uw wapen uitlegt</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-8 flex items-center justify-center">
                {/* Placeholder for example shield */}
                <div className="text-center text-white">
                  <svg className="w-32 h-40 mx-auto mb-4 opacity-80" viewBox="0 0 100 120">
                    <path
                      fill="currentColor"
                      d="M50 0 L100 20 L100 60 Q100 100 50 120 Q0 100 0 60 L0 20 Z"
                    />
                  </svg>
                  <p className="text-lg font-medium">Uw wapenschild hier</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Examples Section */}
      <section id="examples" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Voorbeelden
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Laat u inspireren door deze familiewapens
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Example 1 */}
            <Card className="overflow-hidden">
              <div className="aspect-square bg-gradient-to-br from-blue-700 to-blue-900 flex items-center justify-center p-6">
                <div className="text-white text-center">
                  <svg className="w-24 h-28 mx-auto" viewBox="0 0 100 120">
                    <path fill="#0066B3" d="M50 0 L100 20 L100 60 Q100 100 50 120 Q0 100 0 60 L0 20 Z" />
                    <path fill="#FFFFFF" d="M30 80 L50 60 L70 80 L70 95 L30 95 Z" opacity="0.9" />
                    <circle fill="#FFD700" cx="50" cy="35" r="8" />
                  </svg>
                </div>
              </div>
              <CardHeader>
                <CardTitle>Familie Eggermont</CardTitle>
                <CardDescription>&quot;Levando Alios Ascendimus&quot;</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Azuur met drieberg van zilver, achtpuntige ster van goud
                </p>
              </CardContent>
            </Card>

            {/* Example 2 */}
            <Card className="overflow-hidden">
              <div className="aspect-square bg-gradient-to-br from-red-700 to-red-900 flex items-center justify-center p-6">
                <div className="text-white text-center">
                  <svg className="w-24 h-28 mx-auto" viewBox="0 0 100 120">
                    <path fill="#C41E3A" d="M50 0 L100 20 L100 60 Q100 100 50 120 Q0 100 0 60 L0 20 Z" />
                    <path fill="#FFD700" d="M35 30 L50 70 L65 30 L55 30 L50 50 L45 30 Z" />
                  </svg>
                </div>
              </div>
              <CardHeader>
                <CardTitle>Familie Vanderberg</CardTitle>
                <CardDescription>&quot;Fortis in Arduis&quot;</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Keel met chevron van goud
                </p>
              </CardContent>
            </Card>

            {/* Example 3 */}
            <Card className="overflow-hidden">
              <div className="aspect-square bg-gradient-to-br from-green-700 to-green-900 flex items-center justify-center p-6">
                <div className="text-white text-center">
                  <svg className="w-24 h-28 mx-auto" viewBox="0 0 100 120">
                    <path fill="#228B22" d="M50 0 L100 20 L100 60 Q100 100 50 120 Q0 100 0 60 L0 20 Z" />
                    <circle fill="#FFFFFF" cx="50" cy="50" r="20" />
                    <path fill="#228B22" d="M45 40 L50 60 L55 40 L50 35 Z" />
                  </svg>
                </div>
              </div>
              <CardHeader>
                <CardTitle>Familie De Wilde</CardTitle>
                <CardDescription>&quot;Crescit Eundo&quot;</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Sinopel met eikenboom van zilver
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Klaar om te beginnen?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Ontwerp vandaag nog uw eigen familiewapen en geef uw familiegeschiedenis een blijvend symbool.
          </p>
          <Link href="/wizard">
            <Button size="lg" variant="secondary" className="text-lg px-8 py-6">
              Start uw ontwerp
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
