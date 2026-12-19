import React, { useEffect, useState } from 'react';
import { Gift, Check, Plus, Minus, ShoppingBag } from 'lucide-react';
import { apiRequest, formatINR } from '../services/api';
import { useCart } from '../context/CartContext';

export default function HamperBuilder() {
  const { addToCart, showToast } = useCart();
  const [catalog, setCatalog] = useState({ boxes: [], items: [], ribbons: [], cards: [] });
  const [loading, setLoading] = useState(true);

  const [budget, setBudget] = useState(2000);
  const [selectedBox, setSelectedBox] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedRibbon, setSelectedRibbon] = useState(null);
  const [selectedCard, setSelectedCard] = useState(null);
  const [cardMessage, setCardMessage] = useState('');

  useEffect(() => {
    apiRequest('/products/hamper-builder')
      .then((d) => {
        setCatalog(d);
        if (d.boxes?.[0]) setSelectedBox(d.boxes[0]);
        if (d.ribbons?.[0]) setSelectedRibbon(d.ribbons[0]);
        if (d.cards?.[0]) setSelectedCard(d.cards[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleItem = (item) => {
    const exists = selectedItems.find((i) => i.id === item.id);
    if (exists) {
      setSelectedItems(selectedItems.filter((i) => i.id !== item.id));
    } else {
      if (selectedItems.length >= 5) {
        showToast('A hamper box fits up to 5 items.', 'error');
        return;
      }
      setSelectedItems([...selectedItems, item]);
    }
  };

  const totalPrice =
    (selectedBox?.price || 0) +
    selectedItems.reduce((sum, i) => sum + i.price, 0) +
    (selectedRibbon?.price || 0) +
    (selectedCard?.price || 0);

  const overBudget = totalPrice > budget;

  const handleAddHamper = async () => {
    if (!selectedBox) return showToast('Please pick a hamper box.', 'error');
    if (selectedItems.length === 0) return showToast('Please add at least 1 gift item.', 'error');

    await addToCart(selectedBox.id, 1, {
      hamperDetails: {
        boxName: selectedBox.name,
        items: selectedItems.map((i) => ({ id: i.id, name: i.name, price: i.price })),
        ribbonName: selectedRibbon?.name || 'Standard',
        cardName: selectedCard?.name || 'None',
        cardMessage: cardMessage.trim(),
        totalPrice,
      },
    });
  };

  if (loading) return <div className="max-w-6xl mx-auto p-12 text-center">Loading Hamper Studio...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs uppercase tracking-widest text-coral font-semibold">Bespoke Gifting Studio</span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-maroon mt-1">Build Your Custom Hamper</h1>
        </div>
        <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-2xl border border-gold/30">
          <label className="text-xs font-semibold text-maroon">Target Budget (₹):</label>
          <input
            type="number"
            min={500}
            step={100}
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value) || 500)}
            className="w-24 px-2 py-1 rounded-lg border border-gold/30 text-sm font-bold text-maroon"
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Step 1: Box */}
          <section className="space-y-3">
            <h2 className="font-serif text-xl font-bold text-maroon">1. Choose a Hamper Box</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              {catalog.boxes.map((box) => (
                <button
                  key={box.id}
                  onClick={() => setSelectedBox(box)}
                  className={`card-warm p-3 text-left transition-all ${
                    selectedBox?.id === box.id ? 'ring-2 ring-maroon bg-cream-dark' : ''
                  }`}
                >
                  <img src={box.images?.[0]} alt={box.name} className="w-full h-32 object-cover rounded-xl mb-2" />
                  <div className="font-serif font-semibold text-sm text-maroon">{box.name}</div>
                  <div className="text-xs font-bold text-coral mt-1">{formatINR(box.price)}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Step 2: Items */}
          <section className="space-y-3">
            <h2 className="font-serif text-xl font-bold text-maroon">2. Pick Up to 5 Gift Items</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {catalog.items.map((item) => {
                const picked = selectedItems.some((i) => i.id === item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => toggleItem(item)}
                    className={`card-warm p-3 flex items-center gap-3 cursor-pointer ${
                      picked ? 'ring-2 ring-maroon bg-cream-dark' : ''
                    }`}
                  >
                    <img src={item.images?.[0]} alt={item.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                    <div className="flex-1">
                      <div className="font-serif font-semibold text-sm text-maroon">{item.name}</div>
                      <div className="text-xs font-bold text-coral">{formatINR(item.price)}</div>
                    </div>
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center ${
                      picked ? 'bg-maroon text-gold' : 'bg-cream-dark text-maroon'
                    }`}>
                      {picked ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Step 3: Ribbon & Card */}
          <section className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h2 className="font-serif text-xl font-bold text-maroon">3. Select Ribbon</h2>
              {catalog.ribbons.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setSelectedRibbon(r)}
                  className={`w-full card-warm p-3 text-left flex justify-between items-center ${
                    selectedRibbon?.id === r.id ? 'ring-2 ring-maroon bg-cream-dark' : ''
                  }`}
                >
                  <span className="text-sm font-medium text-maroon">{r.name}</span>
                  <span className="text-xs font-bold text-coral">{formatINR(r.price)}</span>
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <h2 className="font-serif text-xl font-bold text-maroon">4. Greeting Card &amp; Note</h2>
              {catalog.cards.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCard(c)}
                  className={`w-full card-warm p-3 text-left flex justify-between items-center ${
                    selectedCard?.id === c.id ? 'ring-2 ring-maroon bg-cream-dark' : ''
                  }`}
                >
                  <span className="text-sm font-medium text-maroon">{c.name}</span>
                  <span className="text-xs font-bold text-coral">{formatINR(c.price)}</span>
                </button>
              ))}
              <textarea
                rows={2}
                placeholder="Write a personal note for the card..."
                value={cardMessage}
                onChange={(e) => setCardMessage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gold/30 text-sm bg-white"
              />
            </div>
          </section>
        </div>

        {/* Running Summary */}
        <div className="card-warm p-6 h-fit sticky top-24 space-y-4">
          <h2 className="font-serif text-xl font-bold text-maroon flex items-center gap-2">
            <Gift className="w-5 h-5 text-coral" /> Your Custom Hamper
          </h2>

          <div className="space-y-2 text-sm border-b border-gold/20 pb-3">
            {selectedBox && (
              <div className="flex justify-between">
                <span>Box: {selectedBox.name}</span>
                <span className="font-semibold">{formatINR(selectedBox.price)}</span>
              </div>
            )}
            {selectedItems.map((it) => (
              <div key={it.id} className="flex justify-between items-center text-xs">
                <span className="truncate pr-2">• {it.name}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span>{formatINR(it.price)}</span>
                  <button onClick={() => toggleItem(it)} className="text-red-500"><Minus className="w-3 h-3" /></button>
                </div>
              </div>
            ))}
            {selectedRibbon && (
              <div className="flex justify-between text-xs text-charcoal/75">
                <span>Ribbon: {selectedRibbon.name}</span>
                <span>{formatINR(selectedRibbon.price)}</span>
              </div>
            )}
            {selectedCard && (
              <div className="flex justify-between text-xs text-charcoal/75">
                <span>Card: {selectedCard.name}</span>
                <span>{formatINR(selectedCard.price)}</span>
              </div>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-lg font-bold text-maroon">
              <span>Running Total</span>
              <span className={overBudget ? 'text-red-600' : 'text-maroon'}>{formatINR(totalPrice)}</span>
            </div>
            <p className={`text-xs ${overBudget ? 'text-red-600 font-medium' : 'text-green-700'}`}>
              {overBudget
                ? `₹${totalPrice - budget} over your ₹${budget} budget`
                : `₹${budget - totalPrice} remaining in your ₹${budget} budget`}
            </p>
          </div>

          <button onClick={handleAddHamper} className="w-full btn-primary py-3">
            <ShoppingBag className="w-4 h-4" /> Add Hamper to Gift Bag
          </button>
        </div>
      </div>
    </div>
  );
}
