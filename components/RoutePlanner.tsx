
import React, { useState, useEffect } from 'react';
import { 
  Search, Play, CheckCircle2, AlertCircle, Clock, MapPin, 
  Settings2, Truck, Zap, Leaf, Wind, CloudRain, AlertTriangle, 
  Cpu, LineChart, Globe, Package, Eye, ShieldCheck, Activity
} from 'lucide-react';
import { LineChart as ReLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { RiskEvent, User, Parcel } from '../types';
import AIExplainer from './AIExplainer';

const MOCK_RISKS: RiskEvent[] = [
  { id: 'r1', type: 'Traffic', severity: 'High', message: 'Congestion on Anna Salai', impactRadius: 2, location: { lat: 13.06, lng: 80.25 } },
  { id: 'r2', type: 'Weather', severity: 'Medium', message: 'Heavy Rain in Adyar', impactRadius: 5, location: { lat: 12.97, lng: 80.24 } },
  { id: 'r3', type: 'Regulation', severity: 'Low', message: 'New Green-Zone Entry Restriction', impactRadius: 0, location: { lat: 13.08, lng: 80.27 } },
];

interface RoutePlannerProps {
  user: User;
  orders: Parcel[];
}

const RoutePlanner: React.FC<RoutePlannerProps> = ({ user, orders }) => {
  const isAdmin = user.role === 'CityAdmin' || user.role === 'Admin';
  const carrierId = 'c1'; // Contextual carrier ID for simulation

  const [isOptimizing, setIsOptimizing] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [objective, setObjective] = useState('CO2');
  const [convergenceData, setConvergenceData] = useState<{iter: number, energy: number}[]>([]);

  // CONFIDENTIALITY FILTER: Carrier only sees their own parcels
  const visibleParcels = isAdmin 
    ? orders 
    : orders.filter(p => p.carrierId === carrierId);

  const startOptimization = () => {
    if (!isAdmin) return; // Prevent user-side optimization trigger
    setIsOptimizing(true);
    setCompleted(false);
    setConvergenceData([]);
    
    let i = 0;
    const interval = setInterval(() => {
      setConvergenceData(prev => [
        ...prev, 
        { iter: i, energy: 100 * Math.exp(-i/10) + Math.random() * 5 }
      ]);
      i++;
      if (i > 20) {
        clearInterval(interval);
        setIsOptimizing(false);
        setCompleted(true);
      }
    }, 150);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 animate-in fade-in duration-500">
      {/* LEFT COLUMN: Solver Config (Admin Only) or Risk Monitoring (Shared) */}
      <div className="xl:col-span-1 space-y-6">
        {isAdmin ? (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm border-t-4 border-t-indigo-600">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Cpu size={18} /></div>
              <h3 className="font-black text-slate-800 uppercase tracking-wider text-xs">Solver Engine</h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-2">Optimization Metric</label>
                <div className="grid grid-cols-2 gap-2">
                  {['CO2', 'EMPTY', 'COST', 'SLA'].map(obj => (
                    <button 
                      key={obj}
                      onClick={() => setObjective(obj)}
                      className={`py-3 px-2 rounded-xl border-2 transition-all text-[11px] font-bold ${
                        objective === obj 
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                        : 'border-transparent bg-slate-50 text-slate-500 hover:border-slate-200'
                      }`}
                    >
                      {obj}
                    </button>
                  ))}
                </div>
              </div>
              
              <button 
                onClick={startOptimization}
                disabled={isOptimizing}
                className="w-full py-4 rounded-xl font-black text-white flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 transition-all shadow-lg active:scale-95 disabled:opacity-50"
              >
                {isOptimizing ? <Zap className="animate-pulse" size={18} /> : <Play size={18} />}
                {isOptimizing ? 'Solver Active...' : 'Run Optimization'}
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><Activity size={18} /></div>
              <h3 className="font-black text-slate-800 uppercase tracking-wider text-xs">Live Monitoring</h3>
            </div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-relaxed mb-4 italic">
              Carrier manifest status synchronized with global city-planning solver.
            </p>
            <div className="flex flex-col gap-2">
              <div className="px-4 py-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase">Solver Status</span>
                <span className="text-[10px] font-black text-emerald-600 uppercase flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Connected
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Real-time Risk Feed (Shared, contextual impact) */}
        <div className="bg-slate-900 p-6 rounded-3xl text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 text-white/5"><AlertTriangle size={64} /></div>
          <div className="flex items-center justify-between mb-4 relative z-10">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Regional Risk Grid</h4>
            <div className="flex gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            </div>
          </div>
          <div className="space-y-3 mb-6 relative z-10">
            {MOCK_RISKS.map(risk => (
              <div key={risk.id} className="p-3 bg-white/5 border border-white/10 rounded-2xl flex gap-3 hover:bg-white/10 transition-colors">
                <div className={`p-2 rounded-lg ${risk.severity === 'High' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}`}>
                  {risk.type === 'Weather' ? <CloudRain size={14} /> : <AlertTriangle size={14} />}
                </div>
                <div>
                  <p className="text-[11px] font-black leading-tight mb-1">{risk.message}</p>
                  <p className="text-[8px] font-black text-white/30 uppercase tracking-widest">Impact Radius: {risk.impactRadius}km</p>
                </div>
              </div>
            ))}
          </div>
          <AIExplainer 
            context={`Environmental risks: ${MOCK_RISKS.map(r => r.message).join(', ')}. Current carrier optimization focus: ${objective}.`}
            triggerLabel="Explain Risk Logic"
          />
        </div>
      </div>

      {/* RIGHT COLUMN: Engineering Visuals (Admin) or manifest View (User) */}
      <div className="xl:col-span-3 space-y-6">
        {isAdmin && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in zoom-in-95 duration-500">
            {/* Solver Convergence Visualization */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm h-[320px] flex flex-col">
              <div className="flex items-center justify-between mb-6">
                 <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                  <LineChart size={16} className="text-indigo-600" /> Convergence Metrics
                </h4>
                <div className="text-[9px] font-black px-2 py-0.5 bg-slate-100 rounded text-slate-400 uppercase tracking-widest">Real-time Telemetry</div>
              </div>
              <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <ReLineChart data={convergenceData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="iter" hide />
                    <YAxis hide domain={[0, 110]} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      itemStyle={{ fontSize: '10px', fontWeight: 800 }}
                    />
                    <Line type="monotone" dataKey="energy" stroke="#6366f1" strokeWidth={4} dot={false} animationDuration={300} strokeLinecap="round" />
                  </ReLineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Spatial Data Visualizer Globe Simulation */}
            <div className="bg-slate-900 p-8 rounded-[40px] border border-white/5 shadow-2xl h-[320px] flex flex-col items-center justify-center text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent pointer-events-none" />
              <Globe className={`text-indigo-500/30 mb-4 ${isOptimizing ? 'animate-spin' : ''}`} size={80} />
              <div className="relative z-10">
                <h4 className="font-black text-white text-lg tracking-tight mb-1">Spatial Projection Engine</h4>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Grid Mapping Active</p>
                {completed && (
                  <div className="animate-in fade-in zoom-in-95">
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-full text-[9px] font-black uppercase tracking-widest border border-emerald-500/20 mb-4">
                      <ShieldCheck size={12} /> Optimization Baseline Locked
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Parcel Manifest (Confidential & Filtered) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-2">
             <div className="flex items-center gap-3">
               <div className="p-2 bg-slate-900 text-white rounded-lg"><Package size={18} /></div>
               <div>
                  <h4 className="font-black text-slate-800 uppercase tracking-wider text-xs">
                    {isAdmin ? 'Global Optimized Manifest' : 'Confidential Route manifest'}
                  </h4>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {isAdmin ? 'Monitoring all grid-connected assets' : `Isolated view for Carrier: ${carrierId}`}
                  </p>
               </div>
             </div>
             {!isAdmin && (
               <div className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-2">
                 <ShieldCheck size={12} /> Data Isolated
               </div>
             )}
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {visibleParcels.length > 0 ? visibleParcels.map(p => (
              <div key={p.id} className="bg-white p-6 rounded-[28px] border border-slate-200 flex flex-col md:flex-row items-center justify-between group hover:border-indigo-400 hover:shadow-xl hover:shadow-indigo-500/5 transition-all">
                <div className="flex items-center gap-6 w-full md:w-auto">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${completed ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-300'}`}>
                    <Package size={28} />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                       <h5 className="font-black text-lg text-slate-800">#{p.id}</h5>
                       <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${p.priority === 'High' ? 'bg-red-50 text-red-500' : 'bg-slate-100 text-slate-500'}`}>{p.priority}</span>
                       {isAdmin && (
                         <span className="text-[8px] font-black text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded">ID: {p.carrierId}</span>
                       )}
                    </div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide flex items-center gap-1">
                      <MapPin size={10} className="text-indigo-400" /> {p.destination?.address || 'N/A'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-8 mt-4 md:mt-0 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-slate-50 pt-4 md:pt-0">
                  <div className="text-right">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Grid Status</p>
                    <div className="flex items-center gap-2">
                       <span className={`w-2 h-2 rounded-full ${completed ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                       <span className="text-xs font-black text-slate-800 uppercase tracking-widest">{completed ? 'Optimized' : 'Queued'}</span>
                    </div>
                  </div>
                  {completed && (
                    <div className="text-right bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-100">
                      <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mb-1">Savings</p>
                      <p className="text-sm font-black text-emerald-700">-0.14kg CO2</p>
                    </div>
                  )}
                  <button className="p-3 bg-slate-50 rounded-xl text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 transition-all">
                    <Eye size={18} />
                  </button>
                </div>
              </div>
            )) : (
              <div className="py-20 text-center bg-slate-50 border-2 border-dashed border-slate-200 rounded-[40px] flex flex-col items-center gap-4">
                <Package size={48} className="text-slate-200" />
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No Contextual Manifest Records</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoutePlanner;
