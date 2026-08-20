import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Scan, 
  Camera, 
  Keyboard, 
  Sparkles, 
  Check, 
  AlertCircle, 
  Plus, 
  Minus, 
  Volume2, 
  VolumeX,
  Boxes,
  MapPin
} from './icons';
import type { Product, UserProfile } from '../types';
import { BarcodeVisual } from './BarcodeVisual';

interface BarcodeScannerModalProps {
  products: Product[];
  onClose: () => void;
  onAdjustStock: (product: Product, delta: number, type: 'in' | 'out', reason: string) => Promise<void>;
  currentUser?: UserProfile | null;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  products,
  onClose,
  onAdjustStock,
  currentUser,
}) => {
  const [mode, setMode] = useState<'camera' | 'manual'>('camera');
  const [manualCode, setManualCode] = useState('');
  const [matchedProduct, setMatchedProduct] = useState<Product | null>(null);
  const [adjustQty, setAdjustQty] = useState(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Play synthetic scan beep
  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 tone
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch (e) {
      // audio context may be blocked before interaction
    }
  };

  // Start webcam if in camera mode
  useEffect(() => {
    let active = true;
    if (mode === 'camera') {
      navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } })
        .then((stream) => {
          if (active && videoRef.current) {
            videoRef.current.srcObject = stream;
            streamRef.current = stream;
          }
        })
        .catch((err) => {
          console.warn('Camera access error (fallback to simulation/manual):', err);
        });
    }

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, [mode]);

  // Lookup code
  const handleLookup = (code: string) => {
    const clean = code.trim().toLowerCase();
    if (!clean) return;

    const found = products.find(p => 
      p.sku.toLowerCase() === clean || 
      p.barcode?.toLowerCase() === clean ||
      p.name.toLowerCase().includes(clean)
    );

    if (found) {
      setMatchedProduct(found);
      setErrorMsg('');
      playBeep();
    } else {
      setMatchedProduct(null);
      setErrorMsg(`No product found for code "${code}". Try another SKU or barcode.`);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleLookup(manualCode);
  };

  const handleStockAction = async (type: 'in' | 'out') => {
    if (!matchedProduct) return;
    setIsProcessing(true);
    setErrorMsg('');
    try {
      const delta = type === 'in' ? adjustQty : -adjustQty;
      await onAdjustStock(
        matchedProduct,
        delta,
        type,
        `Barcode Scanner Terminal (${type === 'in' ? 'Receipt' : 'Dispatch'})`
      );
      playBeep();
      setSuccessMsg(`Successfully ${type === 'in' ? 'added' : 'dispatched'} ${adjustQty} unit(s)!`);
      
      // Update local matched product
      setMatchedProduct(prev => prev ? {
        ...prev,
        quantityOnHand: Math.max(0, prev.quantityOnHand + delta)
      } : null);

      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update stock');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade">
      <div className="bg-white border border-[#E7E5DE] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden text-xs">
        {/* Header */}
        <div className="bg-[#14213D] text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Scan className="w-5 h-5 text-[#E8A33D]" />
            <div>
              <h3 className="font-display font-bold text-sm text-white">
                Warehouse Barcode Scanner Terminal
              </h3>
              <p className="text-[11px] text-[#B9C0D2] font-mono">
                Optical Camera & Laser Intake Scanner
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-1 text-[#8A93A3] hover:text-white"
              title={soundEnabled ? 'Mute beep' : 'Enable beep'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-[#E8A33D]" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-1 text-[#8A93A3] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Mode Switcher */}
          <div className="flex bg-[#FAFAF7] p-1 rounded-xl border border-[#E7E5DE]">
            <button
              onClick={() => setMode('camera')}
              className={`flex-1 py-1.5 font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                mode === 'camera' ? 'bg-[#14213D] text-white shadow-xs' : 'text-[#5B6472] hover:text-[#14213D]'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Camera Feed</span>
            </button>
            <button
              onClick={() => setMode('manual')}
              className={`flex-1 py-1.5 font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors ${
                mode === 'manual' ? 'bg-[#14213D] text-white shadow-xs' : 'text-[#5B6472] hover:text-[#14213D]'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>Manual / USB Laser Code</span>
            </button>
          </div>

          {/* Camera Viewport / Laser Screen */}
          {mode === 'camera' ? (
            <div className="relative w-full h-44 bg-black rounded-xl overflow-hidden flex items-center justify-center border border-white/10">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {/* Scan Reticle & Animated Scan Line */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-48 h-24 border-2 border-[#E8A33D] rounded-lg relative">
                  <div className="absolute inset-x-0 h-0.5 bg-[#E8A33D] shadow-[0_0_8px_#E8A33D] animate-bounce top-1/2" />
                  <span className="absolute -bottom-5 inset-x-0 text-center font-mono text-[10px] text-white/90 drop-shadow">
                    Align Barcode or QR Code
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleManualSubmit} className="space-y-2">
              <label className="block font-semibold text-[#5B6472]">
                Enter SKU, Barcode, or Product Name
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. INV-4471 or 849201948201"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  className="flex-1 px-3 py-2 font-mono bg-white border border-[#E7E5DE] rounded-lg text-[#14213D] focus:outline-none focus:border-[#14213D]"
                  autoFocus
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#14213D] hover:bg-[#1D2E52] text-white font-bold rounded-lg cursor-pointer transition-colors"
                >
                  Lookup
                </button>
              </div>
            </form>
          )}

          {/* Quick Demo Scan Chips (Select from catalog) */}
          <div>
            <div className="text-[11px] font-semibold text-[#5B6472] mb-1.5">
              Quick Scan Simulation (Tap item barcode to scan):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {products.slice(0, 6)?.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleLookup(p.sku)}
                  className="px-2 py-1 rounded bg-[#FAFAF7] hover:bg-[#FCF1DD] border border-[#E7E5DE] hover:border-[#E8A33D] text-[11px] font-mono text-[#14213D] transition-colors flex items-center gap-1"
                >
                  <BarcodeVisual code={p.sku} height={10} color="#14213D" />
                  <span>{p.sku}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Messages */}
          {errorMsg && (
            <div className="bg-[#FBE8E8] border border-[#C53030]/30 text-[#C53030] p-2.5 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-[#E4F3EA] border border-[#2F855A]/30 text-[#2F855A] p-2.5 rounded-lg flex items-center gap-2 font-semibold">
              <Check className="w-4 h-4 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Matched Product Action Card */}
          {matchedProduct && (
            <div className="bg-[#FCFCFA] border-2 border-[#E8A33D] rounded-xl p-4 space-y-3 animate-fade">
              <div className="flex items-start justify-between gap-3 pb-2 border-b border-[#E7E5DE]">
                <div>
                  <div className="font-mono text-[11px] font-bold text-[#E8A33D] uppercase">
                    Scanned & Verified
                  </div>
                  <div className="font-display font-bold text-sm text-[#14213D]">
                    {matchedProduct.name}
                  </div>
                  <div className="font-mono text-[11px] text-[#5B6472] mt-0.5">
                    SKU: {matchedProduct.sku} · Bin: {matchedProduct.binLocation}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-[#5B6472]">On Hand</div>
                  <div className="font-display font-bold text-lg text-[#14213D]">
                    {matchedProduct.quantityOnHand} <span className="text-xs font-normal">units</span>
                  </div>
                </div>
              </div>

              {/* Quantity Stepper */}
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#5B6472]">Adjustment Units:</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setAdjustQty(Math.max(1, adjustQty - 1))}
                    className="w-7 h-7 rounded bg-white border border-[#E7E5DE] flex items-center justify-center font-bold text-sm hover:bg-[#FAFAF7]"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-14 h-7 text-center font-mono font-bold border border-[#E7E5DE] rounded bg-white"
                  />
                  <button
                    onClick={() => setAdjustQty(adjustQty + 1)}
                    className="w-7 h-7 rounded bg-white border border-[#E7E5DE] flex items-center justify-center font-bold text-sm hover:bg-[#FAFAF7]"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Quick Stock-In / Stock-Out Triggers */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => handleStockAction('in')}
                  disabled={isProcessing}
                  className="py-2 px-3 bg-[#2F855A] hover:bg-[#276F4B] text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Stock In (+{adjustQty})</span>
                </button>

                <button
                  onClick={() => handleStockAction('out')}
                  disabled={isProcessing}
                  className="py-2 px-3 bg-[#C53030] hover:bg-[#A82828] text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Minus className="w-4 h-4" />
                  <span>Stock Out (-{adjustQty})</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-[#FAFAF7] border-t border-[#E7E5DE] px-5 py-3 flex items-center justify-between text-[#8A93A3] text-[11px] font-mono">
          <span>Connected Terminal · Live Firestore Sync</span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-white border border-[#E7E5DE] text-[#14213D] rounded-lg font-sans font-semibold hover:bg-[#F2F2EE]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
