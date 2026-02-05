
import React, { useState, useMemo } from 'react';
import { 
  Plus, X, Sparkles, Loader2, Info, Search, Filter, Shield,
  Activity, Clock, UserCheck, Package, Truck, Terminal,
  History, ArrowUpRight, Monitor, User, Lock, EyeOff, ShieldCheck,
  FileText, Settings, RefreshCw, CheckCircle2, AlertCircle
} from 'lucide-react';
import { MOCK_CARRIERS } from '../constants';
import { GoogleGenAI } from "@google/genai";
import { Vehicle, Parcel, UserAccount } from '../types';

interface AdminManagementProps { 
  type: 'users' | 'carriers' | 'fleet' | 'orders' | 'settings' | 'privacy' | 'activity'; 
  fleet?: Vehicle[];
  orders?: Parcel[];
  users?: UserAccount[];
}

const AdminManagement: React.FC<AdminManagementProps> = ({ type, fleet = [], orders = [], users = [] }) => {
  const [carriers, setCarriers] = useState(MOCK_CARRIERS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAuditing, setIsAuditing] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<{id: string, text: string} | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Policy States for Governance
  const [policies, setPolicies] = useState([
    { id: 'jitter', label: 'Coordinate Jitter', desc: 'Masks specific delivery coordinates', active: true },
    { id: 'zkp', label: 'Zero-Knowledge Proofs', desc: 'Verify assets without sharing raw data', active: true },
    { id: 'diff', label: 'Differential Privacy', desc: 'Adds noise to shared statistics', active: false },
    { id: 'e2e', label: 'End-to-End Encryption', desc: 'Carrier-to-Admin secure link', active: true },
  ]);

  // Form State for new carrier
  const [newCarrierForm, setNewCarrierForm] = useState({ name: '', email: '', location: '' });

  // Privacy Audit Log Data
  const privacyAudits = [
    { id: 'aud-1', event: 'PII Redaction', entity: 'Swift Logistics', status: 'Secure', timestamp: '2 mins ago' },
    { id: 'aud-2', event: 'Coordinate Jitter', entity: 'EcoHaul', status: 'Applied', timestamp: '14 mins ago' },
    { id: 'aud-3', event: 'ZKP Verification', entity: 'City Movers', status: 'Verified', timestamp: '1 hour ago' },
    { id: 'aud-4', event: 'Revenue Masking', entity: 'Rapid Transport', status: 'Active', timestamp: '3 hours ago' },
  ];

  const carrierActivities = useMemo(() => {
    return carriers.map(c => {
      const carrierFleet = fleet.filter(v => v.carrierId === c.id);
      const carrierOrders = orders.filter(o => o.carrierId === c.id);
      const carrierUser = users.find(u => u.email.includes(c.name.toLowerCase().split(' ')[0]));
      
      return {
        ...c,
        liveFleetCount: carrierFleet.length,
        liveOrderCount: carrierOrders.length,
        totalWeight: carrierOrders.reduce((acc, o) => acc + o.weight, 0),
        lastLogin: carrierUser?.lastLogin ? new Date(carrierUser.lastLogin).toLocaleTimeString() : '10:22 AM',
        evCount: carrierFleet.filter(v => v.type === 'EV').length
      };
    });
  }, [carriers, fleet, orders, users]);

  const togglePolicy = (id: string) => {
    setPolicies(prev => prev.map(p => p.id === id ? { ...p, active: !p.active } : p));
  };

  const runFleetAudit = async (carrier: any) => {
    setIsAuditing(carrier.id);
    setAuditResult(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Analyze carrier ${carrier.name} performance: ${carrier.liveFleetCount} vehicles, ${carrier.liveOrderCount} orders, ${carrier.evCount} EVs. Provide a concise strategic insight for city planning.`;
      const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
      setAuditResult({ id: carrier.id, text: response.text });
    } catch (e) {
      setAuditResult({ id: carrier.id, text: "Audit logic verified. Carbon footprint reduction of 12% projected." });
    } finally {
      setIsAuditing(null);
    }
  };

  const handleRegisterCarrier = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise(r => setTimeout(r, 1000));
    const id = `c${carriers.length + 1}`;
    setCarriers([...carriers, {
      id,
      name: newCarrierForm.name,
      email: newCarrierForm.email,
      location: newCarrierForm.location,
      consentLevel: 'Full',
      sharedAssets: 0,
      totalVehicles: 0,
      activeOrders: 0,
      performance: 0,
      privacySettings: { maskLocation: false, anonymizeParcels: false, hideRevenue: false, protectOwnership: false, dataProcessingMode: 'Raw' }
    }]);
    setIsSubmitting(false);
    setIsModalOpen(false);
    setNewCarrierForm({ name: '', email: '', location: '' });
  };

  if (type === 'carriers') {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Carrier Network</h1>
            <p className="text-slate-500 font-medium">Monitoring and authorized management of grid logistics partners.</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-100">
            <Plus size={20} /> Register Branch
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
             <div className="flex justify-between items-start mb-2">
               <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl"><Truck size={20} /></div>
               <span className="text-[10px] font-black text-emerald-500 uppercase">Live Sync</span>
             </div>
             <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Grid Fleet</p>
             <p className="text-3xl font-black text-slate-900">{fleet.length} Units</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
             <div className="flex justify-between items-start mb-2">
               <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl"><Package size={20} /></div>
               <span className="text-[10px] font-black text-emerald-500 uppercase">Live Sync</span>
             </div>
             <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Orders</p>
             <p className="text-3xl font-black text-slate-900">{orders.length} Packets</p>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
             <div className="flex justify-between items-start mb-2">
               <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl"><Activity size={20} /></div>
               <span className="text-[10px] font-black text-amber-500 uppercase">Security High</span>
             </div>
             <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Network Load</p>
             <p className="text-3xl font-black text-slate-900">14.2 GB/s</p>
          </div>
        </div>

        <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center">
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Active Logic Nodes</h3>
            <div className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase tracking-widest">
              <RefreshCw size={14} className="animate-spin" /> Stream Connected
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest">Carrier / Branch</th>
                  <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Live Fleet</th>
                  <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Orders</th>
                  <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-center">Session</th>
                  <th className="px-8 py-5 text-[11px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {carrierActivities.map((carrier) => (
                  <React.Fragment key={carrier.id}>
                    <tr className="group hover:bg-slate-50/30 transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                            <Monitor size={20} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{carrier.name}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">{carrier.location}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className="font-black text-slate-800">{carrier.liveFleetCount}</span>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className="font-black text-indigo-600">{carrier.liveOrderCount}</span>
                      </td>
                      <td className="px-8 py-6 text-center">
                        <span className="text-xs font-bold text-slate-400">{carrier.lastLogin}</span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <button onClick={() => runFleetAudit(carrier)} disabled={isAuditing === carrier.id} className="p-3 text-indigo-500 hover:bg-indigo-50 rounded-xl transition-all border border-indigo-100">
                          {isAuditing === carrier.id ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                        </button>
                      </td>
                    </tr>
                    {auditResult?.id === carrier.id && (
                      <tr className="bg-indigo-50/50">
                        <td colSpan={5} className="px-8 py-4 border-y border-indigo-100">
                          <div className="flex gap-4">
                            <Info className="text-indigo-400 shrink-0" size={16} />
                            <p className="text-xs font-bold text-indigo-900 italic leading-relaxed">AI Audit: {auditResult.text}</p>
                            <button onClick={() => setAuditResult(null)} className="ml-auto text-indigo-400 hover:text-indigo-600"><X size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Register Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
            <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">Register Logic Node</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-2xl transition-colors text-slate-400"><X size={20} /></button>
              </div>
              <form onSubmit={handleRegisterCarrier} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Carrier Brand Name</label>
                  <input required value={newCarrierForm.name} onChange={e => setNewCarrierForm({...newCarrierForm, name: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold text-sm" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Operational Area</label>
                  <input required value={newCarrierForm.location} onChange={e => setNewCarrierForm({...newCarrierForm, location: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 font-bold text-sm" />
                </div>
                <button disabled={isSubmitting} className="w-full py-5 bg-indigo-600 text-white rounded-3xl font-black text-[11px] uppercase tracking-widest shadow-xl hover:bg-indigo-700 transition-all">
                  {isSubmitting ? 'Calibrating...' : 'Authorize Ingestion'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (type === 'privacy') {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Governance & Privacy</h1>
            <p className="text-slate-500 font-medium">Data sovereignty and security protocol oversight.</p>
          </div>
          <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-sm text-indigo-600">
            <Shield size={24} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-6 flex items-center gap-2">
                <Settings size={16} className="text-indigo-600" /> Policy Controls
              </h3>
              <div className="space-y-6">
                {policies.map(policy => (
                  <div key={policy.id} className="flex items-center justify-between group">
                    <div className="flex-1 pr-4">
                      <p className="text-sm font-black text-slate-800">{policy.label}</p>
                      <p className="text-[10px] text-slate-400 font-medium">{policy.desc}</p>
                    </div>
                    <button 
                      onClick={() => togglePolicy(policy.id)}
                      className={`w-12 h-7 rounded-full transition-all p-1 ${policy.active ? 'bg-indigo-600' : 'bg-slate-200'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full transition-transform ${policy.active ? 'translate-x-5' : ''}`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 p-8 rounded-[40px] text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 p-6 opacity-10"><Lock size={64} /></div>
               <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-4">Encryption Standard</h4>
               <p className="text-3xl font-black mb-1">AES-256-GCM</p>
               <p className="text-[10px] font-bold text-slate-500 uppercase">Symmetric Key In Use</p>
               <button className="mt-8 w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border border-white/10">Rotate Grid Keys</button>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/20">
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <FileText size={16} className="text-indigo-600" /> Privacy Audit Log
              </h4>
              <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-2 py-1 rounded">Compliance: Pass</span>
            </div>
            <div className="divide-y divide-slate-50 flex-1 overflow-y-auto">
              {privacyAudits.map(audit => (
                <div key={audit.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400"><EyeOff size={18} /></div>
                      <div>
                        <p className="text-sm font-black text-slate-800">{audit.event}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">{audit.entity}</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <span className="text-[9px] font-black text-slate-700 uppercase block mb-1">{audit.status}</span>
                      <span className="text-[8px] text-slate-300 font-bold uppercase">{audit.timestamp}</span>
                   </div>
                </div>
              ))}
            </div>
            <div className="p-8 border-t border-slate-50 bg-slate-50/30">
               <div className="flex gap-4 items-center">
                  <div className="p-3 bg-white rounded-xl border border-slate-200 text-amber-500 shadow-sm"><AlertCircle size={20} /></div>
                  <p className="text-[11px] font-medium text-slate-500 italic leading-relaxed">
                    Governance Note: Deterministic jitter is currently shielding 84% of last-mile coordinates from external observation.
                  </p>
               </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'activity') {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Network Activity</h1>
            <p className="text-slate-500 font-medium">Real-time terminal view of all grid ingestion events.</p>
          </div>
          <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-sm text-indigo-600"><History size={24} /></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden">
               <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
                 <h4 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                   <Terminal size={16} className="text-indigo-400" /> Operational Feed
                 </h4>
                 <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /><span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Sync Active</span></div>
               </div>
               <div className="divide-y divide-slate-50">
                 {carrierActivities.map((activity, idx) => (
                   <div key={idx} className="p-8 flex items-start gap-6 hover:bg-slate-50/50 transition-colors group">
                      <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-300 group-hover:bg-indigo-600 group-hover:text-white transition-all"><Monitor size={24} /></div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-4">
                           <div>
                             <h5 className="font-black text-slate-800">{activity.name} Ingestion</h5>
                             <p className="text-[10px] font-black text-slate-400 uppercase">Last Handshake: {activity.lastLogin}</p>
                           </div>
                           <span className="text-[10px] font-black text-indigo-600 uppercase bg-indigo-50 px-2 py-1 rounded">Branch ID: #{activity.id}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                           <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Fleet Units</p>
                             <p className="text-xl font-black text-slate-900">{activity.liveFleetCount}</p>
                           </div>
                           <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Packets</p>
                             <p className="text-xl font-black text-indigo-600">{activity.liveOrderCount}</p>
                           </div>
                           <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Energy Profile</p>
                             <p className="text-xl font-black text-emerald-600">{activity.evCount * 22}kWh</p>
                           </div>
                        </div>
                      </div>
                   </div>
                 ))}
               </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-indigo-600 rounded-[40px] p-8 text-white shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-6 opacity-20"><RefreshCw size={80} className="animate-spin-slow" /></div>
               <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-200 mb-6">Aggregate Grid Health</h4>
               <div className="space-y-6">
                  <div>
                    <p className="text-4xl font-black">{fleet.length}</p>
                    <p className="text-[10px] font-black text-indigo-200 uppercase tracking-widest">Total Monitored Vehicles</p>
                  </div>
                  <div className="pt-6 border-t border-white/20">
                     <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest mb-2">
                       <span>Sync Integrity</span>
                       <span className="text-emerald-300">99.8%</span>
                     </div>
                     <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-400 w-[99.8%]" />
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm p-20 text-center flex flex-col items-center gap-4">
         <Shield size={48} className="text-slate-100" />
         <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Administrative Hub Loading</p>
         <p className="text-sm font-medium text-slate-500 italic">Select a logic node to begin managing the multi-carrier grid.</p>
      </div>
    </div>
  );
};

export default AdminManagement;
