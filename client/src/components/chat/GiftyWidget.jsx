import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, X, Send, Trash2, ThumbsUp, ThumbsDown, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { apiRequest, formatINR } from '../../services/api';

const QUICK_REPLIES = ['Birthday gift', 'Under 500', 'Build a hamper', 'Track my order'];

export default function GiftyWidget() {
  const { addToCart, showToast } = useCart();
  const [open, setOpen] = useState(false);
  const [sessionId] = useState(() => `sess-${Date.now()}`);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Hi! I'm **Gifty**, your Giftora concierge. Tell me who you're shopping for, the occasion, and your budget—I'll find or build the perfect gift!",
      cards: [],
    },
  ]);
  const [input, setInput] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, statusMsg, open]);

  const sendMessage = async (textToSend) => {
    const clean = (textToSend || input).trim();
    if (!clean || streaming) return;

    setInput('');
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: clean };
    const botId = `b-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: botId, role: 'assistant', text: '', cards: [], confirmation: null, logId: null, feedback: null },
    ]);
    setStreaming(true);
    setStatusMsg('Gifty is thinking...');

    try {
      const token = localStorage.getItem('giftora_token');
      const base = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
      const res = await fetch(`${base}/api/agent/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ message: clean, sessionId }),
      });

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const rawEvent of events) {
          const lines = rawEvent.split('\n');
          const eventName = lines.find((l) => l.startsWith('event:'))?.replace('event:', '').trim();
          const dataLine = lines.find((l) => l.startsWith('data:'))?.replace('data:', '').trim();
          if (!eventName || !dataLine) continue;

          const data = JSON.parse(dataLine);
          if (eventName === 'status') {
            setStatusMsg(data.message);
          } else if (eventName === 'cards') {
            setMessages((prev) => prev.map((m) => (m.id === botId ? { ...m, cards: data.cards || [] } : m)));
          } else if (eventName === 'confirmation') {
            setMessages((prev) => prev.map((m) => (m.id === botId ? { ...m, confirmation: data } : m)));
          } else if (eventName === 'chunk') {
            setStatusMsg('');
            setMessages((prev) =>
              prev.map((m) => (m.id === botId ? { ...m, text: m.text + data.text } : m))
            );
          } else if (eventName === 'done') {
            setMessages((prev) => prev.map((m) => (m.id === botId ? { ...m, logId: data.logId } : m)));
          } else if (eventName === 'error') {
            setMessages((prev) => prev.map((m) => (m.id === botId ? { ...m, text: data.message } : m)));
          }
        }
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botId ? { ...m, text: 'Oops! Could not reach Gifty right now. Please try again.' } : m
        )
      );
    } finally {
      setStreaming(false);
      setStatusMsg('');
    }
  };

  const handleConfirm = async (msgId, confirmation) => {
    try {
      const res = await apiRequest('/agent/confirm', {
        method: 'POST',
        body: JSON.stringify({ actionType: confirmation.actionType, payload: confirmation.payload }),
      });
      showToast(res.message);
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, confirmation: { ...confirmation, confirmed: true } } : m))
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const sendFeedback = async (msgId, logId, feedback) => {
    if (!logId) return;
    await apiRequest('/agent/feedback', { method: 'POST', body: JSON.stringify({ logId, feedback }) }).catch(() => {});
    setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, feedback } : m)));
  };

  const clearChat = async () => {
    await apiRequest('/agent/clear', { method: 'POST', body: JSON.stringify({ sessionId }) }).catch(() => {});
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: 'Chat cleared! How can I help you find the perfect gift?',
        cards: [],
      },
    ]);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="bg-maroon text-gold px-5 py-3.5 rounded-full shadow-xl hover:bg-maroon-light transition-all flex items-center gap-2 font-semibold text-sm border border-gold/40"
        >
          <Sparkles className="w-4 h-4 text-coral" /> Ask Gifty AI
        </button>
      )}

      {open && (
        <div className="w-[92vw] sm:w-[400px] h-[560px] max-h-[82vh] bg-cream rounded-3xl shadow-2xl border border-gold/30 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-maroon text-cream px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gold text-maroon flex items-center justify-center font-serif font-bold">
                G
              </div>
              <div>
                <div className="font-serif font-bold text-sm text-gold">Gifty — AI Gift Concierge</div>
                <div className="text-[10px] text-cream/75">Powered by Giftora Agentic AI</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={clearChat} title="Clear Chat" className="p-1.5 rounded-full hover:bg-white/10 text-cream/80">
                <Trash2 className="w-4 h-4" />
              </button>
              <button onClick={() => setOpen(false)} title="Close" className="p-1.5 rounded-full hover:bg-white/10 text-cream/80">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl whitespace-pre-wrap leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-maroon text-cream rounded-br-sm'
                      : 'bg-white border border-gold/25 text-charcoal rounded-bl-sm shadow-sm'
                  }`}
                >
                  {m.text || (m.role === 'assistant' && streaming ? '...' : '')}
                </div>

                {/* Rich Product Cards */}
                {m.cards?.length > 0 && (
                  <div className="w-full grid grid-cols-2 gap-2 mt-2">
                    {m.cards.map((c) => (
                      <div key={c.id} className="bg-white rounded-xl border border-gold/25 p-2 shadow-sm flex flex-col justify-between">
                        <Link to={`/product/${c.slug}`} onClick={() => setOpen(false)}>
                          <img src={c.image} alt={c.name} className="w-full h-24 object-cover rounded-lg mb-1.5" />
                          <div className="font-serif font-semibold text-xs text-maroon line-clamp-2">{c.name}</div>
                        </Link>
                        <div className="mt-1.5 flex items-center justify-between">
                          <span className="text-xs font-bold text-maroon">{formatINR(c.price)}</span>
                          {c.isPersonalizable && (
                            <span className="text-[9px] bg-gold/20 text-maroon px-1.5 py-0.5 rounded-full font-semibold">Custom</span>
                          )}
                        </div>
                        <button
                          onClick={() => addToCart(c.id, 1)}
                          className="mt-1.5 w-full bg-maroon text-cream text-[11px] py-1 rounded-full hover:bg-maroon-light flex items-center justify-center gap-1"
                        >
                          <ShoppingBag className="w-3 h-3" /> Add to Bag
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Human-in-the-loop Confirmation */}
                {m.confirmation && (
                  <div className="mt-2">
                    {m.confirmation.confirmed ? (
                      <span className="inline-flex items-center gap-1 text-xs text-green-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed!
                      </span>
                    ) : (
                      <button
                        onClick={() => handleConfirm(m.id, m.confirmation)}
                        className="btn-accent text-xs py-1.5 px-3"
                      >
                        {m.confirmation.label}
                      </button>
                    )}
                  </div>
                )}

                {/* Thumbs Up / Down */}
                {m.role === 'assistant' && m.logId && (
                  <div className="flex items-center gap-2 mt-1 text-charcoal/40">
                    <button
                      onClick={() => sendFeedback(m.id, m.logId, 'UP')}
                      className={`hover:text-green-600 ${m.feedback === 'UP' ? 'text-green-600' : ''}`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => sendFeedback(m.id, m.logId, 'DOWN')}
                      className={`hover:text-red-600 ${m.feedback === 'DOWN' ? 'text-red-600' : ''}`}
                    >
                      <ThumbsDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}

            {statusMsg && (
              <div className="text-xs text-coral font-medium animate-pulse flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> {statusMsg}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick-reply Chips */}
          <div className="px-3 py-2 flex gap-1.5 overflow-x-auto border-t border-gold/15 bg-cream-dark/50">
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                onClick={() => sendMessage(chip)}
                className="text-[11px] whitespace-nowrap px-3 py-1 rounded-full bg-white border border-gold/30 text-maroon hover:bg-maroon hover:text-cream transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white border-t border-gold/20 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Gifty for gift ideas..."
              className="flex-1 px-3.5 py-2 rounded-full bg-cream border border-gold/30 text-sm focus:outline-none focus:border-maroon"
            />
            <button
              type="submit"
              disabled={streaming || !input.trim()}
              className="bg-maroon text-gold p-2.5 rounded-full hover:bg-maroon-light disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
