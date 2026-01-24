import { NextRequest, NextResponse } from 'next/server';
import type { VisualizeRequest, VisualizeResponse } from '@/types/api';
import { generateCoatOfArmsImage } from '@/lib/openai/client';

export async function POST(request: NextRequest) {
  try {
    const body: VisualizeRequest = await request.json();
    const { config, blazon } = body;

    if (!config || !blazon) {
      return NextResponse.json<VisualizeResponse>(
        { success: false, error: 'Config and blazon are required' },
        { status: 400 }
      );
    }

    // Generate with OpenAI DALL-E 3
    const result = await generateCoatOfArmsImage(config, blazon);

    if (result.success && result.imageUrl) {
      return NextResponse.json<VisualizeResponse>({
        success: true,
        imageUrl: result.imageUrl,
      });
    }

    return NextResponse.json<VisualizeResponse>(
      { success: false, error: result.error || 'Failed to generate image' },
      { status: 500 }
    );
  } catch (error) {
    console.error('Visualize API error:', error);
    return NextResponse.json<VisualizeResponse>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
