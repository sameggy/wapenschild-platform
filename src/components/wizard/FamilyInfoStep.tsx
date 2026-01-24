'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useDesignStore } from '@/store/designStore';

const familyInfoSchema = z.object({
  familyName: z.string().min(2, 'Familienaam moet minimaal 2 karakters zijn'),
  originCountry: z.string().min(1, 'Selecteer een land'),
  originRegion: z.string().optional(),
  familyHistory: z.string().optional(),
});

type FamilyInfoForm = z.infer<typeof familyInfoSchema>;

const COUNTRIES = [
  { value: 'BE', label: 'België' },
  { value: 'NL', label: 'Nederland' },
  { value: 'DE', label: 'Duitsland' },
  { value: 'FR', label: 'Frankrijk' },
  { value: 'GB', label: 'Verenigd Koninkrijk' },
  { value: 'AT', label: 'Oostenrijk' },
  { value: 'CH', label: 'Zwitserland' },
  { value: 'IT', label: 'Italië' },
  { value: 'ES', label: 'Spanje' },
  { value: 'PL', label: 'Polen' },
  { value: 'OTHER', label: 'Anders' },
];

export function FamilyInfoStep() {
  const router = useRouter();
  const { familyInfo, setFamilyInfo, nextStep, setCurrentStep } = useDesignStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FamilyInfoForm>({
    resolver: zodResolver(familyInfoSchema),
    defaultValues: {
      familyName: familyInfo?.familyName || '',
      originCountry: familyInfo?.originCountry || 'BE',
      originRegion: familyInfo?.originRegion || '',
      familyHistory: familyInfo?.familyHistory || '',
    },
  });

  const onSubmit = async (data: FamilyInfoForm) => {
    setFamilyInfo(data);
    setCurrentStep(2);
    router.push('/wizard/step-2');
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Familie Informatie</CardTitle>
          <CardDescription>
            Vertel ons over uw familie. Deze informatie helpt ons om gepersonaliseerde suggesties te maken voor uw wapenschild.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="familyName">Familienaam *</Label>
              <Input
                id="familyName"
                placeholder="bijv. Eggermont"
                {...register('familyName')}
              />
              {errors.familyName && (
                <p className="text-sm text-red-500">{errors.familyName.message}</p>
              )}
              <p className="text-sm text-gray-500">
                Uw familienaam wordt gebruikt om de etymologie te analyseren en relevante symbolen voor te stellen.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="originCountry">Land van oorsprong *</Label>
              <select
                id="originCountry"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                {...register('originCountry')}
              >
                {COUNTRIES.map((country) => (
                  <option key={country.value} value={country.value}>
                    {country.label}
                  </option>
                ))}
              </select>
              {errors.originCountry && (
                <p className="text-sm text-red-500">{errors.originCountry.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="originRegion">Regio/Stad (optioneel)</Label>
              <Input
                id="originRegion"
                placeholder="bijv. Leuven, Vlaanderen"
                {...register('originRegion')}
              />
              <p className="text-sm text-gray-500">
                Een specifieke regio kan helpen bij het vinden van regionale heraldische tradities.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="familyHistory">Familiegeschiedenis (optioneel)</Label>
              <Textarea
                id="familyHistory"
                placeholder="Vertel kort iets over uw familie: tradities, beroepen door de generaties, belangrijke gebeurtenissen..."
                rows={4}
                {...register('familyHistory')}
              />
              <p className="text-sm text-gray-500">
                Dit helpt ons om elementen voor te stellen die aansluiten bij uw familieverhaal.
              </p>
            </div>

            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Bezig...' : 'Volgende stap'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
