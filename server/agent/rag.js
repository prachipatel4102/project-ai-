const POLICY_DOCS = [
  {
    topic: 'returns_and_refunds',
    keywords: ['return', 'refund', 'exchange', 'damaged', 'broken', 'personalized return', 'cancel'],
    title: 'Returns, Refunds & Cancellation Policy',
    content:
      'Personalized items (custom mugs, engraved bottles, photo frames, custom cushions, and bespoke hampers) are non-returnable unless they arrive damaged, defective, or with a printing/engraving error on our part. If damaged, share an unboxing photo within 48 hours for a free replacement or full refund. Non-personalized items can be returned unused within 7 days of delivery. Orders can be cancelled while in "Pending" or "Design Approval" status; once "In Production", personalized orders cannot be cancelled.',
  },
  {
    topic: 'shipping_and_delivery',
    keywords: ['shipping', 'delivery', 'time', 'days', 'express', 'pincode', 'dispatch', 'free shipping'],
    title: 'Shipping & Delivery Timelines',
    content:
      'Ready-made gifts ship within 24 hours. Personalized products require 2 to 3 business days for custom crafting and quality checks before dispatch. Transit takes 2-3 days for Metro cities (Mumbai, Delhi, Bengaluru, Chennai, Kolkata, Hyderabad, Pune, Ahmedabad), 4-5 days for Standard National pincodes, and 6-7 days for Extended/Remote zones. Shipping is free across India.',
  },
  {
    topic: 'personalization_rules',
    keywords: ['personalize', 'custom', 'photo', 'font', 'text', 'upload', 'jpg', 'png', 'size', 'preview'],
    title: 'Personalization & Photo Upload Guidelines',
    content:
      'Customers can customize eligible products with custom text (name/message), font choice (Playfair Display, Inter, Dancing Script, Poppins), color, and high-resolution photo uploads (JPG, PNG, or WEBP up to 5 MB). Live preview is shown on an HTML5 canvas before adding to cart. Abusive, hateful, or illegal text is strictly prohibited.',
  },
  {
    topic: 'payments_and_cod',
    keywords: ['payment', 'razorpay', 'upi', 'card', 'cod', 'cash on delivery', 'invoice', 'price', 'gift wrap'],
    title: 'Payments, COD & Gift Options',
    content:
      'We accept UPI, Credit/Debit Cards, and Netbanking via Razorpay, as well as Cash on Delivery (COD) for most Indian pincodes (excluding remote extended zones). At checkout, you can add Signature Maroon & Gold Gift Wrap (₹99), a complimentary gift message card, and choose "Hide price on invoice" for surprise gifts.',
  },
  {
    topic: 'corporate_and_bulk',
    keywords: ['bulk', 'corporate', 'company', 'logo', 'wholesale', 'discount', 'team'],
    title: 'Bulk & Corporate Gifting',
    content:
      'Giftora offers custom logo engraving, employee welcome kits, wedding favors, and festive hampers for orders of 10+ units. Submit a request via the Bulk & Corporate Orders page for custom volume pricing.',
  },
];

function lookupPolicy(topicQuery = '') {
  const q = String(topicQuery || '').toLowerCase();
  if (!q) {
    return POLICY_DOCS.map((d) => ({ title: d.title, content: d.content }));
  }

  const scored = POLICY_DOCS.map((doc) => {
    let score = 0;
    if (doc.topic.includes(q)) score += 5;
    for (const kw of doc.keywords) {
      if (q.includes(kw) || kw.includes(q)) score += 3;
    }
    const words = q.split(/\s+/).filter((w) => w.length > 2);
    for (const w of words) {
      if (doc.content.toLowerCase().includes(w)) score += 1;
    }
    return { doc, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return [
      {
        title: 'General Store Policy',
        content: POLICY_DOCS.map((d) => `${d.title}: ${d.content}`).join('\n\n'),
      },
    ];
  }

  return scored.slice(0, 2).map((s) => ({ title: s.doc.title, content: s.doc.content }));
}

module.exports = { lookupPolicy, POLICY_DOCS };
