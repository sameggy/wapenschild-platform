import { NextRequest, NextResponse } from 'next/server';
import type { PresentationRequest, PresentationResponse } from '@/types/api';
import { generatePresentation, type PresentationContent } from '@/lib/gamma/client';

export async function POST(request: NextRequest) {
  try {
    const body: PresentationRequest = await request.json();
    const { familyName, etymology, config, blazon, imageUrl, values } = body;

    if (!familyName || !config || !blazon) {
      return NextResponse.json<PresentationResponse>(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const content: PresentationContent = {
      familyName,
      etymology,
      config,
      blazon,
      imageUrl,
      values,
    };

    const result = await generatePresentation(content);

    if (result.success && result.url) {
      return NextResponse.json<PresentationResponse>({
        success: true,
        presentationUrl: result.url,
      });
    }

    return NextResponse.json<PresentationResponse>(
      { success: false, error: result.error || 'Failed to generate presentation' },
      { status: 500 }
    );
  } catch (error) {
    console.error('Presentation API error:', error);
    return NextResponse.json<PresentationResponse>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
