const prisma = require('../src/config/prisma');
const { estimateDelivery } = require('../src/utils/delivery');
const { lookupPolicy } = require('./rag');
const { checkContentPolicy } = require('./guardrails');

function parseArr(val) {
  try {
    return JSON.parse(val || '[]');
  } catch {
    return [];
  }
}

function toCard(p, reason = null) {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.discountPrice ?? p.price,
    originalPrice: p.price,
    image: parseArr(p.images)[0] || '/uploads/products/royal-maroon-custom-name-mug.svg',
    isPersonalizable: p.isPersonalizable,
    stock: p.stock,
    productionDays: p.productionDays,
    reason,
  };
}

const TOOL_DECLARATIONS = [
  {
    name: 'search_products',
    description: 'Search Giftora products by query, category, price range, occasion, recipient, or personalizable flag.',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: { type: 'STRING', description: 'Search keyword such as mug, frame, candle, chocolate' },
        category: { type: 'STRING', description: 'Category name or slug' },
        min_price: { type: 'NUMBER', description: 'Minimum price in INR' },
        max_price: { type: 'NUMBER', description: 'Maximum price in INR' },
        occasion: { type: 'STRING', description: 'Occasion like Birthday, Anniversary, Wedding, Diwali, Rakhi' },
        recipient: { type: 'STRING', description: 'Recipient like Him, Her, Kids, Parents, Couples, Colleagues' },
        personalizable: { type: 'BOOLEAN', description: 'Only return personalizable products if true' },
      },
    },
  },
  {
    name: 'get_product_details',
    description: 'Get full details of a specific product by product_id.',
    parameters: {
      type: 'OBJECT',
      properties: {
        product_id: { type: 'INTEGER', description: 'The numeric ID of the product' },
      },
      required: ['product_id'],
    },
  },
  {
    name: 'check_stock',
    description: 'Check current stock availability for a product_id.',
    parameters: {
      type: 'OBJECT',
      properties: {
        product_id: { type: 'INTEGER', description: 'The numeric ID of the product' },
      },
      required: ['product_id'],
    },
  },
  {
    name: 'suggest_gifts',
    description: 'Rank and suggest the best gifts for a recipient, relation, occasion, budget, interests, and age group.',
    parameters: {
      type: 'OBJECT',
      properties: {
        recipient: { type: 'STRING', description: 'Him, Her, Kids, Parents, Couples, Colleagues' },
        relation: { type: 'STRING', description: 'e.g. sister, mom, friend, wife, boss' },
        occasion: { type: 'STRING', description: 'e.g. Birthday, Wedding, Anniversary, Diwali, Rakhi' },
        budget: { type: 'NUMBER', description: 'Maximum budget in INR' },
        interests: { type: 'STRING', description: 'Interests such as coffee, decor, spa, chocolates, photos' },
        age_group: { type: 'STRING', description: 'e.g. child, teen, adult, senior' },
      },
    },
  },
  {
    name: 'build_hamper',
    description: 'Design a complete custom gift hamper (box + items + ribbon + card) within a given INR budget.',
    parameters: {
      type: 'OBJECT',
      properties: {
        budget: { type: 'NUMBER', description: 'Total budget in INR (e.g. 1500, 2000, 3000)' },
        occasion: { type: 'STRING', description: 'Occasion for the hamper' },
        recipient: { type: 'STRING', description: 'Recipient type (Him, Her, Parents, Couples, Colleagues)' },
        preferences: { type: 'STRING', description: 'Preferred themes like coffee, spa, chocolates, candles' },
      },
      required: ['budget'],
    },
  },
  {
    name: 'get_customization_options',
    description: 'Get personalization options (max text length, fonts, colors, photo support, production days) for a product.',
    parameters: {
      type: 'OBJECT',
      properties: {
        product_id: { type: 'INTEGER', description: 'The numeric ID of the product' },
      },
      required: ['product_id'],
    },
  },
  {
    name: 'check_delivery_date',
    description: 'Check estimated delivery date for an Indian pincode and whether it can arrive by needed_by_date.',
    parameters: {
      type: 'OBJECT',
      properties: {
        pincode: { type: 'STRING', description: '6-digit Indian pincode' },
        needed_by_date: { type: 'STRING', description: 'Optional target date in YYYY-MM-DD format' },
        production_days: { type: 'INTEGER', description: 'Production days (1 for ready-made, 2-3 for personalized)' },
      },
      required: ['pincode'],
    },
  },
  {
    name: 'get_recommendations',
    description: 'Get gift recommendations based on a product_id or logged-in user_id.',
    parameters: {
      type: 'OBJECT',
      properties: {
        product_id: { type: 'INTEGER', description: 'Optional reference product ID' },
        user_id: { type: 'INTEGER', description: 'Optional user ID' },
      },
    },
  },
  {
    name: 'compare_products',
    description: 'Compare 2 to 4 products side by side by their product IDs.',
    parameters: {
      type: 'OBJECT',
      properties: {
        product_ids: {
          type: 'ARRAY',
          items: { type: 'INTEGER' },
          description: 'Array of numeric product IDs to compare',
        },
      },
      required: ['product_ids'],
    },
  },
  {
    name: 'add_to_cart',
    description: 'Request user confirmation to add a product to the shopping cart.',
    parameters: {
      type: 'OBJECT',
      properties: {
        product_id: { type: 'INTEGER', description: 'Product ID to add' },
        quantity: { type: 'INTEGER', description: 'Quantity (default 1)' },
        customization: {
          type: 'OBJECT',
          description: 'Optional customization { text, font, color }',
        },
      },
      required: ['product_id'],
    },
  },
  {
    name: 'apply_coupon',
    description: 'Request user confirmation to validate and apply a coupon code.',
    parameters: {
      type: 'OBJECT',
      properties: {
        code: { type: 'STRING', description: 'Coupon code such as WELCOME10, FESTIVE15, HAMPER200' },
      },
      required: ['code'],
    },
  },
  {
    name: 'get_order_status',
    description: 'Get status and tracking details for a logged-in user’s own order by order ID or order number.',
    parameters: {
      type: 'OBJECT',
      properties: {
        order_id: { type: 'STRING', description: 'Numeric order ID or order number like GFT-1001' },
      },
      required: ['order_id'],
    },
  },
  {
    name: 'get_policy_info',
    description: 'Look up Giftora shipping, returns, personalization rules, payments, or corporate policies.',
    parameters: {
      type: 'OBJECT',
      properties: {
        topic: { type: 'STRING', description: 'Topic query e.g. returns, shipping, personalization, cod' },
      },
      required: ['topic'],
    },
  },
  {
    name: 'escalate_to_human',
    description: 'Escalate an unresolved issue, complaint, or complex request to a human support agent by creating a support ticket.',
    parameters: {
      type: 'OBJECT',
      properties: {
        reason: { type: 'STRING', description: 'Short reason for escalation' },
        conversation_summary: { type: 'STRING', description: 'Summary of the user request' },
      },
      required: ['reason', 'conversation_summary'],
    },
  },
];

async function executeTool(name, args = {}, context = {}) {
  switch (name) {
    case 'search_products': {
      const products = await prisma.product.findMany({
        where: { isHamperItem: false },
        include: { category: true },
      });

      let filtered = products.filter((p) => {
        const price = p.discountPrice ?? p.price;
        if (args.min_price !== undefined && price < Number(args.min_price)) return false;
        if (args.max_price !== undefined && price > Number(args.max_price)) return false;
        if (args.personalizable === true && !p.isPersonalizable) return false;
        if (args.category) {
          const catQ = args.category.toLowerCase();
          if (!p.category.name.toLowerCase().includes(catQ) && !p.category.slug.includes(catQ)) {
            return false;
          }
        }
        if (args.occasion) {
          const occs = parseArr(p.occasions).map((o) => o.toLowerCase());
          if (!occs.some((o) => o.includes(args.occasion.toLowerCase()))) return false;
        }
        if (args.recipient) {
          const recs = parseArr(p.recipients).map((r) => r.toLowerCase());
          if (!recs.some((r) => r.includes(args.recipient.toLowerCase()))) return false;
        }
        if (args.query) {
          const q = args.query.toLowerCase();
          const hay = `${p.name} ${p.description} ${p.tags}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      filtered = filtered.sort((a, b) => b.popularity - a.popularity).slice(0, 6);
      const cards = filtered.map((p) => toCard(p));
      return {
        result: { count: cards.length, products: cards },
        cards,
      };
    }

    case 'get_product_details': {
      const product = await prisma.product.findUnique({
        where: { id: Number(args.product_id) },
        include: { category: true },
      });
      if (!product) return { result: { error: 'Product not found' } };
      const card = toCard(product);
      return {
        result: {
          ...card,
          description: product.description,
          category: product.category.name,
          occasions: parseArr(product.occasions),
          recipients: parseArr(product.recipients),
        },
        cards: [card],
      };
    }

    case 'check_stock': {
      const product = await prisma.product.findUnique({
        where: { id: Number(args.product_id) },
        select: { id: true, name: true, stock: true, productionDays: true },
      });
      if (!product) return { result: { error: 'Product not found' } };
      return {
        result: {
          product_id: product.id,
          name: product.name,
          in_stock: product.stock > 0,
          stock_count: product.stock,
          production_days: product.productionDays,
        },
      };
    }

    case 'suggest_gifts': {
      const products = await prisma.product.findMany({
        where: { isHamperItem: false, stock: { gt: 0 } },
        include: { category: true },
      });

      const budget = args.budget ? Number(args.budget) : null;
      const occasion = (args.occasion || '').toLowerCase();
      const recipient = (args.recipient || '').toLowerCase();
      const relation = (args.relation || '').toLowerCase();
      const interests = (args.interests || '').toLowerCase();

      const scored = products
        .map((p) => {
          const price = p.discountPrice ?? p.price;
          if (budget && price > budget) return null;

          let score = p.popularity * 0.1;
          const reasons = [];
          const occs = parseArr(p.occasions).map((o) => o.toLowerCase());
          const recs = parseArr(p.recipients).map((r) => r.toLowerCase());
          const hay = `${p.name} ${p.description} ${p.tags}`.toLowerCase();

          if (occasion && occs.some((o) => o.includes(occasion))) {
            score += 30;
            reasons.push(`Ideal for ${args.occasion}`);
          }
          if (recipient && recs.some((r) => r.includes(recipient))) {
            score += 25;
            reasons.push(`Tailored for ${args.recipient}`);
          }
          if (relation) {
            if ((relation.includes('mom') || relation.includes('dad') || relation.includes('parent')) && recs.includes('parents')) {
              score += 25;
              reasons.push('Great pick for parents');
            } else if ((relation.includes('wife') || relation.includes('sister') || relation.includes('girlfriend')) && recs.includes('her')) {
              score += 20;
              reasons.push('Popular gift for her');
            } else if ((relation.includes('husband') || relation.includes('brother') || relation.includes('boyfriend')) && recs.includes('him')) {
              score += 20;
              reasons.push('Popular gift for him');
            }
          }
          if (interests) {
            const words = interests.split(/[\s,]+/).filter((w) => w.length > 2);
            for (const w of words) {
              if (hay.includes(w)) {
                score += 20;
                reasons.push(`Matches "${w}" interest`);
              }
            }
          }
          if (p.isPersonalizable) {
            score += 5;
            reasons.push('Personalizable');
          }

          return {
            product: p,
            score,
            reason: reasons[0] || 'Bestselling Giftora pick',
          };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score)
        .slice(0, 4);

      const cards = scored.map((s) => toCard(s.product, s.reason));
      return {
        result: { suggestions: cards },
        cards,
      };
    }

    case 'build_hamper': {
      const budget = Math.max(500, Number(args.budget) || 1500);
      const prefs = (args.preferences || '').toLowerCase();

      const allHamperItems = await prisma.product.findMany({
        where: { isHamperItem: true, stock: { gt: 0 } },
        orderBy: { price: 'asc' },
      });

      const boxes = allHamperItems.filter((i) => i.hamperItemType === 'BOX');
      const items = allHamperItems.filter((i) => i.hamperItemType === 'ITEM');
      const ribbons = allHamperItems.filter((i) => i.hamperItemType === 'RIBBON');
      const cards = allHamperItems.filter((i) => i.hamperItemType === 'CARD');

      const box = boxes[0];
      const ribbon = ribbons[0];
      const card = cards[0];
      let runningTotal = (box?.price || 0) + (ribbon?.price || 0) + (card?.price || 0);

      // Prioritize items matching preferences
      const sortedItems = [...items].sort((a, b) => {
        const aMatch = prefs && `${a.name} ${a.tags}`.toLowerCase().includes(prefs) ? 1 : 0;
        const bMatch = prefs && `${b.name} ${b.tags}`.toLowerCase().includes(prefs) ? 1 : 0;
        return bMatch - aMatch;
      });

      const chosenItems = [];
      for (const it of sortedItems) {
        if (chosenItems.length < 4 && runningTotal + it.price <= budget) {
          chosenItems.push({ id: it.id, name: it.name, price: it.price });
          runningTotal += it.price;
        }
      }

      return {
        result: {
          budget,
          box: box ? { id: box.id, name: box.name, price: box.price } : null,
          items: chosenItems,
          ribbon: ribbon ? { name: ribbon.name, price: ribbon.price } : null,
          card: card ? { name: card.name, price: card.price } : null,
          total_price: runningTotal,
          remaining_budget: budget - runningTotal,
        },
      };
    }

    case 'get_customization_options': {
      const product = await prisma.product.findUnique({
        where: { id: Number(args.product_id) },
      });
      if (!product) return { result: { error: 'Product not found' } };
      let config = null;
      try {
        config = product.customizationConfig ? JSON.parse(product.customizationConfig) : null;
      } catch {
        config = null;
      }
      return {
        result: {
          product_id: product.id,
          name: product.name,
          isPersonalizable: product.isPersonalizable,
          productionDays: product.productionDays,
          options: config,
        },
      };
    }

    case 'check_delivery_date': {
      const prodDays = args.production_days !== undefined ? Number(args.production_days) : 2;
      const res = estimateDelivery(args.pincode, prodDays, args.needed_by_date || null);
      return { result: res };
    }

    case 'get_recommendations': {
      let targetTags = [];
      if (args.product_id) {
        const ref = await prisma.product.findUnique({ where: { id: Number(args.product_id) } });
        if (ref) targetTags = [...parseArr(ref.occasions), ...parseArr(ref.tags)];
      }
      const candidates = await prisma.product.findMany({
        where: {
          isHamperItem: false,
          stock: { gt: 0 },
          ...(args.product_id ? { id: { not: Number(args.product_id) } } : {}),
        },
        orderBy: { popularity: 'desc' },
        take: 10,
      });

      const ranked = candidates
        .map((c) => {
          const cTags = [...parseArr(c.occasions), ...parseArr(c.tags)];
          const overlap = cTags.filter((t) => targetTags.includes(t)).length;
          return { c, score: overlap * 10 + c.popularity * 0.1 };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

      const cards = ranked.map((r) => toCard(r.c, 'Recommended for you'));
      return { result: { recommendations: cards }, cards };
    }

    case 'compare_products': {
      const ids = Array.isArray(args.product_ids) ? args.product_ids.map(Number) : [];
      const prods = await prisma.product.findMany({
        where: { id: { in: ids } },
        include: { category: true },
      });
      const comparison = prods.map((p) => ({
        id: p.id,
        name: p.name,
        price: p.discountPrice ?? p.price,
        category: p.category.name,
        isPersonalizable: p.isPersonalizable,
        productionDays: p.productionDays,
        stock: p.stock,
      }));
      return {
        result: { comparison },
        cards: prods.map((p) => toCard(p)),
      };
    }

    case 'add_to_cart': {
      const product = await prisma.product.findUnique({ where: { id: Number(args.product_id) } });
      if (!product) return { result: { error: 'Product not found' } };
      if (args.customization?.text) {
        const check = checkContentPolicy(args.customization.text);
        if (!check.allowed) {
          return { result: { error: check.reason } };
        }
      }
      return {
        result: {
          requiresConfirmation: true,
          message: `Ready to add "${product.name}" (₹${product.discountPrice ?? product.price}) to your cart. Please confirm.`,
        },
        confirmation: {
          actionType: 'ADD_TO_CART',
          label: `Confirm Add "${product.name}" to Bag`,
          payload: {
            productId: product.id,
            quantity: Math.max(1, Number(args.quantity) || 1),
            customization: args.customization || null,
          },
        },
      };
    }

    case 'apply_coupon': {
      const code = String(args.code || '').trim().toUpperCase();
      const coupon = await prisma.coupon.findUnique({ where: { code } });
      if (!coupon || !coupon.isActive) {
        return { result: { valid: false, error: `Coupon "${code}" is invalid or inactive.` } };
      }
      return {
        result: {
          requiresConfirmation: true,
          code: coupon.code,
          discount:
            coupon.discountType === 'PERCENT'
              ? `${coupon.discountValue}% off (min order ₹${coupon.minOrderAmount})`
              : `₹${coupon.discountValue} off (min order ₹${coupon.minOrderAmount})`,
        },
        confirmation: {
          actionType: 'APPLY_COUPON',
          label: `Apply Coupon ${coupon.code}`,
          payload: { code: coupon.code },
        },
      };
    }

    case 'get_order_status': {
      if (!context.userId) {
        return {
          result: { error: 'Authentication required. Please log in to check your order status.' },
        };
      }
      const raw = String(args.order_id || '').trim();
      const isNum = /^\d+$/.test(raw);
      const order = await prisma.order.findFirst({
        where: isNum
          ? { id: Number(raw), userId: context.userId }
          : { orderNumber: raw.toUpperCase(), userId: context.userId },
        include: { items: true },
      });
      if (!order) {
        return { result: { error: 'Order not found under your account.' } };
      }
      return {
        result: {
          orderNumber: order.orderNumber,
          status: order.status,
          finalAmount: order.finalAmount,
          paymentMethod: order.paymentMethod,
          preferredDeliveryDate: order.preferredDeliveryDate,
          items: order.items.map((i) => `${i.productName} x${i.quantity}`),
        },
      };
    }

    case 'get_policy_info': {
      const docs = lookupPolicy(args.topic);
      return { result: { policies: docs } };
    }

    case 'escalate_to_human': {
      const ticket = await prisma.supportTicket.create({
        data: {
          userId: context.userId || null,
          name: context.userName || 'Guest Shopper',
          email: context.userEmail || 'guest@giftora.in',
          subject: `Gifty Escalation: ${String(args.reason || 'Support Request').slice(0, 80)}`,
          message: String(args.conversation_summary || 'User requested human support.'),
          source: 'GIFTY_ESCALATION',
          status: 'Open',
        },
      });
      return {
        result: {
          escalated: true,
          ticketId: ticket.id,
          message: `Support ticket #${ticket.id} has been created for our human team.`,
        },
      };
    }

    default:
      return { result: { error: `Unknown tool: ${name}` } };
  }
}

module.exports = { TOOL_DECLARATIONS, executeTool };
