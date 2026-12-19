import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Gift, Truck, ShieldCheck, ArrowRight, Star } from 'lucide-react';
import { apiRequest } from '../services/api';
import ProductCard from '../components/common/ProductCard';

const OCCASIONS = [
  { name: 'Birthday', emoji: '🎂', color: 'bg-rose-50 border-rose-200' },
  { name: 'Anniversary', emoji: '💍', color: 'bg-amber-50 border-amber-200' },
  { name: 'Wedding', emoji: '💐', color: 'bg-orange-50 border-orange-200' },
  { name: 'Rakhi', emoji: '🧵', color: 'bg-yellow-50 border-yellow-200' },
  { name: 'Diwali', emoji: '🪔', color: 'bg-red-50 border-red-200' },
  { name: 'Baby Shower', emoji: '👶', color: 'bg-pink-50 border-pink-200' },
];

const RECIPIENTS = [
  { name: 'Him', desc: 'Watches, mugs & classics' },
  { name: 'Her', desc: 'Spa hampers, frames & roses' },
  { name: 'Kids', desc: 'Playful sippers & milestone frames' },
  { name: 'Parents', desc: 'Family collages & brass decor' },
  { name: 'Couples', desc: 'Mr & Mrs sets & LED plaques' },
  { name: 'Colleagues', desc: 'Executive desk & welcome kits' },
];

const TESTIMONIALS = [
  {
    name: 'Ananya S., Mumbai',
    text: 'The live preview customizer made it so easy to design a mug and frame for my sister’s wedding. Arrived gift-wrapped and gorgeous!',
    rating: 5,
  },
  {
    name: 'Rahul V., Bengaluru',
    text: 'Gifty AI helped me build a custom ₹2000 hamper for my wife’s birthday in under two minutes. Best gifting experience online.',
    rating: 5,
  },
  {
    name: 'Priya M., Delhi',
    text: 'Ordered 80 Diwali hampers for our team—every single box had crisp engraving and zero transit damage.',
    rating: 5,
  },
];

export default function Home() {
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/products?trending=true&limit=8')
      .then((d) => setTrending(d.products || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative bg-gradient-to-br from-cream via-cream-dark to-amber-50 border-b border-gold/20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 bg-maroon/10 text-maroon text-xs font-semibold px-4 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-coral" /> Handcrafted Keepsakes &amp; Bespoke Hampers
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-maroon leading-tight">
              Gifts That Carry <span className="text-coral italic">Your Story</span>
            </h1>
            <p className="text-charcoal/80 text-base sm:text-lg max-w-xl leading-relaxed">
              Personalize mugs, photo frames, and cushions with live canvas previews—or design a custom gift hamper tailored to your budget.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/shop" className="btn-primary text-sm sm:text-base px-7 py-3">
                Explore Gifts <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/hamper-builder" className="btn-outline text-sm sm:text-base px-7 py-3">
                <Gift className="w-4 h-4 text-coral" /> Build a Hamper
              </Link>
            </div>
            <div className="flex flex-wrap gap-6 pt-4 text-xs sm:text-sm text-charcoal/75">
              <span className="flex items-center gap-1.5"><Truck className="w-4 h-4 text-maroon" /> Pan-India Express Delivery</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-maroon" /> Live Canvas Preview</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="card-warm p-3 bg-white">
                <img src="/uploads/hampers/royal-celebration-gift-hamper.svg" alt="Royal Hamper" className="rounded-xl w-full" />
                <p className="font-serif text-sm font-semibold text-maroon mt-2 text-center">Luxury Gift Hampers</p>
              </div>
              <div className="card-warm p-3 bg-white">
                <img src="/uploads/products/royal-maroon-custom-name-mug.svg" alt="Custom Mug" className="rounded-xl w-full" />
              </div>
            </div>
            <div className="space-y-4 pt-8">
              <div className="card-warm p-3 bg-white">
                <img src="/uploads/products/warm-glow-led-acrylic-plaque.svg" alt="LED Plaque" className="rounded-xl w-full" />
                <p className="font-serif text-sm font-semibold text-maroon mt-2 text-center">Photo &amp; LED Keepsakes</p>
              </div>
              <div className="card-warm p-3 bg-white">
                <img src="/uploads/products/diwali-golden-diya-box.svg" alt="Festive Box" className="rounded-xl w-full" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Occasion */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-gold font-semibold">Celebrate Every Moment</p>
            <h2 className="font-serif text-3xl font-bold text-maroon mt-1">Shop by Occasion</h2>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-maroon hover:text-coral">View all →</Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {OCCASIONS.map((occ) => (
            <Link
              key={occ.name}
              to={`/shop?occasion=${encodeURIComponent(occ.name)}`}
              className={`rounded-2xl border p-5 text-center hover:shadow-md transition-all hover:-translate-y-0.5 ${occ.color}`}
            >
              <div className="text-3xl mb-2">{occ.emoji}</div>
              <div className="font-serif font-semibold text-maroon">{occ.name}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Shop by Recipient */}
      <section className="bg-cream-dark/60 py-14 border-y border-gold/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-widest text-gold font-semibold">Tailored For Loved Ones</p>
            <h2 className="font-serif text-3xl font-bold text-maroon mt-1">Shop by Recipient</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {RECIPIENTS.map((rec) => (
              <Link
                key={rec.name}
                to={`/shop?recipient=${encodeURIComponent(rec.name)}`}
                className="card-warm p-5 text-center hover:border-maroon/40"
              >
                <div className="w-12 h-12 rounded-full bg-maroon text-gold font-serif font-bold text-lg flex items-center justify-center mx-auto mb-3">
                  {rec.name[0]}
                </div>
                <h3 className="font-serif font-semibold text-maroon">{rec.name}</h3>
                <p className="text-xs text-charcoal/70 mt-1">{rec.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Gifts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-coral font-semibold">Customer Favorites</p>
            <h2 className="font-serif text-3xl font-bold text-maroon mt-1">Trending Gifts</h2>
          </div>
          <Link to="/shop?sort=popularity" className="text-sm font-semibold text-maroon hover:text-coral">
            Shop Trending →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-cream-dark animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trending.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Festival Offer & Hamper CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="rounded-3xl bg-gradient-to-r from-maroon to-maroon-light text-cream p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
          <div className="space-y-3 max-w-xl">
            <span className="inline-block bg-gold text-maroon text-xs font-bold px-3 py-1 rounded-full">
              FESTIVE &amp; WEDDING SEASON
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold">
              Craft Your Own Luxury Hamper
            </h2>
            <p className="text-cream/85 text-sm sm:text-base">
              Pick a signature box, choose gourmet treats &amp; keepsakes within your budget, add a satin ribbon and personal note. Use <strong className="text-gold">HAMPER200</strong> for ₹200 off!
            </p>
          </div>
          <Link to="/hamper-builder" className="btn-accent px-8 py-3.5 text-base shrink-0">
            Start Building <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <h2 className="font-serif text-3xl font-bold text-maroon text-center mb-10">
          Loved by Gifters Across India
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="card-warm p-6 space-y-3">
              <div className="flex gap-1">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-gold fill-gold" />
                ))}
              </div>
              <p className="text-sm text-charcoal/85 italic leading-relaxed">“{t.text}”</p>
              <p className="text-xs font-semibold text-maroon">— {t.name}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
