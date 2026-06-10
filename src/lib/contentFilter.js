// Lightweight client-side pre-check for spam/profanity. This is a UX nicety
// only — real enforcement must happen server-side (DB trigger / RLS), since
// client-side checks can always be bypassed.
const BANNED_WORDS = [
  'fuck', 'shit', 'bitch', 'asshole', 'cunt', 'bastard', 'faggot', 'nigger', 'whore',
];

const SPAM_PATTERNS = [
  /https?:\/\/\S+(\s+https?:\/\/\S+){2,}/i, // 3+ links in one block
  /(.)\1{9,}/, // same character repeated 10+ times
  /\b(buy now|click here|limited time offer|act now|guaranteed income)\b/i,
];

export function containsBannedContent(text = '') {
  const lower = text.toLowerCase();
  return BANNED_WORDS.some((word) => new RegExp(`\\b${word}\\b`, 'i').test(lower));
}

export function looksLikeSpam(text = '') {
  return SPAM_PATTERNS.some((pattern) => pattern.test(text));
}

export function checkContent(text = '') {
  if (containsBannedContent(text)) {
    return { ok: false, reason: 'Your content appears to contain inappropriate language. Please revise it before submitting.' };
  }
  if (looksLikeSpam(text)) {
    return { ok: false, reason: 'Your content looks like spam (excessive links or repeated characters). Please revise it before submitting.' };
  }
  return { ok: true, reason: null };
}
