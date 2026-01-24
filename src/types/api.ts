import type { Etymology, DesignSuggestions } from './design';
import type { Blazon, CoatOfArmsConfig } from './heraldry';

// Etymology API
export interface EtymologyRequest {
  familyName: string;
  originCountry?: string;
}

export interface EtymologyResponse {
  success: boolean;
  data?: Etymology;
  error?: string;
}

// Generate suggestions API
export interface GenerateSuggestionsRequest {
  familyName: string;
  etymology: Etymology;
  values: string[];
  professions?: string[];
}

export interface GenerateSuggestionsResponse {
  success: boolean;
  data?: DesignSuggestions;
  error?: string;
}

// Visualize (Gemini) API
export interface VisualizeRequest {
  config: CoatOfArmsConfig;
  blazon: Blazon;
  style?: 'traditional' | 'modern' | 'minimalist';
}

export interface VisualizeResponse {
  success: boolean;
  imageUrl?: string;
  error?: string;
}

// Presentation (Gamma) API
export interface PresentationRequest {
  familyName: string;
  etymology: Etymology;
  config: CoatOfArmsConfig;
  blazon: Blazon;
  imageUrl: string;
  values: string[];
}

export interface PresentationResponse {
  success: boolean;
  presentationUrl?: string;
  error?: string;
}

// Export API
export interface ExportRequest {
  designId: string;
  format: 'png' | 'svg' | 'pdf';
  includeFullAchievement?: boolean;
}

export interface ExportResponse {
  success: boolean;
  downloadUrl?: string;
  error?: string;
  isPaidFeature?: boolean;
}
