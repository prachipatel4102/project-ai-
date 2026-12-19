const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { JWT_SECRET } = require('../config/env');

function signToken(user) {
  return jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        passwordHash,
        phone: phone ? phone.trim() : null,
        role: 'CUSTOMER',
      },
      select: { id: true, name: true, email: true, phone: true, role: true },
    });

    const token = signToken(user);
    res.status(201).json({ user, token });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    };
    const token = signToken(safeUser);
    res.json({ user: safeUser, token });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
        addresses: true,
        importantDates: { orderBy: { date: 'asc' } },
        preferences: { orderBy: { updatedAt: 'desc' } },
      },
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(name ? { name: name.trim() } : {}),
        ...(phone !== undefined ? { phone: phone ? phone.trim() : null } : {}),
      },
      select: { id: true, name: true, email: true, phone: true, role: true },
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

// Addresses
exports.addAddress = async (req, res, next) => {
  try {
    const { label, fullName, phone, street, city, state, pincode, isDefault } = req.body;
    if (!fullName || !phone || !street || !city || !state || !pincode) {
      return res.status(400).json({ error: 'All address fields are required.' });
    }
    if (isDefault) {
      await prisma.address.updateMany({ where: { userId: req.user.id }, data: { isDefault: false } });
    }
    const address = await prisma.address.create({
      data: {
        userId: req.user.id,
        label: label || 'Home',
        fullName,
        phone,
        street,
        city,
        state,
        pincode,
        isDefault: Boolean(isDefault),
      },
    });
    res.status(201).json({ address });
  } catch (err) {
    next(err);
  }
};

exports.deleteAddress = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.address.deleteMany({ where: { id, userId: req.user.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

// Important Dates
exports.addImportantDate = async (req, res, next) => {
  try {
    const { title, personName, relation, date, occasion, notes } = req.body;
    if (!title || !personName || !date || !occasion) {
      return res.status(400).json({ error: 'Title, person name, date, and occasion are required.' });
    }
    const item = await prisma.importantDate.create({
      data: {
        userId: req.user.id,
        title,
        personName,
        relation: relation || 'Family',
        date,
        occasion,
        notes: notes || null,
      },
    });
    res.status(201).json({ importantDate: item });
  } catch (err) {
    next(err);
  }
};

exports.deleteImportantDate = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.importantDate.deleteMany({ where: { id, userId: req.user.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

// Long-term AI Memory (User Preferences)
exports.getPreferences = async (req, res, next) => {
  try {
    const preferences = await prisma.userPreference.findMany({
      where: { userId: req.user.id },
      orderBy: { updatedAt: 'desc' },
    });
    res.json({ preferences });
  } catch (err) {
    next(err);
  }
};

exports.upsertPreference = async (req, res, next) => {
  try {
    const { key, value } = req.body;
    if (!key || !value) {
      return res.status(400).json({ error: 'Key and value are required.' });
    }
    const pref = await prisma.userPreference.upsert({
      where: { userId_key: { userId: req.user.id, key: key.trim() } },
      update: { value: value.trim(), source: 'USER' },
      create: { userId: req.user.id, key: key.trim(), value: value.trim(), source: 'USER' },
    });
    res.json({ preference: pref });
  } catch (err) {
    next(err);
  }
};

exports.deletePreference = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.userPreference.deleteMany({ where: { id, userId: req.user.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

exports.clearPreferences = async (req, res, next) => {
  try {
    await prisma.userPreference.deleteMany({ where: { userId: req.user.id } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
