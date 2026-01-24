import { NextRequest, NextResponse } from 'next/server';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

interface MottoRequest {
  familyName: string;
  etymology?: {
    meaning?: string;
    components?: { part: string; meaning: string }[];
  };
  selectedValues: string[];
  professions?: string[];
}

interface GeneratedMotto {
  latin: string;
  translation: string;
  explanation: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: MottoRequest = await request.json();
    const { familyName, etymology, selectedValues, professions } = body;

    if (!familyName) {
      return NextResponse.json(
        { success: false, error: 'Family name is required' },
        { status: 400 }
      );
    }

    if (!GEMINI_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'API key not configured' },
        { status: 500 }
      );
    }

    // Build context for the AI
    const valueNames: Record<string, string> = {
      integrity: 'integriteit',
      loyalty: 'loyaliteit',
      service: 'dienstbaarheid',
      humility: 'bescheidenheid',
      wisdom: 'wijsheid',
      courage: 'moed',
      perseverance: 'doorzettingsvermogen',
      innovation: 'innovatie',
      family: 'familie',
      justice: 'rechtvaardigheid',
      faith: 'geloof',
      compassion: 'mededogen',
      honor: 'eer',
      growth: 'groei',
      stability: 'stabiliteit',
    };

    const selectedValueNames = selectedValues
      .map((v) => valueNames[v] || v)
      .join(', ');

    const prompt = `Je bent een expert in Latijnse taal en heraldiek. Genereer 3 UNIEKE en ORIGINELE familiewapenspreuk voor de familie "${familyName}".

CONTEXT:
- Familienaam: ${familyName}
${etymology?.meaning ? `- Naam betekenis: ${etymology.meaning}` : ''}
${etymology?.components ? `- Naamcomponenten: ${etymology.components.map(c => `${c.part} = ${c.meaning}`).join(', ')}` : ''}
- Geselecteerde waarden: ${selectedValueNames || 'geen specifiek'}
${professions?.length ? `- Beroepen in de familie: ${professions.join(', ')}` : ''}

VEREISTEN:
1. Elk motto moet ORIGINEEL zijn - geen bekende uitspraken zoals "Semper Fidelis", "Per Aspera ad Astra", "Carpe Diem", etc.
2. Het motto moet persoonlijk aanvoelen voor deze specifieke familie
3. Probeer de betekenis van de familienaam of de waarden te verwerken
4. Houd het kort (2-5 woorden in het Latijn)
5. Gebruik correct klassiek Latijn

ANTWOORD FORMAT (JSON):
{
  "mottos": [
    {
      "latin": "Het Latijnse motto",
      "translation": "Nederlandse vertaling",
      "explanation": "Korte uitleg waarom dit motto past bij de familie ${familyName} en hun waarden"
    }
  ]
}

Geef ALLEEN de JSON terug, geen andere tekst.`;

    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.9,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', errorText);
      return NextResponse.json(
        { success: false, error: 'Failed to generate mottos' },
        { status: 500 }
      );
    }

    const data = await response.json();
    const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textContent) {
      return NextResponse.json(
        { success: false, error: 'No response from AI' },
        { status: 500 }
      );
    }

    try {
      const parsed = JSON.parse(textContent);
      const mottos: GeneratedMotto[] = parsed.mottos || [];

      return NextResponse.json({
        success: true,
        mottos: mottos.slice(0, 3),
      });
    } catch (parseError) {
      console.error('Failed to parse AI response:', textContent);
      return NextResponse.json(
        { success: false, error: 'Failed to parse AI response' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Generate mottos error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
