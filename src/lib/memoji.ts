export interface MemojiIdentity {
  id?: string;
  firstName?: string;
  fullName: string;
  sex?: 'Male' | 'Female' | 'Other' | string;
  relation?: string;
  age?: number;
  avatarUrl?: string;
}

// Verified visual classification of Wimell/Tapback-Memojis v1 (1.png..58.png)
const MALE_ADULT_INDICES = new Set([
  3, 4, 7, 9, 10, 16, 20, 23, 24, 28, 29, 30, 32, 37, 42, 43, 48, 49, 50, 53, 54,
]);
const MALE_BOY_INDICES = new Set([20, 24, 48, 49, 54]);
const MALE_SENIOR_INDICES = new Set([5, 17, 34, 39, 47, 52, 58]);

const FEMALE_ADULT_INDICES = new Set([
  1, 6, 11, 12, 13, 14, 15, 18, 21, 22, 25, 26, 31, 33, 35, 36, 38, 41, 44, 46, 51, 55, 57,
]);
const FEMALE_GIRL_INDICES = new Set([1, 15, 36, 44]);
const FEMALE_SENIOR_INDICES = new Set([2, 19, 27, 40, 45, 56]);

function md5Hex(str: string): string {
  const bytes = new TextEncoder().encode(str);
  const len = bytes.length;
  const wordCount = (((len + 8) >> 6) + 1) * 16;
  const words = new Uint32Array(wordCount);
  for (let i = 0; i < len; i++) {
    words[i >> 2] |= bytes[i] << ((i % 4) * 8);
  }
  words[len >> 2] |= 0x80 << ((len % 4) * 8);
  words[wordCount - 2] = (len * 8) >>> 0;
  words[wordCount - 1] = Math.floor((len * 8) / 0x100000000);

  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i++) {
    K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
  }
  const S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  for (let i = 0; i < wordCount; i += 16) {
    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;
    for (let j = 0; j < 64; j++) {
      let F: number;
      let g: number;
      if (j < 16) {
        F = (B & C) | (~B & D);
        g = j;
      } else if (j < 32) {
        F = (D & B) | (~D & C);
        g = (5 * j + 1) % 16;
      } else if (j < 48) {
        F = B ^ C ^ D;
        g = (3 * j + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * j) % 16;
      }
      const temp = D;
      D = C;
      C = B;
      const sum = (A + F + K[j] + words[i + g]) >>> 0;
      const rot = ((sum << S[j]) | (sum >>> (32 - S[j]))) >>> 0;
      B = (B + rot) >>> 0;
      A = temp;
    }
    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  return [a0, b0, c0, d0]
    .map((w) => {
      let h = '';
      for (let b = 0; b < 4; b++) {
        h += ((w >>> (b * 8)) & 0xff).toString(16).padStart(2, '0');
      }
      return h;
    })
    .join('');
}

function getTapbackMemojiIndex(seed: string): number {
  const hash = md5Hex(seed);
  return (parseInt(hash.slice(0, 8), 16) % 58) + 1;
}

function resolveGender(profile: MemojiIdentity): 'Male' | 'Female' | 'Other' {
  if (profile.sex === 'Male' || profile.sex === 'Female' || profile.sex === 'Other') {
    return profile.sex;
  }
  const rel = (profile.relation ?? '').toLowerCase();
  if (/(mother|mom|daughter|sister|wife|aunt|grandmother|niece|female)/.test(rel)) {
    return 'Female';
  }
  if (/(father|dad|son|brother|husband|uncle|grandfather|nephew|self|male)/.test(rel)) {
    return 'Male';
  }
  if (profile.id === 'meera') return 'Female';
  if (profile.id === 'ashutosh' || profile.id === 'rohan') return 'Male';
  return 'Other';
}

function getTargetPool(gender: 'Male' | 'Female' | 'Other', age?: number): Set<number> | null {
  if (gender === 'Male') {
    if (age !== undefined && age <= 14) return MALE_BOY_INDICES;
    if (age !== undefined && age >= 55) return MALE_SENIOR_INDICES;
    return MALE_ADULT_INDICES;
  }
  if (gender === 'Female') {
    if (age !== undefined && age <= 14) return FEMALE_GIRL_INDICES;
    if (age !== undefined && age >= 55) return FEMALE_SENIOR_INDICES;
    return FEMALE_ADULT_INDICES;
  }
  return null;
}

/**
 * Resolves a user's avatar to a gender- and age-matched Apple-style Memoji
 * powered by Wimell/Tapback-Memojis (https://tapback.co/api/avatar/{seed}.webp),
 * while preserving explicitly uploaded custom user photos (data URIs).
 */
export function getUserMemojiUrl(profile: MemojiIdentity): string {
  if (profile.avatarUrl && profile.avatarUrl.startsWith('data:')) {
    return profile.avatarUrl;
  }

  const rawSeed = (profile.fullName || profile.firstName || profile.id || 'aether-user')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const base = rawSeed || 'aether-user';
  const gender = resolveGender(profile);
  const pool = getTargetPool(gender, profile.age);

  let chosenSeed = base;
  if (pool) {
    const tag = gender === 'Male' ? 'm' : 'f';
    if (!pool.has(getTapbackMemojiIndex(base))) {
      for (let i = 1; i <= 120; i++) {
        const candidate = `${base}-${tag}${i}`;
        if (pool.has(getTapbackMemojiIndex(candidate))) {
          chosenSeed = candidate;
          break;
        }
      }
    }
  }

  return `https://tapback.co/api/avatar/${encodeURIComponent(chosenSeed)}.webp`;
}
