import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3, Package, ShoppingCart, Tag, MessageSquare, Bot,
  AlertTriangle, Download, Plus, Trash2, Upload,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest, formatINR } from '../../services/api';

const ORDER_STATUSES = ['Pending', 'Design Approval', 'In Production', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminPanel() {
  const { user } = useAuth();
  const [tab, setTab] = useState('dashboard');

  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [chatAnalytics, setChatAnalytics] = useState(null);

  const [newProduct, setNewProduct] = useState({
    name: '', description: '', price: '', discountPrice: '', categoryId: '',
    stock: 20, isPersonalizable: false, allowPhoto: true, occasions: 'Birthday, Anniversary',
    recipients: 'Him, Her', image: '',
  });
  const [newCat, setNewCat] = useState({ name: '', description: '' });
  const [newCoupon, setNewCoupon] = useState({ code: '', discountType: 'PERCENT', discountValue: 10, minOrderAmount: 500, maxDiscount: 300 });

  const loadAll = async () => {
    try {
      const [dash, prodRes, catRes, coupRes, ordRes, inqRes, botRes] = await Promise.all([
        apiRequest('/admin/dashboard'),
        apiRequest('/products?limit=100'),
        apiRequest('/products/categories'),
        apiRequest('/admin/coupons'),
        apiRequest('/admin/orders'),
        apiRequest('/admin/inquiries-tickets'),
        apiRequest('/admin/chatbot-analytics'),
      ]);
      setStats(dash);
      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
      if (catRes.categories?.[0] && !newProduct.categoryId) {
        setNewProduct((p) => ({ ...p, categoryId: catRes.categories[0].id }));
      }
      setCoupons(coupRes.coupons || []);
      setOrders(ordRes.orders || []);
      setInquiries(inqRes.inquiries || []);
      setTickets(inqRes.tickets || []);
      setChatAnalytics(botRes);
    } catch {
      // handled by role guard
    }
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') loadAll();
  }, [user?.role]);

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-maroon">Admin Access Only</h2>
        <p className="text-sm text-charcoal/70">Please sign in with an administrator account.</p>
        <Link to="/login" className="btn-primary">Go to Login</Link>
      </div>
    );
  }

  const handleUploadProductImg = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    const res = await apiRequest('/admin/products/upload', { method: 'POST', body: fd });
    setNewProduct((p) => ({ ...p, image: res.url }));
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    await apiRequest('/admin/products', {
      method: 'POST',
      body: JSON.stringify({
        name: newProduct.name,
        description: newProduct.description,
        price: Number(newProduct.price),
        discountPrice: newProduct.discountPrice ? Number(newProduct.discountPrice) : null,
        categoryId: Number(newProduct.categoryId),
        stock: Number(newProduct.stock),
        isPersonalizable: newProduct.isPersonalizable,
        customizationConfig: newProduct.isPersonalizable
          ? { maxTextLength: 35, fonts: ['Playfair Display', 'Inter', 'Dancing Script'], colors: ['#4A1525', '#1E293B', '#C9A24D', '#E86A58'], allowPhoto: newProduct.allowPhoto }
          : null,
        occasions: newProduct.occasions.split(',').map((s) => s.trim()).filter(Boolean),
        recipients: newProduct.recipients.split(',').map((s) => s.trim()).filter(Boolean),
        images: newProduct.image ? [newProduct.image] : ['/uploads/products/royal-maroon-custom-name-mug.svg'],
      }),
    });
    setNewProduct({
      name: '', description: '', price: '', discountPrice: '', categoryId: categories[0]?.id || '',
      stock: 20, isPersonalizable: false, allowPhoto: true, occasions: 'Birthday, Anniversary', recipients: 'Him, Her', image: '',
    });
    loadAll();
  };

  const downloadFile = async (url) => {
    if (!url) return;
    const filename = url.split('/').pop();
    const token = localStorage.getItem('giftora_token');
    const base = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
    const res = await fetch(`${base}/api/admin/orders/download/${filename}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs uppercase tracking-widest text-gold font-semibold">Giftora Studio</span>
          <h1 className="font-serif text-3xl font-bold text-maroon">Admin Control Center</h1>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 border-b border-gold/20 pb-3">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
          { id: 'products', label: 'Products', icon: Package },
          { id: 'orders', label: 'Orders', icon: ShoppingCart },
          { id: 'coupons', label: 'Categories & Coupons', icon: Tag },
          { id: 'tickets', label: 'Inquiries & Tickets', icon: MessageSquare },
          { id: 'chatbot', label: 'Chatbot Analytics', icon: Bot },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium inline-flex items-center gap-1.5 ${
                tab === t.id ? 'bg-maroon text-gold' : 'bg-cream-dark text-maroon hover:bg-gold/20'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. DASHBOARD */}
      {tab === 'dashboard' && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card-warm p-5">
              <p className="text-xs text-charcoal/60 uppercase font-semibold">Total Sales</p>
              <p className="text-2xl font-bold text-maroon mt-1">{formatINR(stats.totalSales)}</p>
            </div>
            <div className="card-warm p-5">
              <p className="text-xs text-charcoal/60 uppercase font-semibold">Total Orders</p>
              <p className="text-2xl font-bold text-maroon mt-1">{stats.totalOrders}</p>
            </div>
            <div className="card-warm p-5">
              <p className="text-xs text-charcoal/60 uppercase font-semibold">Customers</p>
              <p className="text-2xl font-bold text-maroon mt-1">{stats.totalCustomers}</p>
            </div>
            <div className="card-warm p-5">
              <p className="text-xs text-charcoal/60 uppercase font-semibold">Open Tickets / Inquiries</p>
              <p className="text-2xl font-bold text-coral mt-1">{stats.openTickets + stats.newInquiries}</p>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Best Sellers Bar Chart */}
            <div className="card-warm p-6 space-y-4">
              <h3 className="font-serif text-lg font-bold text-maroon">Best Selling Gifts</h3>
              <div className="space-y-3">
                {stats.bestSellers.map((b) => {
                  const maxRev = Math.max(...stats.bestSellers.map((x) => x.revenue || 1));
                  const pct = Math.max(12, Math.round(((b.revenue || 0) / maxRev) * 100));
                  return (
                    <div key={b.name} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="truncate pr-2 text-maroon">{b.name}</span>
                        <span>{formatINR(b.revenue)}</span>
                      </div>
                      <div className="h-2.5 bg-cream-dark rounded-full overflow-hidden">
                        <div className="h-full bg-maroon rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Upcoming Occasion Demand */}
            <div className="card-warm p-6 space-y-4">
              <h3 className="font-serif text-lg font-bold text-maroon">Upcoming Occasion Demand</h3>
              <div className="space-y-3">
                {stats.upcomingOccasionDemand.map((o) => (
                  <div key={o.occasion} className="flex items-center justify-between text-sm bg-cream p-3 rounded-xl">
                    <span className="font-medium text-maroon">{o.occasion}</span>
                    <span className="px-3 py-0.5 rounded-full bg-gold/20 text-maroon font-bold text-xs">{o.count} reminders</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Low Stock Alerts */}
          <div className="card-warm p-6 space-y-3">
            <h3 className="font-serif text-lg font-bold text-maroon flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-coral" /> Low Stock Alerts (≤ 10 left)
            </h3>
            {stats.lowStockProducts.length === 0 ? (
              <p className="text-sm text-green-700">All products are well-stocked!</p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {stats.lowStockProducts.map((p) => (
                  <div key={p.id} className="p-3 rounded-xl bg-red-50 border border-red-200 flex justify-between items-center text-sm">
                    <span className="font-medium text-maroon truncate pr-2">{p.name}</span>
                    <span className="font-bold text-red-700 shrink-0">{p.stock} left</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. PRODUCTS */}
      {tab === 'products' && (
        <div className="grid lg:grid-cols-3 gap-8">
          <form onSubmit={handleCreateProduct} className="card-warm p-5 space-y-3 h-fit">
            <h3 className="font-serif text-lg font-bold text-maroon flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> Add New Product
            </h3>
            <input required placeholder="Product Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            <select value={newProduct.categoryId} onChange={(e) => setNewProduct({ ...newProduct, categoryId: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <input required type="number" placeholder="Price ₹" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} className="px-3 py-2 rounded-xl border border-gold/30 text-sm" />
              <input type="number" placeholder="Sale ₹" value={newProduct.discountPrice} onChange={(e) => setNewProduct({ ...newProduct, discountPrice: e.target.value })} className="px-3 py-2 rounded-xl border border-gold/30 text-sm" />
              <input required type="number" placeholder="Stock" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} className="px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            </div>
            <textarea required rows={2} placeholder="Description" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            <input placeholder="Occasions (comma-separated)" value={newProduct.occasions} onChange={(e) => setNewProduct({ ...newProduct, occasions: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            <input placeholder="Recipients (comma-separated)" value={newProduct.recipients} onChange={(e) => setNewProduct({ ...newProduct, recipients: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm" />
            <label className="flex items-center gap-2 text-xs font-medium">
              <input type="checkbox" checked={newProduct.isPersonalizable} onChange={(e) => setNewProduct({ ...newProduct, isPersonalizable: e.target.checked })} className="accent-maroon" />
              Personalizable Product
            </label>
            <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-maroon/40 text-xs cursor-pointer">
              <Upload className="w-4 h-4 text-coral" />
              {newProduct.image ? 'Image Uploaded ✓' : 'Upload Product Image'}
              <input type="file" accept="image/*" onChange={handleUploadProductImg} className="hidden" />
            </label>
            <button type="submit" className="w-full btn-primary text-sm">Create Product</button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {products.map((p) => (
              <div key={p.id} className="card-warm p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={p.images?.[0]} alt={p.name} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                  <div className="min-w-0">
                    <h4 className="font-serif font-semibold text-sm text-maroon truncate">{p.name}</h4>
                    <p className="text-xs text-charcoal/70">
                      {formatINR(p.effectivePrice)} • Stock: <strong>{p.stock}</strong> {p.isPersonalizable && '• Personalizable'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={async () => {
                    await apiRequest(`/admin/products/${p.id}`, { method: 'DELETE' });
                    loadAll();
                  }}
                  className="text-charcoal/40 hover:text-red-600 p-2"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="card-warm p-5 space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <span className="font-serif font-bold text-lg text-maroon">{o.orderNumber}</span>
                  <span className="text-xs text-charcoal/70 ml-3">{o.user?.name} ({o.user?.email})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-maroon">{formatINR(o.finalAmount)} ({o.paymentMethod})</span>
                  <select
                    value={o.status}
                    onChange={async (e) => {
                      await apiRequest(`/admin/orders/${o.id}/status`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: e.target.value }),
                      });
                      loadAll();
                    }}
                    className="px-3 py-1.5 rounded-full border border-gold/40 text-xs font-semibold bg-cream text-maroon"
                  >
                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                {o.items.map((it) => {
                  let cust = null;
                  try { cust = it.customization ? JSON.parse(it.customization) : null; } catch { /* */ }
                  return (
                    <div key={it.id} className="p-3 rounded-xl bg-cream flex flex-wrap justify-between items-center gap-3">
                      <div>
                        <span className="font-semibold text-maroon">{it.productName} × {it.quantity}</span>
                        {cust && !cust.hamperDetails && (
                          <p className="text-charcoal/75 mt-0.5">
                            Text: “{cust.text || 'None'}” | Font: {cust.font} | Color: {cust.color}
                          </p>
                        )}
                        {cust?.hamperDetails && (
                          <p className="text-charcoal/75 mt-0.5">
                            Hamper Items: {cust.hamperDetails.items?.map((x) => x.name).join(', ')}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {cust?.photoUrl && (
                          <button onClick={() => downloadFile(cust.photoUrl)} className="btn-outline text-[11px] py-1 px-3">
                            <Download className="w-3 h-3" /> Photo
                          </button>
                        )}
                        {cust?.previewUrl && (
                          <button onClick={() => downloadFile(cust.previewUrl)} className="btn-primary text-[11px] py-1 px-3">
                            <Download className="w-3 h-3" /> Preview
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. CATEGORIES & COUPONS */}
      {tab === 'coupons' && (
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h3 className="font-serif text-xl font-bold text-maroon">Categories</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiRequest('/admin/categories', { method: 'POST', body: JSON.stringify(newCat) });
                setNewCat({ name: '', description: '' });
                loadAll();
              }}
              className="card-warm p-4 flex gap-2"
            >
              <input required placeholder="New Category Name" value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} className="flex-1 px-3 py-2 rounded-xl border border-gold/30 text-sm" />
              <button type="submit" className="btn-primary text-xs">Add</button>
            </form>
            {categories.map((c) => (
              <div key={c.id} className="card-warm p-3 flex justify-between items-center text-sm">
                <span className="font-medium text-maroon">{c.name}</span>
                <span className="text-xs text-charcoal/60">{c._count?.products || 0} products</span>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <h3 className="font-serif text-xl font-bold text-maroon">Coupon Codes</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiRequest('/admin/coupons', { method: 'POST', body: JSON.stringify(newCoupon) });
                setNewCoupon({ code: '', discountType: 'PERCENT', discountValue: 10, minOrderAmount: 500, maxDiscount: 300 });
                loadAll();
              }}
              className="card-warm p-4 grid grid-cols-2 gap-2"
            >
              <input required placeholder="CODE" value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })} className="px-3 py-2 rounded-xl border border-gold/30 text-sm uppercase" />
              <select value={newCoupon.discountType} onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })} className="px-3 py-2 rounded-xl border border-gold/30 text-sm">
                <option value="PERCENT">Percent %</option>
                <option value="FLAT">Flat ₹</option>
              </select>
              <input required type="number" placeholder="Value" value={newCoupon.discountValue} onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: e.target.value })} className="px-3 py-2 rounded-xl border border-gold/30 text-sm" />
              <button type="submit" className="btn-primary text-xs">Create Coupon</button>
            </form>
            {coupons.map((cp) => (
              <div key={cp.id} className="card-warm p-3 flex justify-between items-center text-sm">
                <div>
                  <strong className="text-maroon">{cp.code}</strong>
                  <span className="text-xs text-charcoal/70 ml-2">
                    {cp.discountType === 'PERCENT' ? `${cp.discountValue}%` : `₹${cp.discountValue}`} off (min ₹{cp.minOrderAmount})
                  </span>
                </div>
                <button
                  onClick={async () => {
                    await apiRequest(`/admin/coupons/${cp.id}/toggle`, { method: 'PATCH' });
                    loadAll();
                  }}
                  className={`text-xs px-3 py-1 rounded-full font-semibold ${cp.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}
                >
                  {cp.isActive ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. INQUIRIES & TICKETS */}
      {tab === 'tickets' && (
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <h3 className="font-serif text-xl font-bold text-maroon">Corporate &amp; Bulk Inquiries</h3>
            {inquiries.map((inq) => (
              <div key={inq.id} className="card-warm p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <strong className="text-maroon">{inq.company || inq.name}</strong>
                  <select
                    value={inq.status}
                    onChange={async (e) => {
                      await apiRequest(`/admin/bulk-inquiries/${inq.id}`, { method: 'PATCH', body: JSON.stringify({ status: e.target.value }) });
                      loadAll();
                    }}
                    className="text-xs px-2 py-1 rounded-lg border border-gold/30"
                  >
                    {['New', 'Contacted', 'Quoted', 'Closed'].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <p className="text-xs text-charcoal/75">{inq.occasion} • Qty: {inq.quantity} • Budget: ₹{inq.budgetPerUnit || '-'}/unit</p>
                <p className="text-xs">{inq.message}</p>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-xl font-bold text-maroon">Support Tickets &amp; Escalations</h3>
            {tickets.map((tk) => (
              <div key={tk.id} className="card-warm p-4 space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <strong className="text-maroon">{tk.subject}</strong>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold/20 text-maroon font-bold">{tk.source}</span>
                </div>
                <p className="text-xs text-charcoal/75">{tk.name} ({tk.email})</p>
                <p className="text-xs">{tk.message}</p>
                <select
                  value={tk.status}
                  onChange={async (e) => {
                    await apiRequest(`/admin/support-tickets/${tk.id}`, { method: 'PATCH', body: JSON.stringify({ status: e.target.value }) });
                    loadAll();
                  }}
                  className="text-xs px-2 py-1 rounded-lg border border-gold/30"
                >
                  {['Open', 'In Progress', 'Resolved'].map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. CHATBOT ANALYTICS */}
      {tab === 'chatbot' && chatAnalytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="card-warm p-4"><p className="text-xs text-charcoal/60">Total Chats</p><p className="text-2xl font-bold text-maroon">{chatAnalytics.summary.totalChats}</p></div>
            <div className="card-warm p-4"><p className="text-xs text-charcoal/60">Escalations</p><p className="text-2xl font-bold text-coral">{chatAnalytics.summary.escalations}</p></div>
            <div className="card-warm p-4"><p className="text-xs text-charcoal/60">Unanswered</p><p className="text-2xl font-bold text-maroon">{chatAnalytics.summary.unanswered}</p></div>
            <div className="card-warm p-4"><p className="text-xs text-charcoal/60">Thumbs Up / Down</p><p className="text-2xl font-bold text-green-700">{chatAnalytics.summary.feedbackUp} / {chatAnalytics.summary.feedbackDown}</p></div>
            <div className="card-warm p-4"><p className="text-xs text-charcoal/60">Avg Latency</p><p className="text-2xl font-bold text-maroon">{chatAnalytics.summary.avgLatencyMs} ms</p></div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="card-warm p-5 space-y-2">
              <h4 className="font-serif font-bold text-maroon">Tool Usage Counts</h4>
              {chatAnalytics.toolUsage.length === 0 ? <p className="text-xs text-charcoal/60">No tool calls logged yet.</p> :
                chatAnalytics.toolUsage.map((t) => (
                  <div key={t.tool} className="flex justify-between text-xs py-1 border-b border-gold/10">
                    <span className="font-mono">{t.tool}</span><strong>{t.count}</strong>
                  </div>
                ))}
            </div>
            <div className="card-warm p-5 space-y-2">
              <h4 className="font-serif font-bold text-maroon">Requested Occasions &amp; Budgets</h4>
              {chatAnalytics.occasions.map((o) => (
                <div key={o.occasion} className="flex justify-between text-xs py-1"><span>{o.occasion}</span><strong>{o.count}</strong></div>
              ))}
              {chatAnalytics.budgets.map((b) => (
                <div key={b.range} className="flex justify-between text-xs py-1 text-coral"><span>{b.range}</span><strong>{b.count}</strong></div>
              ))}
            </div>
            <div className="card-warm p-5 space-y-2">
              <h4 className="font-serif font-bold text-maroon">Most Asked Questions</h4>
              {chatAnalytics.topQuestions.map((q) => (
                <div key={q.question} className="flex justify-between text-xs py-1 border-b border-gold/10">
                  <span className="truncate pr-2">{q.question}</span><strong>{q.count}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
