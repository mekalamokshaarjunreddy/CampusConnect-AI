import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  LayoutDashboard,
  Calendar,
  UserCheck,
  Award,
  Globe,
  Bus,
  MapPin,
  Repeat,
  Bot,
  QrCode,
  ExternalLink,
  Settings,
  ArrowRight,
  X
} from 'lucide-react';
import { NavTab } from './Navigation';
import { VISHNU_BUS_ROUTES } from '../data/transportData';
import { useAuth } from '../context/AuthContext';

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Pages' | 'Actions' | 'Bus Routes' | 'Landmarks' | 'AI';
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: NavTab) => void;
  onOpenIdModal: () => void;
  onOpenPortalModal: () => void;
  onAskAi: (prompt: string) => void;
}

const LANDMARKS_QUICK = [
  { id: 'lm-gate', name: 'VITB Main Entrance Gate', code: 'GATE' },
  { id: 'lm-lib', name: 'Central Library & Learning Center', code: 'LIB' },
  { id: 'lm-ab1', name: 'Academic Block 1 (CSE & IT)', code: 'AB-1' },
  { id: 'lm-ab2', name: 'Academic Block 2 (AI & ML / AI & DS)', code: 'AB-2' },
  { id: 'lm-canteen', name: 'Vishnu Mega Canteen & Food Court', code: 'CAN' },
  { id: 'lm-sports', name: 'Vishnu Sports Stadium & Ground', code: 'SPT' },
  { id: 'lm-bus', name: 'VITB College Bus Terminal', code: 'BUS' }
];

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenIdModal,
  onOpenPortalModal,
  onAskAi
}) => {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  const items = useMemo<CommandItem[]>(() => {
    const pages: CommandItem[] = [
      { id: 'p-dash', title: 'Dashboard', subtitle: 'Overview, schedule & bulletins', category: 'Pages', keywords: 'home main overview', icon: LayoutDashboard, onSelect: () => onNavigate('dashboard') },
      { id: 'p-tt', title: 'Timetable', subtitle: 'Class periods, rooms & faculty', category: 'Pages', keywords: 'schedule classes periods', icon: Calendar, onSelect: () => onNavigate('timetable') },
      { id: 'p-att', title: 'Attendance', subtitle: 'Subject-wise attendance & eligibility', category: 'Pages', keywords: 'present absent eligibility 88%', icon: UserCheck, onSelect: () => onNavigate('attendance') },
      { id: 'p-acad', title: 'Academic Performance', subtitle: 'Mid-term & semester exam marks', category: 'Pages', keywords: 'marks grades cgpa results', icon: Award, onSelect: () => onNavigate('academics') },
      { id: 'p-portal', title: 'Campus Portal', subtitle: 'Official college ERP & web portal', category: 'Pages', keywords: 'erp college website portal', icon: Globe, onSelect: () => onNavigate('portal') },
      { id: 'p-trans', title: 'Transportation Availability', subtitle: 'Bus timings, routes & stops', category: 'Pages', keywords: 'bus shuttle timings stops', icon: Bus, onSelect: () => onNavigate('transport') },
      { id: 'p-map', title: 'Campus Map', subtitle: 'GPS navigation & campus buildings', category: 'Pages', keywords: 'map directions navigation gps', icon: MapPin, onSelect: () => onNavigate('campusmap') },
      { id: 'p-lf', title: 'Lost & Found', subtitle: 'Report or claim campus items', category: 'Pages', keywords: 'lost found items missing', icon: Search, onSelect: () => onNavigate('lostfound') },
      { id: 'p-bl', title: 'Borrow & Lend', subtitle: 'Peer equipment & book sharing', category: 'Pages', keywords: 'borrow lend qr calculator', icon: Repeat, onSelect: () => onNavigate('borrowlend') },
      { id: 'p-ai', title: 'AI Assistant', subtitle: 'Ask campus questions or trigger actions', category: 'Pages', keywords: 'ai chat bot assistant gemini', icon: Bot, onSelect: () => onNavigate('aichatbot') },
      ...(user?.role === 'ADMIN'
        ? [{ id: 'p-admin', title: 'Admin Portal', subtitle: 'Bulletins, knowledge base & branding', category: 'Pages' as const, keywords: 'admin settings', icon: Settings, onSelect: () => onNavigate('admin') }]
        : [])
    ];

    const actions: CommandItem[] = [
      { id: 'a-id', title: 'Open Digital ID Card', subtitle: 'View QR ID & academic roll profile', category: 'Actions', keywords: 'qr id card profile', icon: QrCode, onSelect: onOpenIdModal },
      { id: 'a-ext', title: 'Open College Portal Modal', subtitle: 'Quick launch external ERP view', category: 'Actions', keywords: 'erp link portal', icon: ExternalLink, onSelect: onOpenPortalModal }
    ];

    const routes: CommandItem[] = VISHNU_BUS_ROUTES.map(route => ({
      id: `r-${route.id}`,
      title: `${route.busNumber} · ${route.routeName}`,
      subtitle: `${route.stops.length} stops · Departs ${route.stops[0]?.morningPickup || 'Morning'}`,
      category: 'Bus Routes',
      keywords: `${route.busNumber} ${route.routeName} ${route.stops.map(s => s.stopName).join(' ')}`,
      icon: Bus,
      onSelect: () => onNavigate('transport')
    }));

    const landmarks: CommandItem[] = LANDMARKS_QUICK.map(lm => ({
      id: lm.id,
      title: `${lm.name} (${lm.code})`,
      subtitle: 'Jump to Campus Map',
      category: 'Landmarks',
      keywords: `${lm.name} ${lm.code} map building`,
      icon: MapPin,
      onSelect: () => onNavigate('campusmap')
    }));

    const aiPrompts: CommandItem[] = [
      {
        id: 'ai-classes',
        title: 'Ask AI: What classes do I have today?',
        subtitle: 'Check live timetable with AI Assistant',
        category: 'AI',
        keywords: 'today classes schedule ai',
        icon: Bot,
        onSelect: () => onAskAi('What classes are scheduled for today and who is teaching them?')
      },
      {
        id: 'ai-bus',
        title: 'Ask AI: Find bus route & morning timings',
        subtitle: 'Get transit advice from AI Assistant',
        category: 'AI',
        keywords: 'bus route timing ai shuttle',
        icon: Bot,
        onSelect: () => onAskAi('Which VITB bus routes serve Bhimavaram and Undi and what are their morning departure timings?')
      }
    ];

    return [...pages, ...actions, ...landmarks, ...routes, ...aiPrompts];
  }, [user?.role, onNavigate, onOpenIdModal, onOpenPortalModal, onAskAi]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 12);
    return items
      .filter(
        item =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].onSelect();
      onClose();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Jump Command Palette"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl bg-[#0B101B] border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.85)] overflow-hidden"
      >
        {/* Search Input */}
        <div className="flex items-center px-4 py-3.5 border-b border-white/10 gap-3">
          <Search className="w-4 h-4 text-amber-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to page, bus stop, campus building, or ask AI..."
            className="w-full !bg-transparent !border-none !shadow-none !p-0 text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer shrink-0"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[360px] overflow-y-auto p-2 space-y-1">
          {filtered.length > 0 ? (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;

              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    item.onSelect();
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600/25 border border-blue-500/40 text-white'
                      : 'border border-transparent text-slate-200 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-amber-300' : 'text-slate-300'}`} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-400 truncate">{item.subtitle}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                      {item.category}
                    </span>
                    {isSelected && <ArrowRight className="w-3.5 h-3.5 text-amber-300" />}
                  </div>
                </button>
              );
            })
          ) : (
            <div className="py-10 text-center space-y-2">
              <p className="text-xs text-slate-400">No direct match for &ldquo;{query}&rdquo;</p>
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    onAskAi(query.trim());
                    onClose();
                  }}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>Ask AI Assistant &ldquo;{query.trim()}&rdquo;</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Shortcut Hint Bar */}
        <div className="px-4 py-2 border-t border-white/[0.08] bg-slate-950/60 flex items-center justify-between text-[11px] text-slate-400">
          <span>Use ↑ ↓ to navigate · Enter to open</span>
          <span className="font-mono">ESC to close</span>
        </div>
      </div>
    </div>
  );
};
