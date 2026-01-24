'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useDesignStore } from '@/store/designStore';
import {
  getElementById,
  getColorById,
  getMottoById,
  getValueById,
  generateBlazon,
} from '@/lib/heraldry';
import type { CoatOfArmsConfig } from '@/types/heraldry';

export function ConfirmationStep() {
  const router = useRouter();
  const {
    familyInfo,
    values,
    etymology,
    elementSelection,
    setCoatOfArmsConfig,
    setBlazon,
    setCurrentStep,
  } = useDesignStore();

  const [isGenerating, setIsGenerating] = useState(false);

  // Build the config and blazon
  const config: CoatOfArmsConfig | null = elementSelection
    ? {
        shieldShape: 'french',
        fieldColor: elementSelection.fieldColor,
        mainCharge: elementSelection.mainCharge,
        secondaryCharges: elementSelection.secondaryCharges,
        chiefElements: elementSelection.chiefElements,
        crestElement: undefined,
        mantlingColors: [elementSelection.fieldColor, 'argent'],
        motto: elementSelection.motto,
        mottoTranslation: elementSelection.mottoId
          ? getMottoById(elementSelection.mottoId)?.translation.nl || ''
          : '',
      }
    : null;

  const blazon = config ? generateBlazon(config) : null;

  const mainCharge = elementSelection ? getElementById(elementSelection.mainCharge) : null;
  const fieldColor = elementSelection ? getColorById(elementSelection.fieldColor) : null;
  const chiefElements = elementSelection?.chiefElements.map((id) => getElementById(id)).filter(Boolean) || [];
  const selectedMotto = elementSelection?.mottoId ? getMottoById(elementSelection.mottoId) : null;
  const selectedValueNames = values?.selectedValues.map((id) => getValueById(id)?.name.nl).filter(Boolean) || [];

  const handleGenerate = async () => {
    if (!config || !blazon) return;

    setIsGenerating(true);
    setCoatOfArmsConfig(config);
    setBlazon(blazon);

    // Navigate to configurator
    router.push('/configurator');
  };

  const handleBack = () => {
    setCurrentStep(4);
    router.push('/wizard/step-4');
  };

  if (!elementSelection || !familyInfo) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-gray-600">Geen gegevens gevonden. Start opnieuw.</p>
            <Button onClick={() => router.push('/wizard')} className="mt-4">
              Opnieuw beginnen
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Bevestiging</CardTitle>
          <CardDescription>
            Controleer uw selecties voordat we uw wapenschild genereren.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Family Info Summary */}
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="font-semibold text-lg mb-4 text-blue-900">Familie Informatie</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-blue-600">Familienaam</p>
                <p className="font-medium text-blue-900">{familyInfo.familyName}</p>
              </div>
              <div>
                <p className="text-sm text-blue-600">Oorsprong</p>
                <p className="font-medium text-blue-900">
                  {familyInfo.originRegion && `${familyInfo.originRegion}, `}
                  {familyInfo.originCountry}
                </p>
              </div>
              {etymology && (
                <div className="md:col-span-2">
                  <p className="text-sm text-blue-600">Betekenis naam</p>
                  <p className="text-blue-900">{etymology.meaning}</p>
                </div>
              )}
            </div>
          </div>

          {/* Values Summary */}
          <div>
            <h3 className="font-semibold text-lg mb-3">Kernwaarden</h3>
            <div className="flex flex-wrap gap-2">
              {selectedValueNames.map((name, i) => (
                <Badge key={i} variant="secondary" className="text-sm">
                  {name}
                </Badge>
              ))}
            </div>
          </div>

          {/* Shield Elements */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-lg mb-3">Schild Elementen</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-lg border flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: fieldColor?.hex || '#ccc' }}
                  >
                    {fieldColor?.name.nl.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Veldkleur</p>
                    <p className="font-medium">{fieldColor?.name.nl}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Hoofdelement</p>
                  <p className="font-medium">{mainCharge?.name.nl}</p>
                  <p className="text-sm text-gray-600">{mainCharge?.symbolism.nl}</p>
                </div>

                {chiefElements.length > 0 && (
                  <div>
                    <p className="text-sm text-gray-500">Schildhoofd elementen</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {chiefElements.map((el) => (
                        <Badge key={el?.id} variant="outline">
                          {el?.name.nl}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-3">Motto</h3>
              {selectedMotto ? (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-lg font-medium italic mb-2">
                    &quot;{selectedMotto.latin}&quot;
                  </p>
                  <p className="text-gray-600">{selectedMotto.translation.nl}</p>
                  <p className="text-sm text-gray-500 mt-2">{selectedMotto.meaning.nl}</p>
                </div>
              ) : (
                <p className="text-gray-500">Geen motto geselecteerd</p>
              )}
            </div>
          </div>

          {/* Blazon Preview */}
          {blazon && (
            <div>
              <h3 className="font-semibold text-lg mb-3">Heraldische Beschrijving (Blazoen)</h3>
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Nederlands</p>
                  <p className="italic">{blazon.nl}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">English</p>
                  <p className="italic text-gray-700">{blazon.en}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Français</p>
                  <p className="italic text-gray-700">{blazon.fr}</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-4 border-t">
            <Button type="button" variant="outline" onClick={handleBack}>
              Vorige
            </Button>
            <Button onClick={handleGenerate} disabled={isGenerating} size="lg">
              {isGenerating ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Genereren...
                </>
              ) : (
                'Genereer Wapenschild'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
