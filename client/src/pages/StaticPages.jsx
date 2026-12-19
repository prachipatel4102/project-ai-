import React, { useState } from 'react';
import { apiRequest } from '../services/api';

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="font-serif text-4xl font-bold text-maroon">About Giftora</h1>
      <p className="text-charcoal/85 leading-relaxed text-lg">
        Giftora was born from a simple belief: the best gifts don’t just sit on a shelf—they hold a memory, a name, or an inside joke that makes someone smile years later.
      </p>
      <div className="grid sm:grid-cols-3 gap-6 pt-4">
        <div className="card-warm p-6">
          <h3 className="font-serif text-xl font-bold text-maroon mb-2">Crafted with Care</h3>
          <p className="text-sm text-charcoal/75">Every engraved bottle, teakwood frame, and velvet cushion is inspected by hand before dispatch.</p>
        </div>
        <div className="card-warm p-6">
          <h3 className="font-serif text-xl font-bold text-maroon mb-2">Live Preview</h3>
          <p className="text-sm text-charcoal/75">See your text, font, color, and photo directly on the product before you place your order.</p>
        </div>
        <div className="card-warm p-6">
          <h3 className="font-serif text-xl font-bold text-maroon mb-2">AI Gifting Concierge</h3>
          <p className="text-sm text-charcoal/75">Unsure what to pick? Gifty helps you discover, compare, and bundle gifts in seconds.</p>
        </div>
      </div>
    </div>
  );
}

export function ShippingReturnsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="font-serif text-4xl font-bold text-maroon">Shipping &amp; Returns Policy</h1>
      <div className="card-warm p-6 space-y-4 text-sm text-charcoal/85 leading-relaxed">
        <div>
          <h2 className="font-serif text-xl font-bold text-maroon mb-1">Production &amp; Dispatch</h2>
          <p>Ready-made gifts ship within 24 hours. Personalized products require 2–3 business days for custom printing, engraving, and quality checks.</p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-maroon mb-1">Delivery Timelines</h2>
          <p>Metro cities receive orders in 2–3 business days after dispatch. Standard national pincodes take 4–5 days, and extended zones take 6–7 days.</p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-maroon mb-1">Personalized Items &amp; Returns</h2>
          <p><strong>Personalized items are non-returnable</strong> unless they arrive damaged, defective, or with an engraving/printing error on our part. Please share an unboxing photo within 48 hours of delivery for a free replacement or full refund.</p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-maroon mb-1">Non-Personalized Returns</h2>
          <p>Unused, unopened non-personalized items and ready-made hampers can be returned within 7 days of delivery.</p>
        </div>
      </div>
    </div>
  );
}

export function FaqPage() {
  const faqs = [
    { q: 'How long does personalization take?', a: 'Most personalized mugs, frames, and cushions take 2–3 business days to craft before shipping.' },
    { q: 'Can I preview my photo and text before ordering?', a: 'Yes! Every personalizable product has a live HTML5 Canvas customizer where you can upload a photo (JPG/PNG/WEBP up to 5 MB), choose fonts & colors, and preview it live.' },
    { q: 'Can I hide the price on the invoice for gifts?', a: 'Yes, during checkout simply check "Hide price on invoice" and we will send a gift-friendly packing slip.' },
    { q: 'Do you offer Cash on Delivery (COD)?', a: 'Yes, COD is available across most Indian pincodes alongside online payments via Razorpay.' },
    { q: 'Can I cancel a personalized order?', a: 'Orders can be cancelled while in "Pending" or "Design Approval" status. Once production begins, personalized orders cannot be cancelled.' },
  ];
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
      <h1 className="font-serif text-4xl font-bold text-maroon">Frequently Asked Questions</h1>
      <div className="space-y-4">
        {faqs.map((f) => (
          <div key={f.q} className="card-warm p-5">
            <h3 className="font-serif text-lg font-bold text-maroon">{f.q}</h3>
            <p className="text-sm text-charcoal/80 mt-2">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/contact', { method: 'POST', body: JSON.stringify(form) });
      setStatus(res.message);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="font-serif text-4xl font-bold text-maroon mb-2">Contact Us</h1>
      <p className="text-sm text-charcoal/75 mb-6">Questions about an order or custom request? Send us a note.</p>
      <form onSubmit={handleSubmit} className="card-warm p-6 space-y-4">
        {status && <div className="p-3 rounded-xl bg-amber-50 text-maroon text-sm font-medium">{status}</div>}
        <input required placeholder="Your Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
        <input required type="email" placeholder="Your Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
        <input required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
        <textarea required rows={4} placeholder="How can we help?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
        <button type="submit" className="btn-primary">Send Message</button>
      </form>
    </div>
  );
}

export function BulkOrdersPage() {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', company: '', occasion: 'Diwali Corporate Gifting', quantity: 50, budgetPerUnit: 1000, message: '',
  });
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/bulk-inquiry', { method: 'POST', body: JSON.stringify(form) });
      setStatus(res.message);
      setForm({ name: '', email: '', phone: '', company: '', occasion: 'Diwali Corporate Gifting', quantity: 50, budgetPerUnit: 1000, message: '' });
    } catch (err) {
      setStatus(err.message);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-serif text-4xl font-bold text-maroon mb-2">Bulk &amp; Corporate Gifting</h1>
      <p className="text-sm text-charcoal/75 mb-6">Custom logo engraving, employee welcome kits, wedding favors, and festive hampers at scale.</p>
      <form onSubmit={handleSubmit} className="card-warm p-6 space-y-4">
        {status && <div className="p-3 rounded-xl bg-amber-50 text-maroon text-sm font-medium">{status}</div>}
        <div className="grid sm:grid-cols-2 gap-4">
          <input required placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
          <input required type="email" placeholder="Work Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
          <input required placeholder="Phone *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
          <input placeholder="Company / Organization" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
          <input required placeholder="Occasion *" value={form.occasion} onChange={(e) => setForm({ ...form, occasion: e.target.value })} className="px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
          <input required type="number" min={10} placeholder="Quantity *" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
        </div>
        <input type="number" placeholder="Target Budget per Unit (₹)" value={form.budgetPerUnit} onChange={(e) => setForm({ ...form, budgetPerUnit: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
        <textarea required rows={4} placeholder="Tell us about your requirements, branding, and delivery date..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
        <button type="submit" className="btn-primary">Request Custom Quote</button>
      </form>
    </div>
  );
}
