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
    // Call Gamma API
    const response = await fetch('https://api.gamma.app/v1/generate', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GAMMA_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputText: prompt,
        numCards: 10,
        textAmount: 'medium',
        textMode: 'generate',
        tone: 'professional',
        audience: 'family members',
        additionalInstructions: `
          Dit is een presentatie over een familiewapen (coat of arms).
          Gebruik een elegante, traditionele stijl.
          De kleuren moeten aansluiten bij de heraldische kleuren: ${getColorById(content.config.fieldColor)?.hex}.
          Voeg de afbeelding van het wapenschild toe waar relevant.
          De presentatie moet in het Nederlands zijn.
          Aspect ratio: 16:9
        `,
        imageStyle: 'classical artwork',
        editorMode: 'freeform',
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gamma API error:', errorText);
      return { success: false, error: `API request failed: ${response.status}` };
    }

    const data = await response.json();

    if (data.url) {
      return { success: true, url: data.url };
    }

    return { success: false, error: 'No presentation URL returned' };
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
