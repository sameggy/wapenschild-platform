'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useDesignStore } from '@/store/designStore';
import { getAllValues } from '@/lib/heraldry';
import { cn } from '@/lib/utils';

export function ValuesStep() {
  const router = useRouter();
  const { values, setValues, setCurrentStep } = useDesignStore();
  const allValues = getAllValues();

  const [selectedValues, setSelectedValues] = useState<string[]>(values?.selectedValues || []);
  const [professions, setProfessions] = useState<string>(values?.professions?.join(', ') || '');
  const [traditions, setTraditions] = useState<string>(values?.traditions?.join(', ') || '');
  const [desiredImpression, setDesiredImpression] = useState<string>(values?.desiredImpression || '');

  const toggleValue = (valueId: string) => {
    setSelectedValues((prev) =>
      prev.includes(valueId)
        ? prev.filter((id) => id !== valueId)
        : [...prev, valueId]
    );
  };

  const handleSubmit = () => {
    if (selectedValues.length === 0) {
      alert('Selecteer minimaal één waarde');
      return;
    }

    setValues({
      selectedValues,
      professions: professions.split(',').map((p) => p.trim()).filter(Boolean),
      traditions: traditions.split(',').map((t) => t.trim()).filter(Boolean),
      desiredImpression,
    });
    setCurrentStep(3);
    router.push('/wizard/step-3');
  };

  const handleBack = () => {
    setCurrentStep(1);
    router.push('/wizard/step-1');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Waarden & Betekenis</CardTitle>
          <CardDescription>
            Selecteer de kernwaarden die uw familie vertegenwoordigen. Deze worden gebruikt om symbolen, kleuren en motto&apos;s voor te stellen.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Values Selection */}
          <div className="space-y-4">
            <Label>Selecteer uw kernwaarden (minimaal 1, maximaal 5)</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {allValues.map((value) => {
                const isSelected = selectedValues.includes(value.id);
                const isDisabled = !isSelected && selectedValues.length >= 5;

                return (
                  <button
                    key={value.id}
                    type="button"
                    onClick={() => !isDisabled && toggleValue(value.id)}
                    disabled={isDisabled}
                    className={cn(
                      'p-3 rounded-lg border-2 text-left transition-all',
                      isSelected
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300',
                      isDisabled && 'opacity-50 cursor-not-allowed'
                    )}
                  >
                    <div className="font-medium text-sm">{value.name.nl}</div>
                    <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                      {value.description.nl}
                    </div>
                  </button>
                );
              })}
            </div>
            {selectedValues.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                <span className="text-sm text-gray-500">Geselecteerd:</span>
                {selectedValues.map((id) => {
                  const value = allValues.find((v) => v.id === id);
                  return (
                    <Badge key={id} variant="secondary">
                      {value?.name.nl}
                    </Badge>
                  );
                })}
              </div>
            )}
          </div>

          {/* Professions */}
          <div className="space-y-2">
            <Label htmlFor="professions">Beroepen in de familie (optioneel)</Label>
            <Input
              id="professions"
              placeholder="bijv. arts, advocaat, leraar"
              value={professions}
              onChange={(e) => setProfessions(e.target.value)}
            />
            <p className="text-sm text-gray-500">
              Beroepen die door meerdere generaties werden beoefend kunnen leiden tot specifieke symboolsuggesties.
            </p>
          </div>

          {/* Traditions */}
          <div className="space-y-2">
            <Label htmlFor="traditions">Familietradities (optioneel)</Label>
            <Input
              id="traditions"
              placeholder="bijv. militair, handel, landbouw"
              value={traditions}
              onChange={(e) => setTraditions(e.target.value)}
            />
          </div>

          {/* Desired Impression */}
          <div className="space-y-2">
            <Label htmlFor="desiredImpression">Wat moet uw wapen uitstralen? (optioneel)</Label>
            <Textarea
              id="desiredImpression"
              placeholder="bijv. Kracht en wijsheid, maar ook warmte en bescheidenheid..."
              rows={3}
              value={desiredImpression}
              onChange={(e) => setDesiredImpression(e.target.value)}
            />
          </div>

          {/* Navigation */}
          <div className="flex justify-between pt-4">
            <Button type="button" variant="outline" onClick={handleBack}>
              Vorige
            </Button>
            <Button onClick={handleSubmit} disabled={selectedValues.length === 0}>
              Volgende stap
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
