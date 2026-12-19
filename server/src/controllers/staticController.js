const prisma = require('../config/prisma');
const { estimateDelivery } = require('../utils/delivery');

exports.checkDelivery = (req, res) => {
  const { pincode, productionDays = 1, neededByDate = null } = req.query;
  const result = estimateDelivery(pincode, Number(productionDays), neededByDate);
  if (!result.valid) {
    return res.status(400).json(result);
  }
  res.json(result);
};

exports.subscribeNewsletter = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    const cleanEmail = email.toLowerCase().trim();
    await prisma.newsletterSubscriber.upsert({
      where: { email: cleanEmail },
      update: {},
      create: { email: cleanEmail },
    });
    res.status(201).json({ message: 'Welcome to Giftora! You are subscribed to festive offers.' });
  } catch (err) {
    next(err);
  }
};

exports.submitContactTicket = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
    const ticket = await prisma.supportTicket.create({
      data: {
        userId: req.user ? req.user.id : null,
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        source: 'CONTACT',
      },
    });
    res.status(201).json({ ticket, message: 'Thank you! Our team will respond within 24 hours.' });
  } catch (err) {
    next(err);
  }
};

exports.submitBulkInquiry = async (req, res, next) => {
  try {
    const { name, email, phone, company, occasion, quantity, budgetPerUnit, message } = req.body;
    if (!name || !email || !phone || !occasion || !quantity || !message) {
      return res.status(400).json({ error: 'Please fill in all required fields.' });
    }
    const inquiry = await prisma.bulkInquiry.create({
      data: {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        company: company ? company.trim() : null,
        occasion: occasion.trim(),
        quantity: Number(quantity),
        budgetPerUnit: budgetPerUnit ? Number(budgetPerUnit) : null,
        message: message.trim(),
      },
    });
    res.status(201).json({
      inquiry,
      message: 'Your bulk/corporate inquiry has been received! We will send a custom quote shortly.',
    });
  } catch (err) {
    next(err);
  }
};
