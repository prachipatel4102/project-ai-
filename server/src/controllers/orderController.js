const crypto = require('crypto');
const Razorpay = require('razorpay');
const prisma = require('../config/prisma');
const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = require('../config/env');

function hasLiveRazorpayKeys() {
  return (
    RAZORPAY_KEY_ID &&
    RAZORPAY_KEY_SECRET &&
    !RAZORPAY_KEY_ID.includes('placeholder') &&
    !RAZORPAY_KEY_SECRET.includes('placeholder')
  );
}

exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { amount } = req.body;
    const amountPaise = Math.round((Number(amount) || 0) * 100);
    if (amountPaise < 100) {
      return res.status(400).json({ error: 'Invalid order amount.' });
    }

    if (hasLiveRazorpayKeys()) {
      const razorpay = new Razorpay({
        key_id: RAZORPAY_KEY_ID,
        key_secret: RAZORPAY_KEY_SECRET,
      });
      const rzpOrder = await razorpay.orders.create({
        amount: amountPaise,
        currency: 'INR',
        receipt: `rcpt_${Date.now()}`,
      });
      return res.json({
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        keyId: RAZORPAY_KEY_ID,
        simulated: false,
      });
    }

    // Simulated test-mode order when placeholder keys are used
    res.json({
      orderId: `order_test_${Date.now()}`,
      amount: amountPaise,
      currency: 'INR',
      keyId: 'rzp_test_simulated',
      simulated: true,
    });
  } catch (err) {
    next(err);
  }
};

exports.placeOrder = async (req, res, next) => {
  try {
    const {
      shippingAddress,
      recipientName,
      shipToDifferent = false,
      preferredDeliveryDate,
      giftWrap = false,
      giftMessage,
      hidePriceOnInvoice = false,
      paymentMethod = 'COD',
      couponCode,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    } = req.body;

    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.pincode) {
      return res.status(400).json({ error: 'Valid shipping address is required.' });
    }

    // Verify Razorpay signature if live keys are configured
    if (paymentMethod === 'RAZORPAY' && hasLiveRazorpayKeys()) {
      const body = `${razorpayOrderId}|${razorpayPaymentId}`;
      const expectedSig = crypto
        .createHmac('sha256', RAZORPAY_KEY_SECRET)
        .update(body)
        .digest('hex');
      if (expectedSig !== razorpaySignature) {
        return res.status(400).json({ error: 'Payment verification failed.' });
      }
    }

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty.' });
    }

    let totalAmount = 0;
    const orderItemsData = [];

    for (const item of cartItems) {
      if (item.product.stock < item.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for ${item.product.name}.`,
        });
      }
      let customizationObj = null;
      if (item.customization) {
        try {
          customizationObj = JSON.parse(item.customization);
        } catch {
          customizationObj = null;
        }
      }

      const unitPrice =
        customizationObj && customizationObj.hamperDetails && customizationObj.hamperDetails.totalPrice
          ? Number(customizationObj.hamperDetails.totalPrice)
          : item.product.discountPrice ?? item.product.price;

      totalAmount += unitPrice * item.quantity;
      orderItemsData.push({
        productId: item.productId,
        productName:
          customizationObj && customizationObj.hamperDetails
            ? `Custom Hamper (${customizationObj.hamperDetails.boxName || 'Bespoke'})`
            : item.product.name,
        quantity: item.quantity,
        price: unitPrice,
        customization: item.customization,
      });
    }

    if (giftWrap) {
      totalAmount += 99;
    }

    let discountAmount = 0;
    let appliedCoupon = null;
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.trim().toUpperCase() },
      });
      if (coupon && coupon.isActive && totalAmount >= coupon.minOrderAmount) {
        discountAmount =
          coupon.discountType === 'PERCENT'
            ? (totalAmount * coupon.discountValue) / 100
            : coupon.discountValue;
        if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
          discountAmount = coupon.maxDiscount;
        }
        discountAmount = Math.min(totalAmount, Math.round(discountAmount));
        appliedCoupon = coupon.code;
      }
    }

    const finalAmount = Math.max(0, totalAmount - discountAmount);
    const hasPersonalization = cartItems.some((c) => c.product.isPersonalizable || c.customization);

    const orderNumber = `GFT-${Math.floor(100000 + Math.random() * 900000)}`;

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          userId: req.user.id,
          status: hasPersonalization ? 'Design Approval' : 'Pending',
          totalAmount,
          discountAmount,
          finalAmount,
          couponCode: appliedCoupon,
          paymentMethod,
          paymentStatus: paymentMethod === 'RAZORPAY' ? 'PAID' : 'PENDING',
          razorpayOrderId: razorpayOrderId || null,
          razorpayPaymentId: razorpayPaymentId || null,
          shippingAddress: JSON.stringify(shippingAddress),
          recipientName: recipientName || shippingAddress.fullName,
          shipToDifferent: Boolean(shipToDifferent),
          preferredDeliveryDate: preferredDeliveryDate || null,
          giftWrap: Boolean(giftWrap),
          giftMessage: giftMessage || null,
          hidePriceOnInvoice: Boolean(hidePriceOnInvoice),
          items: {
            create: orderItemsData,
          },
        },
        include: { items: true },
      });

      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
            popularity: { increment: item.quantity },
          },
        });
      }

      await tx.cartItem.deleteMany({ where: { userId: req.user.id } });
      return created;
    });

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const { idOrNumber } = req.params;
    const isNum = /^\d+$/.test(idOrNumber);

    const order = await prisma.order.findFirst({
      where: isNum
        ? { id: Number(idOrNumber), userId: req.user.id }
        : { orderNumber: idOrNumber.toUpperCase(), userId: req.user.id },
      include: { items: true },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
};

exports.cancelOrder = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const order = await prisma.order.findFirst({
      where: { id, userId: req.user.id },
    });
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    if (!['Pending', 'Design Approval'].includes(order.status)) {
      return res.status(400).json({
        error: `Order cannot be cancelled once it is "${order.status}".`,
      });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: { status: 'Cancelled' },
    });
    res.json({ order: updated });
  } catch (err) {
    next(err);
  }
};
