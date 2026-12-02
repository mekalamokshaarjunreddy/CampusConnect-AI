import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import L from 'leaflet';
import { 
  MapPin, 
  Navigation, 
  Compass, 
  Building, 
  Clock, 
  Search, 
  Crosshair, 
  Layers, 
  ChevronRight, 
  Footprints, 
  Bot, 
  Check, 
  AlertCircle,
  ExternalLink,
  Info,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { SpotlightCard } from './reactbits';

interface CampusLandmark {
  id: string;
  name: string;
  category: 'Academic' | 'Library' | 'Dining' | 'Sports' | 'Facilities' | 'Gate';
  lat: number;
  lng: number;
  description: string;
  code: string;
}

const VISHNU_VITB_LANDMARKS: CampusLandmark[] = [
  { id: 'gate', name: 'VITB Main Entrance Gate', category: 'Gate', lat: 16.5532, lng: 81.5215, description: 'Primary security checkpoint and entry arch for Vishnu Institute of Technology.', code: 'GATE' },
  { id: 'lib', name: 'Central Library & Learning Center', category: 'Library', lat: 16.5542, lng: 81.5222, description: 'Multi-story air-conditioned library with digital databases and silent study halls.', code: 'LIB' },
  { id: 'block1', name: 'Academic Block 1 (CSE & IT)', category: 'Academic', lat: 16.5548, lng: 81.5228, description: 'Departments of Computer Science & Engineering and Information Technology.', code: 'AB-1' },
  { id: 'block2', name: 'Academic Block 2 (AI & DS / AI & ML)', category: 'Academic', lat: 16.5552, lng: 81.5225, description: 'Advanced computing labs for Artificial Intelligence, Machine Learning & Data Science.', code: 'AB-2' },
  { id: 'canteen', name: 'Vishnu Mega Canteen & Food Court', category: 'Dining', lat: 16.5538, lng: 81.5233, description: 'Multi-cuisine food court, juice bars, and student hangout area.', code: 'CAN' },
  { id: 'sports', name: 'Vishnu Sports Stadium & Ground', category: 'Sports', lat: 16.5560, lng: 81.5218, description: 'Cricket ground, football field, synthetic basketball courts, and indoor stadium.', code: 'SPT' },
  { id: 'hostel', name: 'Sri Vishnu Girls & Boys Hostels', category: 'Facilities', lat: 16.5568, lng: 81.5238, description: 'On-campus residential hostel blocks with mess and recreation facilities.', code: 'HST' },
  { id: 'parking', name: 'Main Student & Faculty Parking', category: 'Facilities', lat: 16.5535, lng: 81.5220, description: 'Two-wheeler and four-wheeler designated parking zone near entrance.', code: 'PRK' },
  { id: 'busstop', name: 'VITB College Bus Terminal', category: 'Facilities', lat: 16.5530, lng: 81.5212, description: 'Pickup and drop terminal for college fleet buses connecting Bhimavaram and nearby towns.', code: 'BUS' }
];

interface CampusMapProps {
  onAskAi?: (prompt: string) => void;
}

export const CampusMap: React.FC<CampusMapProps> = ({ onAskAi }) => {
  const { currentInstitution } = useAuth();

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const accuracyCircleRef = useRef<L.Circle | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedLandmark, setSelectedLandmark] = useState<CampusLandmark | null>(null);
  
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [accuracyMeters, setAccuracyMeters] = useState<number | null>(null);
  const [locationStatus, setLocationStatus] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [isFollowingUser, setIsFollowingUser] = useState<boolean>(true);
  
  // Navigation & Directions state
  const [routeInfo, setRouteInfo] = useState<{ distance: string; duration: string; steps: string[] } | null>(null);
  const [isNavigating, setIsNavigating] = useState<boolean>(false);
  const [isDirectionsCollapsed, setIsDirectionsCollapsed] = useState<boolean>(false);

  // GPS Disclaimer state
  const [showGpsDisclaimer, setShowGpsDisclaimer] = useState<boolean>(() => {
    return !localStorage.getItem('cc_gps_disclaimer_dismissed');
  });
  const [showDisclaimerModal, setShowDisclaimerModal] = useState<boolean>(false);

  const categories = ['ALL', 'Academic', 'Library', 'Dining', 'Sports', 'Facilities', 'Gate'];

  const filteredLandmarks = VISHNU_VITB_LANDMARKS.filter(l => {
    if (selectedCategory !== 'ALL' && l.category !== selectedCategory) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return l.name.toLowerCase().includes(q) || l.code.toLowerCase().includes(q) || l.description.toLowerCase().includes(q);
    }
    return true;
  });

  // Initialize Leaflet Map automatically
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const vitbCenter: [number, number] = [16.5545, 81.5223];

    const map = L.map(mapContainerRef.current, {
      center: vitbCenter,
      zoom: 17,
      zoomControl: true
    });

    // Dark-mode CartoDB Dark Matter basemap matching Obsidian Editorial theme
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
      attribution: '&copy; OpenStreetMap &copy; CARTO'
    }).addTo(map);

    mapInstanceRef.current = map;

    // Render Landmark Markers
    renderMarkers(map);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Geolocation watchPosition for live tracking & accuracy circle
  useEffect(() => {
    if ('geolocation' in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        position => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const accuracy = Math.round(position.coords.accuracy || 10);
          
          setUserLocation({ lat, lng });
          setAccuracyMeters(accuracy);
          setLocationStatus('granted');

          if (mapInstanceRef.current) {
            // Update or create user marker
            if (!userMarkerRef.current) {
              const userIcon = L.divIcon({
                className: 'custom-user-dot',
                html: '<div style="background-color: #3B82F6; width: 16px; height: 16px; border: 3px solid white; border-radius: 50%; box-shadow: 0 0 10px rgba(59, 130, 246, 0.8);"></div>',
                iconSize: [16, 16],
                iconAnchor: [8, 8]
              });
              userMarkerRef.current = L.marker([lat, lng], { icon: userIcon }).addTo(mapInstanceRef.current);
              userMarkerRef.current.bindPopup('<b>You Are Here</b><br/>Live GPS Position');
            } else {
              userMarkerRef.current.setLatLng([lat, lng]);
            }

            // Update or create accuracy circle (standard navigation uncertainty visualization)
            if (!accuracyCircleRef.current) {
              accuracyCircleRef.current = L.circle([lat, lng], {
                radius: accuracy,
                color: '#3B82F6',
                fillColor: '#3B82F6',
                fillOpacity: 0.15,
                weight: 1,
                dashArray: '4, 4'
              }).addTo(mapInstanceRef.current);
            } else {
              accuracyCircleRef.current.setLatLng([lat, lng]);
              accuracyCircleRef.current.setRadius(accuracy);
            }

            if (isFollowingUser) {
              mapInstanceRef.current.setView([lat, lng], 18);
            }
          }
        },
        error => {
          console.warn('Geolocation warning:', error.message);
          setLocationStatus('denied');
        },
        { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
      );

      return () => {
        navigator.geolocation.clearWatch(watchId);
      };
    } else {
      setLocationStatus('denied');
    }
  }, [isFollowingUser]);

  const renderMarkers = (map: L.Map) => {
    // Clear existing markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    VISHNU_VITB_LANDMARKS.forEach(landmark => {
      let badgeColor = '#1E3A8A';
      if (landmark.category === 'Library') badgeColor = '#0D9488';
      if (landmark.category === 'Dining') badgeColor = '#D97706';
      if (landmark.category === 'Sports') badgeColor = '#16A34A';
      if (landmark.category === 'Gate') badgeColor = '#DC2626';

      const pinIcon = L.divIcon({
        className: 'custom-landmark-pin',
        html: `<div style="background-color: ${badgeColor}; color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 11px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3); border: 2px solid white;">${landmark.code}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const marker = L.marker([landmark.lat, landmark.lng], { icon: pinIcon }).addTo(map);

      marker.bindPopup(`
        <div style="font-family: inherit; padding: 4px; max-width: 220px;">
          <span style="font-size: 10px; font-weight: bold; background: rgba(59,130,246,0.2); color: #93C5FD; padding: 2px 6px; border-radius: 4px; border: 1px solid rgba(59,130,246,0.35);">${landmark.code}</span>
          <h4 style="font-size: 13px; font-weight: 800; color: #F8FAFC; margin: 6px 0 4px 0;">${landmark.name}</h4>
          <p style="font-size: 11px; color: #CBD5E1; line-height: 1.4; margin-bottom: 8px;">${landmark.description}</p>
          <button id="popup-dir-${landmark.id}" style="width: 100%; background: #2563EB; color: white; font-weight: bold; font-size: 11px; padding: 6px 10px; border-radius: 8px; border: none; cursor: pointer;">Get Walking Directions</button>
        </div>
      `);

      marker.on('popupopen', () => {
        setSelectedLandmark(landmark);
        setIsFollowingUser(false);
        const btn = document.getElementById(`popup-dir-${landmark.id}`);
        if (btn) {
          btn.onclick = () => handleGetDirections(landmark);
        }
      });

      markersRef.current.push(marker);
    });
  };

  const handleGetDirections = async (landmark: CampusLandmark) => {
    setSelectedLandmark(landmark);
    setIsNavigating(true);
    setIsFollowingUser(true); // Auto-follow during active navigation

    if (!mapInstanceRef.current) return;

    const startLat = userLocation ? userLocation.lat : 16.5532;
    const startLng = userLocation ? userLocation.lng : 81.5215; // Main Gate fallback
    const destLat = landmark.lat;
    const destLng = landmark.lng;

    // Clear previous route polyline
    if (routePolylineRef.current) {
      routePolylineRef.current.remove();
      routePolylineRef.current = null;
    }

    try {
      // Fetch real walking route from OSRM public API
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/foot/${startLng},${startLat};${destLng},${destLat}?overview=full&geometries=geojson&steps=true`
      );
      const data = await response.json();

      if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        // OSRM coordinates are [lng, lat], Leaflet polyline expects [lat, lng]
        const coordinates = route.geometry.coordinates.map((coord: [number, number]) => [coord[1], coord[0]]);

        const polyline = L.polyline(coordinates, {
          color: '#60A5FA',
          weight: 5,
          opacity: 0.92,
          dashArray: '8, 8'
        }).addTo(mapInstanceRef.current);

        routePolylineRef.current = polyline;
        mapInstanceRef.current.fitBounds(polyline.getBounds(), { padding: [50, 50] });

        const distMeters = Math.round(route.distance);
        const walkMins = Math.max(1, Math.round(route.duration / 60));

        // Parse turn-by-turn steps from OSRM steps
        const osrmSteps: string[] = [];
        if (route.legs && route.legs[0] && route.legs[0].steps) {
          route.legs[0].steps.forEach((step: any, index: number) => {
            const manType = step.maneuver?.type || 'continue';
            const streetName = step.name ? ` onto ${step.name}` : '';
            const instruction = `Step ${index + 1}: ${manType}${streetName}`;
            const stepDist = step.distance > 0 ? ` (~${Math.round(step.distance)}m)` : '';
            osrmSteps.push(`${instruction}${stepDist}`);
          });
        }

        if (osrmSteps.length === 0) {
          osrmSteps.push(`Proceed along campus walkways to ${landmark.name}`);
        }

        setRouteInfo({
          distance: distMeters >= 1000 ? `${(distMeters / 1000).toFixed(1)}km` : `${distMeters}m`,
          duration: `${walkMins} mins walk`,
          steps: osrmSteps
        });
        return;
      }
    } catch (err) {
      console.warn('OSRM routing failed, falling back to direct campus path calculation:', err);
    }

    // Fallback if OSRM is unreachable
    const polyline = L.polyline([
      [startLat, startLng],
      [destLat, destLng]
    ], {
      color: '#60A5FA',
      weight: 5,
      opacity: 0.92,
      dashArray: '8, 8'
    }).addTo(mapInstanceRef.current);

    routePolylineRef.current = polyline;
    mapInstanceRef.current.fitBounds(polyline.getBounds(), { padding: [50, 50] });

    const fromLatLng = L.latLng(startLat, startLng);
    const toLatLng = L.latLng(destLat, destLng);
    const distMeters = Math.round(fromLatLng.distanceTo(toLatLng));
    const walkMins = Math.max(2, Math.round(distMeters / 75));

    const steps = [
      `Head straight from your current position toward campus pathways`,
      `Continue along the paved walkway past central courtyard zones (~${Math.round(distMeters * 0.6)}m)`,
      `Arrive at ${landmark.name} (${landmark.code})`
    ];

    setRouteInfo({
      distance: `${distMeters}m`,
      duration: `${walkMins} mins walk`,
      steps
    });
  };

  const handleClearRoute = () => {
    setIsNavigating(false);
    setRouteInfo(null);
    if (routePolylineRef.current) {
      routePolylineRef.current.remove();
      routePolylineRef.current = null;
    }
  };

  const dismissDisclaimer = () => {
    setShowGpsDisclaimer(false);
    localStorage.setItem('cc_gps_disclaimer_dismissed', 'true');
  };

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Header Banner */}
      <SpotlightCard
        spotlightColor="rgba(59, 130, 246, 0.16)"
        borderGlowColor="rgba(253, 230, 138, 0.25)"
        className="p-6 sm:p-7 rounded-2xl border border-white/[0.1] text-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.75)]"
        style={{
          background: 'linear-gradient(135deg, rgba(23, 37, 84, 0.85) 0%, rgba(12, 18, 30, 0.96) 65%, rgba(15, 23, 42, 0.94) 100%)'
        }}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Campus Map · {currentInstitution?.shortName || 'VITB'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Interactive dark-mode campus map with GPS live location tracking and turn-by-turn walking directions.
            </p>
          </div>

          {onAskAi && (
            <button
              onClick={() => onAskAi("Where is Central Library located on campus and what are its working hours?")}
              className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-2 shadow-md transition-all shrink-0 cursor-pointer"
            >
              <Bot className="w-4 h-4 text-slate-950" />
              <span>Ask AI Guide</span>
            </button>
          )}
        </div>
      </SpotlightCard>

      {/* GPS Disclaimer First-Time Banner */}
      {showGpsDisclaimer && (
        <div className="p-4 bg-blue-50 border border-blue-200 text-blue-900 rounded-2xl flex items-start justify-between gap-4 shadow-sm animate-slideDown">
          <div className="flex items-start space-x-3">
            <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-blue-950">GPS Location & Accuracy Note</h4>
              <p className="text-xs text-blue-900 leading-relaxed">
                Your live location uses your device's GPS and may be off by a few meters, especially indoors or near tall buildings. Use it as a general guide rather than an exact position.
              </p>
            </div>
          </div>
          <button
            onClick={dismissDisclaimer}
            className="text-blue-500 hover:text-blue-900 font-bold text-xs p-1 shrink-0"
            title="Dismiss notice"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* GPS Disclaimer Modal if opened via (i) icon */}
      {showDisclaimerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2 text-blue-600">
                <Info className="w-5 h-5" />
                <h3 className="text-sm font-bold text-slate-900">GPS Accuracy Guidelines</h3>
              </div>
              <button
                onClick={() => setShowDisclaimerModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Mobile and browser GPS sensors calculate your position by communicating with satellites and nearby Wi-Fi networks. Accuracy typically ranges between 3 to 15 meters outdoors, but can drift indoors or between shaded college blocks.
            </p>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-700 font-semibold flex items-center justify-between">
              <span>Current Estimated Accuracy:</span>
              <span className="font-mono text-blue-600 font-bold">
                {accuracyMeters ? `± ${accuracyMeters} meters` : 'Acquiring GPS signal...'}
              </span>
            </div>
            <button
              onClick={() => setShowDisclaimerModal(false)}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-colors shadow-sm"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Main Map & Directory Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Interactive Map Container (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Category Filter Pills & Search */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search campus buildings..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Map Viewport */}
          <div className="relative w-full h-[520px] rounded-3xl border border-slate-200 overflow-hidden shadow-md bg-slate-100">
            <div ref={mapContainerRef} className="w-full h-full z-0" />

            {/* Floating Recenter & GPS Info Buttons */}
            <div className="absolute top-4 right-4 flex flex-col space-y-2 z-[400]">
              <button
                onClick={() => {
                  setIsFollowingUser(true);
                  if (userLocation && mapInstanceRef.current) {
                    mapInstanceRef.current.setView([userLocation.lat, userLocation.lng], 18);
                  }
                }}
                className="p-3 bg-white hover:bg-slate-50 text-slate-800 rounded-2xl shadow-lg border border-slate-200 font-bold flex items-center space-x-1.5 transition-transform hover:scale-105"
                title="Recenter on My Live Location"
              >
                <Crosshair className="w-4 h-4 text-blue-600 animate-pulse" />
                <span className="text-xs hidden sm:inline">Recenter</span>
              </button>

              <button
                onClick={() => setShowDisclaimerModal(true)}
                className="p-3 bg-white hover:bg-slate-50 text-slate-700 rounded-2xl shadow-lg border border-slate-200 font-bold flex items-center justify-center transition-transform hover:scale-105"
                title="GPS Accuracy Information"
              >
                <Info className="w-4 h-4 text-blue-500" />
              </button>
            </div>

            {/* Clean Turn-by-Turn Directions Floating Panel */}
            {isNavigating && selectedLandmark && (
              <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-88 bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-800 overflow-hidden z-[400] animate-slideUp">
                {/* Panel Header */}
                <div className="p-4 flex items-center justify-between border-b border-slate-800 bg-slate-950/60">
                  <div className="flex items-center space-x-2">
                    <Footprints className="w-4 h-4 text-amber-400" />
                    <div>
                      <span className="text-[10px] font-bold text-amber-400 block tracking-wider uppercase">Turn-by-Turn Navigation</span>
                      <h4 className="text-xs font-black text-white">{selectedLandmark.name}</h4>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => setIsDirectionsCollapsed(!isDirectionsCollapsed)}
                      className="p-1.5 text-slate-400 hover:text-white rounded-lg"
                      title={isDirectionsCollapsed ? "Expand panel" : "Collapse panel"}
                    >
                      {isDirectionsCollapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={handleClearRoute}
                      className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg font-bold text-xs"
                      title="End Navigation"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* Route Summary & Steps */}
                {!isDirectionsCollapsed && (
                  <div className="p-4 space-y-4">
                    {routeInfo && (
                      <div className="flex items-center justify-between bg-slate-800/80 p-3 rounded-xl border border-slate-700/60">
                        <div className="space-y-0.5">
                          <span className="text-[10px] text-slate-400 font-semibold block">Total Walking Distance</span>
                          <span className="text-sm font-black text-emerald-400">{routeInfo.distance}</span>
                        </div>
                        <div className="space-y-0.5 text-right">
                          <span className="text-[10px] text-slate-400 font-semibold block">Estimated Time</span>
                          <span className="text-sm font-black text-amber-400">{routeInfo.duration}</span>
                        </div>
                      </div>
                    )}

                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-slate-400 block">Plain Text Walking Directions</span>
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                        {routeInfo?.steps.map((step, idx) => (
                          <div key={idx} className="flex items-start space-x-2.5 text-xs text-slate-200 bg-slate-800/40 p-2.5 rounded-xl border border-slate-800">
                            <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span className="leading-relaxed">{step}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 pt-1">
                      <button
                        onClick={() => {
                          setIsFollowingUser(true);
                          if (userLocation && mapInstanceRef.current) {
                            mapInstanceRef.current.setView([userLocation.lat, userLocation.lng], 19);
                          }
                        }}
                        className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs transition-colors shadow-xs"
                      >
                        Start Live Follow
                      </button>
                      <button
                        onClick={handleClearRoute}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition-colors"
                      >
                        End Route
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Landmarks Directory Sidebar (1 Col) */}
        <div className="space-y-4">
          <div className="bg-slate-900 p-5 rounded-3xl border border-slate-700/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Building className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-bold text-white">Campus Landmarks ({filteredLandmarks.length})</h3>
              </div>
            </div>

            <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
              {filteredLandmarks.map(landmark => {
                const isSelected = selectedLandmark?.id === landmark.id;

                return (
                  <div
                    key={landmark.id}
                    onClick={() => {
                      setSelectedLandmark(landmark);
                      setIsFollowingUser(false);
                      if (mapInstanceRef.current) {
                        mapInstanceRef.current.setView([landmark.lat, landmark.lng], 18);
                      }
                    }}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${
                      isSelected
                        ? 'bg-blue-950/80 border-blue-400 shadow-md ring-2 ring-blue-400/30'
                        : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-black px-2.5 py-1 bg-slate-900 text-amber-300 rounded-md border border-slate-700">
                          {landmark.code}
                        </span>
                        <h4 className="text-xs sm:text-sm font-black text-white mt-1.5">{landmark.name}</h4>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-200 border border-blue-500/40 whitespace-nowrap">
                        {landmark.category}
                      </span>
                    </div>

                    <p className="text-xs text-slate-200 font-medium leading-relaxed">
                      {landmark.description}
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-700/60">
                      <span className="text-[10px] font-bold text-slate-400">VITB Campus Zone</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleGetDirections(landmark);
                        }}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[11px] font-bold flex items-center space-x-1 shadow-xs transition-colors"
                      >
                        <Navigation className="w-3 h-3" />
                        <span>Directions</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
