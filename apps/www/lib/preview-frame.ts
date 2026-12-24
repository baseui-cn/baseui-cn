export type PreviewTheme = "light" | "dark"

export const PREVIEW_HEIGHT_MESSAGE = "baseui-cn:preview-height"

export function previewFrameUrl(name: string, theme: PreviewTheme) {
  return `/preview/${theme}?name=${encodeURIComponent(name)}`
}
