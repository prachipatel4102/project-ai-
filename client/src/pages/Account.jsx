import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Package, Calendar, MapPin, Heart, Sparkles, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest, formatINR } from '../services/api';

const ORDER_STEPS = ['Pending', 'Design Approval', 'In Production', 'Packed', 'Shipped', 'Delivered'];

export default function Account() {
  const { user, refreshUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') || 'orders';

  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [dateForm, setDateForm] = useState({ title: '', personName: '', relation: 'Mother', date: '', occasion: 'Birthday' });
  const [addrForm, setAddrForm] = useState({ label: 'Home', fullName: '', phone: '', street: '', city: '', state: '', pincode: '' });
  const [prefForm, setPrefForm] = useState({ key: '', value: '' });

  const loadOrders = () => apiRequest('/orders/my').then((d) => setOrders(d.orders || [])).catch(() => {});
  const loadWishlist = () => apiRequest('/wishlist').then((d) => setWishlist(d.items || [])).catch(() => {});

  useEffect(() => {
    if (user) {
      loadOrders();
      loadWishlist();
    }
  }, [user?.id]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-maroon">Sign in to view your account</h2>
        <Link to="/login" className="btn-primary">Login</Link>
      </div>
    );
  }

  const addDate = async (e) => {
    e.preventDefault();
    await apiRequest('/auth/important-dates', { method: 'POST', body: JSON.stringify(dateForm) });
    setDateForm({ title: '', personName: '', relation: 'Mother', date: '', occasion: 'Birthday' });
    refreshUser();
  };

  const addAddress = async (e) => {
    e.preventDefault();
    await apiRequest('/auth/addresses', { method: 'POST', body: JSON.stringify(addrForm) });
    setAddrForm({ label: 'Home', fullName: '', phone: '', street: '', city: '', state: '', pincode: '' });
    refreshUser();
  };

  const savePref = async (e) => {
    e.preventDefault();
    await apiRequest('/auth/preferences', { method: 'POST', body: JSON.stringify(prefForm) });
    setPrefForm({ key: '', value: '' });
    refreshUser();
  };

  const clearAllPrefs = async () => {
    await apiRequest('/auth/preferences', { method: 'DELETE' });
    refreshUser();
  };

  const cancelOrder = async (orderId) => {
    await apiRequest(`/orders/${orderId}/cancel`, { method: 'POST' });
    loadOrders();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-maroon">Hello, {user.name}</h1>
        <p className="text-sm text-charcoal/70">{user.email}</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-gold/20 pb-3">
        {[
          { id: 'orders', label: 'Orders & Tracking', icon: Package },
          { id: 'dates', label: 'Important Dates', icon: Calendar },
          { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
          { id: 'wishlist', label: 'Wishlist', icon: Heart },
          { id: 'memory', label: 'Gifty AI Memory', icon: Sparkles },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setSearchParams({ tab: t.id })}
              className={`px-4 py-2 rounded-full text-sm font-medium inline-flex items-center gap-1.5 transition-colors ${
                tab === t.id ? 'bg-maroon text-gold' : 'bg-cream-dark text-maroon hover:bg-gold/20'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="card-warm p-10 text-center text-sm text-charcoal/70">No orders placed yet.</div>
          ) : (
            orders.map((order) => {
              const stepIdx = ORDER_STEPS.indexOf(order.status);
              return (
                <div key={order.id} className="card-warm p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-serif font-bold text-lg text-maroon">{order.orderNumber}</span>
                      <span className="text-xs text-charcoal/60 ml-3">
                        {new Date(order.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gold/20 text-maroon">
                        {order.status}
                      </span>
                      <span className="font-bold text-maroon">{formatINR(order.finalAmount)}</span>
                    </div>
                  </div>

                  {/* Tracking Bar */}
                  {order.status !== 'Cancelled' && (
                    <div className="grid grid-cols-6 gap-1 pt-2">
                      {ORDER_STEPS.map((st, idx) => (
                        <div key={st} className="text-center">
                          <div className={`h-1.5 rounded-full mb-1 ${idx <= stepIdx ? 'bg-maroon' : 'bg-cream-dark'}`} />
                          <span className="text-[10px] text-charcoal/70 hidden sm:inline">{st}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="text-xs text-charcoal/80 space-y-1">
                    {order.items.map((it) => (
                      <div key={it.id} className="flex justify-between">
                        <span>{it.productName} × {it.quantity}</span>
                        <span>{formatINR(it.price * it.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  {['Pending', 'Design Approval'].includes(order.status) && (
                    <button onClick={() => cancelOrder(order.id)} className="text-xs text-red-600 hover:underline">
                      Cancel Order
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Important Dates Tab */}
      {tab === 'dates' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-3">
            {(user.importantDates || []).map((d) => (
              <div key={d.id} className="card-warm p-4 flex justify-between items-center">
                <div>
                  <h4 className="font-serif font-bold text-maroon">{d.title}</h4>
                  <p className="text-xs text-charcoal/75">{d.personName} ({d.relation}) • {d.occasion} • <strong>{d.date}</strong></p>
                </div>
                <button
                  onClick={async () => {
                    await apiRequest(`/auth/important-dates/${d.id}`, { method: 'DELETE' });
                    refreshUser();
                  }}
                  className="text-charcoal/40 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={addDate} className="card-warm p-5 space-y-3 h-fit">
            <h3 className="font-serif font-bold text-maroon">Add Reminder</h3>
            <input required placeholder="Title (e.g. Mom's Birthday)" value={dateForm.title} onChange={(e) => setDateForm({ ...dateForm, title: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            <input required placeholder="Person Name" value={dateForm.personName} onChange={(e) => setDateForm({ ...dateForm, personName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Relation" value={dateForm.relation} onChange={(e) => setDateForm({ ...dateForm, relation: e.target.value })} className="px-3 py-2 rounded-xl border border-gold/30 text-sm" />
              <input required type="date" value={dateForm.date} onChange={(e) => setDateForm({ ...dateForm, date: e.target.value })} className="px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            </div>
            <button type="submit" className="btn-primary text-sm">Save Date</button>
          </form>
        </div>
      )}

      {/* Addresses Tab */}
      {tab === 'addresses' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-3">
            {(user.addresses || []).map((a) => (
              <div key={a.id} className="card-warm p-4 flex justify-between items-start">
                <div className="text-sm">
                  <span className="text-xs font-bold bg-cream-dark text-maroon px-2 py-0.5 rounded-full">{a.label}</span>
                  <p className="font-semibold mt-1">{a.fullName} ({a.phone})</p>
                  <p className="text-charcoal/75 text-xs">{a.street}, {a.city}, {a.state} - {a.pincode}</p>
                </div>
                <button
                  onClick={async () => {
                    await apiRequest(`/auth/addresses/${a.id}`, { method: 'DELETE' });
                    refreshUser();
                  }}
                  className="text-charcoal/40 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={addAddress} className="card-warm p-5 space-y-3 h-fit">
            <h3 className="font-serif font-bold text-maroon">Add New Address</h3>
            <input required placeholder="Label (Home / Office)" value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            <input required placeholder="Full Name" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            <input required placeholder="Phone" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            <input required placeholder="Street Address" value={addrForm.street} onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            <div className="grid grid-cols-3 gap-2">
              <input required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} className="px-3 py-2 rounded-xl border border-gold/30 text-sm" />
              <input required placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} className="px-3 py-2 rounded-xl border border-gold/30 text-sm" />
              <input required placeholder="Pincode" value={addrForm.pincode} onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })} className="px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            </div>
            <button type="submit" className="btn-primary text-sm">Save Address</button>
          </form>
        </div>
      )}

      {/* Wishlist Tab */}
      {tab === 'wishlist' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {wishlist.length === 0 ? (
            <p className="text-sm text-charcoal/70">Your wishlist is empty.</p>
          ) : (
            wishlist.map((w) => (
              <Link key={w.id} to={`/product/${w.product.slug}`} className="card-warm p-4 block">
                <img src={w.product.images?.[0]} alt={w.product.name} className="w-full aspect-square object-cover rounded-xl mb-2" />
                <h4 className="font-serif font-semibold text-sm text-maroon">{w.product.name}</h4>
                <p className="text-sm font-bold text-maroon mt-1">{formatINR(w.product.effectivePrice)}</p>
              </Link>
            ))
          )}
        </div>
      )}

      {/* Gifty AI Memory Tab */}
      {tab === 'memory' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="font-serif font-bold text-maroon">What Gifty Remembers About You</h3>
              {(user.preferences || []).length > 0 && (
                <button onClick={clearAllPrefs} className="text-xs text-red-600 hover:underline">Clear All Memory</button>
              )}
            </div>
            {(user.preferences || []).length === 0 ? (
              <p className="text-sm text-charcoal/70">No saved preferences yet. Chat with Gifty or add one manually!</p>
            ) : (
              user.preferences.map((p) => (
                <div key={p.id} className="card-warm p-4 flex justify-between items-center">
                  <div>
                    <span className="text-xs font-bold uppercase text-gold">{p.key}</span>
                    <p className="text-sm text-maroon font-medium">{p.value}</p>
                  </div>
                  <button
                    onClick={async () => {
                      await apiRequest(`/auth/preferences/${p.id}`, { method: 'DELETE' });
                      refreshUser();
                    }}
                    className="text-charcoal/40 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
          <form onSubmit={savePref} className="card-warm p-5 space-y-3 h-fit">
            <h3 className="font-serif font-bold text-maroon">Add / Update Preference</h3>
            <input required placeholder="Key (e.g. mom_likes)" value={prefForm.key} onChange={(e) => setPrefForm({ ...prefForm, key: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            <input required placeholder="Value (e.g. Brass diyas and sandalwood candles)" value={prefForm.value} onChange={(e) => setPrefForm({ ...prefForm, value: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            <button type="submit" className="btn-primary text-sm">Save Memory</button>
          </form>
        </div>
      )}
    </div>
  );
}
