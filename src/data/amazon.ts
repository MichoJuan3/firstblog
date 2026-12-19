export const AMAZON_TRACKING_IDS = {
  default: 'techwemate0f-20',
  en: 'techwemateen-20',
  fr: 'techwematefr-20',
  social: 'techwematesocial-20',
  banner: 'techwematebanner-20',
} as const;

export type AmazonChannel = keyof typeof AMAZON_TRACKING_IDS;

export function getAmazonLink(
  asin: string,
  channel: AmazonChannel = 'default'
): string {
  if (!/^[A-Z0-9]{10}$/i.test(asin)) {
    throw new Error('Invalid Amazon ASIN');
  }

  const url = new URL(`https://www.amazon.com/dp/${asin}`);
  url.searchParams.set('tag', AMAZON_TRACKING_IDS[channel]);

  return url.toString();
}

export const AMAZON_BANNER_URL =
  'https://www.amazon.com/?tag=techwematebanner-20';
