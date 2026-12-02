import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Bot,
  Send,
  Sparkles,
  User,
  RefreshCw,
  Copy,
  Check,
  Calendar,
  Search,
  Package,
  Bus,
  MapPin,
  HelpCircle,
  Zap,
  MessageSquare,
  ArrowRight,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';
import { ChatMessage, ExecutedAction } from '../types';

interface AiChatbotProps {
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
  onNavigate?: (tab: 'dashboard' | 'timetable' | 'lostfound' | 'transport' | 'borrowlend' | 'campusmap' | 'aichatbot' | 'admin') => void;
}

const renderFormattedText = (text: string) => {
  if (!text) return null;

  const lines = text.split('\n');

  return lines.map((line, lineIdx) => {
    // Replace leading '* ' bullet with '• ' for clean bullet lists
    const lineFormatted = line.replace(/^\*\s+/, '• ');
    
    // Split by **...** pattern
    const parts = lineFormatted.split(/(\*\*.*?\*\*)/g);

    const formattedLine = parts.map((part, partIdx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        const content = part.slice(2, -2);
        return (
          <strong key={partIdx} className="font-bold text-slate-900 dark:text-amber-300">
            {content}
          </strong>
        );
      }
      // Remove any remaining stray asterisks
      const cleaned = part.replace(/\*\*/g, '').replace(/\*/g, '');
      return <span key={partIdx}>{cleaned}</span>;
    });

    return (
      <React.Fragment key={lineIdx}>
        {lineIdx > 0 && <br />}
        {formattedLine}
      </React.Fragment>
    );
  });
};

export const AiChatbot: React.FC<AiChatbotProps> = ({ initialPrompt, onClearInitialPrompt, onNavigate }) => {
  const {
    user,
    currentInstitution,
    timetable,
    lostItems,
    borrowItems,
    shuttleRoutes,
    buildings,
    announcements,
    addTimetableSlot,
    toggleClassCancellation,
    addLostItem,
    addBorrowItem,
    addAnnouncement
  } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'bot',
      text: `👋 Hi ${user?.name?.split(' ')[0] || 'there'}! I am CampusConnect AI for **${currentInstitution.name}**.\n\nI can perform real campus tasks directly through chat:\n• **Edit/Add Timetable**: *"Add AI Lab on Wednesday at 2 PM in Room 302"*\n• **Cancel Class**: *"Cancel CS-301 Data Structures class for today"*\n• **Post Lost & Found**: *"I lost my blue water bottle at Central Library"*\n• **Peer Borrow Gear**: *"Post my scientific calculator for borrow"*`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sources: [`Live ${currentInstitution.shortName} OS Registry`]
    }
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'ALL' | 'TIMETABLE' | 'LOST' | 'GEAR' | 'TRANSIT' | 'MAP'>('ALL');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const categoryPrompts = {
    ALL: [
      `Add AI Lab on Wednesday at 2 PM in Room 302`,
      `I lost my blue water bottle at Central Library`,
      `Cancel CS-301 Data Structures class for today`,
      `Post my FX-991EX calculator for peer borrow`,
      `When does the next shuttle leave?`
    ],
    TIMETABLE: [
      `Add AI Lab on Wednesday at 2 PM in Room 302`,
      `Cancel CS-301 Data Structures class for today`,
      `Are any of my classes cancelled today?`,
      `Where is CS-301 held and who is instructor?`
    ],
    LOST: [
      `I lost my blue water bottle at Central Library`,
      `Found black Dell laptop charger near main canteen`,
      `Check lost items reported near Library`,
      `How do I claim a lost property item?`
    ],
    GEAR: [
      `Post my FX-991EX calculator for peer borrow`,
      `Is there a laptop charger available to borrow?`,
      `What peer gear is available right now?`
    ],
    TRANSIT: [
      `When is the next shuttle departure time?`,
      `Which shuttle route goes to Science Quad?`,
      `Is shuttle Service Line A running smoothly?`
    ],
    MAP: [
      `Green Library opening hours & quiet study floors`,
      `Which buildings have student dining options?`,
      `Find accessibility & elevator locations`
    ]
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Handle initialPrompt trigger from other tabs
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      handleSendMessage(initialPrompt);
      if (onClearInitialPrompt) onClearInitialPrompt();
    }
  }, [initialPrompt]);

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const executeActionOnState = (act: ExecutedAction) => {
    try {
      if (act.type === 'ADD_TIMETABLE' && act.data) {
        addTimetableSlot({
          courseCode: act.data.courseCode || 'CS-302',
          courseName: act.data.courseName || 'Interactive Session',
          instructorName: act.data.instructorName || user?.name || 'Faculty In-Charge',
          dayOfWeek: act.data.dayOfWeek || 'Wednesday',
          startTime: act.data.startTime || '14:00',
          endTime: act.data.endTime || '15:30',
          room: act.data.room || 'Room 302',
          building: act.data.building || 'Academic Block',
          department: act.data.department || user?.department || 'Computer Science'
        });
      } else if (act.type === 'CANCEL_CLASS' && act.data) {
        const query = (act.data.courseCodeOrName || 'CS-301').toLowerCase();
        const match = timetable.find(t => 
          t.courseCode.toLowerCase().includes(query) || 
          t.courseName.toLowerCase().includes(query)
        ) || timetable[0];
        
        if (match) {
          toggleClassCancellation(match.id, act.data.cancellationNotice || 'Cancelled via AI Chatbot command');
        }
      } else if (act.type === 'POST_LOST_ITEM' && act.data) {
        addLostItem({
          type: act.data.type || 'LOST',
          title: act.data.title || 'Reported Campus Item',
          category: act.data.category || 'Other',
          description: act.data.description || 'Reported via CampusConnect AI Chatbot',
          location: act.data.location || 'Central Campus',
          dateTime: new Date().toISOString().split('T')[0],
          reporterId: user?.id || 'usr-anon',
          reporterName: user?.name || 'Verified Student',
          reporterEmail: user?.email || 'student@university.edu',
          contactPhone: act.data.contactPhone || undefined
        });
      } else if (act.type === 'POST_GEAR_ITEM' && act.data) {
        addBorrowItem({
          type: act.data.type || 'OFFER',
          title: act.data.title || 'Peer Equipment',
          category: act.data.category || 'Electronics',
          description: act.data.description || 'Listed via CampusConnect AI Chatbot',
          duration: act.data.duration || '3 days',
          condition: act.data.condition || 'Good',
          ownerId: user?.id || 'usr-anon',
          ownerName: user?.name || 'Verified Student',
          ownerDepartment: user?.department || 'General Academics'
        });
      } else if (act.type === 'POST_ANNOUNCEMENT' && act.data) {
        addAnnouncement({
          title: act.data.title || 'Official Announcement',
          content: act.data.content || 'Published via AI Chatbot',
          authorName: user?.name || 'Official Staff',
          authorRole: user?.role || 'FACULTY',
          category: act.data.category || 'General'
        });
      }
    } catch (e) {
      console.error("Action execution error:", e);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputPrompt;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          institutionName: currentInstitution.name,
          knowledgeBaseDocs: currentInstitution.knowledgeBaseDocs,
          userRole: user?.role || 'STUDENT',
          userName: user?.name || 'Student',
          fullAppContext: {
            timetable,
            lostItems,
            borrowItems,
            shuttleRoutes,
            buildings,
            announcements
          }
        })
      });

      const data = await response.json();

      // Execute actions returned by server
      if (Array.isArray(data.actions) && data.actions.length > 0) {
        data.actions.forEach((act: ExecutedAction) => executeActionOnState(act));
      }

      const botMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'bot',
        text: data.reply || "No answer generated.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sources: data.sources || [`${currentInstitution.shortName} OS Data`],
        executedActions: data.actions
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'bot',
        text: `Temporary network glitch. Check your ${currentInstitution.shortName} portal or retry in a moment.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4 pb-12 max-w-4xl mx-auto">
      
      {/* Sleek Minimal Header */}
      <div className="rb-editorial-card text-white p-5 rounded-2xl flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold tracking-tight text-white">AI Assistant</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Edit timetable, post lost/found items, offer peer gear, or check transit
          </p>
        </div>

        <button
          onClick={() => {
            setMessages([
              {
                id: 'msg-welcome-reset',
                sender: 'bot',
                text: `Session reset. Tell me what campus task to perform or ask about your schedule!`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              }
            ]);
          }}
          className="text-xs text-slate-400 hover:text-white flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Module Option Filter Pills */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-1.5 overflow-x-auto no-scrollbar text-xs font-semibold">
        {[
          { id: 'ALL', label: 'All Modules', icon: Zap },
          { id: 'TIMETABLE', label: 'Timetable', icon: Calendar },
          { id: 'LOST', label: 'Lost & Found', icon: Search },
          { id: 'GEAR', label: 'Gear Exchange', icon: Package },
          { id: 'TRANSIT', label: 'Transportation', icon: Bus },
          { id: 'MAP', label: 'Campus Map', icon: MapPin },
        ].map(cat => {
          const Icon = cat.icon;
          const isActive = activeCategoryFilter === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategoryFilter(cat.id as any)}
              className={`px-3 py-1.5 rounded-xl flex items-center space-x-1.5 shrink-0 transition-all ${
                isActive
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Suggested Fast Actions */}
      <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-0.5">
        <span className="text-[10px] font-bold text-slate-400 uppercase shrink-0">
          Fast Actions:
        </span>
        {categoryPrompts[activeCategoryFilter].map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(prompt)}
            className="px-3 py-1 bg-white border border-slate-200 hover:border-amber-400 hover:bg-amber-50/50 text-slate-700 hover:text-slate-900 rounded-xl text-xs font-medium shrink-0 transition-colors shadow-2xs flex items-center space-x-1"
          >
            <span>{prompt}</span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
          </button>
        ))}
      </div>

      {/* Chat Messages Box */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs min-h-[380px] max-h-[500px] overflow-y-auto space-y-4">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex items-start space-x-2.5 ${
              msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                msg.sender === 'user'
                  ? 'bg-slate-900 text-white'
                  : 'bg-blue-600 text-white'
              }`}
            >
              {msg.sender === 'user' ? (
                <User className="w-3.5 h-3.5" />
              ) : (
                <Bot className="w-3.5 h-3.5" />
              )}
            </div>

            {/* Content Bubble */}
            <div className={`max-w-[85%] space-y-1 ${msg.sender === 'user' ? 'text-right' : ''}`}>
              <div
                className={`p-3.5 rounded-2xl text-xs leading-relaxed inline-block text-left relative group ${
                  msg.sender === 'user'
                    ? 'bg-slate-900 text-white rounded-tr-xs'
                    : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-xs'
                }`}
              >
                <div className="whitespace-pre-wrap">{renderFormattedText(msg.text)}</div>

                {/* Executed Action Badge */}
                {msg.executedActions && msg.executedActions.length > 0 && (
                  <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200/80 rounded-xl space-y-2 text-emerald-950">
                    <div className="flex items-center space-x-1.5 font-extrabold text-xs text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Live Task Executed ({msg.executedActions.length})</span>
                    </div>
                    {msg.executedActions.map((act, idx) => (
                      <div key={idx} className="bg-white p-2.5 rounded-lg border border-emerald-200/60 text-xs shadow-2xs space-y-1">
                        <div className="font-bold text-slate-900 flex items-center justify-between">
                          <span>{act.title}</span>
                          <span className="text-[9px] font-mono bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold uppercase">
                            Updated Live
                          </span>
                        </div>
                        <p className="text-slate-600 text-[11px] leading-snug">{act.details}</p>
                        {act.targetTab && onNavigate && (
                          <button
                            onClick={() => onNavigate(act.targetTab as any)}
                            className="mt-1 inline-flex items-center space-x-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 underline transition-colors"
                          >
                            <span>Open in {act.targetTab === 'timetable' ? 'Timetable Schedule' : act.targetTab === 'lostfound' ? 'Lost & Found' : act.targetTab === 'borrowlend' ? 'Gear Exchange' : 'Dashboard'}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Copy button for bot messages */}
                {msg.sender === 'bot' && (
                  <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-500">
                    {msg.sources && msg.sources.length > 0 ? (
                      <span className="font-semibold text-slate-500 truncate max-w-[200px]">
                        Grounded: {msg.sources.join(', ')}
                      </span>
                    ) : <span />}

                    <button
                      onClick={() => handleCopyMessage(msg.id, msg.text)}
                      className="flex items-center space-x-1 text-slate-400 hover:text-slate-700 font-bold ml-2 shrink-0"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              <div className="text-[10px] text-slate-400 font-mono px-1">
                {msg.timestamp}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="p-3 bg-slate-100 rounded-2xl text-xs text-slate-600 flex items-center space-x-2 border border-slate-200">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-600" />
              <span>Processing conversational action & updating campus OS...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex items-center space-x-2"
      >
        <input
          type="text"
          placeholder={`e.g. "Add AI Lab on Wed at 2 PM", "Lost blue umbrella at library", "Cancel CS-301"...`}
          value={inputPrompt}
          onChange={e => setInputPrompt(e.target.value)}
          disabled={isLoading}
          className="flex-1 p-3.5 bg-white border border-slate-200 rounded-2xl text-xs text-slate-900 shadow-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
        />

        <button
          type="submit"
          disabled={!inputPrompt.trim() || isLoading}
          className="px-4 py-3.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-2xl transition-all shadow-md disabled:opacity-50 flex items-center space-x-1.5 text-xs"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

    </div>
  );
};

