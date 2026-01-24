'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useDesignStore } from '@/store/designStore';
import {
  getColorById,
  getElementById,
  COLORS,
  ELEMENTS,
  getValidChargeColors,
  generateShieldProposals,
} from '@/lib/heraldry';
import { cn } from '@/lib/utils';
import type { ShieldProposal } from '@/types/heraldry';

export default function ConfiguratorPage() {
  const router = useRouter();
  const {
    familyInfo,
    values,
    etymology,
    elementSelection,
    coatOfArmsConfig,
    blazon,
    generatedImageUrl,
    setCoatOfArmsConfig,
    setGeneratedImageUrl,
    markComplete,
  } = useDesignStore();

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageHistory, setImageHistory] = useState<string[]>([]);
  const [proposals, setProposals] = useState<ShieldProposal[]>([]);
  const [selectedProposal, setSelectedProposal] = useState<string | null>(null);
  const [hasChosenProposal, setHasChosenProposal] = useState(false);

  // Local config state for adjustments
  const [localConfig, setLocalConfig] = useState(coatOfArmsConfig);

  // Generate proposals on mount
  useEffect(() => {
    if (familyInfo && values && etymology) {
      const generatedProposals = generateShieldProposals({
        familyName: familyInfo.familyName,
        etymology,
        selectedValues: values.selectedValues,
        professions: values.professions,
      });
      setProposals(generatedProposals);

      // If we already have a config, we've chosen before
      if (coatOfArmsConfig) {
        setHasChosenProposal(true);
      }
    }
  }, [familyInfo, values, etymology]);

  // Generate image when proposal is confirmed
  useEffect(() => {
    if (hasChosenProposal && !generatedImageUrl && coatOfArmsConfig && blazon) {
      generateImage();
    }
  }, [hasChosenProposal]);

  const generateImage = async () => {
    if (!localConfig || !blazon) return;

    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch('/api/visualize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          config: localConfig,
          blazon,
        }),
      });

      const data = await response.json();

      if (data.success && data.imageUrl) {
        // Save to history
        if (generatedImageUrl) {
          setImageHistory((prev) => [...prev, generatedImageUrl]);
        }
        setGeneratedImageUrl(data.imageUrl);
        setCoatOfArmsConfig(localConfig);
      } else {
        setError(data.error || 'Kon afbeelding niet genereren');
      }
    } catch (err) {
      console.error('Generate error:', err);
      setError('Er is een fout opgetreden bij het genereren');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerate = () => {
    generateImage();
  };

  const handlePreviousVersion = () => {
    if (imageHistory.length > 0) {
      const prevImage = imageHistory[imageHistory.length - 1];
      setImageHistory((prev) => prev.slice(0, -1));
      if (generatedImageUrl) {
        // Current becomes last in history
      }
      setGeneratedImageUrl(prevImage);
    }
  };

  const handleContinue = () => {
    markComplete();
    router.push('/result');
  };

  const handleBack = () => {
    router.push('/wizard/step-5');
  };

  const handleSelectProposal = (proposal: ShieldProposal) => {
    setSelectedProposal(proposal.id);

    // Update local config based on proposal
    const newConfig = {
      ...localConfig,
      shieldShape: proposal.division === 'plain' ? 'french' : `french-${proposal.division}`,
      fieldColor: proposal.fieldColor,
      mainCharge: proposal.mainCharge,
      chiefElements: proposal.chiefElements,
      mantlingColors: [proposal.fieldColor, proposal.chargeColor] as [string, string],
    };
    setLocalConfig(newConfig as typeof coatOfArmsConfig);
  };

  const handleConfirmProposal = () => {
    if (!selectedProposal || !localConfig) return;

    const selectedProp = proposals.find(p => p.id === selectedProposal);
    if (selectedProp) {
      setCoatOfArmsConfig({
        ...localConfig,
        shieldShape: selectedProp.division === 'plain' ? 'french' : `french-${selectedProp.division}`,
        fieldColor: selectedProp.fieldColor,
        mainCharge: selectedProp.mainCharge,
        chiefElements: selectedProp.chiefElements,
        mantlingColors: [selectedProp.fieldColor, selectedProp.chargeColor],
      });
    }
    setHasChosenProposal(true);
  };

  const fieldColor = localConfig ? getColorById(localConfig.fieldColor) : null;
  const mainCharge = localConfig ? getElementById(localConfig.mainCharge) : null;

  if (!familyInfo) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-md mx-auto">
          <CardContent className="py-16 text-center">
            <p className="text-gray-600 mb-4">
              Geen configuratie gevonden. Begin opnieuw met de wizard.
            </p>
            <Button onClick={() => router.push('/wizard')}>
              Start opnieuw
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show proposal selection if not yet chosen
  if (!hasChosenProposal && proposals.length > 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold">Kies uw wapenschild ontwerp</h1>
            <p className="text-gray-600 mt-2">
              Wij hebben 3 ontwerpen voor familie {familyInfo.familyName} samengesteld. Kies het ontwerp dat het beste bij u past.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {proposals.map((proposal) => {
              const fieldColor = getColorById(proposal.fieldColor);
              const chargeColor = getColorById(proposal.chargeColor);
              const mainElement = getElementById(proposal.mainCharge);
              const secondaryFieldColor = proposal.secondaryFieldColor ? getColorById(proposal.secondaryFieldColor) : null;

              return (
                <Card
                  key={proposal.id}
                  className={cn(
                    'cursor-pointer transition-all hover:shadow-lg',
                    selectedProposal === proposal.id
                      ? 'ring-2 ring-green-500 border-green-500'
                      : 'hover:border-green-300'
                  )}
                  onClick={() => handleSelectProposal(proposal)}
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center justify-between">
                      {proposal.name}
                      {selectedProposal === proposal.id && (
                        <Badge className="bg-green-500">Geselecteerd</Badge>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Visual Preview */}
                    <div className="aspect-[3/4] rounded-lg border-2 overflow-hidden relative">
                      {/* Shield shape visualization */}
                      {proposal.division === 'plain' ? (
                        <div
                          className="w-full h-full flex items-center justify-center"
                          style={{ backgroundColor: fieldColor?.hex || '#ccc' }}
                        >
                          <div
                            className="w-16 h-16 rounded-full border-4"
                            style={{
                              backgroundColor: chargeColor?.hex || '#fff',
                              borderColor: chargeColor?.hex || '#fff',
                            }}
                          />
                        </div>
                      ) : proposal.division === 'per-fess' ? (
                        <div className="w-full h-full flex flex-col">
                          <div
                            className="flex-1 flex items-end justify-center pb-2"
                            style={{ backgroundColor: fieldColor?.hex || '#ccc' }}
                          />
                          <div
                            className="flex-1 flex items-start justify-center pt-2"
                            style={{ backgroundColor: secondaryFieldColor?.hex || '#fff' }}
                          />
                          <div
                            className="absolute inset-0 flex items-center justify-center"
                          >
                            <div
                              className="w-16 h-16 rounded-full border-4"
                              style={{
                                backgroundColor: chargeColor?.hex || '#fff',
                                borderColor: chargeColor?.hex || '#fff',
                              }}
                            />
                          </div>
                        </div>
                      ) : proposal.division === 'per-chevron' ? (
                        <div className="w-full h-full relative">
                          <div
                            className="absolute inset-0"
                            style={{ backgroundColor: fieldColor?.hex || '#ccc' }}
                          />
                          <div
                            className="absolute bottom-0 left-0 right-0 h-1/2"
                            style={{
                              backgroundColor: secondaryFieldColor?.hex || '#fff',
                              clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
                            }}
                          />
                          <div
                            className="absolute inset-0 flex items-center justify-center"
                          >
                            <div
                              className="w-12 h-12 rounded-full"
                              style={{ backgroundColor: chargeColor?.hex || '#fff' }}
                            />
                          </div>
                        </div>
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center"
                          style={{ backgroundColor: fieldColor?.hex || '#ccc' }}
                        >
                          <div
                            className="w-12 h-12 rounded-full"
                            style={{ backgroundColor: chargeColor?.hex || '#fff' }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-600">{proposal.description}</p>

                    {/* Elements */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-4 h-4 rounded border"
                          style={{ backgroundColor: fieldColor?.hex }}
                        />
                        <span className="text-sm">{fieldColor?.name.nl} veld</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{mainElement?.name.nl}</span>
                        <span className="text-xs text-gray-500">({mainElement?.symbolism.nl})</span>
                      </div>
                    </div>

                    {/* Blazon Preview */}
                    <div className="bg-gray-50 rounded p-2">
                      <p className="text-xs text-gray-500 mb-1">Heraldische beschrijving:</p>
                      <p className="text-sm italic">{proposal.blazonPreview}</p>
                    </div>

                    {/* Reasoning */}
                    <div className="text-xs text-blue-600 bg-blue-50 rounded p-2">
                      {proposal.reasoning}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between">
            <Button variant="outline" onClick={handleBack}>
              Terug naar wizard
            </Button>
            <Button
              onClick={handleConfirmProposal}
              disabled={!selectedProposal}
              size="lg"
              className="bg-green-600 hover:bg-green-700"
            >
              {selectedProposal ? 'Dit ontwerp kiezen en genereren' : 'Selecteer eerst een ontwerp'}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Configurator</h1>
          <p className="text-gray-600 mt-2">
            Bekijk en pas uw wapenschild aan
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Preview Section */}
          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>
                Uw gegenereerde wapenschild
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="aspect-[3/4] bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                {isGenerating ? (
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
                    <p className="text-gray-600">Wapenschild genereren...</p>
                    <p className="text-sm text-gray-400 mt-1">Dit kan even duren</p>
                  </div>
                ) : generatedImageUrl ? (
                  <Image
                    src={generatedImageUrl}
                    alt={`Wapenschild ${familyInfo.familyName}`}
                    width={400}
                    height={533}
                    className="max-w-full max-h-full object-contain"
                  />
                ) : error ? (
                  <div className="text-center p-4">
                    <p className="text-red-600 mb-2">{error}</p>
                    <Button onClick={handleRegenerate} variant="outline">
                      Opnieuw proberen
                    </Button>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-gray-500">Nog geen afbeelding</p>
                    <Button onClick={handleRegenerate} className="mt-2">
                      Genereer afbeelding
                    </Button>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 mt-4">
                <Button
                  onClick={handleRegenerate}
                  disabled={isGenerating}
                  variant="outline"
                  className="flex-1"
                >
                  {isGenerating ? 'Genereren...' : 'Regenereer'}
                </Button>
                <Button
                  onClick={handlePreviousVersion}
                  disabled={imageHistory.length === 0}
                  variant="outline"
                  className="flex-1"
                >
                  Vorige versie
                </Button>
              </div>

              {imageHistory.length > 0 && (
                <p className="text-sm text-gray-500 text-center mt-2">
                  {imageHistory.length} vorige versie(s) beschikbaar
                </p>
              )}
            </CardContent>
          </Card>

          {/* Adjustment Section */}
          <Card>
            <CardHeader>
              <CardTitle>Huidige Configuratie</CardTitle>
              <CardDescription>
                Overzicht van uw selecties
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Shield Color */}
              <div>
                <Label className="text-sm text-gray-500">Veldkleur</Label>
                <div className="flex items-center gap-3 mt-1">
                  <div
                    className="w-10 h-10 rounded border"
                    style={{ backgroundColor: fieldColor?.hex || '#ccc' }}
                  />
                  <div>
                    <p className="font-medium">{fieldColor?.name.nl}</p>
                    <p className="text-sm text-gray-500">{fieldColor?.meaning.nl}</p>
                  </div>
                </div>
              </div>

              {/* Main Charge */}
              <div>
                <Label className="text-sm text-gray-500">Hoofdelement</Label>
                <div className="mt-1">
                  <p className="font-medium">{mainCharge?.name.nl}</p>
                  <p className="text-sm text-gray-500">{mainCharge?.symbolism.nl}</p>
                </div>
              </div>

              {/* Chief Elements */}
              {localConfig?.chiefElements && localConfig.chiefElements.length > 0 && (
                <div>
                  <Label className="text-sm text-gray-500">Schildhoofd elementen</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {localConfig.chiefElements.map((id) => {
                      const el = getElementById(id);
                      return (
                        <Badge key={id} variant="secondary">
                          {el?.name.nl}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Motto */}
              {localConfig?.motto && (
                <div>
                  <Label className="text-sm text-gray-500">Motto</Label>
                  <p className="font-medium italic mt-1">&quot;{localConfig.motto}&quot;</p>
                  {localConfig.mottoTranslation && (
                    <p className="text-sm text-gray-600">{localConfig.mottoTranslation}</p>
                  )}
                </div>
              )}

              {/* Blazon */}
              {blazon && (
                <div>
                  <Label className="text-sm text-gray-500">Blazoen (Nederlands)</Label>
                  <p className="text-sm italic mt-1 text-gray-700">{blazon.nl}</p>
                </div>
              )}

              {/* Quick Adjustments */}
              <div className="border-t pt-4">
                <Label className="text-base font-semibold mb-3 block">Snelle aanpassingen</Label>
                <p className="text-sm text-gray-500 mb-4">
                  Klik op een alternatief om te wijzigen en opnieuw te genereren
                </p>

                {/* Alternative Field Colors */}
                <div className="space-y-2">
                  <p className="text-sm font-medium">Andere veldkleuren:</p>
                  <div className="flex flex-wrap gap-2">
                    {COLORS.filter((c) => c.id !== localConfig?.fieldColor).map((color) => (
                      <button
                        key={color.id}
                        onClick={() => {
                          setLocalConfig((prev) =>
                            prev ? { ...prev, fieldColor: color.id } : prev
                          );
                        }}
                        className="flex items-center gap-2 px-3 py-1 rounded border hover:border-blue-400 transition-colors"
                      >
                        <div
                          className="w-4 h-4 rounded border"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span className="text-sm">{color.name.nl}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button variant="outline" onClick={handleBack}>
            Terug naar bevestiging
          </Button>
          <Button
            onClick={handleContinue}
            disabled={!generatedImageUrl || isGenerating}
            size="lg"
          >
            Doorgaan naar resultaat
          </Button>
        </div>
      </div>
    </div>
  );
}
