'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDesignStore } from '@/store/designStore';
import {
  ELEMENTS,
  COLORS,
  generateSuggestions,
  generateIntegratedRecommendations,
  getAllMottos,
  getValidChargeColors,
} from '@/lib/heraldry';
import { cn } from '@/lib/utils';
import type { DesignSuggestions, IntegratedRecommendation } from '@/types/design';

interface GeneratedMotto {
  latin: string;
  translation: string;
  explanation: string;
}

export function ElementSelectionStep() {
  const router = useRouter();
  const {
    familyInfo,
    values,
    etymology,
    elementSelection,
    setElementSelection,
    setCurrentStep,
  } = useDesignStore();

  const [suggestions, setSuggestions] = useState<DesignSuggestions | null>(null);
  const [recommendations, setRecommendations] = useState<IntegratedRecommendation[]>([]);
  const [selectedRecommendation, setSelectedRecommendation] = useState<string | null>(null);
  const [selectedMainCharge, setSelectedMainCharge] = useState(elementSelection?.mainCharge || '');
  const [selectedSecondaryCharges, setSelectedSecondaryCharges] = useState<string[]>(
    elementSelection?.secondaryCharges || []
  );
  const [selectedChiefElements, setSelectedChiefElements] = useState<string[]>(
    elementSelection?.chiefElements || []
  );
  const [selectedFieldColor, setSelectedFieldColor] = useState(elementSelection?.fieldColor || '');
  const [selectedChargeColors, setSelectedChargeColors] = useState<string[]>(
    elementSelection?.chargeColors || []
  );
  const [selectedMotto, setSelectedMotto] = useState(elementSelection?.motto || '');
  const [selectedMottoId, setSelectedMottoId] = useState(elementSelection?.mottoId || '');
  const [customMotto, setCustomMotto] = useState('');
  const [generatedMottos, setGeneratedMottos] = useState<GeneratedMotto[]>([]);
  const [isGeneratingMottos, setIsGeneratingMottos] = useState(false);
  const [mottoError, setMottoError] = useState<string | null>(null);

  const allMottos = getAllMottos();

  // Generate suggestions and recommendations on mount
  useEffect(() => {
    if (familyInfo && values && etymology) {
      const input = {
        familyName: familyInfo.familyName,
        etymology,
        selectedValues: values.selectedValues,
        professions: values.professions,
      };

      const sugg = generateSuggestions(input);
      setSuggestions(sugg);

      // Generate integrated recommendations
      const recs = generateIntegratedRecommendations(input);
      setRecommendations(recs);

      // Pre-select first recommendation if nothing selected
      if (!selectedMainCharge && recs.length > 0) {
        const firstRec = recs[0];
        setSelectedRecommendation(firstRec.id);
        setSelectedMainCharge(firstRec.mainElement.id);
        setSelectedFieldColor(firstRec.fieldColor.id);
        if (firstRec.chiefElements) {
          setSelectedChiefElements(firstRec.chiefElements.map(e => e.id));
        }
      } else if (!selectedMainCharge && sugg.elements.length > 0) {
        setSelectedMainCharge(sugg.elements[0].id);
      }
      if (!selectedFieldColor && sugg.colors.length > 0) {
        setSelectedFieldColor(sugg.colors[0].id);
      }
    }
  }, [familyInfo, values, etymology]);

  const validChargeColors = selectedFieldColor ? getValidChargeColors(selectedFieldColor) : [];

  const handleSelectMotto = (mottoId: string) => {
    const motto = allMottos.find((m) => m.id === mottoId);
    if (motto) {
      setSelectedMottoId(mottoId);
      setSelectedMotto(motto.latin);
      setCustomMotto('');
    }
  };

  const handleSelectGeneratedMotto = (motto: GeneratedMotto) => {
    setSelectedMottoId('custom-generated');
    setSelectedMotto(motto.latin);
    setCustomMotto('');
  };

  const handleSelectCustomMotto = () => {
    if (customMotto.trim()) {
      setSelectedMottoId('custom');
      setSelectedMotto(customMotto.trim());
    }
  };

  const handleSelectRecommendation = (rec: IntegratedRecommendation) => {
    setSelectedRecommendation(rec.id);
    setSelectedMainCharge(rec.mainElement.id);
    setSelectedFieldColor(rec.fieldColor.id);
    setSelectedChiefElements(rec.chiefElements?.map(e => e.id) || []);
  };

  const generateCustomMottos = async () => {
    if (!familyInfo) return;

    setIsGeneratingMottos(true);
    setMottoError(null);

    try {
      const response = await fetch('/api/generate-mottos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          familyName: familyInfo.familyName,
          etymology,
          selectedValues: values?.selectedValues || [],
          professions: values?.professions || [],
        }),
      });

      const data = await response.json();

      if (data.success && data.mottos) {
        setGeneratedMottos(data.mottos);
      } else {
        setMottoError(data.error || 'Kon geen motto\'s genereren');
      }
    } catch (error) {
      console.error('Generate mottos error:', error);
      setMottoError('Er is een fout opgetreden');
    } finally {
      setIsGeneratingMottos(false);
    }
  };

  const toggleSecondaryCharge = (elementId: string) => {
    setSelectedSecondaryCharges((prev) =>
      prev.includes(elementId)
        ? prev.filter((id) => id !== elementId)
        : prev.length < 2
        ? [...prev, elementId]
        : prev
    );
  };

  const toggleChiefElement = (elementId: string) => {
    setSelectedChiefElements((prev) =>
      prev.includes(elementId)
        ? prev.filter((id) => id !== elementId)
        : prev.length < 3
        ? [...prev, elementId]
        : prev
    );
  };

  const handleSubmit = () => {
    if (!selectedMainCharge || !selectedFieldColor) {
      alert('Selecteer minimaal een hoofdelement en een veldkleur');
      return;
    }

    setElementSelection({
      mainCharge: selectedMainCharge,
      secondaryCharges: selectedSecondaryCharges,
      chiefElements: selectedChiefElements,
      fieldColor: selectedFieldColor,
      chargeColors: selectedChargeColors,
      motto: selectedMotto,
      mottoId: selectedMottoId,
    });
    setCurrentStep(5);
    router.push('/wizard/step-5');
  };

  const handleBack = () => {
    setCurrentStep(3);
    router.push('/wizard/step-3');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Elementen & Kleuren</CardTitle>
          <CardDescription>
            Selecteer de elementen, kleuren en het motto voor uw wapenschild.
            We hebben suggesties gedaan op basis van uw input.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Integrated Recommendations */}
          {recommendations.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-2">Aanbevolen ontwerpen voor familie {familyInfo?.familyName}</h3>
              <p className="text-sm text-gray-500 mb-4">
                Op basis van uw familienaam, waarden en achtergrond hebben we deze complete ontwerpen samengesteld.
                Kies een aanbeveling of pas handmatig aan via de tabs hieronder.
              </p>
              <div className="grid gap-4 md:grid-cols-3">
                {recommendations.map((rec) => (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => handleSelectRecommendation(rec)}
                    className={cn(
                      'p-4 rounded-lg border-2 text-left transition-all relative',
                      selectedRecommendation === rec.id
                        ? 'border-green-500 bg-green-50 ring-2 ring-green-200'
                        : 'border-gray-200 hover:border-green-300 hover:bg-green-50/50'
                    )}
                  >
                    {selectedRecommendation === rec.id && (
                      <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded">
                        Geselecteerd
                      </div>
                    )}
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-12 h-12 rounded border-2 border-gray-300 flex items-center justify-center"
                        style={{ backgroundColor: rec.fieldColor.hex }}
                      >
                        <div
                          className="w-6 h-6 rounded-full"
                          style={{ backgroundColor: rec.chargeColor.hex }}
                        />
                      </div>
                      <div>
                        <p className="font-semibold">{rec.mainElement.name}</p>
                        <p className="text-xs text-gray-500">
                          {rec.fieldColor.name} veld, {rec.chargeColor.name} symbolen
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{rec.explanation}</p>
                    {rec.chiefElements && rec.chiefElements.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        <span className="text-xs text-gray-500">Extra elementen:</span>
                        {rec.chiefElements.map((el) => (
                          <Badge key={el.id} variant="outline" className="text-xs">
                            {el.name}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <div className="mt-2 flex items-center gap-1">
                      <span className="text-xs text-gray-400">Geschiktheid:</span>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <div
                            key={i}
                            className={cn(
                              'w-2 h-2 rounded-full mr-0.5',
                              i < Math.round(rec.suitabilityScore / 2)
                                ? 'bg-green-500'
                                : 'bg-gray-200'
                            )}
                          />
                        ))}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold mb-2">Handmatige aanpassingen</h3>
            <p className="text-sm text-gray-500 mb-4">
              Wilt u zelf elementen kiezen? Gebruik de tabs hieronder.
            </p>
          </div>

          <Tabs defaultValue="elements" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="elements">Elementen</TabsTrigger>
              <TabsTrigger value="colors">Kleuren</TabsTrigger>
              <TabsTrigger value="motto">Motto</TabsTrigger>
            </TabsList>

            {/* Elements Tab */}
            <TabsContent value="elements" className="space-y-6 mt-6">
              {/* Main Charge */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Hoofdelement *</Label>
                <p className="text-sm text-gray-500">
                  Het centrale symbool van uw schild. Dit is het belangrijkste element dat uw familie vertegenwoordigt.
                </p>

                {/* Suggested Elements with detailed explanations */}
                {suggestions?.elements && suggestions.elements.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-blue-600 mb-2">
                      Passend bij uw familie:
                    </p>
                    <div className="space-y-3">
                      {suggestions.elements.slice(0, 4).map((sugg) => {
                        const element = ELEMENTS.find((e) => e.id === sugg.id);
                        if (!element) return null;
                        return (
                          <button
                            key={sugg.id}
                            type="button"
                            onClick={() => {
                              setSelectedMainCharge(sugg.id);
                              setSelectedRecommendation(null);
                            }}
                            className={cn(
                              'w-full p-4 rounded-lg border-2 text-left transition-all',
                              selectedMainCharge === sugg.id
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 hover:border-blue-200 hover:bg-blue-50/30'
                            )}
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-semibold text-base">{element.name.nl}</div>
                                <div className="text-sm text-gray-600 mt-1">
                                  <strong>Symboliek:</strong> {element.symbolism.nl}
                                </div>
                              </div>
                              {selectedMainCharge === sugg.id && (
                                <Badge className="bg-blue-500">Geselecteerd</Badge>
                              )}
                            </div>
                            <div className="text-sm text-blue-700 mt-2 bg-blue-100 rounded px-2 py-1">
                              <strong>Waarom voor u:</strong> {sugg.reason}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* All Elements - collapsed by default */}
                <details className="mt-4 bg-gray-50 rounded-lg p-3">
                  <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-900 font-medium">
                    Alle {ELEMENTS.length} heraldische elementen bekijken
                  </summary>
                  <p className="text-xs text-gray-500 mt-2 mb-3">
                    Dit zijn de meest voorkomende elementen in de Europese heraldiek.
                    Klik op een element om het te selecteren.
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {ELEMENTS.map((element) => (
                      <button
                        key={element.id}
                        type="button"
                        onClick={() => {
                          setSelectedMainCharge(element.id);
                          setSelectedRecommendation(null);
                        }}
                        className={cn(
                          'p-2 rounded border text-left text-sm transition-all',
                          selectedMainCharge === element.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        )}
                        title={element.symbolism.nl}
                      >
                        {element.name.nl}
                      </button>
                    ))}
                  </div>
                </details>
              </div>

              {/* Chief Elements */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Schildhoofd elementen (optioneel)</Label>
                <p className="text-sm text-gray-500">
                  Extra elementen bovenaan het schild (max 3)
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {ELEMENTS.filter((e) => e.id !== selectedMainCharge).slice(0, 12).map((element) => (
                    <button
                      key={element.id}
                      type="button"
                      onClick={() => toggleChiefElement(element.id)}
                      className={cn(
                        'p-2 rounded border text-left text-sm transition-all',
                        selectedChiefElements.includes(element.id)
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      {element.name.nl}
                    </button>
                  ))}
                </div>
                {selectedChiefElements.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <span className="text-sm text-gray-500">Geselecteerd:</span>
                    {selectedChiefElements.map((id) => {
                      const el = ELEMENTS.find((e) => e.id === id);
                      return (
                        <Badge key={id} variant="secondary">
                          {el?.name.nl}
                        </Badge>
                      );
                    })}
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Colors Tab */}
            <TabsContent value="colors" className="space-y-6 mt-6">
              {/* Field Color */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Veldkleur (achtergrond) *</Label>
                <p className="text-sm text-gray-500">
                  De achtergrondkleur van uw schild
                </p>

                {/* Suggested Colors */}
                {suggestions?.colors && suggestions.colors.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-blue-600 mb-2">Aanbevolen voor u:</p>
                    <div className="grid grid-cols-2 gap-3">
                      {suggestions.colors.map((sugg) => {
                        const color = COLORS.find((c) => c.id === sugg.id);
                        if (!color) return null;
                        return (
                          <button
                            key={sugg.id}
                            type="button"
                            onClick={() => setSelectedFieldColor(sugg.id)}
                            className={cn(
                              'p-3 rounded-lg border-2 text-left transition-all flex items-center gap-3',
                              selectedFieldColor === sugg.id
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 hover:border-gray-300'
                            )}
                          >
                            <div
                              className="w-10 h-10 rounded border"
                              style={{ backgroundColor: color.hex }}
                            />
                            <div>
                              <div className="font-medium text-sm">{color.name.nl}</div>
                              <div className="text-xs text-gray-500">{color.meaning.nl}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* All Colors */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {COLORS.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setSelectedFieldColor(color.id)}
                      className={cn(
                        'p-3 rounded-lg border-2 text-left transition-all',
                        selectedFieldColor === color.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      <div
                        className="w-full h-8 rounded mb-2 border"
                        style={{ backgroundColor: color.hex }}
                      />
                      <div className="font-medium text-sm">{color.name.nl}</div>
                      <div className="text-xs text-gray-500">{color.isMetal ? 'Metaal' : 'Kleur'}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Valid Charge Colors Info */}
              {selectedFieldColor && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm text-amber-800">
                    <strong>Tinctuur-regel:</strong> Op een {COLORS.find((c) => c.id === selectedFieldColor)?.isMetal ? 'metalen' : 'gekleurde'} achtergrond
                    mogen alleen {COLORS.find((c) => c.id === selectedFieldColor)?.isMetal ? 'kleuren' : 'metalen'} worden gebruikt voor de symbolen.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {validChargeColors.map((colorId) => {
                      const color = COLORS.find((c) => c.id === colorId);
                      return (
                        <Badge key={colorId} variant="outline" className="gap-1">
                          <div
                            className="w-3 h-3 rounded-full border"
                            style={{ backgroundColor: color?.hex }}
                          />
                          {color?.name.nl}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Motto Tab */}
            <TabsContent value="motto" className="space-y-6 mt-6">
              <div className="space-y-3">
                <Label className="text-base font-semibold">Wapenspreuk</Label>
                <p className="text-sm text-gray-500">
                  Een Latijns motto dat de waarden van uw familie uitdrukt. Laat AI een uniek motto voor uw familie bedenken.
                </p>

                {/* Generate Custom Mottos Button */}
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 border border-purple-200">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-purple-900">Persoonlijk motto genereren</p>
                      <p className="text-sm text-purple-700">
                        Laat AI een uniek motto maken gebaseerd op uw familienaam en waarden
                      </p>
                    </div>
                    <Button
                      type="button"
                      onClick={generateCustomMottos}
                      disabled={isGeneratingMottos}
                      className="bg-purple-600 hover:bg-purple-700"
                    >
                      {isGeneratingMottos ? 'Genereren...' : 'Genereer motto\'s'}
                    </Button>
                  </div>
                  {mottoError && (
                    <p className="text-red-600 text-sm mt-2">{mottoError}</p>
                  )}
                </div>

                {/* Generated Mottos */}
                {generatedMottos.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-purple-600 mb-2">
                      Speciaal voor familie {familyInfo?.familyName} gegenereerd:
                    </p>
                    <div className="space-y-3">
                      {generatedMottos.map((motto, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => handleSelectGeneratedMotto(motto)}
                          className={cn(
                            'w-full p-4 rounded-lg border-2 text-left transition-all',
                            selectedMotto === motto.latin
                              ? 'border-purple-500 bg-purple-50'
                              : 'border-purple-200 bg-purple-50/50 hover:border-purple-300'
                          )}
                        >
                          <div className="font-medium text-lg italic">&quot;{motto.latin}&quot;</div>
                          <div className="text-sm text-gray-700 mt-1">{motto.translation}</div>
                          <div className="text-xs text-purple-600 mt-2 bg-purple-100 rounded px-2 py-1 inline-block">
                            {motto.explanation}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Standard Suggested Mottos */}
                {suggestions?.mottos && suggestions.mottos.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-blue-600 mb-2">Klassieke motto&apos;s passend bij uw waarden:</p>
                    <div className="space-y-3">
                      {suggestions.mottos.slice(0, 3).map((sugg) => {
                        const motto = allMottos.find((m) => m.id === sugg.id);
                        if (!motto) return null;
                        return (
                          <button
                            key={sugg.id}
                            type="button"
                            onClick={() => handleSelectMotto(sugg.id)}
                            className={cn(
                              'w-full p-4 rounded-lg border-2 text-left transition-all',
                              selectedMottoId === sugg.id
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 hover:border-gray-300'
                            )}
                          >
                            <div className="font-medium text-lg italic">&quot;{motto.latin}&quot;</div>
                            <div className="text-sm text-gray-700 mt-1">
                              {motto.translation.nl}
                            </div>
                            <div className="text-xs text-gray-500 mt-2">{sugg.reason}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Custom Motto Input */}
                <div className="border-t pt-4 mt-4">
                  <Label className="text-sm font-medium mb-2 block">Of voer een eigen motto in:</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Uw eigen Latijns of Nederlands motto..."
                      value={customMotto}
                      onChange={(e) => setCustomMotto(e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleSelectCustomMotto}
                      disabled={!customMotto.trim()}
                    >
                      Gebruik
                    </Button>
                  </div>
                </div>

                {/* All Mottos */}
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-900">
                    Bekijk alle klassieke motto&apos;s
                  </summary>
                  <div className="space-y-2 mt-3">
                    {allMottos.map((motto) => (
                      <button
                        key={motto.id}
                        type="button"
                        onClick={() => handleSelectMotto(motto.id)}
                        className={cn(
                          'w-full p-3 rounded border text-left transition-all',
                          selectedMottoId === motto.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        )}
                      >
                        <div className="font-medium italic">&quot;{motto.latin}&quot;</div>
                        <div className="text-sm text-gray-600">{motto.translation.nl}</div>
                      </button>
                    ))}
                  </div>
                </details>
              </div>

              {selectedMotto && (
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500 mb-1">Geselecteerd motto</p>
                  <p className="text-xl font-medium italic">&quot;{selectedMotto}&quot;</p>
                </div>
              )}
            </TabsContent>
          </Tabs>

          {/* Navigation */}
          <div className="flex justify-between pt-8 border-t mt-8">
            <Button type="button" variant="outline" onClick={handleBack}>
              Vorige
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!selectedMainCharge || !selectedFieldColor}
            >
              Naar bevestiging
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
