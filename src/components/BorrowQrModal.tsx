import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { BorrowTransaction } from '../types';
import { X, QrCode, ShieldCheck, Clock, Award, CheckCircle2 } from 'lucide-react';

interface BorrowQrModalProps {
  transaction: BorrowTransaction;
  qrType: 'HANDOFF' | 'RETURN';
  onClose: () => void;
  onSimulateCounterpartScan?: (payload: string) => void;
}

export const BorrowQrModal: React.FC<BorrowQrModalProps> = ({
  transaction,
  qrType,
  onClose,
  onSimulateCounterpartScan
}) => {
  const isHandoff = qrType === 'HANDOFF';
  const qrPayload = isHandoff ? transaction.handoffQrCode : transaction.returnQrCode;

  return (
    <div id="borrow-qr-modal-overlay" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        id="borrow-qr-modal"
        className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <div className={`p-2 rounded-xl ${isHandoff ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-700'}`}>
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {isHandoff ? 'Handoff Verification QR' : 'Return Verification QR'}
              </h3>
              <p className="text-xs text-slate-500">
                {isHandoff ? 'Step 1: Lender presents to Borrower' : 'Step 2: Borrower presents to Lender'}
              </p>
            </div>
          </div>

          <button
            id="close-qr-modal-btn"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Item Summary */}
        <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 flex items-center space-x-3">
          {transaction.imageUrl && (
            <img
              src={transaction.imageUrl}
              alt={transaction.itemTitle}
              className="w-12 h-12 rounded-xl object-cover border border-slate-200"
            />
          )}
          <div className="flex-1 min-w-0">
            <div className="text-xs font-extrabold text-slate-900 truncate">
              {transaction.itemTitle}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              <span>Lender: <strong>{transaction.lenderName}</strong></span> • <span>Borrower: <strong>{transaction.borrowerName}</strong></span>
            </div>
          </div>
        </div>

        {/* QR Code Canvas */}
        <div className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl border-2 border-dashed border-slate-200 space-y-3">
          <div className="p-3 bg-white rounded-xl shadow-xs border border-slate-100">
            <QRCodeSVG
              value={qrPayload}
              size={190}
              level="H"
              includeMargin={true}
            />
          </div>

          <div className="text-center space-y-1">
            <div className="text-xs font-bold text-slate-800">
              {isHandoff ? 'Scan to Confirm Item Handover' : 'Scan to Complete Return & Settle Credits'}
            </div>
            <p className="text-[11px] text-slate-500 max-w-xs">
              {isHandoff
                ? `Have ${transaction.borrowerName} scan this QR code with their CampusConnect camera to start the loan.`
                : `Have ${transaction.lenderName} scan this QR code when receiving the item to release trust points.`}
            </p>
          </div>
        </div>

        {/* Credit reward info */}
        <div className="flex items-center justify-between p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-900">
          <div className="flex items-center space-x-2">
            <Award className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="text-[11px]">
              {isHandoff
                ? 'Secured with campus credit escrow.'
                : 'Awards +10 pts to Lender & +5 pts to Borrower upon completion.'}
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          {onSimulateCounterpartScan && (
            <button
              id="simulate-scan-btn"
              type="button"
              onClick={() => {
                onSimulateCounterpartScan(qrPayload);
                onClose();
              }}
              className="flex-1 px-4 py-2.5 bg-purple-50 hover:bg-purple-100 border border-purple-300 text-purple-900 font-bold rounded-xl text-xs transition-colors flex items-center justify-center space-x-1.5"
            >
              <CheckCircle2 className="w-4 h-4 text-purple-600" />
              <span>Simulate Counterparty Scan</span>
            </button>
          )}

          <button
            id="done-qr-modal-btn"
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
