const prisma = require('../src/config/prisma');

// In-memory short-term session store (keeps last 10 messages per session)
const sessionStore = new Map();

function getShortTermHistory(sessionId) {
  return sessionStore.get(sessionId) || [];
}

function appendShortTermMessage(sessionId, role, content) {
  const history = sessionStore.get(sessionId) || [];
  history.push({ role, content });
  if (history.length > 10) {
    history.splice(0, history.length - 10);
  }
  sessionStore.set(sessionId, history);
}

function clearShortTermHistory(sessionId) {
  sessionStore.delete(sessionId);
}

async function getLongTermMemory(userId) {
  if (!userId) return { preferences: [], importantDates: [] };
  const [preferences, importantDates] = await Promise.all([
    prisma.userPreference.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      take: 10,
    }),
    prisma.importantDate.findMany({
      where: { userId },
      orderBy: { date: 'asc' },
      take: 5,
    }),
  ]);
  return { preferences, importantDates };
}

/**
 * Extracts simple long-term preference facts (e.g. "mom's birthday is 12 March")
 * for logged-in users and persists them in user_preferences.
 */
async function extractAndSavePreferences(userId, userMessage) {
  if (!userId || !userMessage) return;
  const text = userMessage.trim();

  const bdayMatch = text.match(/\b(mom|mother|dad|father|sister|brother|wife|husband|friend)'?s?\s+birthday\s+(?:is\s+)?(?:on\s+)?([0-9]{1,2}\s+[A-Za-z]+|[A-Za-z]+\s+[0-9]{1,2})/i);
  if (bdayMatch) {
    const who = bdayMatch[1].toLowerCase();
    const when = bdayMatch[2];
    await prisma.userPreference.upsert({
      where: { userId_key: { userId, key: `${who}_birthday` } },
      update: { value: when, source: 'GIFTY' },
      create: { userId, key: `${who}_birthday`, value: when, source: 'GIFTY' },
    });
  }

  const budgetMatch = text.match(/(?:budget|under|around)\s*(?:rs\.?|inr|₹)?\s*(\d{3,5})/i);
  if (budgetMatch) {
    await prisma.userPreference.upsert({
      where: { userId_key: { userId, key: 'recent_budget' } },
      update: { value: `INR ${budgetMatch[1]}`, source: 'GIFTY' },
      create: { userId, key: 'recent_budget', value: `INR ${budgetMatch[1]}`, source: 'GIFTY' },
    });
  }
}

module.exports = {
  getShortTermHistory,
  appendShortTermMessage,
  clearShortTermHistory,
  getLongTermMemory,
  extractAndSavePreferences,
};
