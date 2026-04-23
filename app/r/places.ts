export const PLACE_IDS: Record<string, string> = {
  rondeau: 'ChIJmTJklnGjMpQRFbsodffQ-U0',
  caseros: 'ChIJY_1ox5GiMpQRQuiG3v6XrCA',
  parana: 'ChIJIVviPHajMpQRYZdfEIVWgKw',
};

const PLACE_ID_RE = /^[A-Za-z0-9_-]{10,}$/;

export function resolvePlaceId(param: string): string | null {
  const key = param.toLowerCase();
  if (PLACE_IDS[key]) return PLACE_IDS[key];
  if (PLACE_ID_RE.test(param)) return param;
  return null;
}
