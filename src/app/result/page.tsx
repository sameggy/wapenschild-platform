'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDesignStore } from '@/store/designStore';
import { getColorById, getElementById, getValueById } from '@/lib/heraldry';

export default function ResultPage() {
  const router = useRouter();
  const {
    familyInfo,
    values,
    etymology,
    coatOfArmsConfig,
    blazon,
    generatedImageUrl,
    resetDesign,
  } = useDesignStore();

  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [pdfData, setPdfData] = useState<string | null>(null);
  const [pdfFilename, setPdfFilename] = useState<string>('');
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [showPDFPreview, setShowPDFPreview] = useState(false);

  if (!coatOfArmsConfig || !familyInfo || !generatedImageUrl) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-md mx-auto">
          <CardContent className="py-16 text-center">
            <p className="text-gray-600 mb-4">
              Geen resultaat gevonden. Begin opnieuw met de wizard.
            </p>
            <Button onClick={() => router.push('/wizard')}>
              Start opnieuw
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const fieldColor = getColorById(coatOfArmsConfig.fieldColor);
  const mainCharge = getElementById(coatOfArmsConfig.mainCharge);
  const chiefElements = coatOfArmsConfig.chiefElements
    .map((id) => getElementById(id))
    .filter(Boolean);
  const selectedMotto = coatOfArmsConfig.motto
    ? { latin: coatOfArmsConfig.motto, translation: coatOfArmsConfig.mottoTranslation }
    : null;
  const selectedValueNames = values?.selectedValues
    .map((id) => getValueById(id)?.name.nl)
    .filter(Boolean) || [];

  const handleGeneratePDF = async () => {
    setIsGeneratingPDF(true);
    setPdfError(null);

    try {
      const response = await fetch('/api/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          familyName: familyInfo.familyName,
          etymology,
          config: coatOfArmsConfig,
          blazon,
          imageUrl: generatedImageUrl,
          values: values?.selectedValues || [],
        }),
      });

      const data = await response.json();

      if (data.success && data.pdfData) {
        setPdfData(data.pdfData);
        setPdfFilename(data.filename);
        setShowPDFPreview(true);
      } else {
        setPdfError(data.error || 'Kon PDF niet genereren');
      }
    } catch (err) {
      console.error('PDF generation error:', err);
      setPdfError('Er is een fout opgetreden');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleDownloadPDF = () => {
    if (pdfData) {
      const link = document.createElement('a');
      link.href = pdfData;
      link.download = pdfFilename || `wapenschild-${familyInfo?.familyName.toLowerCase()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleDownloadPNG = () => {
    if (generatedImageUrl) {
      // Create download link
      const link = document.createElement('a');
      link.href = generatedImageUrl;
      link.download = `wapenschild-${familyInfo.familyName.toLowerCase()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleStartOver = () => {
    resetDesign();
    router.push('/wizard');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">
            Uw Familiewapen is klaar!
          </h1>
          <p className="text-xl text-gray-600">
            Familie {familyInfo.familyName}
          </p>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Shield Display */}
          <Card>
            <CardContent className="p-6">
              <div className="aspect-[3/4] bg-gradient-to-br from-gray-100 to-gray-50 rounded-lg flex items-center justify-center p-8">
                <Image
                  src={generatedImageUrl}
                  alt={`Wapenschild ${familyInfo.familyName}`}
                  width={400}
                  height={533}
                  className="max-w-full max-h-full object-contain drop-shadow-lg"
                />
              </div>

              {selectedMotto && (
                <div className="text-center mt-6">
                  <p className="text-xl font-medium italic">
                    &quot;{selectedMotto.latin}&quot;
                  </p>
                  <p className="text-gray-600 mt-1">{selectedMotto.translation}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Details */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Download & Delen</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  onClick={handleDownloadPNG}
                  className="w-full"
                  size="lg"
                >
                  Download Wapenschild (PNG)
                </Button>

                <Button
                  onClick={handleGeneratePDF}
                  disabled={isGeneratingPDF}
                  variant="outline"
                  className="w-full"
                  size="lg"
                >
                  {isGeneratingPDF
                    ? 'PDF genereren...'
                    : pdfData
                    ? 'Bekijk Presentatie PDF'
                    : 'Genereer Presentatie PDF'}
                </Button>

                {pdfError && (
                  <p className="text-sm text-red-600">{pdfError}</p>
                )}

                {pdfData && (
                  <div className="flex gap-2">
                    <Button
                      onClick={() => setShowPDFPreview(true)}
                      variant="secondary"
                      className="flex-1"
                    >
                      Bekijk PDF
                    </Button>
                    <Button
                      onClick={handleDownloadPDF}
                      variant="default"
                      className="flex-1"
                    >
                      Download PDF
                    </Button>
                  </div>
                )}

                <div className="border-t pt-4 mt-4">
                  <p className="text-sm text-gray-500 mb-2">Pro features (binnenkort):</p>
                  <Button variant="outline" disabled className="w-full mb-2">
                    Download SVG (Vector)
                  </Button>
                  <Button variant="outline" disabled className="w-full">
                    Download Hoge Resolutie
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Samenvatting</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="elements">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="elements">Elementen</TabsTrigger>
                    <TabsTrigger value="values">Waarden</TabsTrigger>
                    <TabsTrigger value="blazon">Blazoen</TabsTrigger>
                  </TabsList>

                  <TabsContent value="elements" className="space-y-4 mt-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded border"
                        style={{ backgroundColor: fieldColor?.hex }}
                      />
                      <div>
                        <p className="text-sm text-gray-500">Veld</p>
                        <p className="font-medium">{fieldColor?.name.nl}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">Hoofdelement</p>
                      <p className="font-medium">{mainCharge?.name.nl}</p>
                    </div>

                    {chiefElements.length > 0 && (
                      <div>
                        <p className="text-sm text-gray-500">Schildhoofd</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {chiefElements.map((el) => (
                            <Badge key={el?.id} variant="secondary">
                              {el?.name.nl}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="values" className="mt-4">
                    <div className="flex flex-wrap gap-2">
                      {selectedValueNames.map((name, i) => (
                        <Badge key={i} variant="outline">
                          {name}
                        </Badge>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="blazon" className="space-y-3 mt-4">
                    {blazon && (
                      <>
                        <div>
                          <p className="text-xs text-gray-500 uppercase">Nederlands</p>
                          <p className="text-sm italic">{blazon.nl}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase">English</p>
                          <p className="text-sm italic text-gray-700">{blazon.en}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 uppercase">Français</p>
                          <p className="text-sm italic text-gray-700">{blazon.fr}</p>
                        </div>
                      </>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Etymology Section */}
        {etymology && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Etymologie: {familyInfo.familyName}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg">{etymology.meaning}</p>
              {etymology.components && etymology.components.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {etymology.components.map((comp, i) => (
                    <Badge key={i} variant="outline" className="text-sm">
                      <strong>{comp.part}</strong>: {comp.meaning}
                    </Badge>
                  ))}
                </div>
              )}
              {etymology.language && (
                <p className="text-sm text-gray-500 mt-2">
                  Taal: {etymology.language}
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="flex justify-center gap-4 mt-12">
          <Button variant="outline" onClick={handleStartOver}>
            Nieuw wapenschild maken
          </Button>
          <Button onClick={() => router.push('/configurator')}>
            Terug naar configurator
          </Button>
        </div>
      </div>

      {/* PDF Preview Modal */}
      {showPDFPreview && pdfData && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-4xl h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-xl font-bold">
                Presentatie: Familie {familyInfo.familyName}
              </h2>
              <div className="flex gap-2">
                <Button onClick={handleDownloadPDF} variant="default">
                  Download PDF
                </Button>
                <Button
                  onClick={() => setShowPDFPreview(false)}
                  variant="outline"
                >
                  Sluiten
                </Button>
              </div>
            </div>

            {/* PDF Viewer */}
            <div className="flex-1 overflow-hidden">
              <iframe
                src={pdfData}
                className="w-full h-full"
                title="PDF Preview"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
