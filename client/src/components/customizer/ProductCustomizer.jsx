import React, { useEffect, useRef, useState } from 'react';
import { Upload, Sparkles, Type, Palette } from 'lucide-react';
import { apiRequest } from '../../services/api';

export default function ProductCustomizer({ product, onCustomizationReady }) {
  const config = product.customizationConfig || {
    maxTextLength: 35,
    fonts: ['Playfair Display', 'Inter', 'Dancing Script', 'Poppins'],
    colors: ['#4A1525', '#1E293B', '#C9A24D', '#E86A58', '#FFFFFF'],
    allowPhoto: true,
    textPlaceholder: 'Enter name or short message...',
  };

  const [text, setText] = useState('');
  const [font, setFont] = useState(config.fonts?.[0] || 'Playfair Display');
  const [color, setColor] = useState(config.colors?.[0] || '#4A1525');
  const [photoUrl, setPhotoUrl] = useState('');
  const [localPhotoSrc, setLocalPhotoSrc] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const canvasRef = useRef(null);

  const baseImgSrc = product.images?.[0] || '/uploads/products/royal-maroon-custom-name-mug.svg';

  // Redraw HTML5 Canvas live preview whenever text, font, color, or photo changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = 420;
    const H = 420;
    canvas.width = W;
    canvas.height = H;

    const baseImg = new Image();
    baseImg.crossOrigin = 'anonymous';
    baseImg.onload = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(baseImg, 0, 0, W, H);

      const drawTextOverlay = () => {
        if (!text.trim()) return;
        ctx.save();
        ctx.font = `bold 24px "${font}", Georgia, serif`;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(255,255,255,0.85)';
        ctx.shadowBlur = 4;
        ctx.fillText(text.slice(0, config.maxTextLength || 35), W / 2, localPhotoSrc ? 275 : 225);
        ctx.restore();
      };

      if (localPhotoSrc) {
        const userImg = new Image();
        userImg.crossOrigin = 'anonymous';
        userImg.onload = () => {
          const boxSize = 136;
          const x = (W - boxSize) / 2;
          const y = 110;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(x, y, boxSize, boxSize, 14);
          ctx.clip();
          ctx.drawImage(userImg, x, y, boxSize, boxSize);
          ctx.restore();
          ctx.strokeStyle = '#C9A24D';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(x, y, boxSize, boxSize, 14);
          ctx.stroke();
          drawTextOverlay();
        };
        userImg.src = localPhotoSrc;
      } else {
        drawTextOverlay();
      }
    };
    baseImg.src = baseImgSrc;
  }, [baseImgSrc, text, font, color, localPhotoSrc, config.maxTextLength]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setError('Only JPG, PNG, and WEBP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }

    setLocalPhotoSrc(URL.createObjectURL(file));
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('photo', file);
      const res = await apiRequest('/uploads/customization', {
        method: 'POST',
        body: formData,
      });
      setPhotoUrl(res.url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const exportCustomization = async () => {
    let previewUrl = '';
    if (canvasRef.current) {
      try {
        const dataUrl = canvasRef.current.toDataURL('image/png');
        const res = await apiRequest('/uploads/preview', {
          method: 'POST',
          body: JSON.stringify({ dataUrl }),
        });
        previewUrl = res.url;
      } catch {
        // fallback if canvas export fails
      }
    }
    return {
      text: text.trim(),
      font,
      color,
      photoUrl: photoUrl || null,
      previewUrl: previewUrl || null,
    };
  };

  return (
    <div className="card-warm p-5 space-y-5 bg-cream/60">
      <div className="flex items-center justify-between">
        <h3 className="font-serif text-lg font-bold text-maroon flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-coral" /> Live Product Customizer
        </h3>
        <span className="text-[11px] bg-gold/20 text-maroon px-2.5 py-0.5 rounded-full font-semibold">
          HTML5 Canvas Preview
        </span>
      </div>

      <div className="grid sm:grid-cols-2 gap-5 items-start">
        {/* Live Canvas Preview */}
        <div className="bg-white rounded-2xl p-3 border border-gold/30 flex flex-col items-center">
          <canvas ref={canvasRef} className="w-full max-w-[280px] aspect-square rounded-xl" />
          <p className="text-[11px] text-charcoal/60 mt-2">Live preview updates as you type or upload</p>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-maroon flex items-center gap-1 mb-1">
              <Type className="w-3.5 h-3.5" /> Custom Name / Message (max {config.maxTextLength || 35} chars)
            </label>
            <input
              type="text"
              maxLength={config.maxTextLength || 35}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={config.textPlaceholder || 'Enter name or message...'}
              className="w-full px-3.5 py-2 rounded-xl border border-gold/30 text-sm bg-white focus:outline-none focus:border-maroon"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-maroon block mb-1">Font Style</label>
            <select
              value={font}
              onChange={(e) => setFont(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-gold/30 text-sm bg-white"
            >
              {(config.fonts || ['Playfair Display', 'Inter', 'Dancing Script']).map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-maroon flex items-center gap-1 mb-1.5">
              <Palette className="w-3.5 h-3.5" /> Text Color
            </label>
            <div className="flex gap-2">
              {(config.colors || ['#4A1525', '#1E293B', '#C9A24D', '#E86A58']).map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    color === c ? 'border-maroon scale-110 ring-2 ring-gold' : 'border-charcoal/20'
                  }`}
                  title={c}
                />
              ))}
            </div>
          </div>

          {config.allowPhoto !== false && (
            <div>
              <label className="text-xs font-semibold text-maroon block mb-1">
                Upload Photo (JPG, PNG, WEBP up to 5 MB)
              </label>
              <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-maroon/40 bg-white text-xs font-medium text-maroon cursor-pointer hover:bg-cream-dark">
                <Upload className="w-4 h-4 text-coral" />
                {uploading ? 'Uploading...' : photoUrl ? 'Change Photo ✓' : 'Choose Photo'}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
          )}

          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

          <button
            type="button"
            onClick={async () => {
              const data = await exportCustomization();
              onCustomizationReady(data);
            }}
            disabled={uploading}
            className="w-full btn-accent text-sm py-2.5"
          >
            Save Customization &amp; Add to Bag
          </button>
        </div>
      </div>
    </div>
  );
}
