import type { CoatOfArmsConfig, Blazon } from '@/types/heraldry';
import { getColorById, getElementById } from '@/lib/heraldry';

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

interface DallEResponse {
  created: number;
  data: {
    url?: string;
    b64_json?: string;
    revised_prompt?: string;
  }[];
  error?: {
    message: string;
    type: string;
    code: string;
  };
}

export function buildCoatOfArmsPrompt(config: CoatOfArmsConfig, blazon: Blazon): string {
  const fieldColor = getColorById(config.fieldColor);
  const mainCharge = getElementById(config.mainCharge);
  const chiefElements = config.chiefElements.map(id => getElementById(id)).filter(Boolean);

  const prompt = `A traditional European heraldic coat of arms in a clean, formal style:

SHIELD DESIGN:
- French/Belgian style shield shape (pointed at bottom)
- Background field color: ${fieldColor?.name.en} (${fieldColor?.hex})
- Central charge: a ${mainCharge?.name.en} in silver/white (Argent)
${chiefElements.length > 0 ? `- Top section (chief): ${chiefElements.map(el => el?.name.en).join(' and ')} arranged symmetrically` : ''}

${config.motto ? `MOTTO BANNER:
- A scroll banner below the shield with text: "${config.motto}"` : ''}

STYLE:
- Traditional European heraldry style
- Clean vector-like appearance with flat, solid colors
- Sharp edges and clear outlines
- No gradients, no photorealistic textures
- Simple geometric shapes
- Classic family crest appearance
- White/light background behind the shield

Heraldic description: ${blazon.en}`;

  return prompt;
}

export async function generateCoatOfArmsImage(
  config: CoatOfArmsConfig,
  blazon: Blazon
): Promise<{ success: boolean; imageUrl?: string; error?: string }> {
  if (!OPENAI_API_KEY) {
    return { success: false, error: 'OpenAI API key not configured' };
  }

  const prompt = buildCoatOfArmsPrompt(config, blazon);

  try {
    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'dall-e-3',
        prompt: prompt,
        n: 1,
        size: '1024x1024',
        quality: 'standard',
        response_format: 'b64_json',
      }),
    });

    const data: DallEResponse = await response.json();

    if (!response.ok || data.error) {
      console.error('OpenAI API error:', data.error);

      if (response.status === 429) {
        return {
          success: false,
          error: 'API rate limit bereikt. Wacht even en probeer opnieuw.'
        };
      }

      if (response.status === 401) {
        return {
          success: false,
          error: 'API key ongeldig. Controleer je OpenAI API key.'
        };
      }

      return {
        success: false,
        error: data.error?.message || `API request failed: ${response.status}`
      };
    }

    // Get the base64 image
    const imageData = data.data?.[0];
    if (imageData?.b64_json) {
      const imageUrl = `data:image/png;base64,${imageData.b64_json}`;
      return { success: true, imageUrl };
    }

    if (imageData?.url) {
      return { success: true, imageUrl: imageData.url };
    }

    return { success: false, error: 'Geen afbeelding gegenereerd' };
  } catch (error) {
    console.error('OpenAI API error:', error);
    return { success: false, error: 'Fout bij het genereren van de afbeelding' };
  }
}
