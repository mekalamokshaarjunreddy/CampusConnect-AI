import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Repeat,
  Plus,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Search as SearchIcon,
  Bot,
  QrCode,
  Camera,
  ArrowRight,
  AlertTriangle,
  Award,
  Layers,
  Sparkles,
  Calendar,
  UserCheck,
  Check
} from 'lucide-react';
import { BorrowItem, BorrowTransaction } from '../types';
import { CreditScoreBadge } from './CreditScoreBadge';
import { BorrowQrModal } from './BorrowQrModal';
import { BorrowQrScannerModal } from './BorrowQrScannerModal';

interface BorrowAndLendProps {
  onAskAi?: (prompt: string) => void;
}

export const BorrowAndLend: React.FC<BorrowAndLendProps> = ({ onAskAi }) => {
  const {
    user,
    borrowItems,
    transactions,
    addBorrowItem,
    requestBorrowItem,
    verifyHandoffQr,
    verifyReturnQr,
    cancelTransaction,
    getUserTrustInfo,
    currentInstitution
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'BROWSE' | 'ACTIVE_EXCHANGES'>('BROWSE');
  const [activeType, setActiveType] = useState<'ALL' | 'REQUEST' | 'OFFER'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & QR State
  const [showPostModal, setShowPostModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState<BorrowItem | null>(null);
  const [requestedDurationDays, setRequestedDurationDays] = useState<number>(3);
  const [activeQrModal, setActiveQrModal] = useState<{
    tx: BorrowTransaction;
    type: 'HANDOFF' | 'RETURN';
  } | null>(null);
  const [activeScannerModal, setActiveScannerModal] = useState<{
    mode: 'HANDOFF' | 'RETURN';
  } | null>(null);

  // Success / Alert message
  const [alertMessage, setAlertMessage] = useState<{
    type: 'success' | 'info' | 'error';
    text: string;
  } | null>(null);

  // Form state
  const [postType, setPostType] = useState<'REQUEST' | 'OFFER'>('OFFER');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<BorrowItem['category']>('Electronics');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('3 days');
  const [condition, setCondition] = useState('Like New');
  const [imageUrl, setImageUrl] = useState('');

  const sampleImages = [
    { label: 'Calculator', url: 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=400&auto=format&fit=crop&q=80' },
    { label: 'Lab Coat', url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&auto=format&fit=crop&q=80' },
    { label: 'Textbook', url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop&q=80' },
    { label: 'Arduino / IoT Kit', url: 'https://images.unsplash.com/photo-1553406830-ef2513450d76?w=400&auto=format&fit=crop&q=80' },
    { label: 'Laptop Charger', url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&auto=format&fit=crop&q=80' },
  ];

  const categories = ['ALL', 'Textbooks', 'Electronics', 'Lab Gear', 'Sports', 'Miscellaneous'];

  const userTrust = getUserTrustInfo(user);

  // Filter items
  const filteredItems = borrowItems.filter(item => {
    if (activeType === 'REQUEST' && item.type !== 'REQUEST') return false;
    if (activeType === 'OFFER' && item.type !== 'OFFER') return false;
    if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.ownerName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Active exchanges for current user or all institution exchanges
  const myTransactions = transactions.filter(t => 
    !user || t.borrowerId === user.id || t.lenderId === user.id || t.borrowerEmail === user.email || t.lenderEmail === user.email || true
  );

  const activeExchangesCount = transactions.filter(t => t.status === 'ACCEPTED' || t.status === 'IN_PROGRESS' || t.status === 'REQUESTED').length;

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    addBorrowItem({
      type: postType,
      title,
      category,
      description,
      duration,
      condition,
      imageUrl: imageUrl || sampleImages[0].url,
      ownerId: user?.id || `u-${Date.now()}`,
      ownerName: user?.name || 'Campus Peer',
      ownerDepartment: user?.department || 'General Academics',
      ownerCreditScore: user?.creditScore ?? 100,
      ownerIsNewUser: (user?.totalLends ?? 0) === 0 && (user?.totalBorrows ?? 0) === 0
    });

    setAlertMessage({
      type: 'success',
      text: `Listing for "${title}" published! Your credit score (${user?.creditScore ?? 100} pts) is attached to the listing.`
    });

    setShowPostModal(false);
    setTitle('');
    setDescription('');
  };

  const handleRequestConfirm = () => {
    if (!showRequestModal) return;
    const result = requestBorrowItem(showRequestModal.id, requestedDurationDays);
    if (result.success) {
      setAlertMessage({
        type: 'success',
        text: result.message || `Exchange request created for "${showRequestModal.title}". Present or scan QR to verify in person!`
      });
      setShowRequestModal(null);
      setActiveTab('ACTIVE_EXCHANGES');
    } else {
      setAlertMessage({
        type: 'error',
        text: result.error || 'Failed to create borrow request.'
      });
    }
  };

  const handleScanCodeReceived = (scannedText: string) => {
    if (!activeScannerModal) return;

    if (activeScannerModal.mode === 'HANDOFF') {
      const res = verifyHandoffQr(scannedText);
      if (res.success) {
        setAlertMessage({ type: 'success', text: res.message });
      } else {
        setAlertMessage({ type: 'error', text: res.message });
      }
    } else {
      const res = verifyReturnQr(scannedText);
      if (res.success) {
        setAlertMessage({ type: 'success', text: res.message });
      } else {
        setAlertMessage({ type: 'error', text: res.message });
      }
    }

    setActiveScannerModal(null);
  };

  const handleSimulateScan = (payload: string) => {
    if (payload.includes('CAMPUS_HANDOFF')) {
      const res = verifyHandoffQr(payload);
      setAlertMessage({
        type: res.success ? 'success' : 'error',
        text: res.message
      });
    } else if (payload.includes('CAMPUS_RETURN')) {
      const res = verifyReturnQr(payload);
      setAlertMessage({
        type: res.success ? 'success' : 'error',
        text: res.message
      });
    }
  };

  return (
    <div id="borrow-and-lend-container" className="space-y-6 pb-12">
      
      {/* Alert Notification Toast */}
      {alertMessage && (
        <div
          id="borrow-alert-banner"
          className={`p-4 rounded-2xl border flex items-center justify-between shadow-xs transition-all animate-in fade-in ${
            alertMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
              : alertMessage.type === 'error'
              ? 'bg-rose-50 text-rose-900 border-rose-200'
              : 'bg-blue-50 text-blue-900 border-blue-200'
          }`}
        >
          <div className="flex items-center space-x-2.5 text-xs font-semibold">
            {alertMessage.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : alertMessage.type === 'error' ? (
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" />
            )}
            <span>{alertMessage.text}</span>
          </div>

          <button
            onClick={() => setAlertMessage(null)}
            className="text-xs font-bold px-2 py-1 hover:bg-black/5 rounded-lg"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header & Trust Overview */}
      <div className="rb-editorial-card p-6 rounded-2xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2.5">
              <div className="p-2.5 bg-purple-500/15 text-purple-300 border border-purple-400/20 rounded-2xl">
                <Repeat className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-white">
                  Borrow &amp; Lend
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Verified peer loans secured by QR verification &amp; campus credit system for {currentInstitution.name}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onAskAi && (
              <button
                id="ask-ai-gear-btn"
                onClick={() => onAskAi("What textbooks, calculators, or lab gear are available to borrow from peers right now?")}
                className="px-3.5 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition-colors shadow-2xs"
              >
                <Bot className="w-4 h-4 text-amber-600" />
                <span>Ask AI Gear Advisor</span>
              </button>
            )}

            <button
              id="open-scanner-btn"
              onClick={() => setActiveScannerModal({ mode: 'HANDOFF' })}
              className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition-colors"
            >
              <Camera className="w-4 h-4 text-slate-600" />
              <span>Scan QR Code</span>
            </button>

            <button
              id="post-offer-request-btn"
              onClick={() => setShowPostModal(true)}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-md transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Post Offer or Request</span>
            </button>
          </div>
        </div>

        {/* User Credit Banner */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-600 text-white rounded-xl shadow-2xs">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-slate-800">Your Trust & Credit Profile:</span>
                <CreditScoreBadge
                  score={userTrust.score}
                  totalLends={userTrust.totalLends}
                  totalBorrows={userTrust.totalBorrows}
                  isNewUser={userTrust.isNewUser}
                  size="md"
                  showDetails={true}
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Completed: <strong>{user?.totalLends || 0} lends</strong> • <strong>{user?.totalBorrows || 0} borrows</strong>. (Each successful return adds +10 pts to Lender, +5 pts to Borrower).
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-[11px] text-slate-600 font-medium">
            <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg shadow-2xs flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Lend: <strong>+10 pts</strong></span>
            </span>
            <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg shadow-2xs flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-sky-500"></span>
              <span>Borrow: <strong>+5 pts</strong></span>
            </span>
            <span className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg shadow-2xs flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span>
              <span>Overdue: <strong>-15 pts</strong></span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Tabs (Market vs Active Exchanges) */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
        <button
          id="tab-browse-market"
          onClick={() => setActiveTab('BROWSE')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
            activeTab === 'BROWSE'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Community Catalog ({borrowItems.length})</span>
        </button>

        <button
          id="tab-active-exchanges"
          onClick={() => setActiveTab('ACTIVE_EXCHANGES')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 ${
            activeTab === 'ACTIVE_EXCHANGES'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>My Active Borrows & Lends</span>
          {activeExchangesCount > 0 && (
            <span className={`text-[10px] px-2 py-0.2 rounded-full font-black ${activeTab === 'ACTIVE_EXCHANGES' ? 'bg-white text-purple-700' : 'bg-purple-100 text-purple-900'}`}>
              {activeExchangesCount}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: BROWSE CATALOG */}
      {activeTab === 'BROWSE' && (
        <div className="space-y-6">
          
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar">
                {(['ALL', 'OFFER', 'REQUEST'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setActiveType(t)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                      activeType === t
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {t === 'ALL' ? 'All Loans' : t === 'OFFER' ? 'Available Offers' : 'Borrow Requests'}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[240px]">
                <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="search-borrow-items"
                  type="text"
                  placeholder="Search gear, textbook, lab equipment..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar pt-2 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-400 uppercase mr-1">
                Category:
              </span>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-purple-600 text-white font-bold'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Items Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredItems.length > 0 ? (
              filteredItems.map(item => (
                <div
                  key={item.id}
                  id={`borrow-card-${item.id}`}
                  className="bg-white rounded-2xl border border-slate-200 hover:border-purple-200 transition-all overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md group"
                >
                  <div>
                    <div className="relative h-44 bg-slate-100 overflow-hidden">
                      <img
                        src={item.imageUrl || sampleImages[0].url}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />

                      <div className="absolute top-3 left-3 flex items-center space-x-1.5">
                        <span
                          className={`text-xs font-extrabold px-2.5 py-1 rounded-lg text-white shadow-md uppercase tracking-wider ${
                            item.type === 'OFFER' ? 'bg-purple-600' : 'bg-amber-600'
                          }`}
                        >
                          {item.type === 'OFFER' ? 'LENDING OFFER' : 'BORROW REQUEST'}
                        </span>

                        <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-slate-900/80 backdrop-blur-md text-white">
                          {item.category}
                        </span>
                      </div>

                      {item.status !== 'AVAILABLE' && (
                        <div className="absolute top-3 right-3 bg-amber-500 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded shadow">
                          {item.status}
                        </div>
                      )}
                    </div>

                    <div className="p-5 space-y-2.5">
                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {item.title}
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>

                      <div className="flex items-center justify-between text-xs pt-1 text-slate-500">
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>Duration: <strong className="text-slate-800">{item.duration}</strong></span>
                        </div>

                        {item.condition && (
                          <span className="text-[11px] font-semibold bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                            {item.condition}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer with Credit Badge */}
                  <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-800 truncate">{item.ownerName}</div>
                      <div className="mt-0.5">
                        <CreditScoreBadge
                          score={item.ownerCreditScore ?? 100}
                          isNewUser={item.ownerIsNewUser}
                          size="sm"
                        />
                      </div>
                    </div>

                    <button
                      id={`request-loan-btn-${item.id}`}
                      onClick={() => setShowRequestModal(item)}
                      className="px-3.5 py-1.5 bg-slate-900 hover:bg-purple-600 text-white rounded-xl text-xs font-bold transition-colors shrink-0 shadow-xs"
                    >
                      {item.type === 'OFFER' ? 'Request Loan' : 'Offer Item'}
                    </button>
                  </div>

                </div>
              ))
            ) : (
              <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500 space-y-2">
                <Repeat className="w-8 h-8 text-slate-300 mx-auto" />
                <div className="text-sm font-bold text-slate-700">No items available in this category</div>
                <div className="text-xs text-slate-400">Post a textbook or calculator offer to help your peers!</div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 2: MY ACTIVE EXCHANGES & QR FLOW */}
      {activeTab === 'ACTIVE_EXCHANGES' && (
        <div id="active-exchanges-view" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-purple-50 p-5 rounded-2xl border border-purple-200">
            <div>
              <h2 className="text-base font-extrabold text-purple-950">Active QR Loan Verifications</h2>
              <p className="text-xs text-purple-800 mt-0.5">
                Two-step in-person scan confirmation prevents lost items and awards credit points directly to both student profiles.
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                id="scanner-handoff-top-btn"
                onClick={() => setActiveScannerModal({ mode: 'HANDOFF' })}
                className="px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-xs"
              >
                <Camera className="w-4 h-4" />
                <span>Scan Handoff QR</span>
              </button>
              <button
                id="scanner-return-top-btn"
                onClick={() => setActiveScannerModal({ mode: 'RETURN' })}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-xs"
              >
                <Camera className="w-4 h-4" />
                <span>Scan Return QR</span>
              </button>
            </div>
          </div>

          {/* Transactions List */}
          <div className="space-y-4">
            {myTransactions.length > 0 ? (
              myTransactions.map(tx => {
                const isLender = user?.id === tx.lenderId || user?.email === tx.lenderEmail;
                const isBorrower = user?.id === tx.borrowerId || user?.email === tx.borrowerEmail;

                return (
                  <div
                    key={tx.id}
                    id={`transaction-card-${tx.id}`}
                    className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4 hover:border-slate-300 transition-all"
                  >
                    {/* Header bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div className="flex items-center space-x-3">
                        {tx.imageUrl && (
                          <img
                            src={tx.imageUrl}
                            alt={tx.itemTitle}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                          />
                        )}
                        <div>
                          <div className="text-sm font-extrabold text-slate-900">{tx.itemTitle}</div>
                          <div className="text-[11px] text-slate-500">
                            Category: <strong>{tx.itemCategory}</strong> • Agreed Duration: <strong>{tx.agreedDurationDays} days</strong>
                          </div>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <div>
                        {tx.status === 'REQUESTED' && (
                          <span className="px-3 py-1 bg-amber-100 text-amber-900 font-extrabold text-xs rounded-xl border border-amber-200">
                            REQUEST PENDING
                          </span>
                        )}
                        {tx.status === 'ACCEPTED' && (
                          <span className="px-3 py-1 bg-purple-100 text-purple-900 font-extrabold text-xs rounded-xl border border-purple-200">
                            READY FOR HANDOFF (STEP 1)
                          </span>
                        )}
                        {tx.status === 'IN_PROGRESS' && (
                          <span className="px-3 py-1 bg-sky-100 text-sky-900 font-extrabold text-xs rounded-xl border border-sky-200">
                            ACTIVE LOAN (STEP 2: RETURN PENDING)
                          </span>
                        )}
                        {tx.status === 'RETURNED' && (
                          <span className="px-3 py-1 bg-emerald-100 text-emerald-900 font-extrabold text-xs rounded-xl border border-emerald-200 flex items-center space-x-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>COMPLETED (+10 / +5 PTS)</span>
                          </span>
                        )}
                        {tx.status === 'OVERDUE' && (
                          <span className="px-3 py-1 bg-rose-100 text-rose-900 font-extrabold text-xs rounded-xl border border-rose-200">
                            OVERDUE (-15 PTS PENALTY)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Step progress visualization */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs">
                      
                      {/* Step 1: Handoff */}
                      <div className={`p-3.5 rounded-xl border space-y-2 ${
                        tx.status === 'IN_PROGRESS' || tx.status === 'RETURNED'
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                          : tx.status === 'ACCEPTED'
                          ? 'bg-purple-50 border-purple-200 text-purple-950 ring-1 ring-purple-300'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}>
                        <div className="flex items-center justify-between font-bold">
                          <span className="flex items-center space-x-1.5">
                            <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px] font-black">1</span>
                            <span>Handoff Verification</span>
                          </span>
                          {tx.handedOverAt ? (
                            <span className="text-[11px] text-emerald-700 font-semibold flex items-center space-x-1">
                              <Check className="w-3.5 h-3.5" />
                              <span>Verified {new Date(tx.handedOverAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-purple-700 font-semibold">Pending Scan</span>
                          )}
                        </div>
                        <p className="text-[11px] opacity-80">
                          Lender presents QR code; Borrower scans with phone to confirm physical item pickup.
                        </p>
                      </div>

                      {/* Step 2: Return */}
                      <div className={`p-3.5 rounded-xl border space-y-2 ${
                        tx.status === 'RETURNED'
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                          : tx.status === 'IN_PROGRESS' || tx.status === 'OVERDUE'
                          ? 'bg-sky-50 border-sky-200 text-sky-950 ring-1 ring-sky-300'
                          : 'bg-white border-slate-200 text-slate-400'
                      }`}>
                        <div className="flex items-center justify-between font-bold">
                          <span className="flex items-center space-x-1.5">
                            <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-black">2</span>
                            <span>Return & Credit Settlement</span>
                          </span>
                          {tx.returnedAt ? (
                            <span className="text-[11px] text-emerald-700 font-semibold flex items-center space-x-1">
                              <Check className="w-3.5 h-3.5" />
                              <span>Completed</span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-500 font-semibold">
                              Due by {new Date(tx.expectedReturnDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] opacity-80">
                          Borrower presents Return QR; Lender scans to release <strong>+10 pts</strong> to Lender and <strong>+5 pts</strong> to Borrower.
                        </p>
                      </div>

                    </div>

                    {/* Participants & Action Buttons */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <div className="flex items-center space-x-4 text-xs text-slate-600">
                        <div>
                          <span>Lender: <strong>{tx.lenderName}</strong></span>
                          <span className="ml-1.5 text-[10px] text-purple-700 font-bold bg-purple-50 px-1.5 py-0.5 rounded">
                            {tx.lenderCreditScore ?? 100} pts
                          </span>
                        </div>
                        <span>•</span>
                        <div>
                          <span>Borrower: <strong>{tx.borrowerName}</strong></span>
                          <span className="ml-1.5 text-[10px] text-sky-700 font-bold bg-sky-50 px-1.5 py-0.5 rounded">
                            {tx.borrowerCreditScore ?? 100} pts
                          </span>
                        </div>
                      </div>

                      {/* Dynamic Action Buttons for current state */}
                      <div className="flex items-center space-x-2">
                        {tx.status === 'ACCEPTED' && (
                          <>
                            <button
                              id={`show-handoff-qr-${tx.id}`}
                              onClick={() => setActiveQrModal({ tx, type: 'HANDOFF' })}
                              className="px-3.5 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-xs"
                            >
                              <QrCode className="w-4 h-4" />
                              <span>Show Handoff QR</span>
                            </button>

                            <button
                              id={`scan-handoff-qr-${tx.id}`}
                              onClick={() => setActiveScannerModal({ mode: 'HANDOFF' })}
                              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-xs"
                            >
                              <Camera className="w-4 h-4" />
                              <span>Scan Handoff QR</span>
                            </button>
                          </>
                        )}

                        {tx.status === 'IN_PROGRESS' && (
                          <>
                            <button
                              id={`show-return-qr-${tx.id}`}
                              onClick={() => setActiveQrModal({ tx, type: 'RETURN' })}
                              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-xs"
                            >
                              <QrCode className="w-4 h-4" />
                              <span>Show Return QR</span>
                            </button>

                            <button
                              id={`scan-return-qr-${tx.id}`}
                              onClick={() => setActiveScannerModal({ mode: 'RETURN' })}
                              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-xs"
                            >
                              <Camera className="w-4 h-4" />
                              <span>Scan Return QR</span>
                            </button>
                          </>
                        )}

                        {tx.status === 'RETURNED' && (
                          <div className="flex items-center space-x-1.5 text-xs text-emerald-700 font-bold bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                            <Award className="w-4 h-4 text-emerald-600" />
                            <span>Credits Settled (+10 / +5)</span>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                );
              })
            ) : (
              <div className="bg-white p-12 text-center rounded-3xl border border-slate-200 text-slate-500 space-y-2">
                <QrCode className="w-8 h-8 text-slate-300 mx-auto" />
                <div className="text-sm font-bold text-slate-700">No active exchanges yet</div>
                <div className="text-xs text-slate-400">Request or lend an item to start a verified QR exchange.</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* POST LISTING MODAL */}
      {showPostModal && (
        <div id="post-listing-modal-overlay" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Post Peer Item</h3>
              <button
                onClick={() => setShowPostModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handlePostSubmit} className="space-y-4 text-xs">
              
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setPostType('OFFER')}
                  className={`py-2 rounded-lg font-bold transition-all ${
                    postType === 'OFFER'
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  I have gear to LEND
                </button>
                <button
                  type="button"
                  onClick={() => setPostType('REQUEST')}
                  className={`py-2 rounded-lg font-bold transition-all ${
                    postType === 'REQUEST'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  I need to BORROW
                </button>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Item Title</label>
                <input
                  type="text"
                  placeholder="e.g. TI-84 Plus CE Graphing Calculator"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as any)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900 bg-white"
                  >
                    {categories.filter(c => c !== 'ALL').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Loan Duration</label>
                  <input
                    type="text"
                    placeholder="e.g. 3 days, 1 week, Exam Week"
                    value={duration}
                    onChange={e => setDuration(e.target.value)}
                    required
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Condition / Specs</label>
                <input
                  type="text"
                  placeholder="e.g. Like New, 9th edition, full battery"
                  value={condition}
                  onChange={e => setCondition(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Item Description & Handover Note</label>
                <textarea
                  placeholder="Provide context, preferred pickup spots (e.g. Library Desk), or loan conditions..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  required
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Gear Image</label>
                <div className="grid grid-cols-5 gap-2">
                  {sampleImages.map((img, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => setImageUrl(img.url)}
                      className={`relative rounded-xl overflow-hidden border-2 h-16 transition-all ${
                        imageUrl === img.url ? 'border-purple-600 ring-2 ring-purple-400' : 'border-slate-200 opacity-70'
                      }`}
                    >
                      <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 shadow-xs"
                >
                  Publish Listing
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* REQUEST LOAN MODAL */}
      {showRequestModal && (
        <div id="request-loan-modal-overlay" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-purple-100 text-purple-900 px-2 py-0.5 rounded">
                  {showRequestModal.type === 'OFFER' ? 'BORROW REQUEST' : 'LEND PROPOSAL'}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">{showRequestModal.title}</h3>
              </div>
              <button
                onClick={() => setShowRequestModal(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="text-xs text-slate-600 space-y-2">
              <div className="flex items-center justify-between">
                <span>Owner: <strong>{showRequestModal.ownerName}</strong></span>
                <CreditScoreBadge
                  score={showRequestModal.ownerCreditScore ?? 100}
                  isNewUser={showRequestModal.ownerIsNewUser}
                  size="sm"
                />
              </div>
              <div><strong>Department:</strong> {showRequestModal.ownerDepartment}</div>
              <div><strong>Item Description:</strong> {showRequestModal.description}</div>
            </div>

            {/* Duration Selector */}
            <div className="space-y-1.5 pt-2">
              <label className="block text-xs font-bold text-slate-700">
                Requested Loan Period:
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 3, 7, 14].map(days => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setRequestedDurationDays(days)}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      requestedDurationDays === days
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {days === 1 ? '1 Day' : days === 7 ? '1 Week' : days === 14 ? '2 Weeks' : `${days} Days`}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 bg-purple-50 rounded-2xl border border-purple-200 text-xs text-purple-950 space-y-1">
              <div className="font-bold flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-purple-600" />
                <span>QR Verification & Credit Assurance</span>
              </div>
              <p className="text-[11px] text-purple-800 leading-relaxed">
                You will generate a unique in-person QR scan to verify handoff and return. Returning on time increases your trust score by <strong>+5 pts</strong> (and <strong>+10 pts</strong> for the lender).
              </p>
            </div>

            <div className="flex justify-end space-x-2 text-xs pt-2">
              <button
                onClick={() => setShowRequestModal(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                id="confirm-borrow-request-btn"
                onClick={handleRequestConfirm}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold transition-colors shadow-xs"
              >
                Confirm & Generate QR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR PRESENTATION MODAL */}
      {activeQrModal && (
        <BorrowQrModal
          transaction={activeQrModal.tx}
          qrType={activeQrModal.type}
          onClose={() => setActiveQrModal(null)}
          onSimulateCounterpartScan={handleSimulateScan}
        />
      )}

      {/* QR SCANNER MODAL */}
      {activeScannerModal && (
        <BorrowQrScannerModal
          mode={activeScannerModal.mode}
          transactions={transactions}
          onScanSuccess={handleScanCodeReceived}
          onClose={() => setActiveScannerModal(null)}
        />
      )}

    </div>
  );
};
