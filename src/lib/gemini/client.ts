import type { CoatOfArmsConfig, Blazon } from '@/types/heraldry';
import { getColorById, getElementById } from '@/lib/heraldry';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

interface GeminiResponse {
  candidates?: {
    content?: {
      parts?: {
        text?: string;
        inlineData?: {
          mimeType: string;
          data: string;
        };
      }[];
    };
  }[];
  error?: {
    message: string;
  };
}

export function buildCoatOfArmsPrompt(config: CoatOfArmsConfig, blazon: Blazon): string {
  const fieldColor = getColorById(config.fieldColor);
  const mainCharge = getElementById(config.mainCharge);
  const chiefElements = config.chiefElements.map(id => getElementById(id)).filter(Boolean);

  const prompt = `Create a traditional heraldic coat of arms illustration with the following exact specifications:

SHIELD:
- Shape: French/Belgian style shield (pointed at bottom)
- Field color: ${fieldColor?.name.en} (${fieldColor?.hex}) - this is the background color
- Main charge (center): ${mainCharge?.name.en} in Silver/White (Argent)

${chiefElements.length > 0 ? `CHIEF ELEMENTS (top of shield):
${chiefElements.map(el => `- ${el?.name.en}`).join('\n')}
These should be arranged symmetrically at the top of the shield.` : ''}

${config.motto ? `MOTTO BANNER:
- Below the shield, include a banner with the text: "${config.motto}"
- The banner should be in a traditional heraldic scroll style` : ''}

STYLE REQUIREMENTS:
- Traditional European heraldic style
- Clean, vector-like appearance with solid colors
- Sharp edges and clear lines
- No gradients or photorealistic textures
- Simple geometric shapes for the charges
- The overall image should look like a classic family crest

TECHNICAL:
- Aspect ratio: 3:4 (portrait orientation)
- High contrast between elements
- Clear visibility of all elements

HERALDIC DESCRIPTION (Blazon):
${blazon.en}

Generate a single, clean heraldic coat of arms image based on these specifications.`;

  return prompt;
}

export async function generateCoatOfArmsImage(
  config: CoatOfArmsConfig,
  blazon: Blazon
): Promise<{ success: boolean; imageUrl?: string; error?: string }> {
  if (!GEMINI_API_KEY) {
    return { success: false, error: 'Gemini API key not configured' };
  }

  const prompt = buildCoatOfArmsPrompt(config, blazon);

  try {
    // Use Gemini's image generation capability
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ['image', 'text'],
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', errorText);

      // Handle rate limiting specifically
      if (response.status === 429) {
        return {
          success: false,
          error: 'API quota tijdelijk bereikt. Wacht 1 minuut en probeer opnieuw.'
        };
      }

      return { success: false, error: `API request failed: ${response.status}` };
    }

    const data: GeminiResponse = await response.json();

    if (data.error) {
      return { success: false, error: data.error.message };
    }

    // Extract image from response
    const parts = data.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData) {
          // Return base64 image as data URL
          const imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          return { success: true, imageUrl };
        }
      }
    }

    return { success: false, error: 'No image generated' };
  } catch (error) {
    console.error('Gemini API error:', error);
    return { success: false, error: 'Failed to generate image' };
  }
}

// Alternative: Generate using Imagen model
export async function generateWithImagen(
  config: CoatOfArmsConfig,
  blazon: Blazon
): Promise<{ success: boolean; imageUrl?: string; error?: string }> {
  if (!GEMINI_API_KEY) {
    return { success: false, error: 'Gemini API key not configured' };
  }

  const prompt = buildCoatOfArmsPrompt(config, blazon);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          instances: [{ prompt }],
          parameters: {
            sampleCount: 1,
            aspectRatio: '3:4',
            outputOptions: {
              mimeType: 'image/png',
            },
          },
        }),
      }
    );

    if (!response.ok) {
      // Fall back to Gemini Flash
      return generateCoatOfArmsImage(config, blazon);
    }

    const data = await response.json();

    if (data.predictions?.[0]?.bytesBase64Encoded) {
      const imageUrl = `data:image/png;base64,${data.predictions[0].bytesBase64Encoded}`;
      return { success: true, imageUrl };
    }

    // Fall back to Gemini Flash
    return generateCoatOfArmsImage(config, blazon);
  } catch (error) {
    console.error('Imagen API error:', error);
    // Fall back to Gemini Flash
    return generateCoatOfArmsImage(config, blazon);
  }
}
