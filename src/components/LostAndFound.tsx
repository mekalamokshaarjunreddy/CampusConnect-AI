import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Search as SearchIcon,
  Plus,
  MapPin,
  Calendar,
  Phone,
  Mail,
  CheckCircle2,
  AlertCircle,
  Tag,
  ShieldCheck,
  Image as ImageIcon,
  Bot
} from 'lucide-react';
import { LostAndFoundItem } from '../types';

interface LostAndFoundProps {
  onAskAi?: (prompt: string) => void;
}

export const LostAndFound: React.FC<LostAndFoundProps> = ({ onAskAi }) => {
  const { user, lostItems, addLostItem, updateLostItemStatus, currentInstitution } = useAuth();

  const [activeTab, setActiveTab] = useState<'ALL' | 'LOST' | 'FOUND' | 'RESOLVED'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [showReportModal, setShowReportModal] = useState(false);
  const [showClaimModal, setShowClaimModal] = useState<LostAndFoundItem | null>(null);
  const [contactRevealed, setContactRevealed] = useState(false);

  // Form state
  const [itemType, setItemType] = useState<'LOST' | 'FOUND'>('LOST');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<LostAndFoundItem['category']>('Electronics');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const sampleImages = [
    { label: 'AirPods / Audio', url: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=400&auto=format&fit=crop&q=80' },
    { label: 'ID Card / Wallet', url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&auto=format&fit=crop&q=80' },
    { label: 'Calculator / Electronics', url: 'https://images.unsplash.com/photo-1611125832047-1d7ad1e8e48d?w=400&auto=format&fit=crop&q=80' },
    { label: 'Backpack / Bag', url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&auto=format&fit=crop&q=80' },
    { label: 'Keys', url: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=400&auto=format&fit=crop&q=80' },
  ];

  const categories = ['ALL', 'Electronics', 'ID/Cards', 'Books', 'Clothing', 'Keys', 'Accessories', 'Other'];

  const filteredItems = lostItems.filter(item => {
    if (activeTab === 'LOST' && item.type !== 'LOST') return false;
    if (activeTab === 'FOUND' && item.type !== 'FOUND') return false;
    if (activeTab === 'RESOLVED' && item.status !== 'RESOLVED') return false;
    if (activeTab !== 'RESOLVED' && item.status === 'RESOLVED' && activeTab !== 'ALL') return false;

    if (selectedCategory !== 'ALL' && item.category !== selectedCategory) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !location) return;

    addLostItem({
      type: itemType,
      title,
      category,
      description,
      location,
      dateTime: dateTime || new Date().toLocaleString(),
      imageUrl: imageUrl || sampleImages[0].url,
      reporterId: user?.id || 'usr-anon',
      reporterName: user?.name || 'Anonymous Student',
      reporterEmail: user?.email || 'student@college.edu',
      contactPhone: contactPhone || '+1 (650) 555-0100'
    });

    setShowReportModal(false);
    // Reset form
    setTitle('');
    setDescription('');
    setLocation('');
    setImageUrl('');
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rb-editorial-card p-6 rounded-2xl">
        <div>
          <div className="flex items-center space-x-2">
            <SearchIcon className="w-5 h-5 text-rose-400" />
            <h1 className="text-xl font-extrabold text-white">Lost &amp; Found</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Safe peer-to-peer lost item reporting and claim management for {currentInstitution.name}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {onAskAi && (
            <button
              onClick={() => onAskAi("Search lost and found items and check if my lost property has been reported found")}
              className="px-3.5 py-2.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-400/30 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
            >
              <Bot className="w-4 h-4 text-amber-400" />
              <span>Ask AI Item Matcher</span>
            </button>
          )}

          <button
            onClick={() => setShowReportModal(true)}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow-md transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Report Item (Lost or Found)</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          {/* Main Status Tabs */}
          <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar">
            {(['ALL', 'LOST', 'FOUND', 'RESOLVED'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab === 'ALL' ? 'All Bulletins' : tab === 'LOST' ? 'Lost Items' : tab === 'FOUND' ? 'Found Items' : 'Resolved'}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative min-w-[240px]">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search title, description, location..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Categories Pills */}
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
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Lost & Found Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredItems.length > 0 ? (
          filteredItems.map(item => (
            <div
              key={item.id}
              className={`bg-white rounded-2xl border transition-all overflow-hidden flex flex-col justify-between shadow-xs ${
                item.status === 'RESOLVED'
                  ? 'opacity-70 border-slate-200 bg-slate-50'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                {/* Photo Header */}
                <div className="relative h-44 bg-slate-100 overflow-hidden">
                  <img
                    src={item.imageUrl || sampleImages[0].url}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />

                  {/* Badge */}
                  <div className="absolute top-3 left-3 flex items-center space-x-1.5">
                    <span
                      className={`text-xs font-extrabold px-2.5 py-1 rounded-lg text-white shadow-md uppercase tracking-wider ${
                        item.type === 'LOST' ? 'bg-red-600' : 'bg-emerald-600'
                      }`}
                    >
                      {item.type}
                    </span>

                    <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-md text-white shadow-md">
                      {item.category}
                    </span>
                  </div>

                  {item.status === 'RESOLVED' && (
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center">
                      <span className="bg-emerald-500 text-slate-950 px-4 py-1.5 rounded-full font-extrabold text-xs tracking-wider uppercase shadow-xl flex items-center space-x-1">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>CLAIMED & RESOLVED</span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 space-y-3">
                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>

                  <div className="space-y-1.5 text-xs text-slate-500 pt-1">
                    <div className="flex items-center space-x-1.5">
                      <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      <span className="font-semibold text-slate-800 truncate">{item.location}</span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{item.dateTime}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <div className="text-[11px] text-slate-500 font-medium truncate">
                  Reported by <strong className="text-slate-800">{item.reporterName}</strong>
                </div>

                {item.status === 'OPEN' ? (
                  <button
                    onClick={() => {
                      setShowClaimModal(item);
                      setContactRevealed(false);
                    }}
                    className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-colors"
                  >
                    Contact / Claim
                  </button>
                ) : (
                  <span className="text-xs font-bold text-emerald-600">Resolved</span>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500 space-y-2">
            <SearchIcon className="w-8 h-8 text-slate-300 mx-auto" />
            <div className="text-sm font-bold text-slate-700">No items found</div>
            <div className="text-xs text-slate-400">Try broadening your search or choosing a different category.</div>
          </div>
        )}
      </div>

      {/* Report New Item Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Report Campus Item (Lost or Found)
              </h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleReportSubmit} className="space-y-4 text-xs">
              
              {/* Type Switcher */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setItemType('LOST')}
                  className={`py-2 rounded-lg font-bold transition-all ${
                    itemType === 'LOST'
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  I LOST something
                </button>
                <button
                  type="button"
                  onClick={() => setItemType('FOUND')}
                  className={`py-2 rounded-lg font-bold transition-all ${
                    itemType === 'FOUND'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  I FOUND something
                </button>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Item Title</label>
                <input
                  type="text"
                  placeholder="e.g. Apple AirPods Pro in black case"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900"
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
                  <label className="block font-bold text-slate-700 mb-1">Date & Time</label>
                  <input
                    type="text"
                    placeholder="e.g. Today around 11:30 AM"
                    value={dateTime}
                    onChange={e => setDateTime(e.target.value)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Campus Location</label>
                <input
                  type="text"
                  placeholder="e.g. Huang Engineering Center, Coupa Café table #12"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  required
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Detailed Description</label>
                <textarea
                  placeholder="Describe unique identifiers, color, markings, or where it was placed..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  required
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900"
                />
              </div>

              {/* Sample Photo selector */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Select Photo Attachment
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {sampleImages.map((img, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => setImageUrl(img.url)}
                      className={`relative rounded-xl overflow-hidden border-2 h-16 transition-all ${
                        imageUrl === img.url ? 'border-amber-500 ring-2 ring-amber-400' : 'border-slate-200 opacity-70'
                      }`}
                    >
                      <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Contact Phone Number</label>
                <input
                  type="text"
                  placeholder="+1 (650) 555-0199"
                  value={contactPhone}
                  onChange={e => setContactPhone(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900"
                />
              </div>

              <div className="pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-600 font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700"
                >
                  Submit Bulletin
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Claim / Contact Modal */}
      {showClaimModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                  {showClaimModal.type} ITEM
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">{showClaimModal.title}</h3>
              </div>
              <button
                onClick={() => setShowClaimModal(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="text-xs text-slate-600 space-y-2">
              <div>
                <strong>Location:</strong> {showClaimModal.location}
              </div>
              <div>
                <strong>Reporter:</strong> {showClaimModal.reporterName}
              </div>
              <div>
                <strong>Description:</strong> {showClaimModal.description}
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
              <div className="flex items-center space-x-2 text-slate-800 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Verified College Student Contact</span>
              </div>

              {contactRevealed ? (
                <div className="space-y-1.5 pt-2 text-slate-900 font-mono">
                  <div className="flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-amber-600" />
                    <span>{showClaimModal.reporterEmail}</span>
                  </div>
                  {showClaimModal.contactPhone && (
                    <div className="flex items-center space-x-2">
                      <Phone className="w-4 h-4 text-amber-600" />
                      <span>{showClaimModal.contactPhone}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="pt-2">
                  <p className="text-slate-500 mb-3 text-[11px]">
                    To maintain student privacy, click below to reveal direct contact information for this claim.
                  </p>
                  <button
                    onClick={() => setContactRevealed(true)}
                    className="w-full py-2 bg-slate-900 text-white font-bold rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    Reveal Reporter Contact Info
                  </button>
                </div>
              )}
            </div>

            {/* Admin / Reporter option to mark as resolved */}
            <div className="pt-2 flex justify-between items-center border-t border-slate-100 text-xs">
              <button
                onClick={() => {
                  updateLostItemStatus(showClaimModal.id, 'RESOLVED');
                  setShowClaimModal(null);
                }}
                className="text-emerald-700 font-bold hover:underline flex items-center space-x-1"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Item as Claimed / Resolved</span>
              </button>

              <button
                onClick={() => setShowClaimModal(null)}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-slate-600 font-bold"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
