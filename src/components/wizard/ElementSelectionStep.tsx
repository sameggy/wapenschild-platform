'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDesignStore } from '@/store/designStore';
import {
  ELEMENTS,
  COLORS,
  generateSuggestions,
  getAllMottos,
  getValidChargeColors,
} from '@/lib/heraldry';
import { cn } from '@/lib/utils';
import type { DesignSuggestions } from '@/types/design';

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

  const allMottos = getAllMottos();

  // Generate suggestions on mount
  useEffect(() => {
    if (familyInfo && values && etymology) {
      const sugg = generateSuggestions({
        familyName: familyInfo.familyName,
        etymology,
        selectedValues: values.selectedValues,
        professions: values.professions,
      });
      setSuggestions(sugg);

      // Pre-select first suggestions if nothing selected
      if (!selectedMainCharge && sugg.elements.length > 0) {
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
                  Het centrale symbool van uw schild
                </p>

                {/* Suggested Elements */}
                {suggestions?.elements && suggestions.elements.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-blue-600 mb-2">Aanbevolen voor u:</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {suggestions.elements.map((sugg) => {
                        const element = ELEMENTS.find((e) => e.id === sugg.id);
                        if (!element) return null;
                        return (
                          <button
                            key={sugg.id}
                            type="button"
                            onClick={() => setSelectedMainCharge(sugg.id)}
                            className={cn(
                              'p-3 rounded-lg border-2 text-left transition-all',
                              selectedMainCharge === sugg.id
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-blue-200 bg-blue-50/50 hover:border-blue-300'
                            )}
                          >
                            <div className="font-medium text-sm">{element.name.nl}</div>
                            <div className="text-xs text-gray-500 mt-1">{sugg.reason}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* All Elements */}
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-900">
                    Bekijk alle elementen
                  </summary>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3">
                    {ELEMENTS.map((element) => (
                      <button
                        key={element.id}
                        type="button"
                        onClick={() => setSelectedMainCharge(element.id)}
                        className={cn(
                          'p-2 rounded border text-left text-sm transition-all',
                          selectedMainCharge === element.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        )}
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
                  Een Latijns motto dat de waarden van uw familie uitdrukt
                </p>

                {/* Suggested Mottos */}
                {suggestions?.mottos && suggestions.mottos.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-blue-600 mb-2">Aanbevolen voor u:</p>
                    <div className="space-y-3">
                      {suggestions.mottos.map((sugg) => {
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
                                : 'border-blue-200 bg-blue-50/50 hover:border-blue-300'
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

                {/* All Mottos */}
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-900">
                    Bekijk alle motto&apos;s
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
