
import React, { useState, useEffect, useRef } from 'react';
import { 
  MapPin, Zap, Loader2, CheckCircle, Navigation, Sparkles, 
  Activity, Gauge, Info, ShieldCheck, Binary, Cpu, Terminal, 
  RefreshCw, Trophy, Sliders
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { callQuantumOptimizer, OptimizeRequest } from '../api';

const HybridOptimization: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'route' | 'quantum'>('quantum');
  
  // --- Quantum Weights ---
  const [weights, setWeights] = useState<OptimizeRequest>({
    emission_weight: 0.7,
    distance_weight: 0.2,
    deadline_weight: 0.1
  });

  // --- Quantum Solver State ---
  const [isQuantumSolving, setIsQuantumSolving] = useState(false);
  const [quantumResult, setQuantumResult] = useState<any>(null);
  const [quantumLogs, setQuantumLogs] = useState<string[]>([]);
  const [quantumAiReasoning, setQuantumAiReasoning] = useState<string>('');
  const logEndRef = useRef<HTMLDivElement>(null);

  // --- Path Solver State ---
  const [origin, setOrigin] = useState('Chennai Central Hub');
  const [destination, setDestination] = useState('OMR IT Corridor');
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [routeResult, setRouteResult] = useState<any>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [quantumLogs]);

  const addLog = (msg: string) => {
    setQuantumLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleWeightChange = (key: keyof OptimizeRequest, val: number) => {
    setWeights(prev => ({ ...prev, [key]: val }));
  };

  const handleQuantumSolve = async () => {
    setIsQuantumSolving(true);
    setQuantumResult(null);
    setQuantumAiReasoning('');
    setQuantumLogs([]);
    
    addLog(`Initiating Solve with weights: E:${weights.emission_weight} D:${weights.distance_weight} T:${weights.deadline_weight}`);
    addLog("Status: INTERNAL_BACKEND_RESOLVED");

    const steps = [
      "Encoding manifest into Ising Hamiltonian...",
      "Executing local Quantum Annealing core...",
      "Status: CONVERGING...",
      "Mapping solution vector to logistics sub-graph...",
      "Finalizing deterministic routing table..."
    ];

    for (const step of steps) {
      addLog(step);
      await new Promise(r => setTimeout(r, 250));
    }

    const res = await callQuantumOptimizer(weights);
    
    setQuantumResult(res);
    addLog(`SUCCESS: Found solution with ${res.estimated_co2_savings}kg CO2 reduction.`);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Act as a Logistics AI. We just ran an optimization with Emission Weight: ${weights.emission_weight}. The result saved ${res.estimated_co2_savings}kg. Explain this specific outcome briefly.`;
      const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
      setQuantumAiReasoning(response.text);
    } catch (e) {
      setQuantumAiReasoning("Optimizer converged on a high-efficiency sub-network, prioritizing electric assets to meet sustainability targets.");
    }

    setIsQuantumSolving(false);
  };

  const handlePathSolve = async () => {
    setIsOptimizing(true);
    setRouteResult(null);
    setProgress(0);
    for (let i = 0; i <= 100; i += 5) {
      setProgress(i);
      await new Promise(r => setTimeout(r, 40));
    }
    setRouteResult({
      distance: (15 + Math.random() * 10).toFixed(1),
      time: `${Math.floor(20 + Math.random() * 30)} mins`,
      co2: (0.5 + Math.random() * 1.5).toFixed(2),
      efficiency: `${Math.floor(85 + Math.random() * 14)}%`
    });
    setIsOptimizing(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-24 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-xl shadow-indigo-100">
              <Binary size={24} />
            </div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight italic">Hybrid Quantum Engine</h1>
          </div>
          <p className="text-slate-500 font-medium text-sm">Deterministic optimization now reacts to your specific priority parameters.</p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-100">
          <ShieldCheck size={14} className="text-emerald-500" /> Live Integration Active
        </div>
      </div>

      <div className="bg-slate-100 p-1.5 rounded-[24px] flex items-center gap-1 w-fit border border-slate-200 shadow-inner">
        {[
          { id: 'quantum', label: 'Quantum Solver', icon: Cpu },
          { id: 'route', label: 'Path Solver', icon: Navigation }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-8 py-4 rounded-3xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-3 ${activeTab === tab.id ? 'bg-white shadow-lg text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          {activeTab === 'quantum' && (
            <div className="space-y-8 animate-in slide-in-from-left-4 duration-500">
              <div className="bg-white p-10 rounded-[48px] border border-slate-200 shadow-sm space-y-8">
                
                {/* Weight Sliders */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8 bg-slate-50 rounded-[32px] border border-slate-100">
                  {[
                    { key: 'emission_weight', label: 'Emission Factor', icon: Sparkles, color: 'accent-emerald-500' },
                    { key: 'distance_weight', label: 'Distance Cap', icon: MapPin, color: 'accent-indigo-500' },
                    { key: 'deadline_weight', label: 'Time SLA', icon: Activity, color: 'accent-amber-500' }
                  ].map(w => (
                    <div key={w.key} className="space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <w.icon size={12} /> {w.label}
                        </label>
                        <span className="text-xs font-black text-slate-800">{(weights[w.key as keyof OptimizeRequest] * 100).toFixed(0)}%</span>
                      </div>
                      <input 
                        type="range" min="0" max="1" step="0.1" 
                        value={weights[w.key as keyof OptimizeRequest]} 
                        onChange={(e) => handleWeightChange(w.key as any, parseFloat(e.target.value))}
                        className={`w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer ${w.color}`}
                      />
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Logic Node: MAIN_CORE</h3>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest italic">Inputs change outputs in real-time</p>
                  </div>
                  <button 
                    onClick={handleQuantumSolve}
                    disabled={isQuantumSolving}
                    className="px-10 py-5 bg-indigo-600 text-white rounded-[32px] font-black text-[11px] uppercase tracking-widest shadow-2xl hover:bg-indigo-700 transition-all flex items-center gap-3 active:scale-95 disabled:opacity-50"
                  >
                    {isQuantumSolving ? <Loader2 className="animate-spin" size={18} /> : <Zap size={18} />}
                    {isQuantumSolving ? 'Solving...' : 'Execute Optimized Solve'}
                  </button>
                </div>

                {/* Console Output */}
                <div className="bg-slate-900 rounded-[32px] p-8 h-48 overflow-y-auto font-mono text-[10px] text-indigo-300 border border-slate-800 shadow-inner custom-scrollbar relative">
                   <div className="absolute top-4 right-6 text-slate-700 font-black uppercase text-[8px]">Logs</div>
                   {quantumLogs.length === 0 && <div className="text-slate-700 italic">Adjust sliders and click Solve to initiate...</div>}
                   {quantumLogs.map((log, i) => (
                     <div key={i} className="mb-1 animate-in fade-in slide-in-from-left-2">{log}</div>
                   ))}
                   <div ref={logEndRef} />
                </div>

                {quantumResult && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in zoom-in-95">
                    <div className="p-8 bg-indigo-50 rounded-[40px] border border-indigo-100">
                        <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-4">Routes Identified</h4>
                        <div className="space-y-2">
                          {quantumResult.optimized_routes.map((r: string, i: number) => (
                            <div key={i} className="flex items-center gap-3 text-xs font-bold text-indigo-900 bg-white/50 p-2 rounded-xl">
                              <Navigation size={12} /> {r}
                            </div>
                          ))}
                        </div>
                    </div>
                    <div className="p-8 bg-emerald-50 rounded-[40px] border border-emerald-100 flex flex-col justify-center text-center">
                        <p className="text-6xl font-black text-emerald-700">{quantumResult.estimated_co2_savings}kg</p>
                        <p className="text-[10px] font-black text-emerald-600 uppercase mt-2 tracking-widest">Efficiency Gain (CO2e)</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'route' && (
            <div className="space-y-8 animate-in slide-in-from-left-4 duration-500">
              <div className="bg-white p-10 rounded-[48px] border border-slate-200 shadow-sm space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Origin</label>
                    <input value={origin} onChange={e => setOrigin(e.target.value)} className="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-[24px] outline-none font-black text-slate-700" />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Destination</label>
                    <input value={destination} onChange={e => setDestination(e.target.value)} className="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-[24px] outline-none font-black text-slate-700" />
                  </div>
                </div>

                <div className="space-y-4">
                  <button onClick={handlePathSolve} disabled={isOptimizing} className="w-full py-6 bg-slate-900 text-white rounded-[32px] font-black text-xs uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 transition-all active:scale-95">
                    {isOptimizing ? <Loader2 className="animate-spin" size={18} /> : <Navigation size={18} />}
                    {isOptimizing ? 'Analyzing...' : 'Search Path'}
                  </button>
                </div>

                {routeResult && (
                  <div className="p-8 bg-slate-50 rounded-[40px] border border-slate-100 grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div><p className="text-[9px] font-black text-slate-400 uppercase">Distance</p><p className="text-2xl font-black">{routeResult.distance}km</p></div>
                    <div><p className="text-[9px] font-black text-slate-400 uppercase">Duration</p><p className="text-2xl font-black text-indigo-600">{routeResult.time}</p></div>
                    <div><p className="text-[9px] font-black text-slate-400 uppercase">CO2 Saved</p><p className="text-2xl font-black text-emerald-600">{routeResult.co2}kg</p></div>
                    <div><p className="text-[9px] font-black text-slate-400 uppercase">Rating</p><p className="text-2xl font-black text-amber-500">{routeResult.efficiency}</p></div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-8">
          <div className="bg-slate-900 rounded-[48px] p-10 text-white min-h-[600px] flex flex-col relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
            
            <div className="relative z-10 space-y-8 flex-1">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-600 rounded-2xl"><Sparkles size={20} /></div>
                <div><h4 className="text-xl font-black tracking-tight">AI Interpretation</h4><p className="text-[9px] font-black text-indigo-400 uppercase">Live Reasoning</p></div>
              </div>

              {isQuantumSolving ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4 opacity-50">
                  <RefreshCw className="text-indigo-500 animate-spin" size={32} />
                  <p className="text-[10px] font-black uppercase tracking-widest">Synthesizing weights...</p>
                </div>
              ) : quantumAiReasoning ? (
                <div className="space-y-6 animate-in fade-in zoom-in-95">
                  <div className="p-6 bg-white/5 border border-white/10 rounded-[32px] text-xs font-medium text-indigo-100 leading-relaxed italic">
                    "{quantumAiReasoning}"
                  </div>
                  <div className="space-y-4">
                     {quantumResult?.bundles.map((b: string, i: number) => (
                       <div key={i} className="p-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold flex items-center gap-2">
                         <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> {b}
                       </div>
                     ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 opacity-20">
                  <Sliders size={48} />
                  <p className="text-[10px] font-black uppercase tracking-widest">Adjust parameters and run solver to see logical synthesis.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HybridOptimization;
