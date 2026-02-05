
import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { 
  Truck, 
  Zap, 
  ShieldCheck, 
  Search,
  Maximize2,
  Navigation,
  Compass,
  MapPin,
  Leaf,
  Clock,
  Route,
  Package,
  Weight,
  AlertCircle,
  ChevronRight,
  Info,
  Loader2,
  Sparkles,
  X,
  Activity,
  Cpu
} from 'lucide-react';
import { MOCK_CARRIERS, MOCK_PARCELS } from '../constants';
import { Vehicle, Carrier, Parcel } from '../types';
import AIExplainer from './AIExplainer';

interface LiveTrackingMapProps {
  userRole: 'Admin' | 'Carrier';
  currentCarrierId?: string;
  fleet: Vehicle[];
}

const LiveTrackingMap: React.FC<LiveTrackingMapProps> = ({ userRole, currentCarrierId, fleet }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [key: string]: L.Marker }>({});
  
  // High-Fidelity Route Layers
  const routeLayerRef = useRef<L.Polyline | null>(null);
  const routeShadowRef = useRef<L.Polyline | null>(null);
  const routeFlowRef = useRef<L.Polyline | null>(null);
  const destinationMarkerRef = useRef<L.Marker | null>(null);
  
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Parcel | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchError, setSearchError] = useState(false);
  const [isRouting, setIsRouting] = useState(false);

  const getCarrierInfo = (carrierId: string): Carrier | undefined => {
    return MOCK_CARRIERS.find(c => c.id === carrierId);
  };

  const isAnonymized = (vehicle: Vehicle) => {
    if (userRole === 'Admin') return false;
    if (vehicle.carrierId === currentCarrierId) return false;
    const carrier = getCarrierInfo(vehicle.carrierId);
    return carrier?.privacySettings.dataProcessingMode !== 'Raw';
  };

  const getEmojiForVehicle = (v: Vehicle, anon: boolean) => {
    if (anon) return '🌐';
    if (v.type === 'EV') return '⚡🚙';
    if (v.type === 'Hybrid') return '♻️🚗';
    return '🚛';
  };

  const getDestination = (v: Vehicle, order: Parcel | null) => {
    if (order && order.destination) return order.destination;
    const parcel = MOCK_PARCELS.find(p => p.carrierId === v.carrierId);
    return parcel?.destination || { lat: 13.0405, lng: 80.2337, address: 'Central Logistic Hub' };
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError(false);
    const q = searchQuery.trim().toLowerCase();
    
    const order = MOCK_PARCELS.find(p => p.id.toLowerCase() === q);
    if (order) {
      const vehicle = vehicles.find(v => v.carrierId === order.carrierId);
      if (vehicle) {
        setSelectedVehicle(vehicle);
        setSelectedOrder(order);
        mapInstanceRef.current?.flyTo([vehicle.currentLocation!.lat, vehicle.currentLocation!.lng], 15);
        return;
      }
    }

    const vehicle = vehicles.find(v => v.name.toLowerCase().includes(q) || v.id.toLowerCase() === q);
    if (vehicle) {
      setSelectedVehicle(vehicle);
      setSelectedOrder(null);
      mapInstanceRef.current?.flyTo([vehicle.currentLocation!.lat, vehicle.currentLocation!.lng], 15);
      return;
    }

    setSearchError(true);
    setTimeout(() => setSearchError(false), 2000);
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [13.0827, 80.2707],
      zoom: 12,
      zoomControl: false,
      attributionControl: false
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 20
    }).addTo(map);

    L.circle([13.0405, 80.2337], {
      color: '#10b981',
      fillColor: '#10b981',
      fillOpacity: 0.1,
      radius: 1200
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Street-Level Advanced Routing Logic with Curved Geometry
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedVehicle) {
      [routeLayerRef, routeShadowRef, routeFlowRef, destinationMarkerRef].forEach(ref => {
        if (ref.current) ref.current.remove();
      });
      return;
    }

    const currentPos = vehicles.find(v => v.id === selectedVehicle.id)?.currentLocation;
    if (!currentPos) return;

    const dest = getDestination(selectedVehicle, selectedOrder);
    
    const updateRoute = async () => {
      setIsRouting(true);
      try {
        // Using overview=full to get high-fidelity curved road coordinates
        const response = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${currentPos.lng},${currentPos.lat};${dest.lng},${dest.lat}?overview=full&geometries=geojson`
        );
        const data = await response.json();

        if (data.routes && data.routes.length > 0 && mapInstanceRef.current) {
          const coordinates = data.routes[0].geometry.coordinates.map((c: any) => [c[1], c[0]]);
          
          [routeLayerRef, routeShadowRef, routeFlowRef, destinationMarkerRef].forEach(ref => {
            if (ref.current) ref.current.remove();
          });

          // 1. NEURAL GLOW LAYER (Visual Breadth)
          routeShadowRef.current = L.polyline(coordinates, {
            color: '#6366f1',
            weight: 18,
            opacity: 0.1,
            lineCap: 'round',
            smoothFactor: 1.5
          }).addTo(mapInstanceRef.current);

          // 2. CORE OPTIMIZED PATH (Vibrant Authority)
          routeLayerRef.current = L.polyline(coordinates, {
            color: '#4f46e5',
            weight: 7,
            opacity: 0.9,
            lineCap: 'round',
            lineJoin: 'round',
            smoothFactor: 1.0
          }).addTo(mapInstanceRef.current);

          // 3. OPTIMIZATION FLOW STREAM (Animated directional data)
          routeFlowRef.current = L.polyline(coordinates, {
            color: '#ffffff',
            weight: 3,
            opacity: 0.6,
            dashArray: '1, 15',
            lineCap: 'round',
            className: 'route-path-flow',
            smoothFactor: 1.0
          }).addTo(mapInstanceRef.current);

          // Advanced pulsing destination marker
          const destIcon = L.divIcon({
            html: `<div class="relative flex items-center justify-center">
                    <div class="absolute w-12 h-12 bg-indigo-500/20 rounded-full animate-ping"></div>
                    <div class="absolute w-8 h-8 bg-indigo-600 rounded-full animate-pulse border-2 border-white"></div>
                    <div class="text-4xl filter drop-shadow-[0_15px_15px_rgba(0,0,0,0.3)] transform -translate-y-4">📍</div>
                   </div>`,
            className: 'dest-icon',
            iconSize: [40, 40],
            iconAnchor: [20, 36]
          });
          destinationMarkerRef.current = L.marker([dest.lat, dest.lng], { icon: destIcon }).addTo(mapInstanceRef.current);
          
          // Auto-zoom to fit the optimized route
          const bounds = L.latLngBounds(coordinates);
          mapInstanceRef.current.fitBounds(bounds, { padding: [100, 100] });
        }
      } catch (e) {
        console.error("Routing error:", e);
      } finally {
        setIsRouting(false);
      }
    };

    updateRoute();

  }, [selectedVehicle, selectedOrder, vehicles]);

  // Sync Vehicles from Fleet Prop
  useEffect(() => {
    const initialVehicles = fleet.map((v, i) => ({
      ...v,
      currentLocation: v.currentLocation || {
        lat: 13.0827 + (i * 0.005) - 0.01,
        lng: 80.2707 + (i * 0.005) - 0.01
      }
    }));
    setVehicles(initialVehicles);

    const interval = setInterval(() => {
      setVehicles(prev => {
        const updated = prev.map(v => {
          const driftLat = (Math.random() - 0.5) * 0.0012;
          const driftLng = (Math.random() - 0.5) * 0.0012;
          return {
            ...v,
            currentLocation: {
              lat: (v.currentLocation?.lat || 13.08) + driftLat,
              lng: (v.currentLocation?.lng || 80.27) + driftLng
            }
          };
        });
        
        if (mapInstanceRef.current) {
          updated.forEach(v => {
            const pos: L.LatLngExpression = [v.currentLocation!.lat, v.currentLocation!.lng];
            const anon = isAnonymized(v);
            const emoji = getEmojiForVehicle(v, anon);
            const pulseClass = anon ? 'marker-pulse' : (v.type === 'EV' ? 'marker-pulse-green' : 'marker-pulse');

            if (!markersRef.current[v.id]) {
              const icon = L.divIcon({
                html: `<div class="flex flex-col items-center">
                        <div class="w-12 h-12 flex items-center justify-center text-2xl bg-white rounded-full shadow-[0_12px_30px_rgba(0,0,0,0.2)] border-2 ${pulseClass} border-white cursor-pointer hover:scale-125 transition-all">
                          ${emoji}
                        </div>
                      </div>`,
                className: 'custom-div-icon',
                iconSize: [48, 48],
                iconAnchor: [24, 24]
              });
              
              const marker = L.marker(pos, { icon }).addTo(mapInstanceRef.current!);
              marker.on('click', () => {
                setSelectedVehicle(v);
                setSelectedOrder(null);
              });
              markersRef.current[v.id] = marker;
            } else {
              markersRef.current[v.id].setLatLng(pos);
            }
          });
          
          Object.keys(markersRef.current).forEach(id => {
            if (!updated.find(v => v.id === id)) {
              markersRef.current[id].remove();
              delete markersRef.current[id];
            }
          });
        }
        return updated;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [fleet, userRole]);

  return (
    <div className="relative h-[750px] w-full rounded-[48px] overflow-hidden border border-slate-200 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.15)] bg-slate-100">
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Solver Scannning Effect */}
      {isRouting && (
        <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
          <div className="absolute inset-x-0 h-40 bg-gradient-to-b from-indigo-500/10 to-transparent animate-[scan_3s_infinite]" />
        </div>
      )}

      {/* SEARCH OVERLAY */}
      <div className="absolute top-8 left-8 z-[1000] space-y-2">
        <form onSubmit={handleSearch} className="relative group">
          <Search className={`absolute left-5 top-1/2 -translate-y-1/2 transition-colors ${searchError ? 'text-red-500' : 'text-slate-400 group-focus-within:text-indigo-600'}`} size={20} />
          <input 
            placeholder="Track Logic Node or Parcel ID..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`pl-14 pr-6 py-4 bg-white/95 backdrop-blur-3xl border-2 ${searchError ? 'border-red-200 ring-4 ring-red-50' : 'border-white focus:border-indigo-500'} shadow-2xl rounded-3xl outline-none w-80 font-black text-xs uppercase tracking-widest transition-all`}
          />
        </form>
      </div>

      {/* STATUS OVERLAY */}
      <div className="absolute top-8 right-8 z-[1000] flex gap-3">
        {isRouting && (
           <div className="flex items-center gap-3 px-6 py-3 bg-indigo-600 rounded-2xl text-white shadow-2xl animate-in slide-in-from-right-4">
            <Cpu className="animate-pulse" size={16} />
            <span className="text-[10px] font-black uppercase tracking-[0.25em]">Neural Path Calibration</span>
          </div>
        )}
        <div className="flex items-center gap-3 px-6 py-3 bg-slate-900/95 backdrop-blur-xl rounded-2xl border border-white/10 text-white shadow-2xl">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-[0.25em]">Deterministic Grid Live</span>
        </div>
      </div>

      {/* TRACKING DRAWER */}
      {selectedVehicle && (
        <div className="absolute bottom-10 left-10 right-10 md:left-auto md:right-10 md:w-[480px] z-[1001] animate-in slide-in-from-right-10 duration-700 ease-out">
          <div className="bg-white/95 backdrop-blur-3xl rounded-[56px] shadow-[0_60px_120px_rgba(0,0,0,0.3)] border border-white/60 overflow-hidden">
            <div className="p-10">
              <div className="flex justify-between items-start mb-10">
                <div className="flex gap-6 items-center">
                  <div className={`w-24 h-24 rounded-[40px] shadow-2xl flex items-center justify-center text-5xl ${selectedVehicle.type === 'EV' ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'}`}>
                    {selectedOrder ? <Package size={44} /> : getEmojiForVehicle(selectedVehicle, isAnonymized(selectedVehicle))}
                  </div>
                  <div>
                    <h4 className="font-black text-4xl text-slate-900 tracking-tighter mb-1">
                      {selectedOrder ? `Parcel #${selectedOrder.id}` : (isAnonymized(selectedVehicle) ? 'Stealth Node' : selectedVehicle.name)}
                    </h4>
                    <div className="flex items-center gap-3">
                       <div className="px-3 py-1 bg-indigo-100 rounded-lg text-[9px] font-black text-indigo-600 uppercase tracking-widest">Optimized</div>
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                         <Activity size={12} className="text-emerald-500" /> 0.4ms Solver Latency
                       </p>
                    </div>
                  </div>
                </div>
                <button onClick={() => { setSelectedVehicle(null); setSelectedOrder(null); }} className="p-4 bg-slate-100/50 hover:bg-slate-200 rounded-3xl transition-all text-slate-400 hover:text-slate-900"><X size={24} /></button>
              </div>

              {/* OPTIMIZATION PROGRESS */}
              <div className="mb-8 p-6 bg-slate-50 rounded-[36px] border border-slate-100">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Route Integrity</span>
                  <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">99.2% Efficiency</span>
                </div>
                <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 w-[92%] transition-all duration-1000" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-6 bg-white border border-slate-100 rounded-[32px] shadow-sm">
                  <div className="flex items-center gap-2 text-slate-400 mb-2">
                    <MapPin size={16} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Target Node</span>
                  </div>
                  <p className="text-sm font-black text-slate-900 truncate">
                    {getDestination(selectedVehicle, selectedOrder)?.address || 'N/A'}
                  </p>
                </div>
                <div className="p-6 bg-white border border-slate-100 rounded-[32px] shadow-sm">
                  <div className="flex items-center gap-2 text-slate-400 mb-2">
                    <Clock size={16} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Logic ETA</span>
                  </div>
                  <p className="text-sm font-black text-slate-900">
                    {selectedOrder ? new Date(selectedOrder.deadline).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '12:45 PM'}
                  </p>
                </div>
              </div>

              <div className="bg-slate-900 p-8 rounded-[40px] mb-8 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-6 text-white/5 group-hover:text-white/10 transition-colors"><Cpu size={80} /></div>
                 <AIExplainer 
                   context={selectedOrder 
                     ? `Parcel ${selectedOrder.id} optimized via Neural Curve logic. Avoiding high-carbon traditional routes.`
                     : `Node ${selectedVehicle.name} telemetry confirms street-level road curvature following authorized path.`}
                   triggerLabel="View Solver Rationale"
                   variant="inline"
                 />
              </div>

              <div className="flex gap-4">
                <button className="flex-1 py-6 bg-indigo-600 text-white rounded-[28px] text-[11px] font-black uppercase tracking-[0.25em] hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-200 active:scale-95">Full Manifest</button>
                <button className="px-10 py-6 bg-white border-2 border-slate-100 rounded-[28px] text-slate-600 hover:bg-slate-50 transition-all font-black text-[11px] uppercase tracking-widest">Report</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAP LEGEND */}
      <div className="absolute bottom-10 left-10 z-[1000] hidden lg:flex gap-4">
        <div className="px-10 py-6 bg-white/95 backdrop-blur-2xl rounded-[36px] shadow-2xl border border-white flex items-center gap-12">
           <div className="flex items-center gap-4">
              <div className="relative w-12 h-2.5 bg-indigo-600 rounded-full overflow-hidden">
                <div className="absolute inset-0 bg-white/40 animate-[route-flow_2s_linear_infinite]" style={{ width: '200%' }} />
              </div>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Optimized Path</span>
           </div>
           <div className="flex items-center gap-4">
              <div className="w-4 h-4 rounded-full bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)] border-2 border-white" />
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Green Fleet</span>
           </div>
           <div className="flex items-center gap-4">
              <span className="text-3xl animate-bounce">📍</span>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Logic Destination</span>
           </div>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0% { transform: translateY(-100%); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translateY(800%); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default LiveTrackingMap;
