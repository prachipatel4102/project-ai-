import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../services/api';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setMsg(res.message);
      setEmail('');
    } catch (err) {
      setMsg(err.message);
    }
  };

  return (
    <footer className="bg-maroon text-cream mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="font-serif text-2xl font-bold text-gold mb-3">Giftora</h3>
          <p className="text-sm text-cream/80 leading-relaxed">
            Thoughtfully curated gifts, bespoke personalizations, and luxury hampers crafted in India for every milestone.
          </p>
        </div>

        <div>
          <h4 className="font-serif text-lg font-semibold text-gold mb-3">Shop</h4>
          <ul className="space-y-2 text-sm text-cream/80">
            <li><Link to="/shop" className="hover:text-gold">All Gifts</Link></li>
            <li><Link to="/shop?personalizable=true" className="hover:text-gold">Personalized Gifts</Link></li>
            <li><Link to="/hamper-builder" className="hover:text-gold">Hamper Builder</Link></li>
            <li><Link to="/bulk-orders" className="hover:text-gold">Corporate &amp; Bulk</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-lg font-semibold text-gold mb-3">Help &amp; Info</h4>
          <ul className="space-y-2 text-sm text-cream/80">
            <li><Link to="/about" className="hover:text-gold">About Giftora</Link></li>
            <li><Link to="/shipping-returns" className="hover:text-gold">Shipping &amp; Returns</Link></li>
            <li><Link to="/faq" className="hover:text-gold">FAQ</Link></li>
            <li><Link to="/contact" className="hover:text-gold">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-lg font-semibold text-gold mb-3">Festive Newsletter</h4>
          <p className="text-xs text-cream/75 mb-3">Get early access to Diwali, Rakhi, and Valentine’s collections.</p>
          <form onSubmit={handleSubscribe} className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email"
              className="flex-1 px-3 py-2 rounded-full text-charcoal text-sm focus:outline-none"
            />
            <button type="submit" className="bg-gold text-maroon font-semibold px-4 py-2 rounded-full text-sm hover:opacity-90">
              Join
            </button>
          </form>
          {msg && <p className="text-xs text-gold mt-2">{msg}</p>}
        </div>
      </div>
      <div className="border-t border-cream/10 py-4 text-center text-xs text-cream/60">
        © {new Date().getFullYear()} Giftora Atelier. Made with warmth in India.
      </div>
    </footer>
  );
}
