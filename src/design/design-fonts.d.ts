// Build-time alias set in next.config.ts: resolves to fonts-v2.ts when NEXT_PUBLIC_DESIGN_V2 is
// 'true' and to fonts-v1.ts otherwise. Both export the same shape.
declare module 'xarmoured-design-fonts' {
  export const designFontClass: string;
}
