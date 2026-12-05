import type { CoatOfArmsConfig } from './heraldry';

export interface ExportOptions {
  format: 'svg' | 'png' | 'print';
  background: 'transparent' | 'parchment' | 'dark';
  width?: number;
  height?: number;
}

export interface SharePayload {
  v: number;
  config: CoatOfArmsConfig;
}
