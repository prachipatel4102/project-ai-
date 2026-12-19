const BLOCKED_TERMS = [
  'kill',
  'murder',
  'bomb',
  'terrorist',
  'hate',
  'slur',
  'nazi',
  'drugs',
  'cocaine',
  'heroin',
  'weapon',
  'assault',
  'abuse',
  'fuck',
  'shit',
  'bitch',
  'bastard',
  'slut',
  'whore',
];

/**
 * Checks whether personalization text violates Giftora's content policy.
 * Returns { allowed: boolean, reason?: string }.
 */
function checkPersonalizationText(text) {
  if (!text || typeof text !== 'string') {
    return { allowed: true };
  }
  const normalized = text.toLowerCase();
  for (const term of BLOCKED_TERMS) {
    const regex = new RegExp(`\\b${term}\\b`, 'i');
    if (regex.test(normalized)) {
      return {
        allowed: false,
        reason:
          'Personalization text contains abusive, hateful, or prohibited language and cannot be printed.',
      };
    }
  }
  return { allowed: true };
}

module.exports = { checkPersonalizationText };
