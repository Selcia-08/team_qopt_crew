
import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { 
  ArrowUpRight, 
  Leaf, 
  Truck, 
  TrendingDown, 
  Route,
  TrendingUp,
  BarChart3,
  MapPin,
  Activity,
  Sparkles,
  Loader2,
  ChevronRight,
  Info,
  Maximize2,
  Layers
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import AIExplainer from './AIExplainer';

const INITIAL_PERFORMANCE_DATA = [
  { batch: 'B1', traditional: 420, optimized: 380, gap: 40 },
  { batch: 'B2', traditional: 450, optimized: 390, gap: 60 },
  { batch: 'B3', traditional: 410, optimized: 340, gap: 70 },
  { batch: 'B4', traditional: 480, optimized: 385, gap: 95 },
  { batch: 'B5', traditional: 460, optimized: 360, gap: 100 },
  { batch: 'B6', traditional: 490, optimized: 375, gap: 115 },
  { batch: 'B7', traditional: 440, optimized: 330, gap: 110 },
];

const emissionData = [
  { name: 'Fuel Trucks', value: 184, color: '#475569' },
  { name: 'Electric Vans', value: 42, color: '#10b981' },
  { name: 'Drones', value: 14, color: '#6366f1' },
  { name: 'Cargo Bikes', value: 3, color: '#22c55e' },
];

const topRoutes = [
  { route: 'Anna Salai Corridor', trips: 184, co2: 1.2 },
  { route: 'Adyar - OMR Link', trips: 156, co2: 0.8 },
  { route: 'T. Nagar Central', trips: 142, co2: 2.1 },
  { route: 'Guindy Industrial Hub', trips: 98, co2: 3.4 },
];

const HOTSPOT_DATA = [
  { name: "Anna Salai High-Pollution Zone", lat: 13.060, lng: 80.250, intensity: 0.9, reason: "Congested fuel-truck corridor" },
  { name: "T. Nagar Commercial Cluster", lat: 13.040, lng: 80.233, intensity: 0.75, reason: "High delivery frequency (last-mile)" },
  { name: "Guindy Industrial Hub", lat: 13.006, lng: 80.220, intensity: 0.85, reason: "Heavy vehicle staging area" },
  { name: "OMR Tech Corridor", lat: 12.971, lng: 80.245, intensity: 0.4, reason: "Optimized EV fleet dominant" },
];

const KPICard = ({ title, value, change, icon: Icon, color, subValue }: any) => (
  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-2xl ${color}`}><Icon size={24} className="text-white" /></div>
      <div className="flex items-center gap-1 text-emerald-600 text-xs font-bold bg-emerald-50 px-2 py-1 rounded-full">
        <ArrowUpRight size={14} /> {change}
      </div>
    </div>
    <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</h3>
    <p className="text-3xl font-black text-slate-900">{value}</p>
    {subValue && <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{subValue}</p>}
  </div>
);

const EmissionsHotspotMap = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const hotspotsRef = useRef<L.Circle[]>([]);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    if (!mapRef.current || mapInstance.current) return;

    const map = L.map(mapRef.current, {
      center: [13.04, 80.235],
      zoom: 12,
      zoomControl: false,
      attributionControl: false
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 20
    }).addTo(map);

    HOTSPOT_DATA.forEach(point => {
      const color = point.intensity > 0.8 ? '#ef4444' : point.intensity > 0.5 ? '#f59e0b' : '#10b981';
      const circle = L.circle([point.lat, point.lng], {
        color: color,
        fillColor: color,
        fillOpacity: 0.4,
        radius: 800 + (point.intensity * 1000),
        weight: 2
      }).addTo(map);
      hotspotsRef.current.push(circle);
    });

    mapInstance.current = map;

    // Simulate hotspot intensity changes
    const interval = setInterval(() => {
      hotspotsRef.current.forEach((circle, idx) => {
        const baseIntensity = HOTSPOT_DATA[idx].intensity;
        const jitter = (Math.random() - 0.5) * 0.1;
        const newRadius = 800 + ((baseIntensity + jitter) * 1000);
        circle.setRadius(newRadius);
      });
    }, 3000);

    return () => {
      clearInterval(interval);
      map.remove();
      mapInstance.current = null;
    };
  }, []);

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze these emission hotspots in Chennai: ${JSON.stringify(HOTSPOT_DATA)}. Summarize strategic mitigation in 25 words.`,
      });
      setAnalysis(response.text);
    } catch (error) {
      setAnalysis("Error retrieving spatial analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="bg-slate-900 rounded-[40px] p-8 text-white h-full flex flex-col border border-slate-800 shadow-lg overflow-hidden relative min-h-[500px]">
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/20 rounded-xl text-indigo-400"><Layers size={20} /></div>
            <div><h3 className="text-xl font-black tracking-tight">Live Spatial Grid</h3><p className="text-[10px] font-black text-slate-500 uppercase">Real-time Pollution Feed</p></div>
          </div>
          <button onClick={runAnalysis} disabled={isAnalyzing} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-[10px] font-black uppercase rounded-xl transition-all">
            {isAnalyzing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {isAnalyzing ? 'Processing...' : 'Solve Map'}
          </button>
        </div>
        <div className="flex-1 bg-slate-950 rounded-3xl border border-white/10 overflow-hidden relative">
          <div ref={mapRef} className="w-full h-full z-0" />
        </div>
        {analysis && (
          <div className="mt-6 p-5 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl animate-in fade-in slide-in-from-bottom-2 italic text-[11px] text-indigo-100">
             {analysis}
          </div>
        )}
      </div>
    </div>
  );
};

const Dashboard: React.FC<{ adminMode?: boolean; onViewOrders?: () => void }> = ({ adminMode, onViewOrders }) => {
  const [performanceData, setPerformanceData] = useState(INITIAL_PERFORMANCE_DATA);
  const [liveKpis, setLiveKpis] = useState({ carbon: 1240, miles: 4820 });

  useEffect(() => {
    const interval = setInterval(() => {
      // Fluctuate Performance Chart
      setPerformanceData(prev => prev.map(d => ({
        ...d,
        optimized: d.optimized + (Math.random() - 0.5) * 5,
        gap: d.traditional - (d.optimized + (Math.random() - 0.5) * 5)
      })));

      // Fluctuate KPIs
      setLiveKpis(prev => ({
        carbon: prev.carbon + (Math.random() * 2),
        miles: prev.miles + (Math.random() * 5)
      }));
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Carbon Saved" value={`${liveKpis.carbon.toLocaleString()} kg`} change="+12.4%" icon={Leaf} color="bg-emerald-500" subValue="Real-time Reduction" />
        <KPICard title="Miles Optimized" value={`${liveKpis.miles.toLocaleString()} mi`} change="+8.1%" icon={Route} color="bg-indigo-600" subValue="Grid Efficiency" />
        <KPICard title="Fleet Utilization" value="89.4%" change="+4.2%" icon={Truck} color="bg-amber-500" subValue="Asset Loading" />
        <KPICard title="Empty Miles" value="11.8%" change="-3.2%" icon={TrendingDown} color="bg-slate-900" subValue="Non-Revenue Travel" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm flex flex-col h-[500px]">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-black text-slate-800 tracking-tight">Solver Benchmarking (Live)</h3>
              <p className="text-slate-500 text-[11px] font-bold uppercase">Dynamic performance delta monitoring.</p>
            </div>
            <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /><span className="text-[10px] font-black text-slate-400 uppercase">Live Feed</span></div>
          </div>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="batch" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} unit="mi" />
                <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Line name="Traditional" type="monotone" dataKey="traditional" stroke="#cbd5e1" strokeWidth={3} dot={false} isAnimationActive={false} />
                <Line name="Optimized" type="monotone" dataKey="optimized" stroke="#6366f1" strokeWidth={4} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm flex flex-col h-[500px]">
          <h3 className="text-xl font-black text-slate-800 tracking-tight mb-8">Asset Breakdown</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={emissionData} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10, fontWeight: 900}} width={100} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="value" radius={[0, 12, 12, 0]} barSize={32}>
                  {emissionData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-8 p-4 bg-slate-50 rounded-2xl border border-slate-100 italic text-[10px] text-slate-500">
             Fuel trucks dominate emissions. Strategic shift to Drones/EVs projected to lower delta by 40%.
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
          <h3 className="text-xl font-black text-slate-800 tracking-tight mb-8">Top Routes Corridors</h3>
          <div className="flex-1">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-4 text-[10px] font-black uppercase text-slate-400">Route</th>
                  <th className="pb-4 text-[10px] font-black uppercase text-slate-400 text-center">Trips</th>
                  <th className="pb-4 text-[10px] font-black uppercase text-slate-400 text-right">CO2 (kg)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {topRoutes.map((route, i) => (
                  <tr key={i} className="group hover:bg-slate-50/50">
                    <td className="py-6 text-sm font-bold text-slate-700">{route.route}</td>
                    <td className="py-6 text-center font-black text-indigo-600">{route.trips}</td>
                    <td className="py-6 text-right font-black text-slate-900">{route.co2}kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button onClick={onViewOrders} className="mt-8 w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all">View Full Manifest</button>
        </div>
        <div className="lg:col-span-5 h-[600px]"><EmissionsHotspotMap /></div>
      </div>
    </div>
  );
};

export default Dashboard;
