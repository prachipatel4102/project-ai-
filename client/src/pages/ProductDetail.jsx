import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Star, Heart, Truck, ShoppingBag, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/common/ProductCard';
import ProductCustomizer from '../components/customizer/ProductCustomizer';

export default function ProductDetail() {
  const { slug } = useParams();
  const { addToCart, toggleWishlist, wishlistIds, showToast } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  const [pincode, setPincode] = useState('');
  const [deliveryInfo, setDeliveryInfo] = useState(null);
  const [deliveryError, setDeliveryError] = useState('');

  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  const loadProduct = () => {
    setLoading(true);
    apiRequest(`/products/${slug}`)
      .then((d) => {
        setProduct(d.product);
        setRelated(d.relatedProducts || []);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProduct();
    setDeliveryInfo(null);
    setDeliveryError('');
  }, [slug]);

  const checkPincode = async (e) => {
    e.preventDefault();
    setDeliveryError('');
    setDeliveryInfo(null);
    try {
      const res = await apiRequest(
        `/delivery/check?pincode=${encodeURIComponent(pincode)}&productionDays=${product.productionDays || 1}`
      );
      setDeliveryInfo(res);
    } catch (err) {
      setDeliveryError(err.message);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await apiRequest(`/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify(reviewForm),
      });
      setReviewForm({ rating: 5, comment: '' });
      showToast('Thank you for your review!');
      loadProduct();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <div className="max-w-6xl mx-auto p-12 text-center">Loading gift...</div>;
  if (!product) return <div className="max-w-6xl mx-auto p-12 text-center">Product not found.</div>;

  const isWishlisted = wishlistIds.includes(product.id);
  const price = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      <div className="grid lg:grid-cols-2 gap-10 items-start">
        {/* Image Gallery */}
        <div className="card-warm p-4 bg-white">
          <img
            src={product.images?.[0] || '/uploads/products/royal-maroon-custom-name-mug.svg'}
            alt={product.name}
            className="w-full aspect-square object-cover rounded-2xl"
          />
        </div>

        {/* Info & Actions */}
        <div className="space-y-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-gold font-semibold">
              {product.category?.name}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-maroon mt-1">
              {product.name}
            </h1>
            <div className="flex items-center gap-3 mt-2 text-sm">
              <span className="inline-flex items-center gap-1 font-medium text-maroon">
                <Star className="w-4 h-4 text-gold fill-gold" /> {product.avgRating}
              </span>
              <span className="text-charcoal/60">({product.reviewCount} reviews)</span>
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'
              }`}>
                {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
              </span>
            </div>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-maroon">{formatINR(price)}</span>
            {hasDiscount && (
              <span className="text-lg text-charcoal/45 line-through">{formatINR(product.price)}</span>
            )}
          </div>

          <p className="text-charcoal/85 leading-relaxed">{product.description}</p>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 text-xs">
            {product.occasions?.map((o) => (
              <span key={o} className="px-3 py-1 rounded-full bg-cream-dark text-maroon font-medium">{o}</span>
            ))}
            {product.recipients?.map((r) => (
              <span key={r} className="px-3 py-1 rounded-full bg-amber-50 text-maroon/80 border border-gold/20">For {r}</span>
            ))}
          </div>

          {/* Pincode Delivery Checker */}
          <div className="card-warm p-4 space-y-2">
            <label className="text-xs font-semibold text-maroon flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-coral" /> Check Estimated Delivery Date
            </label>
            <form onSubmit={checkPincode} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                placeholder="Enter 6-digit pincode (e.g. 400050)"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl border border-gold/30 text-sm bg-cream"
              />
              <button type="submit" className="btn-outline text-xs px-4 py-2">Check</button>
            </form>
            {deliveryInfo && (
              <p className="text-xs text-green-700 flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                Estimated delivery by <strong>{deliveryInfo.formattedDate}</strong> ({deliveryInfo.zone}, includes {deliveryInfo.productionDays}d crafting)
              </p>
            )}
            {deliveryError && (
              <p className="text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {deliveryError}
              </p>
            )}
          </div>

          {/* Customizer OR Standard Add to Cart */}
          {product.isPersonalizable ? (
            <ProductCustomizer
              product={product}
              onCustomizationReady={(custData) => addToCart(product.id, qty, custData)}
            />
          ) : (
            <div className="flex items-center gap-3 pt-2">
              <input
                type="number"
                min={1}
                max={product.stock}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                className="w-20 px-3 py-2.5 rounded-full border border-gold/30 text-center text-sm font-semibold"
              />
              <button
                onClick={() => addToCart(product.id, qty)}
                disabled={product.stock <= 0}
                className="flex-1 btn-primary py-3"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Gift Bag
              </button>
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`p-3 rounded-full border ${
                  isWishlisted ? 'bg-coral text-white border-coral' : 'border-maroon/30 text-maroon'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <section className="border-t border-gold/20 pt-10 grid md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-maroon">Customer Reviews ({product.reviews?.length || 0})</h2>
          {(product.reviews || []).length === 0 ? (
            <p className="text-sm text-charcoal/70">No reviews yet. Be the first to review!</p>
          ) : (
            product.reviews.map((r) => (
              <div key={r.id} className="card-warm p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-maroon">{r.user?.name}</span>
                  <span className="text-xs text-gold font-bold">{'★'.repeat(r.rating)}</span>
                </div>
                <p className="text-sm text-charcoal/80">{r.comment}</p>
              </div>
            ))
          )}
        </div>

        {user && (
          <form onSubmit={submitReview} className="card-warm p-5 space-y-3 h-fit">
            <h3 className="font-serif font-bold text-maroon">Write a Review</h3>
            <select
              value={reviewForm.rating}
              onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Stars</option>
              ))}
            </select>
            <textarea
              required
              rows={3}
              placeholder="Share how your loved one liked this gift..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm"
            />
            <button type="submit" className="btn-primary text-sm">Submit Review</button>
          </form>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="border-t border-gold/20 pt-10">
          <h2 className="font-serif text-2xl font-bold text-maroon mb-6">You Might Also Love</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
