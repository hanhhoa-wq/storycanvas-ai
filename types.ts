export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '4:5',
  LANDSCAPE = '1.91:1'
}

export enum FontStyle {
  MODERN = 'font-sans',
  CLASSIC = 'font-serif',
  IMPACT = 'font-display'
}

export type TextAlign = 'text-left' | 'text-center' | 'text-right';
export type VerticalAlign = 'justify-start' | 'justify-center' | 'justify-end';

export type ImageStyle = 'None' | 'Cinematic' | 'Chibi' | 'Watercolor' | 'Pencil' | 'Art' | 'Cartoon' | 'Abstract' | 'TV' | 'SciFi';

export const STYLE_PROMPTS: Record<ImageStyle, string> = {
  'None': 'Cinematic, photorealistic or high-quality digital art, slightly dark, evocative',
  'Cinematic': 'Cinematic shot, photorealistic, dramatic lighting, 8k, highly detailed, movie scene',
  'Chibi': 'Chibi style, cute, anime, big head small body, 3d render, adorable',
  'Watercolor': 'Watercolor painting, artistic, soft edges, paper texture, vibrant colors, dreamy',
  'Pencil': 'Pencil sketch, graphite, hand drawn, rough lines, black and white, artistic',
  'Art': 'Digital art, concept art, highly detailed illustration, masterpiece, smooth',
  'Cartoon': 'Cartoon style, flat colors, bold lines, vector art, 2d animation style',
  'Abstract': 'Abstract art, surreal, shapes and patterns, dreamlike, symbolic',
  'TV': 'TV Drama screenshot, realistic, color graded, netflix style, soap opera look',
  'SciFi': 'Sci-Fi, futuristic, neon lights, cyberpunk, metallic, high tech'
};

export const STYLE_LABELS: Record<ImageStyle, string> = {
  'None': 'Mặc định',
  'Cinematic': 'Điện ảnh',
  'Chibi': 'Chibi / Cute',
  'Watercolor': 'Sơn nước',
  'Pencil': 'Bút chì',
  'Art': 'Digital Art',
  'Cartoon': 'Hoạt hình',
  'Abstract': 'Trừu tượng',
  'TV': 'Phim truyền hình',
  'SciFi': 'Khoa học viễn tưởng'
};

export interface DesignState {
  hook: string;
  caption: string;
  authorName: string;
  ctaText: string;
  aspectRatio: AspectRatio;
  fontStyle: FontStyle;
  backgroundImage: string | null;
  referenceFaces: string[];
  imageStyle: ImageStyle; // New field
  overlayColor: string;
  overlayOpacity: number;
  textColor: string;
  accentColor: string;
  
  hookFontSize: number;
  captionFontSize: number;
  lineHeight: number;
  textAlign: TextAlign;
  verticalAlign: VerticalAlign;
}

export interface AIState {
  isGeneratingText: boolean;
  isGeneratingImage: boolean;
  isSuggestingFont: boolean;
  error: string | null;
}