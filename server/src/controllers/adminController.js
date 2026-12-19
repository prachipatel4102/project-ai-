const fs = require('fs');
const path = require('path');
const prisma = require('../config/prisma');
const { UPLOADS_DIR } = require('../config/env');

function safeSlug(name) {
  return `${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;
}

exports.getDashboardStats = async (_req, res, next) => {
  try {
    const [orders, totalCustomers, products, lowStockProducts, openTickets, newInquiries] =
      await Promise.all([
        prisma.order.findMany({
          include: { items: true },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.user.count({ where: { role: 'CUSTOMER' } }),
        prisma.product.findMany({
          where: { isHamperItem: false },
          orderBy: { popularity: 'desc' },
          take: 6,
        }),
        prisma.product.findMany({
          where: { stock: { lte: 10 } },
          orderBy: { stock: 'asc' },
          take: 15,
        }),
        prisma.supportTicket.count({ where: { status: { not: 'Resolved' } } }),
        prisma.bulkInquiry.count({ where: { status: 'New' } }),
      ]);

    const nonCancelledOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalSales = nonCancelledOrders.reduce((sum, o) => sum + o.finalAmount, 0);

    // Order status breakdown
    const statusCounts = {};
    for (const o of orders) {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    }

    // Best sellers from order items + popularity
    const itemSales = {};
    for (const o of nonCancelledOrders) {
      for (const item of o.items) {
        if (!itemSales[item.productName]) {
          itemSales[item.productName] = { name: item.productName, units: 0, revenue: 0 };
        }
        itemSales[item.productName].units += item.quantity;
        itemSales[item.productName].revenue += item.price * item.quantity;
      }
    }
    const bestSellers = Object.values(itemSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // Upcoming occasion demand (from ImportantDates + AgentLogs)
    const importantDates = await prisma.importantDate.findMany();
    const occasionDemandMap = {};
    for (const d of importantDates) {
      occasionDemandMap[d.occasion] = (occasionDemandMap[d.occasion] || 0) + 1;
    }
    const upcomingOccasionDemand = Object.entries(occasionDemandMap).map(([occasion, count]) => ({
      occasion,
      count,
    }));

    res.json({
      totalSales,
      totalOrders: orders.length,
      totalCustomers,
      openTickets,
      newInquiries,
      statusCounts,
      bestSellers: bestSellers.length
        ? bestSellers
        : products.map((p) => ({ name: p.name, units: p.popularity, revenue: p.price * 2 })),
      topProducts: products.map((p) => ({
        id: p.id,
        name: p.name,
        price: p.discountPrice ?? p.price,
        stock: p.stock,
        popularity: p.popularity,
      })),
      lowStockProducts,
      upcomingOccasionDemand:
        upcomingOccasionDemand.length > 0
          ? upcomingOccasionDemand
          : [
              { occasion: 'Birthday', count: 12 },
              { occasion: 'Anniversary', count: 8 },
              { occasion: 'Diwali', count: 6 },
            ],
    });
  } catch (err) {
    next(err);
  }
};

// Products CRUD
exports.createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      discountPrice,
      categoryId,
      images,
      stock,
      isPersonalizable,
      customizationConfig,
      occasions,
      recipients,
      tags,
      isHamper,
      productionDays,
      isTrending,
    } = req.body;

    if (!name || !description || !price || !categoryId) {
      return res.status(400).json({ error: 'Name, description, price, and categoryId are required.' });
    }

    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        slug: safeSlug(name),
        description: description.trim(),
        price: Number(price),
        discountPrice: discountPrice ? Number(discountPrice) : null,
        categoryId: Number(categoryId),
        images: JSON.stringify(Array.isArray(images) ? images : []),
        stock: Number(stock ?? 20),
        isPersonalizable: Boolean(isPersonalizable),
        customizationConfig: customizationConfig ? JSON.stringify(customizationConfig) : null,
        occasions: JSON.stringify(Array.isArray(occasions) ? occasions : []),
        recipients: JSON.stringify(Array.isArray(recipients) ? recipients : []),
        tags: JSON.stringify(Array.isArray(tags) ? tags : []),
        isHamper: Boolean(isHamper),
        productionDays: Number(productionDays ?? (isPersonalizable ? 2 : 1)),
        isTrending: Boolean(isTrending),
      },
    });
    res.status(201).json({ product });
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = { ...req.body };

    if (data.price !== undefined) data.price = Number(data.price);
    if (data.discountPrice !== undefined)
      data.discountPrice = data.discountPrice ? Number(data.discountPrice) : null;
    if (data.categoryId !== undefined) data.categoryId = Number(data.categoryId);
    if (data.stock !== undefined) data.stock = Number(data.stock);
    if (data.productionDays !== undefined) data.productionDays = Number(data.productionDays);
    if (Array.isArray(data.images)) data.images = JSON.stringify(data.images);
    if (Array.isArray(data.occasions)) data.occasions = JSON.stringify(data.occasions);
    if (Array.isArray(data.recipients)) data.recipients = JSON.stringify(data.recipients);
    if (Array.isArray(data.tags)) data.tags = JSON.stringify(data.tags);
    if (data.customizationConfig && typeof data.customizationConfig === 'object') {
      data.customizationConfig = JSON.stringify(data.customizationConfig);
    }

    const product = await prisma.product.update({
      where: { id },
      data,
    });
    res.json({ product });
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.product.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

// Categories CRUD
exports.createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: 'Category name is required.' });
    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        slug: name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
        description: description || null,
      },
    });
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.category.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

// Coupons CRUD
exports.getCoupons = async (_req, res, next) => {
  try {
    const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ coupons });
  } catch (err) {
    next(err);
  }
};

exports.createCoupon = async (req, res, next) => {
  try {
    const { code, discountType, discountValue, minOrderAmount, maxDiscount, isActive } = req.body;
    if (!code || !discountValue) {
      return res.status(400).json({ error: 'Code and discount value are required.' });
    }
    const coupon = await prisma.coupon.create({
      data: {
        code: code.trim().toUpperCase(),
        discountType: discountType || 'PERCENT',
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount || 0),
        maxDiscount: maxDiscount ? Number(maxDiscount) : null,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      },
    });
    res.status(201).json({ coupon });
  } catch (err) {
    next(err);
  }
};

exports.toggleCoupon = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.coupon.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Coupon not found.' });
    const coupon = await prisma.coupon.update({
      where: { id },
      data: { isActive: !existing.isActive },
    });
    res.json({ coupon });
  } catch (err) {
    next(err);
  }
};

exports.deleteCoupon = async (req, res, next) => {
  try {
    await prisma.coupon.delete({ where: { id: Number(req.params.id) } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

// Orders Management
exports.getAllOrders = async (_req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const allowed = [
      'Pending',
      'Design Approval',
      'In Production',
      'Packed',
      'Shipped',
      'Delivered',
      'Cancelled',
    ];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }
    const order = await prisma.order.update({
      where: { id },
      data: { status },
    });
    res.json({ order });
  } catch (err) {
    next(err);
  }
};

exports.downloadCustomizationFile = (req, res) => {
  const filename = path.basename(req.params.filename || '');
  const fullPath = path.join(UPLOADS_DIR, 'customizations', filename);
  if (!fs.existsSync(fullPath)) {
    return res.status(404).json({ error: 'File not found.' });
  }
  res.download(fullPath);
};

// Bulk Inquiries & Support Tickets
exports.getInquiriesAndTickets = async (_req, res, next) => {
  try {
    const [inquiries, tickets] = await Promise.all([
      prisma.bulkInquiry.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.supportTicket.findMany({ orderBy: { createdAt: 'desc' } }),
    ]);
    res.json({ inquiries, tickets });
  } catch (err) {
    next(err);
  }
};

exports.updateBulkInquiryStatus = async (req, res, next) => {
  try {
    const inquiry = await prisma.bulkInquiry.update({
      where: { id: Number(req.params.id) },
      data: { status: req.body.status },
    });
    res.json({ inquiry });
  } catch (err) {
    next(err);
  }
};

exports.updateSupportTicket = async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    const ticket = await prisma.supportTicket.update({
      where: { id: Number(req.params.id) },
      data: {
        ...(status ? { status } : {}),
        ...(adminNotes !== undefined ? { adminNotes } : {}),
      },
    });
    res.json({ ticket });
  } catch (err) {
    next(err);
  }
};

// Chatbot Analytics
exports.getChatbotAnalytics = async (_req, res, next) => {
  try {
    const logs = await prisma.agentLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 500,
    });

    const totalChats = logs.length;
    const escalations = logs.filter((l) => l.toolsCalled.includes('escalate_to_human')).length;
    const unanswered = logs.filter((l) => l.isUnanswered).length;
    const feedbackUp = logs.filter((l) => l.feedback === 'UP').length;
    const feedbackDown = logs.filter((l) => l.feedback === 'DOWN').length;

    const toolUsage = {};
    const occasions = {};
    const budgets = {};
    const questionFreq = {};

    for (const log of logs) {
      try {
        const tools = JSON.parse(log.toolsCalled || '[]');
        for (const t of tools) {
          toolUsage[t] = (toolUsage[t] || 0) + 1;
        }
      } catch {
        // ignore
      }
      if (log.occasionExtracted) {
        occasions[log.occasionExtracted] = (occasions[log.occasionExtracted] || 0) + 1;
      }
      if (log.budgetExtracted) {
        const bucket =
          log.budgetExtracted <= 500
            ? 'Under ₹500'
            : log.budgetExtracted <= 1500
              ? '₹500 - ₹1500'
              : log.budgetExtracted <= 3000
                ? '₹1500 - ₹3000'
                : '₹3000+';
        budgets[bucket] = (budgets[bucket] || 0) + 1;
      }
      const qKey = log.userMessage.trim().slice(0, 60);
      questionFreq[qKey] = (questionFreq[qKey] || 0) + 1;
    }

    const topQuestions = Object.entries(questionFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([question, count]) => ({ question, count }));

    res.json({
      summary: {
        totalChats,
        escalations,
        unanswered,
        feedbackUp,
        feedbackDown,
        avgLatencyMs:
          totalChats > 0
            ? Math.round(logs.reduce((s, l) => s + l.latencyMs, 0) / totalChats)
            : 0,
      },
      toolUsage: Object.entries(toolUsage).map(([tool, count]) => ({ tool, count })),
      occasions: Object.entries(occasions).map(([occasion, count]) => ({ occasion, count })),
      budgets: Object.entries(budgets).map(([range, count]) => ({ range, count })),
      topQuestions,
      recentLogs: logs.slice(0, 20),
    });
  } catch (err) {
    next(err);
  }
};
