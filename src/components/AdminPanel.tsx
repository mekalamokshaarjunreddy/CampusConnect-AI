import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Settings,
  Megaphone,
  BookOpen,
  Palette,
  CheckCircle2,
  Plus,
  BarChart3,
  Users,
  Search,
  Shield,
  Layers,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';

export const AdminPanel: React.FC = () => {
  const {
    currentInstitution,
    user,
    addAnnouncement,
    addKnowledgeDoc,
    updateInstitutionBranding,
    announcements,
    lostItems,
    borrowItems,
    timetable
  } = useAuth();

  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="p-8 bg-white dark-theme:bg-slate-900 border border-red-200 dark-theme:border-red-900/50 rounded-3xl text-center space-y-4 max-w-lg mx-auto my-12 shadow-xl">
        <div className="w-12 h-12 rounded-2xl bg-red-100 dark-theme:bg-red-950/60 text-red-600 dark-theme:text-red-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark-theme:text-white">Access Denied</h2>
        <p className="text-xs text-slate-600 dark-theme:text-slate-300 leading-relaxed">
          The Workspace Admin Portal is restricted to administrative accounts (<span className="font-mono font-bold text-red-600">role = "ADMIN"</span>). Your account is logged in with role <strong className="uppercase font-bold">{user?.role || 'GUEST'}</strong>.
        </p>
      </div>
    );
  }

  // Active subtab
  const [activeSubtab, setActiveSubtab] = useState<'ANNOUNCEMENTS' | 'KNOWLEDGE_BASE' | 'BRANDING' | 'ANALYTICS'>('ANNOUNCEMENTS');

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCategory, setAnnCategory] = useState<'Academic' | 'Event' | 'Emergency' | 'General'>('Academic');
  const [annIsPinned, setAnnIsPinned] = useState(false);

  // Knowledge doc form
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<'Academics' | 'Logistics' | 'Facilities' | 'Policies' | 'General'>('Academics');
  const [docContent, setDocContent] = useState('');

  // Branding form
  const [accentColorInput, setAccentColorInput] = useState(currentInstitution.accentColor);
  const [portalUrlInput, setPortalUrlInput] = useState(currentInstitution.officialPortalUrl);

  const accentPresets = ['#8C1515', '#A31F34', '#003262', '#1E3A8A', '#0D9488', '#7C3AED', '#C026D3'];

  const [successBanner, setSuccessBanner] = useState('');

  const triggerNotification = (msg: string) => {
    setSuccessBanner(msg);
    setTimeout(() => setSuccessBanner(''), 4000);
  };

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) return;

    addAnnouncement({
      title: annTitle,
      content: annContent,
      authorName: user?.name || 'Office of the Registrar',
      authorRole: user?.role || 'ADMIN',
      category: annCategory,
      isPinned: annIsPinned
    });

    setAnnTitle('');
    setAnnContent('');
    triggerNotification('Announcement published to all workspace students & faculty!');
  };

  const handleAddKnowledgeDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle || !docContent) return;

    addKnowledgeDoc({
      title: docTitle,
      category: docCategory,
      content: docContent
    });

    setDocTitle('');
    setDocContent('');
    triggerNotification('Document added to RAG knowledge base for AI Assistant grounding!');
  };

  const handleSaveBranding = (e: React.FormEvent) => {
    e.preventDefault();
    updateInstitutionBranding(accentColorInput, currentInstitution.name, portalUrlInput);
    triggerNotification('Workspace branding updated!');
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rb-editorial-card p-6 rounded-2xl">
        <div>
          <div className="flex items-center space-x-2">
            <Settings className="w-5 h-5 text-amber-400" />
            <h1 className="text-xl font-extrabold text-white">
              Admin Portal ({currentInstitution.shortName})
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Manage bulletins, AI Knowledge Base docs, and workspace branding.
          </p>
        </div>
      </div>

      {/* Success Notification Banner */}
      {successBanner && (
        <div className="p-4 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-2xl text-xs font-bold flex items-center justify-between shadow-xs animate-in fade-in">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>{successBanner}</span>
          </div>
          <button onClick={() => setSuccessBanner('')} className="text-emerald-700 font-bold hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Admin Subtabs */}
      <div className="flex items-center space-x-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs overflow-x-auto no-scrollbar">
        {[
          { id: 'ANNOUNCEMENTS', label: 'Post Announcements', icon: Megaphone },
          { id: 'KNOWLEDGE_BASE', label: 'AI Knowledge Base', icon: BookOpen },
          { id: 'BRANDING', label: 'Workspace Branding', icon: Palette },
          { id: 'ANALYTICS', label: 'Usage Analytics', icon: BarChart3 }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeSubtab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubtab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Subtab 1: Announcements */}
      {activeSubtab === 'ANNOUNCEMENTS' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Form */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Create New Campus Announcement
            </h2>

            <form onSubmit={handleCreateAnnouncement} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Notice Title</label>
                <input
                  type="text"
                  placeholder="e.g. Midterm Examination Room Allocations"
                  value={annTitle}
                  onChange={e => setAnnTitle(e.target.value)}
                  required
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={annCategory}
                    onChange={e => setAnnCategory(e.target.value as any)}
                    className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900 bg-white"
                  >
                    <option value="Academic">Academic</option>
                    <option value="Event">Event</option>
                    <option value="Emergency">Emergency</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center space-x-2 cursor-pointer font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={annIsPinned}
                      onChange={e => setAnnIsPinned(e.target.checked)}
                      className="w-4 h-4 text-amber-500 rounded"
                    />
                    <span>Pin to top of Dashboard</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Announcement Body</label>
                <textarea
                  placeholder="Provide detailed information for students and faculty..."
                  value={annContent}
                  onChange={e => setAnnContent(e.target.value)}
                  rows={4}
                  required
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-xs transition-colors"
              >
                Publish Announcement
              </button>
            </form>
          </div>

          {/* Active List */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Current Active Announcements ({announcements.length})
            </h2>

            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {announcements.map(ann => (
                <div key={ann.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  <div className="flex items-center justify-between font-bold text-slate-900">
                    <span>{ann.title}</span>
                    <span className="text-[10px] bg-slate-200 px-2 py-0.5 rounded">{ann.category}</span>
                  </div>
                  <p className="text-slate-600 mt-1 line-clamp-2">{ann.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: Knowledge Base */}
      {activeSubtab === 'KNOWLEDGE_BASE' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Upload / Add Document to AI Grounding Store
            </h2>

            <form onSubmit={handleAddKnowledgeDoc} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Document Title</label>
                <input
                  type="text"
                  placeholder="e.g. Green Library Late Hours & Wi-Fi Policy"
                  value={docTitle}
                  onChange={e => setDocTitle(e.target.value)}
                  required
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={docCategory}
                  onChange={e => setDocCategory(e.target.value as any)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900 bg-white"
                >
                  <option value="Academics">Academics</option>
                  <option value="Logistics">Logistics</option>
                  <option value="Facilities">Facilities</option>
                  <option value="Policies">Policies</option>
                  <option value="General">General</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Document Text Content</label>
                <textarea
                  placeholder="Paste rules, hours, guidelines, or contacts for the AI Chatbot to reference when answering student queries..."
                  value={docContent}
                  onChange={e => setDocContent(e.target.value)}
                  rows={5}
                  required
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-xs transition-colors"
              >
                Add Document to Knowledge Base
              </button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Loaded Knowledge Base Docs ({currentInstitution.knowledgeBaseDocs.length})
            </h2>

            <div className="space-y-3">
              {currentInstitution.knowledgeBaseDocs.map(doc => (
                <div key={doc.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                  <div className="font-bold text-slate-900 flex items-center justify-between">
                    <span>{doc.title}</span>
                    <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded">
                      {doc.category}
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed text-[11px]">{doc.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Subtab 3: Branding */}
      {activeSubtab === 'BRANDING' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs max-w-xl space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Customize Institution Accent Color & Web Portal Link
          </h2>

          <form onSubmit={handleSaveBranding} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Workspace Primary Accent Color
              </label>
              <div className="flex items-center space-x-2 mb-2">
                <input
                  type="color"
                  value={accentColorInput}
                  onChange={e => setAccentColorInput(e.target.value)}
                  className="w-10 h-10 rounded-lg cursor-pointer border border-slate-200"
                />
                <input
                  type="text"
                  value={accentColorInput}
                  onChange={e => setAccentColorInput(e.target.value)}
                  className="p-2 border border-slate-200 rounded-xl text-slate-900 font-mono"
                />
              </div>

              {/* Color Presets */}
              <div className="flex items-center space-x-2">
                {accentPresets.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setAccentColorInput(color)}
                    style={{ backgroundColor: color }}
                    className="w-7 h-7 rounded-full border-2 border-white ring-1 ring-slate-300 transition-transform hover:scale-110"
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Official College Web Portal URL
              </label>
              <input
                type="url"
                value={portalUrlInput}
                onChange={e => setPortalUrlInput(e.target.value)}
                required
                className="w-full p-2.5 border border-slate-200 rounded-xl text-slate-900 font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-xs transition-colors"
            >
              Save Workspace Settings
            </button>
          </form>
        </div>
      )}

      {/* Subtab 4: Analytics */}
      {activeSubtab === 'ANALYTICS' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="text-xs font-bold text-slate-400 uppercase">Active Students</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2 font-mono">1,420</div>
            <div className="text-[11px] text-emerald-600 mt-1">Verified @{currentInstitution.domain}</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="text-xs font-bold text-slate-400 uppercase">Lost Items Logged</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2 font-mono">{lostItems.length}</div>
            <div className="text-[11px] text-slate-500 mt-1">
              {lostItems.filter(l => l.status === 'RESOLVED').length} Resolved
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="text-xs font-bold text-slate-400 uppercase">Peer Loans Available</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2 font-mono">{borrowItems.length}</div>
            <div className="text-[11px] text-purple-600 mt-1">Textbooks & Calculators</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="text-xs font-bold text-slate-400 uppercase">AI Queries Answered</div>
            <div className="text-2xl font-extrabold text-amber-600 mt-2 font-mono">3,890</div>
            <div className="text-[11px] text-slate-500 mt-1">RAG Grounded Responses</div>
          </div>
        </div>
      )}

    </div>
  );
};
