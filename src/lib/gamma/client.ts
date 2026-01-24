import type { Etymology } from '@/types/design';
import type { CoatOfArmsConfig, Blazon } from '@/types/heraldry';
import { getColorById, getElementById, getValueById, getMottoById } from '@/lib/heraldry';

const GAMMA_API_KEY = process.env.GAMMA_API_KEY;

interface GammaGenerateResponse {
  success: boolean;
  url?: string;
  error?: string;
}

export interface PresentationContent {
  familyName: string;
  etymology: Etymology;
  config: CoatOfArmsConfig;
  blazon: Blazon;
  imageUrl: string;
  values: string[];
}

function buildPresentationPrompt(content: PresentationContent): string {
  const fieldColor = getColorById(content.config.fieldColor);
  const mainCharge = getElementById(content.config.mainCharge);
  const chiefElements = content.config.chiefElements
    .map(id => getElementById(id))
    .filter(Boolean);
  const valueNames = content.values.map(id => getValueById(id)?.name.nl).filter(Boolean);

  const prompt = `
Maak een professionele presentatie over het familiewapen van de familie ${content.familyName}.

# Slide 1: Titel
Familiewapen ${content.familyName}
Een symbool van erfgoed en waarden

# Slide 2: De Familie
- Familienaam: ${content.familyName}
- Betekenis: ${content.etymology.meaning}
${content.etymology.language ? `- Taal van oorsprong: ${content.etymology.language}` : ''}

# Slide 3: Etymologie
${content.etymology.meaning}
${content.etymology.components ? content.etymology.components.map(c => `- ${c.part}: ${c.meaning}`).join('\n') : ''}

# Slide 4: Kernwaarden
De familie ${content.familyName} staat voor:
${valueNames.map(v => `- ${v}`).join('\n')}

# Slide 5: Het Schild - Veldkleur
${fieldColor?.name.nl} (${fieldColor?.heraldic})
- Hex: ${fieldColor?.hex}
- Betekenis: ${fieldColor?.meaning.nl}

# Slide 6: Het Schild - Symbolen
Hoofdelement: ${mainCharge?.name.nl}
- ${mainCharge?.description.nl}
- Symboliek: ${mainCharge?.symbolism.nl}

${chiefElements.length > 0 ? `
Schildhoofd elementen:
${chiefElements.map(el => `- ${el?.name.nl}: ${el?.symbolism.nl}`).join('\n')}
` : ''}

# Slide 7: Het Motto
"${content.config.motto}"
${content.config.mottoTranslation}

# Slide 8: Heraldische Beschrijving
Nederlands: ${content.blazon.nl}
English: ${content.blazon.en}
Français: ${content.blazon.fr}

# Slide 9: Het Volledige Wapen
[Hier komt de afbeelding van het wapenschild]

# Slide 10: Afsluitng
Familiewapen ${content.familyName}
"${content.config.motto}"
`;

  return prompt;
}

export async function generatePresentation(
  content: PresentationContent
): Promise<GammaGenerateResponse> {
  if (!GAMMA_API_KEY) {
    return { success: false, error: 'Gamma API key not configured' };
  }

  const prompt = buildPresentationPrompt(content);

  try {
    // Step 1: Start generation
    const response = await fetch('https://public-api.gamma.app/v1.0/generations', {
      method: 'POST',
      headers: {
        'X-API-KEY': GAMMA_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputText: prompt,
        textMode: 'generate',
        format: 'presentation',
        numCards: 10,
        textOptions: {
          tone: 'professional',
          audience: 'family members',
          language: 'nl',
          amount: 'medium',
        },
        imageOptions: {
          source: 'aiGenerated',
          style: 'classical artwork, heraldic style',
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Gamma API error:', JSON.stringify(errorData, null, 2));
      const errorMessage = errorData.message || errorData.error || `API request failed: ${response.status}`;
      return { success: false, error: errorMessage };
    }

    const data = await response.json();
    console.log('Gamma generation started:', JSON.stringify(data));

    const generationId = data.generationId || data.id;

    if (!generationId) {
      // Maybe the URL is returned directly?
      if (data.url || data.gammaUrl) {
        return { success: true, url: data.url || data.gammaUrl };
      }
      return { success: false, error: 'No generation ID returned' };
    }

    // Step 2: Poll for completion (max 120 seconds)
    const maxAttempts = 40;
    const pollInterval = 3000; // 3 seconds

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      await new Promise(resolve => setTimeout(resolve, pollInterval));

      const statusResponse = await fetch(
        `https://public-api.gamma.app/v1.0/generations/${generationId}`,
        {
          method: 'GET',
          headers: {
            'X-API-KEY': GAMMA_API_KEY,
          },
        }
      );

      if (!statusResponse.ok) {
        console.log(`Gamma status check ${attempt + 1}/${maxAttempts}: HTTP ${statusResponse.status}`);
        continue; // Retry on error
      }

      const statusData = await statusResponse.json();
      console.log(`Gamma status check ${attempt + 1}/${maxAttempts}:`, JSON.stringify(statusData));

      // Check for completion - try multiple possible field names
      if (statusData.status === 'completed' || statusData.state === 'completed' || statusData.done === true) {
        const url = statusData.url || statusData.gammaUrl || statusData.result?.url || statusData.output?.url;
        if (url) {
          return { success: true, url };
        }
      }

      // Check for direct URL in response (some APIs return it directly when done)
      if (statusData.url || statusData.gammaUrl) {
        return { success: true, url: statusData.url || statusData.gammaUrl };
      }

      if (statusData.status === 'failed' || statusData.state === 'failed' || statusData.error) {
        return { success: false, error: statusData.error || 'Presentation generation failed' };
      }

      // Status is still 'pending' or 'processing', continue polling
    }

    return { success: false, error: 'Generation timed out (2 min). De presentatie wordt mogelijk nog verwerkt in Gamma.' };
  } catch (error) {
    console.error('Gamma API error:', error);
    return { success: false, error: 'Failed to generate presentation' };
  }
}

// Alternative: Use MCP Gamma tool if available
export async function generatePresentationViaMCP(
  content: PresentationContent
): Promise<GammaGenerateResponse> {
  // This would be called from the client side using the MCP gamma tool
  // For now, return a placeholder
  return {
    success: false,
    error: 'Use MCP Gamma tool from client side',
  };
}
