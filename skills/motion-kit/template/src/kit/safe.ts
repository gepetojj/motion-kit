// Safe areas per format, in px at 1080 wide. Plain numbers with no React, so scripts/check.mjs reads them too.
export type Insets = {top: number; right: number; bottom: number; left: number};
/** The margins to keep text and logos inside. Vertical covers the interface of Reels, Stories, TikTok and Shorts (campaign.md). */
export function safeFor(w: number, h: number): Insets | null {
  if (h / w < 1.5) return null;
  const k = w / 1080;
  return {top: 270 * k, right: 120 * k, bottom: 670 * k, left: 65 * k};
}
