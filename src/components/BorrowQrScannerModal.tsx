import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera, CameraOff, AlertCircle, CheckCircle2, ShieldCheck, RefreshCw } from 'lucide-react';
import { BorrowTransaction } from '../types';

interface BorrowQrScannerModalProps {
  mode: 'HANDOFF' | 'RETURN';
  transactions: BorrowTransaction[];
  onScanSuccess: (scannedText: string) => void;
  onClose: () => void;
}

export const BorrowQrScannerModal: React.FC<BorrowQrScannerModalProps> = ({
  mode,
  transactions,
  onScanSuccess,
  onClose
}) => {
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const readerElementId = 'campus-qr-reader-region';

  const isHandoff = mode === 'HANDOFF';

  // Filter relevant pending transactions that can be verified for convenience
  const actionableTransactions = transactions.filter(t => {
    if (isHandoff) {
      return t.status === 'ACCEPTED' || t.status === 'REQUESTED';
    } else {
      return t.status === 'IN_PROGRESS' || t.status === 'OVERDUE';
    }
  });

  useEffect(() => {
    let isMounted = true;

    const startScanner = async () => {
      try {
        setCameraError(null);
        setIsScanning(true);

        const html5QrCode = new Html5Qrcode(readerElementId);
        scannerRef.current = html5QrCode;

        const config = {
          fps: 10,
          qrbox: { width: 220, height: 220 },
          aspectRatio: 1.0
        };

        await html5QrCode.start(
          { facingMode: 'environment' },
          config,
          (decodedText) => {
            if (isMounted) {
              html5QrCode.stop().catch(() => {});
              onScanSuccess(decodedText);
            }
          },
          () => {
            // Scanning in progress...
          }
        );
      } catch (err: any) {
        if (isMounted) {
          console.warn('[QR Scanner Init Notice]', err);
          setCameraError(
            err?.message || 'Camera access not available or blocked by browser/iframe permissions.'
          );
          setIsScanning(false);
        }
      }
    };

    const timer = setTimeout(() => {
      startScanner();
    }, 150);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      if (scannerRef.current) {
        try {
          if (scannerRef.current.isScanning) {
            scannerRef.current.stop().catch(() => {});
          }
        } catch {
          // ignore cleanup error
        }
      }
    };
  }, [onScanSuccess]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    onScanSuccess(manualCode.trim());
  };

  return (
    <div id="qr-scanner-modal-overlay" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        id="qr-scanner-modal"
        className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <div className={`p-2 rounded-xl ${isHandoff ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-700'}`}>
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isHandoff ? 'Scan Lender Handoff QR' : 'Scan Borrower Return QR'}
              </h3>
              <p className="text-xs text-slate-500">
                {isHandoff
                  ? 'Point camera at Lender\'s screen to confirm handover'
                  : 'Point camera at Borrower\'s screen to complete return'}
              </p>
            </div>
          </div>

          <button
            id="close-scanner-modal-btn"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Scanner Container */}
        <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 min-h-[260px] flex items-center justify-center">
          <div id={readerElementId} className="w-full h-full min-h-[260px]" />

          {cameraError && (
            <div className="absolute inset-0 bg-slate-900/90 text-white p-6 flex flex-col items-center justify-center text-center space-y-2 z-20">
              <CameraOff className="w-10 h-10 text-amber-400" />
              <div className="text-sm font-bold">Camera Unavailable in this Environment</div>
              <p className="text-xs text-slate-400 max-w-xs">
                You can complete verification instantly using manual entry or select an active transaction below.
              </p>
            </div>
          )}
        </div>

        {/* Manual Code Fallback */}
        <form onSubmit={handleManualSubmit} className="space-y-2 pt-1">
          <label className="block text-xs font-bold text-slate-700">
            Manual Verification or QR Payload Code:
          </label>
          <div className="flex gap-2">
            <input
              id="manual-qr-code-input"
              type="text"
              placeholder="e.g. CAMPUS_HANDOFF:tx-123... or Paste code"
              value={manualCode}
              onChange={e => setManualCode(e.target.value)}
              className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              id="submit-manual-qr-btn"
              type="submit"
              disabled={!manualCode.trim()}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition-colors"
            >
              Verify
            </button>
          </div>
        </form>

        {/* Quick Select for Active Pending Transactions */}
        {actionableTransactions.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
              Or Instant-Verify Active {isHandoff ? 'Handoffs' : 'Returns'}:
            </div>
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {actionableTransactions.map(tx => {
                const targetCode = isHandoff ? tx.handoffQrCode : tx.returnQrCode;
                return (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => onScanSuccess(targetCode)}
                    className="w-full p-2.5 bg-slate-50 hover:bg-purple-50 hover:border-purple-200 border border-slate-200 rounded-xl text-left flex items-center justify-between transition-colors group"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-bold text-slate-900 group-hover:text-purple-900 truncate">
                        {tx.itemTitle}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {isHandoff ? `Lender: ${tx.lenderName}` : `Borrower: ${tx.borrowerName}`} • Status: {tx.status}
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] font-extrabold text-purple-600 bg-white group-hover:bg-purple-100 px-2.5 py-1 rounded-lg border border-purple-200">
                      Confirm {isHandoff ? 'Handoff' : 'Return'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-end pt-2">
          <button
            id="cancel-scanner-modal-btn"
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl text-xs font-bold transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
