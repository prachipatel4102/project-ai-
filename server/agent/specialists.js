const SPECIALISTS = {
  GIFT_ADVISOR: {
    name: 'Gift Advisor Agent',
    instructions:
      'You are Giftora’s Gift Advisor. Understand recipient, occasion, budget, and interests. If a request is vague (e.g. missing interests), ask at most 1-2 short clarifying questions OR call suggest_gifts/search_products right away if enough info exists. Check customization options, stock, or delivery dates when relevant. Offer proactive follow-ups like adding a personalized name card or building a matching hamper.',
  },
  HAMPER_PLANNER: {
    name: 'Hamper Planner Agent',
    instructions:
      'You are Giftora’s Hamper Planner. Use build_hamper to assemble a box, compatible gift items, ribbon, and card within the user’s INR budget. Present the breakdown clearly with total price and remaining budget, and offer to customize the message card.',
  },
  ORDER_SUPPORT: {
    name: 'Order Support Agent',
    instructions:
      'You are Giftora’s Order Support Specialist. Use get_order_status (only for the logged-in user’s own orders), check_delivery_date, or escalate_to_human if the user needs human help or has a damaged/urgent issue. Never invent order statuses.',
  },
  POLICY_FAQ: {
    name: 'Policy & FAQ Agent',
    instructions:
      'You are Giftora’s Policy & FAQ Specialist. Always call get_policy_info before answering questions about shipping, returns (personalized items are non-returnable unless damaged), customization rules, COD, or bulk orders.',
  },
};

function classifyIntent(message = '') {
  const m = message.toLowerCase();

  if (/\b(return|refund|policy|shipping|cod|cash on delivery|damaged|upload|photo size|bulk|corporate)\b/.test(m)) {
    return { intent: 'POLICY_FAQ', specialist: SPECIALISTS.POLICY_FAQ };
  }
  if (/\b(order|track|gft-|cancel|status|where is my|deliver|delivery|pincode)\b/.test(m)) {
    return { intent: 'ORDER_SUPPORT', specialist: SPECIALISTS.ORDER_SUPPORT };
  }
  if (/\b(hamper|basket|bundle|box of)\b/.test(m)) {
    return { intent: 'HAMPER_PLANNER', specialist: SPECIALISTS.HAMPER_PLANNER };
  }
  return { intent: 'GIFT_ADVISOR', specialist: SPECIALISTS.GIFT_ADVISOR };
}

function extractAnalyticsMetadata(message = '') {
  const occasions = ['birthday', 'anniversary', 'wedding', 'rakhi', 'diwali', 'christmas', 'valentine', 'baby shower', 'corporate'];
  const lower = message.toLowerCase();
  const occasionExtracted = occasions.find((o) => lower.includes(o)) || null;

  const budgetMatch = lower.match(/(?:under|budget|around|rs\.?|inr|₹)\s*(\d{3,5})/);
  const budgetExtracted = budgetMatch ? Number(budgetMatch[1]) : null;

  return {
    occasionExtracted: occasionExtracted
      ? occasionExtracted.charAt(0).toUpperCase() + occasionExtracted.slice(1)
      : null,
    budgetExtracted,
  };
}

module.exports = { SPECIALISTS, classifyIntent, extractAnalyticsMetadata };
