
import React, { useState } from 'react';
import { 
  Shield, Handshake, Lock, EyeOff, CheckCircle, Database, 
  TrendingDown, Users, Send, MessageSquare, ShieldCheck, 
  Key, LockIcon
} from 'lucide-react';
import { MOCK_CARRIERS } from '../constants';

const CollaborationPanel: React.FC = () => {
  const [activeCarrier, setActiveCarrier] = useState(MOCK_CARRIERS[0]);
  const [messages, setMessages] = useState([
    { id: '1', from: 'Swift Logistics', text: 'Confirmed receipt of cross-carrier batch #992', timestamp: '10:42 AM' },
    { id: '2', from: 'GreenWay Delivery', text: 'Adjusting capacity for the South Zone disaster event.', timestamp: '11:15 AM' }
  ]);
  const [input, setInput] = useState('');

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setMessages([...messages, { id: Date.now().toString(), from: 'My Carrier', text: input, timestamp: 'Just now' }]);
    setInput('');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-12">
      {/* Privacy & Anti-Competition Headers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-indigo-900 p-8 rounded-[40px] text-white flex flex-col justify-between relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
          <div className="relative z-10">
            <div className="inline-flex p-3 bg-white/10 rounded-2xl mb-4"><ShieldCheck size={28} /></div>
            <h3 className="text-3xl font-black tracking-tighter mb-2">Data Sovereignty Control</h3>
            <p className="text-indigo-200 text-sm font-medium max-w-sm">Prevent revenue loss and customer poaching with zero-knowledge collaboration protocols.</p>
          </div>
          <div className="flex gap-4 mt-8">
            <div className="px-4 py-2 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border border-white/10">
              <Lock size={12} /> End-to-End Encrypted
            </div>
            <div className="px-4 py-2 bg-emerald-500/20 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border border-emerald-500/20 text-emerald-400">
              <CheckCircle size={12} /> Customer Identity Shielded
            </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm flex flex-col justify-center">
          <div className="text-center space-y-2">
            <Key className="mx-auto text-indigo-600 mb-2" size={32} />
            <h4 className="font-black text-slate-800">Access Control</h4>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Authentication Level: AES-256</p>
            <button className="w-full mt-4 py-3 bg-slate-900 text-white rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all">
              Rotate Encryption Keys
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Messenger Panel */}
        <div className="lg:col-span-1 bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[500px]">
          <div className="p-6 border-b border-slate-100 flex items-center gap-3">
            <MessageSquare size={18} className="text-indigo-600" />
            <h4 className="font-black text-slate-800 text-xs uppercase tracking-wider">Inter-Carrier Comms</h4>
          </div>
          <div className="flex-1 p-4 space-y-4 overflow-y-auto custom-scrollbar">
            {messages.map(m => (
              <div key={m.id} className="space-y-1">
                <div className="flex justify-between items-center px-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase">{m.from}</span>
                  <span className="text-[8px] text-slate-300 font-bold">{m.timestamp}</span>
                </div>
                <div className={`p-3 rounded-2xl text-xs font-medium ${m.from === 'My Carrier' ? 'bg-indigo-600 text-white rounded-tr-none ml-4' : 'bg-slate-50 text-slate-700 rounded-tl-none mr-4'}`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={sendMessage} className="p-4 border-t border-slate-100 flex gap-2">
            <input 
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Encrypted message..." 
              className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-xs font-bold outline-none focus:border-indigo-500"
            />
            <button type="submit" className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all"><Send size={16} /></button>
          </form>
        </div>

        {/* Business Shield Settings */}
        <div className="lg:col-span-2 bg-white rounded-[32px] border border-slate-200 shadow-sm p-8">
          <h4 className="font-black text-slate-800 text-lg mb-6 flex items-center gap-2">
            <Shield className="text-indigo-600" size={24} /> Business Protection Configuration
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              {[
                { label: 'Redact End-Customer Names', desc: 'Prevents customer poaching by collaborators', icon: Users },
                { label: 'Revenue/Margin Privacy', desc: 'Hide per-package billing value from shared pools', icon: TrendingDown },
                { label: 'Regulatory Audit Log', desc: 'Track all inter-carrier asset swaps for compliance', icon: Database },
                { label: 'Disaster/Risk Auto-Sync', desc: 'Stream real-time traffic/weather into routing', icon: Shield }
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 group">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all"><item.icon size={18} /></div>
                  <div className="flex-1">
                    <p className="text-sm font-black text-slate-800">{item.label}</p>
                    <p className="text-[10px] text-slate-500 font-medium leading-relaxed">{item.desc}</p>
                  </div>
                  <input type="checkbox" defaultChecked className="mt-1 w-5 h-5 accent-indigo-600" />
                </div>
              ))}
            </div>
            
            <div className="bg-slate-900 rounded-3xl p-6 text-indigo-100 flex flex-col justify-between">
              <div>
                <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 mb-4">Encryption Summary</h5>
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="opacity-50">Transport Protocol:</span>
                    <span className="font-mono bg-white/10 px-2 py-1 rounded">TLS 1.3</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="opacity-50">Asset-Link Security:</span>
                    <span className="font-mono bg-white/10 px-2 py-1 rounded">AES-256-GCM</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="opacity-50">Data Anonymization:</span>
                    <span className="text-emerald-400 font-black">ACTIVE</span>
                  </div>
                </div>
              </div>
              <div className="mt-8 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-[10px] leading-relaxed italic opacity-70">
                "By enabling Data Sovereignty, your carrier revenue and end-customer relationships are protected via Differential Privacy noise injected into the shared quantum solver pool."
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CollaborationPanel;
