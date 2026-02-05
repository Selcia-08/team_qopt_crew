
import React from 'react';
import { Database, Terminal, Clock, Users, Shield, Rocket, ListTodo, Layers, Landmark, CheckCircle, Calculator } from 'lucide-react';

const ProjectDocs: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto space-y-16 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      <section className="space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-full text-xs font-black uppercase tracking-wider">
          <Calculator size={14} /> Deterministic Framework
        </div>
        <h2 className="text-5xl font-black text-slate-900 tracking-tight">QuantumMiles Rule Engine</h2>
        <p className="text-slate-600 leading-relaxed text-xl font-medium max-w-3xl">
          QuantumMiles is built on <span className="text-indigo-600 font-bold">Hard-Coded Mathematical Logic</span>. Unlike probabilistic AI, our system uses linear programming and deterministic constraints to solve the multi-carrier routing problem.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100">
            <h4 className="font-black text-emerald-800 text-sm mb-2">Ranking Formula</h4>
            <p className="text-xs text-emerald-700 mt-1">Weighted Sum Optimizer (Transparency 100%)</p>
          </div>
          <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100">
            <h4 className="font-black text-indigo-800 text-sm mb-2">Privacy Shield</h4>
            <p className="text-xs text-indigo-700 mt-1">Regex & Jitter Rule-Based Anonymization</p>
          </div>
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200">
            <h4 className="font-black text-slate-800 text-sm mb-2">Solver Engine</h4>
            <p className="text-xs text-slate-500 mt-1">Deterministic Constrained Programming</p>
          </div>
        </div>
      </section>

      <section className="space-y-8">
        <h3 className="text-2xl font-black flex items-center gap-3"><Layers className="text-indigo-600"/> Logical Architecture</h3>
        <div className="p-8 bg-slate-900 rounded-[32px] text-indigo-100 font-mono text-sm leading-relaxed border border-slate-800 shadow-2xl">
          <div className="flex items-center gap-4 mb-6 pb-4 border-b border-white/10">
            <Calculator className="text-emerald-400" />
            <h4 className="text-white font-black uppercase text-xs">Deterministic Ranking Rule</h4>
          </div>
          <p className="text-emerald-400 mb-2"># Logic for Global Competitive Shielding</p>
          <p className="mb-4 text-indigo-200">
            RANK = (CO2_EFFICIENCY * 0.6) + (ASSET_SHARED_RATIO * 0.4)<br/>
            if CARRIER_PRIVACY == "Enabled":<br/>
            &nbsp;&nbsp;MASK_COORD = round(LAT_LNG, 3) + FIXED_EPSILON_JITTER<br/>
            &nbsp;&nbsp;MASK_IDENTITY = hash(CARRIER_NAME + SEED)
          </p>
          <div className="p-4 bg-white/5 rounded-2xl border border-white/10 italic text-[11px] text-indigo-300">
            "By using fixed mathematical functions rather than AI inference, we ensure that every carrier is treated with identical, auditable fairness. Competitor revenue and identities are protected by hard-coded bitwise isolation."
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProjectDocs;
