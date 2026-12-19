const prisma = require('../config/prisma');

function parseJson(val, fallback = []) {
  try {
    return JSON.parse(val || '[]');
  } catch {
    return fallback;
  }
}

exports.getWishlist = async (req, res, next) => {
  try {
    const items = await prisma.wishlistItem.findMany({
      where: { userId: req.user.id },
      include: {
        product: {
          include: {
            category: { select: { name: true, slug: true } },
            reviews: { select: { rating: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = items.map((w) => ({
      id: w.id,
      productId: w.productId,
      product: {
        ...w.product,
        images: parseJson(w.product.images, []),
        occasions: parseJson(w.product.occasions, []),
        recipients: parseJson(w.product.recipients, []),
        effectivePrice: w.product.discountPrice ?? w.product.price,
      },
    }));

    res.json({ items: formatted });
  } catch (err) {
    next(err);
  }
};

exports.toggleWishlist = async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    const existing = await prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId: req.user.id, productId } },
    });

    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      return res.json({ wishlisted: false });
    }

    await prisma.wishlistItem.create({
      data: { userId: req.user.id, productId },
    });
    res.status(201).json({ wishlisted: true });
  } catch (err) {
    next(err);
  }
};
