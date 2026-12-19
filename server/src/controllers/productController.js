const prisma = require('../config/prisma');

function parseJsonField(val, fallback = []) {
  if (!val) return fallback;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

function formatProduct(p) {
  const reviews = p.reviews || [];
  const avgRating =
    reviews.length > 0
      ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
      : 4.8;

  return {
    ...p,
    images: parseJsonField(p.images, []),
    occasions: parseJsonField(p.occasions, []),
    recipients: parseJsonField(p.recipients, []),
    tags: parseJsonField(p.tags, []),
    customizationConfig: parseJsonField(p.customizationConfig, null),
    effectivePrice: p.discountPrice ?? p.price,
    avgRating,
    reviewCount: reviews.length,
  };
}

exports.listProducts = async (req, res, next) => {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      occasion,
      recipient,
      personalizable,
      trending,
      isHamper,
      includeHamperItems,
      search,
      sort = 'popularity',
      page = 1,
      limit = 12,
    } = req.query;

    const where = {};

    if (!includeHamperItems) {
      where.isHamperItem = false;
    }

    if (category) {
      where.category = { slug: category };
    }

    if (personalizable === 'true') {
      where.isPersonalizable = true;
    }

    if (trending === 'true') {
      where.isTrending = true;
    }

    if (isHamper === 'true') {
      where.isHamper = true;
    }

    if (search) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q } },
        { description: { contains: q } },
        { tags: { contains: q } },
      ];
    }

    // Fetch matching records and apply JSON-array filters (occasion, recipient, effectivePrice) cleanly
    let products = await prisma.product.findMany({
      where,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        reviews: { select: { rating: true } },
      },
    });

    let formatted = products.map(formatProduct);

    if (occasion) {
      const occLower = occasion.toLowerCase();
      formatted = formatted.filter((p) =>
        p.occasions.some((o) => o.toLowerCase().includes(occLower))
      );
    }

    if (recipient) {
      const recLower = recipient.toLowerCase();
      formatted = formatted.filter((p) =>
        p.recipients.some((r) => r.toLowerCase().includes(recLower))
      );
    }

    if (minPrice !== undefined && minPrice !== '') {
      const min = Number(minPrice);
      formatted = formatted.filter((p) => p.effectivePrice >= min);
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      const max = Number(maxPrice);
      formatted = formatted.filter((p) => p.effectivePrice <= max);
    }

    // Sorting
    if (sort === 'price_asc') {
      formatted.sort((a, b) => a.effectivePrice - b.effectivePrice);
    } else if (sort === 'price_desc') {
      formatted.sort((a, b) => b.effectivePrice - a.effectivePrice);
    } else if (sort === 'newest') {
      formatted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else {
      formatted.sort((a, b) => b.popularity - a.popularity);
    }

    const total = formatted.length;
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
    const start = (pageNum - 1) * limitNum;
    const paginated = formatted.slice(start, start + limitNum);

    res.json({
      products: paginated,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getProduct = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    const isNumeric = /^\d+$/.test(idOrSlug);

    const product = await prisma.product.findFirst({
      where: isNumeric ? { id: Number(idOrSlug) } : { slug: idOrSlug },
      include: {
        category: true,
        reviews: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const relatedRaw = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isHamperItem: false,
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        reviews: { select: { rating: true } },
      },
      take: 4,
    });

    res.json({
      product: formatProduct(product),
      relatedProducts: relatedRaw.map(formatProduct),
    });
  } catch (err) {
    next(err);
  }
};

exports.addReview = async (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    const { rating, comment } = req.body;
    if (!rating || rating < 1 || rating > 5 || !comment) {
      return res.status(400).json({ error: 'Rating (1-5) and comment are required.' });
    }

    const review = await prisma.review.create({
      data: {
        productId,
        userId: req.user.id,
        rating: Number(rating),
        comment: comment.trim(),
      },
      include: { user: { select: { id: true, name: true } } },
    });

    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
};

exports.getCategories = async (_req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: { where: { isHamperItem: false } } },
        },
      },
      orderBy: { id: 'asc' },
    });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
};

exports.getHamperBuilderItems = async (_req, res, next) => {
  try {
    const items = await prisma.product.findMany({
      where: { isHamperItem: true },
      orderBy: { price: 'asc' },
    });
    const formatted = items.map(formatProduct);
    res.json({
      boxes: formatted.filter((i) => i.hamperItemType === 'BOX'),
      items: formatted.filter((i) => i.hamperItemType === 'ITEM'),
      ribbons: formatted.filter((i) => i.hamperItemType === 'RIBBON'),
      cards: formatted.filter((i) => i.hamperItemType === 'CARD'),
    });
  } catch (err) {
    next(err);
  }
};
