'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useDesignStore } from '@/store/designStore';
import type { Etymology } from '@/types/design';

export function EtymologyStep() {
  const router = useRouter();
  const { familyInfo, etymology, setEtymology, confirmEtymology, setCurrentStep } = useDesignStore();

  const [isLoading, setIsLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [localEtymology, setLocalEtymology] = useState<Etymology | null>(etymology);

  // Fetch etymology on mount if not already loaded
  useEffect(() => {
    if (!etymology && familyInfo?.familyName) {
      fetchEtymology();
    }
  }, []);

  const fetchEtymology = async () => {
    if (!familyInfo?.familyName) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/etymology', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          familyName: familyInfo.familyName,
          originCountry: familyInfo.originCountry,
        }),
      });

      const data = await response.json();
      if (data.success && data.data) {
        setLocalEtymology(data.data);
        setEtymology(data.data);
      } else {
        // Fallback etymology
        const fallback: Etymology = {
          meaning: `De etymologie van "${familyInfo.familyName}" is uniek en niet in onze naslagwerken gevonden. Dit komt vaak voor bij regionale of historische familienamen. U kunt hieronder zelf de betekenis toevoegen.`,
          language: 'Onbekend',
          suggestedElements: [],
        };
        setLocalEtymology(fallback);
        setEtymology(fallback);
      }
    } catch (error) {
      console.error('Etymology fetch error:', error);
      // Fallback
      const fallback: Etymology = {
        meaning: `De naam "${familyInfo.familyName}" heeft vermoedelijk regionale of historische wortels. U kunt hieronder de betekenis zelf invullen.`,
        language: 'Onbekend',
        suggestedElements: [],
      };
      setLocalEtymology(fallback);
      setEtymology(fallback);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateEtymology = () => {
    if (localEtymology) {
      setEtymology(localEtymology);
      setEditMode(false);
    }
  };

  const handleSubmit = () => {
    confirmEtymology();
    setCurrentStep(4);
    router.push('/wizard/step-4');
  };

  const handleBack = () => {
    setCurrentStep(2);
    router.push('/wizard/step-2');
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="py-16">
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4" />
              <p className="text-gray-600">Etymologie van &quot;{familyInfo?.familyName}&quot; opzoeken...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Etymologie van uw naam</CardTitle>
          <CardDescription>
            We hebben de betekenis van uw familienaam opgezocht. Controleer of dit klopt en pas aan indien nodig.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Family Name Display */}
          <div className="bg-blue-50 rounded-lg p-4 text-center">
            <p className="text-sm text-blue-600 mb-1">Familienaam</p>
            <p className="text-2xl font-bold text-blue-900">{familyInfo?.familyName}</p>
          </div>

          {/* Etymology Details */}
          {!editMode ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-gray-500">Betekenis</Label>
                <p className="text-lg">{localEtymology?.meaning || 'Niet gevonden'}</p>
              </div>

              {localEtymology?.components && localEtymology.components.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-gray-500">Naamcomponenten</Label>
                  <div className="flex flex-wrap gap-2">
                    {localEtymology.components.map((comp, i) => (
                      <Badge key={i} variant="outline" className="text-sm">
                        <strong>{comp.part}</strong> = {comp.meaning}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-gray-500">Taal van oorsprong</Label>
                <p>{localEtymology?.language || 'Onbekend'}</p>
              </div>

              {localEtymology?.source && (
                <div className="space-y-2">
                  <Label className="text-gray-500">Bron</Label>
                  <p className="text-sm text-gray-600">{localEtymology.source}</p>
                </div>
              )}

              <Button variant="outline" onClick={() => setEditMode(true)} className="mt-4">
                Aanpassen
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="meaning">Betekenis</Label>
                <Textarea
                  id="meaning"
                  value={localEtymology?.meaning || ''}
                  onChange={(e) =>
                    setLocalEtymology((prev) =>
                      prev ? { ...prev, meaning: e.target.value } : null
                    )
                  }
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="language">Taal van oorsprong</Label>
                <Input
                  id="language"
                  value={localEtymology?.language || ''}
                  onChange={(e) =>
                    setLocalEtymology((prev) =>
                      prev ? { ...prev, language: e.target.value } : null
                    )
                  }
                />
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setEditMode(false)}>
                  Annuleren
                </Button>
                <Button onClick={handleUpdateEtymology}>Opslaan</Button>
              </div>
            </div>
          )}

          {/* Suggested Elements Preview */}
          {localEtymology?.suggestedElements && localEtymology.suggestedElements.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-2">
                Op basis van de betekenis van uw naam suggereren we deze elementen:
              </p>
              <div className="flex flex-wrap gap-2">
                {localEtymology.suggestedElements.map((element) => (
                  <Badge key={element} variant="secondary">
                    {element}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-4">
            <Button type="button" variant="outline" onClick={handleBack}>
              Vorige
            </Button>
            <Button onClick={handleSubmit}>
              Bevestigen & Doorgaan
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
