import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Sparkles, ShoppingBag, Star } from 'lucide-react';
import { formatINR } from '../../services/api';
import { useCart } from '../../context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlistIds } = useCart();
  const isWishlisted = wishlistIds.includes(product.id);
  const price = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const image = product.images?.[0] || '/uploads/products/royal-maroon-custom-name-mug.svg';

  return (
    <div className="card-warm overflow-hidden group flex flex-col">
      <div className="relative aspect-square bg-cream-dark overflow-hidden">
        <Link to={`/product/${product.slug}`}>
          <img
            src={image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        <button
          onClick={() => toggleWishlist(product.id)}
          className={`absolute top-3 right-3 p-2 rounded-full shadow-sm transition-colors ${
            isWishlisted ? 'bg-coral text-white' : 'bg-white/90 text-maroon hover:bg-white'
          }`}
          title="Save to Wishlist"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isPersonalizable && (
            <span className="inline-flex items-center gap-1 bg-maroon text-gold text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm">
              <Sparkles className="w-3 h-3" /> Personalizable
            </span>
          )}
          {hasDiscount && (
            <span className="bg-coral text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm w-fit">
              Save {Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
            </span>
          )}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-gold font-semibold">
            {product.category?.name || 'Giftora'}
          </p>
          <Link to={`/product/${product.slug}`}>
            <h3 className="font-serif font-semibold text-base text-maroon mt-1 line-clamp-2 group-hover:text-coral transition-colors">
              {product.name}
            </h3>
          </Link>
          <div className="flex items-center gap-1 mt-1.5 text-xs text-charcoal/70">
            <Star className="w-3.5 h-3.5 text-gold fill-gold" />
            <span className="font-medium text-charcoal">{product.avgRating || 4.8}</span>
            <span>({product.reviewCount || 0})</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <div>
            <span className="text-lg font-bold text-maroon">{formatINR(price)}</span>
            {hasDiscount && (
              <span className="text-xs text-charcoal/50 line-through ml-1.5">
                {formatINR(product.price)}
              </span>
            )}
          </div>

          {product.isPersonalizable ? (
            <Link
              to={`/product/${product.slug}`}
              className="text-xs font-semibold bg-cream-dark text-maroon px-3.5 py-2 rounded-full hover:bg-maroon hover:text-cream transition-colors"
            >
              Personalize
            </Link>
          ) : (
            <button
              onClick={() => addToCart(product.id, 1)}
              disabled={product.stock <= 0}
              className="text-xs font-semibold bg-maroon text-cream px-3.5 py-2 rounded-full hover:bg-maroon-light transition-colors inline-flex items-center gap-1 disabled:opacity-40"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {product.stock > 0 ? 'Add' : 'Out'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
