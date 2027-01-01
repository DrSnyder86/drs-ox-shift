export const isIconUrl = (icon: string) =>
  icon.startsWith('data:image/') ||
  icon.includes('://') ||
  icon.includes('.png') ||
  icon.includes('.webp') ||
  icon.includes('.svg');
