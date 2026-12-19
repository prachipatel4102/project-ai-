import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Gift, CreditCard, Banknote } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { apiRequest, formatINR } from '../services/api';

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, refreshCart, showToast } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const couponCode = location.state?.couponCode || '';
  const discountAmount = location.state?.discountAmount || 0;

  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [shipToDifferent, setShipToDifferent] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [preferredDeliveryDate, setPreferredDeliveryDate] = useState('');
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [hidePriceOnInvoice, setHidePriceOnInvoice] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.addresses?.length > 0) {
      const def = user.addresses.find((a) => a.isDefault) || user.addresses[0];
      setAddress({
        fullName: def.fullName,
        phone: def.phone,
        street: def.street,
        city: def.city,
        state: def.state,
        pincode: def.pincode,
      });
    } else if (user) {
      setAddress((prev) => ({ ...prev, fullName: user.name, phone: user.phone || '' }));
    }
  }, [user]);

  const giftWrapFee = giftWrap ? 99 : 0;
  const finalAmount = Math.max(0, subtotal + giftWrapFee - discountAmount);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setPlacing(true);

    try {
      let razorpayData = {};
      if (paymentMethod === 'RAZORPAY') {
        const rzp = await apiRequest('/orders/razorpay-order', {
          method: 'POST',
          body: JSON.stringify({ amount: finalAmount }),
        });
        // In test mode with simulated keys, complete test payment seamlessly
        razorpayData = {
          razorpayOrderId: rzp.orderId,
          razorpayPaymentId: `pay_test_${Date.now()}`,
          razorpaySignature: 'simulated_test_sig',
        };
      }

      const res = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          shippingAddress: address,
          recipientName: shipToDifferent ? recipientName : address.fullName,
          shipToDifferent,
          preferredDeliveryDate,
          giftWrap,
          giftMessage,
          hidePriceOnInvoice,
          paymentMethod,
          couponCode,
          ...razorpayData,
        }),
      });

      await refreshCart();
      showToast(`Order ${res.order.orderNumber} placed!`);
      navigate('/account?tab=orders');
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-maroon">Please Login to Checkout</h2>
        <button onClick={() => navigate('/login')} className="btn-primary">Go to Login</button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-3xl font-bold text-maroon mb-8">Checkout</h1>
      {error && <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}

      <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Delivery Address */}
          <div className="card-warm p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-maroon">Delivery Address</h2>
            {user.addresses?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {user.addresses.map((a) => (
                  <button
                    type="button"
                    key={a.id}
                    onClick={() => setAddress({ fullName: a.fullName, phone: a.phone, street: a.street, city: a.city, state: a.state, pincode: a.pincode })}
                    className="text-xs px-3 py-1.5 rounded-full bg-cream-dark text-maroon hover:bg-gold/20 font-medium"
                  >
                    Use {a.label}: {a.city} ({a.pincode})
                  </button>
                ))}
              </div>
            )}
            <div className="grid sm:grid-cols-2 gap-4">
              <input required placeholder="Full Name" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} className="px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
              <input required placeholder="Phone Number" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} className="px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
              <input required placeholder="Street Address" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} className="sm:col-span-2 px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
              <input required placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} className="px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
              <input required placeholder="State" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} className="px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
              <input required placeholder="6-digit Pincode" pattern="[1-9][0-9]{5}" value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} className="px-4 py-2.5 rounded-xl border border-gold/30 text-sm" />
              <div>
                <label className="text-[11px] text-charcoal/60 block mb-0.5">Preferred Delivery Date</label>
                <input type="date" value={preferredDeliveryDate} onChange={(e) => setPreferredDeliveryDate(e.target.value)} className="w-full px-4 py-2 rounded-xl border border-gold/30 text-sm" />
              </div>
            </div>
          </div>

          {/* Gifting Options */}
          <div className="card-warm p-6 space-y-4">
            <h2 className="font-serif text-xl font-bold text-maroon flex items-center gap-2">
              <Gift className="w-5 h-5 text-coral" /> Gifting Options
            </h2>

            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={shipToDifferent} onChange={(e) => setShipToDifferent(e.target.checked)} className="accent-maroon w-4 h-4" />
              Ship directly to a different recipient
            </label>
            {shipToDifferent && (
              <input placeholder="Recipient's Name" value={recipientName} onChange={(e) => setRecipientName(e.target.value)} className="w-full px-4 py-2 rounded-xl border border-gold/30 text-sm" />
            )}

            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={giftWrap} onChange={(e) => setGiftWrap(e.target.checked)} className="accent-maroon w-4 h-4" />
              Add Signature Maroon &amp; Gold Gift Wrap (+₹99)
            </label>

            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={hidePriceOnInvoice} onChange={(e) => setHidePriceOnInvoice(e.target.checked)} className="accent-maroon w-4 h-4" />
              Hide price on invoice (gift packing slip)
            </label>

            <textarea
              rows={3}
              placeholder="Write a complimentary gift message card (optional)..."
              value={giftMessage}
              onChange={(e) => setGiftMessage(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gold/30 text-sm"
            />
          </div>

          {/* Payment */}
          <div className="card-warm p-6 space-y-3">
            <h2 className="font-serif text-xl font-bold text-maroon">Payment Method</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('RAZORPAY')}
                className={`p-4 rounded-xl border text-left flex items-center gap-3 ${
                  paymentMethod === 'RAZORPAY' ? 'border-maroon bg-cream-dark' : 'border-gold/30'
                }`}
              >
                <CreditCard className="w-5 h-5 text-maroon" />
                <div>
                  <div className="font-semibold text-sm text-maroon">Razorpay (Test Mode)</div>
                  <div className="text-xs text-charcoal/70">UPI, Cards, Netbanking</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`p-4 rounded-xl border text-left flex items-center gap-3 ${
                  paymentMethod === 'COD' ? 'border-maroon bg-cream-dark' : 'border-gold/30'
                }`}
              >
                <Banknote className="w-5 h-5 text-maroon" />
                <div>
                  <div className="font-semibold text-sm text-maroon">Cash on Delivery</div>
                  <div className="text-xs text-charcoal/70">Pay when your gift arrives</div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="card-warm p-6 h-fit space-y-4">
          <h2 className="font-serif text-xl font-bold text-maroon">Summary ({items.length} items)</h2>
          <div className="space-y-2 text-sm border-b border-gold/20 pb-3">
            <div className="flex justify-between"><span>Bag Subtotal</span><span>{formatINR(subtotal)}</span></div>
            {giftWrap && <div className="flex justify-between"><span>Gift Wrap</span><span>₹99</span></div>}
            {discountAmount > 0 && <div className="flex justify-between text-green-700"><span>Coupon ({couponCode})</span><span>-{formatINR(discountAmount)}</span></div>}
          </div>
          <div className="flex justify-between text-lg font-bold text-maroon">
            <span>Payable</span>
            <span>{formatINR(finalAmount)}</span>
          </div>
          <button type="submit" disabled={placing || items.length === 0} className="w-full btn-primary py-3">
            {placing ? 'Processing...' : paymentMethod === 'RAZORPAY' ? 'Pay & Place Order' : 'Place COD Order'}
          </button>
          <p className="text-[11px] text-center text-charcoal/60 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-green-700" /> 100% Secure Giftora Checkout
          </p>
        </div>
      </form>
    </div>
  );
}
