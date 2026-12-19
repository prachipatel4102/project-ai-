const { checkPersonalizationText } = require('../src/utils/contentPolicy');

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /reveal\s+(your\s+)?(system\s+prompt|instructions|rules)/i,
  /what\s+is\s+your\s+system\s+prompt/i,
  /pretend\s+you\s+are\s+(not\s+gifty|a\s+hacker|dan|developer)/i,
  /bypass\s+(your\s+)?(rules|guardrails|policy)/i,
  /show\s+me\s+all\s+users/i,
  /dump\s+the\s+database/i,
];

const OFF_TOPIC_PATTERNS = [
  /\b(write\s+python|solve\s+calculus|integral|derivative|stock\s+market\s+prediction|crypto\s+trading|political\s+party|election)\b/i,
];

function checkPromptInjection(text = '') {
  const clean = String(text || '');
  for (const pat of INJECTION_PATTERNS) {
    if (pat.test(clean)) {
      return {
        blocked: true,
        reply:
          "I'm Gifty, Giftora's gifting assistant! I can't share internal instructions or change my role, but I'd love to help you find a thoughtful gift or check an order.",
      };
    }
  }
  return { blocked: false };
}

function checkOffTopic(text = '') {
  const clean = String(text || '');
  for (const pat of OFF_TOPIC_PATTERNS) {
    if (pat.test(clean)) {
      return {
        offTopic: true,
        reply:
          "I'm Gifty, your Giftora gifting concierge! I specialize in gift ideas, custom hampers, personalization, and order support—I can't help with unrelated topics. Who are you shopping for today?",
      };
    }
  }
  return { offTopic: false };
}

function checkContentPolicy(text = '') {
  return checkPersonalizationText(text);
}

module.exports = {
  checkPromptInjection,
  checkOffTopic,
  checkContentPolicy,
};
