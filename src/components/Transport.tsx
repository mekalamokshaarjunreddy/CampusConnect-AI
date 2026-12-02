import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { VISHNU_BUS_ROUTES, BusRouteData } from '../data/transportData';
import {
  Bus,
  Clock,
  MapPin,
  Search,
  Phone,
  User,
  Navigation,
  Bot,
  Sun,
  Moon,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Filter
} from 'lucide-react';
import { SpotlightCard } from './reactbits';

interface TransportProps {
  onAskAi?: (prompt: string) => void;
}

export const Transport: React.FC<TransportProps> = ({ onAskAi }) => {
  const { currentInstitution } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);

  // Filter routes based on routeName, busNumber, or stopName
  const filteredRoutes = VISHNU_BUS_ROUTES.filter(route => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    const matchName = route.routeName.toLowerCase().includes(query);
    const matchBusNo = route.busNumber.toLowerCase().includes(query);
    const matchStop = route.stops.some(s => s.stopName.toLowerCase().includes(query));

    return matchName || matchBusNo || matchStop;
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <SpotlightCard
        spotlightColor="rgba(16, 185, 129, 0.14)"
        borderGlowColor="rgba(253, 230, 138, 0.25)"
        className="p-6 sm:p-7 rounded-2xl border border-white/[0.1] text-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.75)]"
        style={{
          background: 'linear-gradient(135deg, rgba(23, 37, 84, 0.85) 0%, rgba(12, 18, 30, 0.96) 65%, rgba(15, 23, 42, 0.94) 100%)'
        }}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Bus Routes &amp; Timings
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Daily shuttle bus schedules serving students and faculty across Bhimavaram, Undi, Palakollu, Tanuku, and Narasapuram.
            </p>
          </div>

          {onAskAi && (
            <button
              onClick={() => onAskAi("Which VITB bus route stops at Kovvada Junction or Undi, and what time does it depart?")}
              className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-2 shadow-md transition-all shrink-0 cursor-pointer"
            >
              <Bot className="w-4 h-4 text-slate-900" />
              <span>Ask Transit AI Advisor</span>
            </button>
          )}
        </div>
      </SpotlightCard>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by route, bus no (VITB-01), or stop..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-none bg-slate-50"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center space-x-2 text-xs text-slate-500 font-semibold w-full sm:w-auto justify-end">
          <Filter className="w-4 h-4 text-slate-400" />
          <span>Showing <strong>{filteredRoutes.length}</strong> of {VISHNU_BUS_ROUTES.length} Routes</span>
        </div>
      </div>

      {/* No Results Fallback */}
      {filteredRoutes.length === 0 && (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
          <Bus className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No matching bus routes found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try searching for a town name like "Bhimavaram", "Undi", "Palakollu", "Tanuku", or "Narasapuram".
          </p>
          <button
            onClick={() => setSearchQuery('')}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-500 transition-colors"
          >
            Reset Search Filter
          </button>
        </div>
      )}

      {/* Bus Route Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredRoutes.map(route => {
          const isSelected = selectedRouteId === route.id;

          return (
            <div
              key={route.id}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-3xl shadow-xs overflow-hidden flex flex-col transition-all hover:shadow-md"
            >
              {/* Card Top Header */}
              <div className="p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-black text-xs px-2.5 py-1 bg-blue-600 text-white rounded-lg">
                      {route.busNumber}
                    </span>
                    <h2 className="text-base font-bold text-white">{route.routeName}</h2>
                  </div>
                  <p className="text-[11px] text-slate-300 flex items-center space-x-2">
                    <span>{route.capacity}</span>
                    <span>•</span>
                    <span className="text-emerald-400 flex items-center space-x-1">
                      <ShieldCheck className="w-3 h-3" />
                      <span>GPS Enabled</span>
                    </span>
                  </p>
                </div>

                <div className="text-right text-xs">
                  <div className="flex items-center space-x-1 text-slate-300 font-medium">
                    <User className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>{route.driverName}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-slate-400 text-[11px] mt-0.5">
                    <Phone className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span>{route.contactNumber}</span>
                  </div>
                </div>
              </div>

              {/* Schedules Overview */}
              <div className="p-5 space-y-5 flex-1">
                
                {/* Morning vs Evening High-Level Banner */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 bg-amber-500/15 border border-amber-500/30 rounded-2xl space-y-1">
                    <div className="flex items-center space-x-1.5 text-amber-300 font-bold text-xs">
                      <Sun className="w-4 h-4 text-amber-400" />
                      <span>Morning Pickup</span>
                    </div>
                    <div className="text-xs text-slate-200">
                      Departs: <strong className="font-bold text-white">{route.morningSchedule.startTime}</strong> ({route.morningSchedule.startLocation})
                    </div>
                    <div className="text-[11px] text-emerald-300 font-bold pt-0.5">
                      Campus Arrival: {route.morningSchedule.campusArrival}
                    </div>
                  </div>

                  <div className="p-3.5 bg-indigo-500/15 border border-indigo-500/30 rounded-2xl space-y-1">
                    <div className="flex items-center space-x-1.5 text-indigo-300 font-bold text-xs">
                      <Moon className="w-4 h-4 text-indigo-400" />
                      <span>Evening Return</span>
                    </div>
                    <div className="text-xs text-slate-200">
                      Departs Campus: <strong className="font-bold text-white">{route.eveningSchedule.campusDeparture}</strong>
                    </div>
                    <div className="text-[11px] text-indigo-300 font-bold pt-0.5">
                      Final Drop: {route.eveningSchedule.finalDropTime}
                    </div>
                  </div>
                </div>

                {/* Detailed Stop Timings Table */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-1">
                      <MapPin className="w-3.5 h-3.5 text-blue-400" />
                      <span>Bus Stop Sequence & Timings</span>
                    </h3>
                    <span className="text-[11px] text-slate-400 font-medium">Reverse order for evening</span>
                  </div>

                  <div className="border border-slate-700/70 rounded-2xl overflow-hidden divide-y divide-slate-800 bg-slate-900/80">
                    {route.stops.map((stop, idx) => {
                      const isCampus = stop.stopName.includes('VITB Campus');

                      return (
                        <div 
                          key={idx}
                          className={`p-3.5 flex items-center justify-between text-xs transition-colors ${
                            isCampus ? 'bg-blue-900/40 font-bold border-l-4 border-blue-400' : 'hover:bg-slate-800/60 bg-slate-900/40'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5">
                            <span className={`w-5 h-5 rounded-full font-bold text-[10px] flex items-center justify-center shrink-0 shadow-xs ${
                              isCampus ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-200 border border-slate-700'
                            }`}>
                              {idx + 1}
                            </span>
                            <span className={`font-bold ${isCampus ? 'text-blue-200' : 'text-slate-100'}`}>
                              {stop.stopName}
                            </span>
                          </div>

                          <div className="flex items-center space-x-4 text-right">
                            <div>
                              <span className="text-[10px] text-amber-300 block font-bold">Morning</span>
                              <span className="font-bold text-white">{stop.morningPickup}</span>
                            </div>
                            <div className="w-px h-6 bg-slate-700/60" />
                            <div>
                              <span className="text-[10px] text-indigo-300 block font-bold">Evening</span>
                              <span className="font-bold text-white">{stop.eveningDrop}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* Card Footer Policy / Info */}
              <div className="p-3 bg-slate-50 border-t border-slate-100 px-5 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                <span className="flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Pass valid for 2026-2027 Academic Year</span>
                </span>
                <span className="font-mono text-slate-400">VITB Transport Desk</span>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
