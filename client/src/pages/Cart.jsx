import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, Tag, ArrowRight, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { apiRequest, formatINR } from '../services/api';

export default function Cart() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const [couponCode, setCouponCode] = useState('');
  const [couponResult, setCouponResult] = useState(null);
  const [couponError, setCouponError] = useState('');
  const navigate = useNavigate();

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponError('');
    try {
      const res = await apiRequest('/cart/validate-coupon', {
        method: 'POST',
        body: JSON.stringify({ code: couponCode, subtotal }),
      });
      setCouponResult(res);
    } catch (err) {
      setCouponResult(null);
      setCouponError(err.message);
    }
  };

  const discount = couponResult?.discountAmount || 0;
  const finalTotal = Math.max(0, subtotal - discount);

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-maroon">Your Gift Bag is Empty</h1>
        <p className="text-sm text-charcoal/70">Explore our personalized keepsakes or build a custom hamper.</p>
        <div className="flex justify-center gap-3 pt-2">
          <Link to="/shop" className="btn-primary">Browse Gifts</Link>
          <Link to="/hamper-builder" className="btn-outline">Build a Hamper</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-3xl font-bold text-maroon mb-8">Your Gift Bag</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const cust = item.customization;
            const displayImg = cust?.previewUrl || item.product.images?.[0] || '/uploads/products/royal-maroon-custom-name-mug.svg';

            return (
              <div key={item.id} className="card-warm p-4 sm:p-5 flex gap-4 items-start">
                <img
                  src={displayImg}
                  alt={item.product.name}
                  className="w-24 h-24 rounded-xl object-cover bg-cream-dark shrink-0 border border-gold/20"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-2">
                    <Link to={`/product/${item.product.slug}`} className="font-serif font-semibold text-maroon hover:text-coral">
                      {cust?.hamperDetails ? `Custom Hamper — ${cust.hamperDetails.boxName}` : item.product.name}
                    </Link>
                    <button onClick={() => removeItem(item.id)} className="text-charcoal/40 hover:text-red-600" title="Remove">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-sm font-bold text-maroon mt-1">{formatINR(item.unitPrice)}</p>

                  {cust && !cust.hamperDetails && (
                    <div className="mt-2 p-2.5 rounded-xl bg-cream text-xs space-y-1 border border-gold/20">
                      <div className="font-semibold text-maroon flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-coral" /> Personalization Details
                      </div>
                      {cust.text && <p>Text: <strong>“{cust.text}”</strong> ({cust.font}, {cust.color})</p>}
                      {cust.photoUrl && <p className="text-green-700">✓ Custom photo attached</p>}
                    </div>
                  )}

                  {cust?.hamperDetails && (
                    <div className="mt-2 p-2.5 rounded-xl bg-cream text-xs space-y-1 border border-gold/20">
                      <div className="font-semibold text-maroon">Custom Hamper Contents</div>
                      <p>Items: {cust.hamperDetails.items?.map((i) => i.name).join(', ')}</p>
                      <p>Ribbon: {cust.hamperDetails.ribbonName} | Card: {cust.hamperDetails.cardName}</p>
                      {cust.hamperDetails.cardMessage && <p>Message: “{cust.hamperDetails.cardMessage}”</p>}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-gold/30 rounded-full bg-cream">
                      <button
                        onClick={() => item.quantity > 1 && updateQuantity(item.id, item.quantity - 1)}
                        className="p-1.5 px-2.5 text-maroon"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2 text-sm font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1.5 px-2.5 text-maroon"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-bold text-maroon">{formatINR(item.lineTotal)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="card-warm p-6 h-fit space-y-5">
          <h2 className="font-serif text-xl font-bold text-maroon">Order Summary</h2>

          <form onSubmit={handleApplyCoupon} className="space-y-2">
            <label className="text-xs font-semibold text-maroon flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-coral" /> Have a coupon? (WELCOME10, FESTIVE15, HAMPER200)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Enter code"
                className="flex-1 px-3 py-2 rounded-xl border border-gold/30 text-sm uppercase"
              />
              <button type="submit" className="btn-outline text-xs px-4 py-2">Apply</button>
            </div>
            {couponError && <p className="text-xs text-red-600">{couponError}</p>}
            {couponResult && (
              <p className="text-xs text-green-700 font-medium">
                ✓ {couponResult.coupon.code} applied! Saved {formatINR(discount)}
              </p>
            )}
          </form>

          <div className="border-t border-gold/20 pt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-charcoal/75">Subtotal</span>
              <span className="font-semibold">{formatINR(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-700">
                <span>Coupon Discount</span>
                <span>-{formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-charcoal/75">Shipping</span>
              <span className="text-green-700 font-medium">FREE</span>
            </div>
            <div className="flex justify-between text-base font-bold text-maroon border-t border-gold/20 pt-3">
              <span>Total</span>
              <span>{formatINR(finalTotal)}</span>
            </div>
          </div>

          <button
            onClick={() => navigate('/checkout', { state: { couponCode: couponResult?.coupon?.code, discountAmount: discount } })}
            className="w-full btn-primary py-3"
          >
            Proceed to Checkout <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
