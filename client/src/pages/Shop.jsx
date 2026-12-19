import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { apiRequest } from '../services/api';
import ProductCard from '../components/common/ProductCard';

const OCCASIONS = ['Birthday', 'Anniversary', 'Wedding', 'Rakhi', 'Diwali', 'Christmas', 'Valentine', 'Baby Shower', 'Corporate'];
const RECIPIENTS = ['Him', 'Her', 'Kids', 'Parents', 'Couples', 'Colleagues'];

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const category = searchParams.get('category') || '';
  const occasion = searchParams.get('occasion') || '';
  const recipient = searchParams.get('recipient') || '';
  const personalizable = searchParams.get('personalizable') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'popularity';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    apiRequest('/products/categories').then((d) => setCategories(d.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (category) qs.set('category', category);
    if (occasion) qs.set('occasion', occasion);
    if (recipient) qs.set('recipient', recipient);
    if (personalizable) qs.set('personalizable', personalizable);
    if (minPrice) qs.set('minPrice', minPrice);
    if (maxPrice) qs.set('maxPrice', maxPrice);
    if (search) qs.set('search', search);
    if (sort) qs.set('sort', sort);
    qs.set('page', String(page));
    qs.set('limit', '12');

    apiRequest(`/products?${qs.toString()}`)
      .then((d) => {
        setProducts(d.products || []);
        setPagination(d.pagination || { total: 0, page: 1, totalPages: 1 });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category, occasion, recipient, personalizable, minPrice, maxPrice, search, sort, page]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  const clearAll = () => setSearchParams({});

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-maroon">Gift Collection</h1>
          <p className="text-sm text-charcoal/70 mt-1">
            Showing {products.length} of {pagination.total} curated gifts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Search gifts..."
              className="pl-9 pr-4 py-2 rounded-full bg-white border border-gold/30 text-sm focus:outline-none focus:border-maroon"
            />
            <Search className="w-4 h-4 text-maroon/50 absolute left-3 top-2.5" />
          </div>

          <select
            value={sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="px-4 py-2 rounded-full bg-white border border-gold/30 text-sm text-maroon font-medium focus:outline-none"
          >
            <option value="popularity">Sort: Popularity</option>
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <aside className="card-warm p-5 h-fit space-y-6">
          <div className="flex items-center justify-between">
            <span className="font-serif font-semibold text-maroon flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </span>
            <button onClick={clearAll} className="text-xs text-coral hover:underline flex items-center gap-1">
              <X className="w-3 h-3" /> Reset
            </button>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-maroon cursor-pointer">
              <input
                type="checkbox"
                checked={personalizable === 'true'}
                onChange={(e) => updateFilter('personalizable', e.target.checked ? 'true' : '')}
                className="accent-maroon w-4 h-4"
              />
              Personalizable Only
            </label>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gold mb-2">Category</h4>
            <select
              value={category}
              onChange={(e) => updateFilter('category', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm bg-cream"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gold mb-2">Occasion</h4>
            <select
              value={occasion}
              onChange={(e) => updateFilter('occasion', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm bg-cream"
            >
              <option value="">All Occasions</option>
              {OCCASIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gold mb-2">Recipient</h4>
            <select
              value={recipient}
              onChange={(e) => updateFilter('recipient', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm bg-cream"
            >
              <option value="">Anyone</option>
              {RECIPIENTS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gold mb-2">Price Range (₹)</h4>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => updateFilter('minPrice', e.target.value)}
                className="w-1/2 px-3 py-1.5 rounded-xl border border-gold/30 text-sm bg-cream"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
                className="w-1/2 px-3 py-1.5 rounded-xl border border-gold/30 text-sm bg-cream"
              />
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-80 rounded-2xl bg-cream-dark animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="card-warm p-12 text-center space-y-3">
              <p className="font-serif text-xl text-maroon">No gifts matched those filters</p>
              <p className="text-sm text-charcoal/70">Try clearing a filter or ask Gifty AI for personalized ideas!</p>
              <button onClick={clearAll} className="btn-primary text-sm">Reset Filters</button>
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  {[...Array(pagination.totalPages)].map((_, idx) => {
                    const pNum = idx + 1;
                    return (
                      <button
                        key={pNum}
                        onClick={() => updateFilter('page', String(pNum))}
                        className={`w-9 h-9 rounded-full text-sm font-semibold transition-colors ${
                          page === pNum
                            ? 'bg-maroon text-gold'
                            : 'bg-white border border-gold/30 text-maroon hover:bg-cream-dark'
                        }`}
                      >
                        {pNum}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
