const prisma = require('../config/prisma');
const { checkPersonalizationText } = require('../utils/contentPolicy');

function parseJson(val, fallback = null) {
  if (!val) return fallback;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

exports.getCart = async (req, res, next) => {
  try {
    const items = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      include: {
        product: {
          include: { category: { select: { name: true, slug: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = items.map((item) => {
      const customization = parseJson(item.customization, null);
      const unitPrice =
        customization && customization.hamperDetails && customization.hamperDetails.totalPrice
          ? Number(customization.hamperDetails.totalPrice)
          : item.product.discountPrice ?? item.product.price;

      return {
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice,
        lineTotal: unitPrice * item.quantity,
        customization,
        product: {
          ...item.product,
          images: parseJson(item.product.images, []),
        },
      };
    });

    const subtotal = formatted.reduce((sum, i) => sum + i.lineTotal, 0);
    res.json({ items: formatted, subtotal });
  } catch (err) {
    next(err);
  }
};

exports.addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1, customization = null } = req.body;
    if (!productId) {
      return res.status(400).json({ error: 'productId is required.' });
    }

    const product = await prisma.product.findUnique({ where: { id: Number(productId) } });
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    if (product.stock < Number(quantity)) {
      return res.status(400).json({ error: 'Insufficient stock available.' });
    }

    // Content policy check on personalization text
    if (customization && customization.text) {
      const check = checkPersonalizationText(customization.text);
      if (!check.allowed) {
        await prisma.supportTicket.create({
          data: {
            userId: req.user.id,
            name: req.user.name,
            email: req.user.email,
            subject: 'Flagged Personalization Text',
            message: `User attempted to personalize product #${product.id} with flagged text: "${customization.text}"`,
            source: 'POLICY_FLAG',
            status: 'Open',
          },
        });
        return res.status(400).json({ error: check.reason });
      }
    }

    const customizationStr = customization ? JSON.stringify(customization) : null;

    // If no customization, merge quantity with existing identical item
    if (!customizationStr) {
      const existing = await prisma.cartItem.findFirst({
        where: { userId: req.user.id, productId: product.id, customization: null },
      });
      if (existing) {
        const updated = await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: existing.quantity + Number(quantity) },
        });
        return res.status(200).json({ item: updated });
      }
    }

    const item = await prisma.cartItem.create({
      data: {
        userId: req.user.id,
        productId: product.id,
        quantity: Math.max(1, Number(quantity)),
        customization: customizationStr,
      },
    });
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
};

exports.updateCartItem = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'Quantity must be at least 1.' });
    }

    const existing = await prisma.cartItem.findFirst({
      where: { id, userId: req.user.id },
      include: { product: true },
    });
    if (!existing) {
      return res.status(404).json({ error: 'Cart item not found.' });
    }
    if (existing.product.stock < Number(quantity)) {
      return res.status(400).json({ error: `Only ${existing.product.stock} left in stock.` });
    }

    const item = await prisma.cartItem.update({
      where: { id },
      data: { quantity: Number(quantity) },
    });
    res.json({ item });
  } catch (err) {
    next(err);
  }
};

exports.removeCartItem = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.cartItem.deleteMany({ where: { id, userId: req.user.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

exports.validateCoupon = async (req, res, next) => {
  try {
    const { code, subtotal } = req.body;
    if (!code) {
      return res.status(400).json({ error: 'Coupon code is required.' });
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.trim().toUpperCase() },
    });

    if (!coupon || !coupon.isActive) {
      return res.status(404).json({ error: 'Invalid or inactive coupon code.' });
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return res.status(400).json({ error: 'This coupon has expired.' });
    }

    const orderTotal = Number(subtotal) || 0;
    if (orderTotal < coupon.minOrderAmount) {
      return res.status(400).json({
        error: `Minimum order amount of ₹${coupon.minOrderAmount} required for ${coupon.code}.`,
      });
    }

    let discount =
      coupon.discountType === 'PERCENT'
        ? (orderTotal * coupon.discountValue) / 100
        : coupon.discountValue;

    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
    discount = Math.min(orderTotal, Math.round(discount));

    res.json({
      valid: true,
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      discountAmount: discount,
    });
  } catch (err) {
    next(err);
  }
};
