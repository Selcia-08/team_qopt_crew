
import React, { useState, useRef, useEffect } from 'react';
import { 
  Package, Search, Filter, Upload, Download, Plus, Clock, 
  MapPin, CheckCircle2, MoreHorizontal, Loader2, X, AlertCircle,
  Calendar, Weight, ChevronRight, Trash2, Zap, CheckCircle, RotateCcw,
  ShieldCheck,
  EyeOff
} from 'lucide-react';
import { doc, setDoc, deleteDoc, updateDoc, collection } from "firebase/firestore";
import { db } from "../firebase";
import { Parcel, User } from '../types';

interface UserOrderManagementProps {
  user: User;
  orders: Parcel[];
  setOrders: React.Dispatch<React.SetStateAction<Parcel[]>>;
}

const UserOrderManagement: React.FC<UserOrderManagementProps> = ({ user, orders, setOrders }) => {
  const isAdmin = user.role === 'CityAdmin' || user.role === 'Admin';
  const carrierId = 'c1'; 

  const [activeTab, setActiveTab] = useState('active');
  const [isUploading, setIsUploading] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [uploadFeedback, setUploadFeedback] = useState<{ count: number; type: 'success' | 'error'; message?: string } | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    address: '',
    weight: '',
    priority: 'Medium' as 'High' | 'Medium' | 'Low',
    deadline: ''
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleBulkUploadClick = () => {
    fileInputRef.current?.click();
  };

  const processCSV = (csvText: string) => {
    const lines = csvText.split('\n');
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const newParcels: Parcel[] = [];

    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      const values = lines[i].split(',').map(v => v.trim());
      
      const id = `UP-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
      const address = values[headers.indexOf('address')] || 'Unknown Destination';
      const weight = parseFloat(values[headers.indexOf('weight')]) || 1.0;
      const priority = (values[headers.indexOf('priority')] || 'Medium') as 'High' | 'Medium' | 'Low';
      const deadlineVal = values[headers.indexOf('deadline')];
      
      let deadline = new Date(Date.now() + 86400000).toISOString();
      if (deadlineVal) {
        const d = new Date(deadlineVal);
        if (!isNaN(d.getTime())) {
          deadline = d.toISOString();
        }
      }

      newParcels.push({
        id,
        carrierId: isAdmin ? 'c2' : carrierId,
        weight: isNaN(weight) ? 1.0 : weight,
        volume: (isNaN(weight) ? 1.0 : weight) * 0.05,
        destination: { lat: 13.0827, lng: 80.2707, address },
        priority,
        deadline,
        status: 'Pending',
      });
    }
    return newParcels;
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadFeedback(null);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      try {
        const newParcels = processCSV(text);
        // Persist to Firestore
        for (const p of newParcels) {
          await setDoc(doc(db, "orders", p.id), p);
        }
        setUploadFeedback({ count: newParcels.length, type: 'success' });
      } catch (err) {
        setUploadFeedback({ count: 0, type: 'error', message: 'Schema Conflict in Ingestion' });
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleCreateSingle = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    setUploadFeedback(null);
    
    try {
      const weightNum = parseFloat(formData.weight);
      if (isNaN(weightNum) || weightNum <= 0) {
        throw new Error("Logic Error: Payload mass must be a positive float.");
      }

      let deadlineISO = '';
      if (!formData.deadline) {
        deadlineISO = new Date(Date.now() + 86400000).toISOString();
      } else {
        const d = new Date(`${formData.deadline}T23:59:59`);
        if (isNaN(d.getTime())) {
          throw new Error("Invalid SLA Node: Calendar coordinate is unreadable.");
        }
        deadlineISO = d.toISOString();
      }

      const id = `SN-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
      const newParcel: Parcel = {
        id,
        carrierId: isAdmin ? 'c2' : carrierId,
        weight: weightNum,
        volume: weightNum * 0.045,
        destination: { 
          lat: 13.0827 + (Math.random() - 0.5) * 0.05, 
          lng: 80.2707 + (Math.random() - 0.5) * 0.05, 
          address: formData.address 
        },
        priority: formData.priority,
        deadline: deadlineISO,
        status: 'Pending',
      };

      // Persist to Firestore
      await setDoc(doc(db, "orders", id), newParcel);

      setIsUploading(false);
      setIsCreateModalOpen(false);
      setUploadFeedback({ count: 1, type: 'success', message: `Order #${newParcel.id} Committed to Grid` });
      setFormData({ address: '', weight: '', priority: 'Medium', deadline: '' });

    } catch (err: any) {
      setIsUploading(false);
      setUploadFeedback({ 
        count: 0, 
        type: 'error', 
        message: err.message || 'Validation Protocol Failure' 
      });
    }
  };

  const updateOrderStatus = async (id: string, status: Parcel['status']) => {
    try {
      await updateDoc(doc(db, "orders", id), { status });
      setActiveMenuId(null);
    } catch (e) {
      console.error("Update failed", e);
    }
  };

  const deleteOrder = async (id: string) => {
    try {
      await deleteDoc(doc(db, "orders", id));
      setActiveMenuId(null);
    } catch (e) {
      console.error("Delete failed", e);
    }
  };

  const visibleOrders = isAdmin 
    ? orders 
    : orders.filter(o => o.carrierId === carrierId);

  const filteredOrders = visibleOrders.filter(order => {
    if (activeTab === 'active') return order.status === 'Pending';
    if (activeTab === 'optimized') return order.status === 'Optimized';
    if (activeTab === 'delivered') return order.status === 'Delivered';
    return true;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept=".csv" 
        onChange={handleFileChange}
      />

      {/* CREATE SINGLE MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setIsCreateModalOpen(false)} />
          <div className="bg-white/95 backdrop-blur-2xl w-full max-w-xl rounded-[40px] shadow-[0_40px_100px_rgba(0,0,0,0.25)] border border-white overflow-hidden relative z-10 animate-in zoom-in-95 duration-300">
            <div className="p-10">
              <div className="flex justify-between items-start mb-10">
                <div className="flex gap-4 items-center">
                  <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-200">
                    <Plus size={28} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">{isAdmin ? 'City Dispatch' : 'Carrier Asset Ingestion'}</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{isAdmin ? 'Global Manifest Entry' : 'Confidential Entry'}</p>
                  </div>
                </div>
                <button onClick={() => setIsCreateModalOpen(false)} className="p-3 hover:bg-slate-100 rounded-2xl transition-colors text-slate-400">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateSingle} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Drop-off Node Address</label>
                  <div className="relative group">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={18} />
                    <input 
                      required
                      placeholder="e.g. 102 Mount Road, Chennai"
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-sm"
                      value={formData.address}
                      onChange={e => setFormData({...formData, address: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Payload Weight (KG)</label>
                    <div className="relative group">
                      <Weight className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={18} />
                      <input 
                        required
                        type="number"
                        step="any"
                        placeholder="0.00"
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-sm"
                        value={formData.weight}
                        onChange={e => setFormData({...formData, weight: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">SLA Deadline Date</label>
                    <div className="relative group">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" size={18} />
                      <input 
                        required
                        type="date"
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-bold text-sm"
                        value={formData.deadline}
                        onChange={e => setFormData({...formData, deadline: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Priority Strategy</label>
                  <div className="flex gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-100">
                    {(['Low', 'Medium', 'High'] as const).map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setFormData({...formData, priority: p})}
                        className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${formData.priority === p ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isUploading}
                  className="w-full py-5 bg-slate-900 text-white rounded-[24px] font-black text-xs uppercase tracking-[0.2em] shadow-2xl hover:bg-black transition-all mt-4 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isUploading ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle2 size={20} />}
                  {isUploading ? 'Executing Logic Pipeline...' : 'Commit to Pipeline'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* HEADER CONTROLS */}
      <div className="flex flex-col md:flex-row gap-6 items-end justify-between bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 p-3 bg-indigo-50 text-indigo-400 rounded-br-2xl border-r border-b border-indigo-100">
          {isAdmin ? <ShieldCheck size={18} /> : <EyeOff size={18} />}
        </div>
        <div className="space-y-2 relative z-10 pl-6">
          <h3 className="text-2xl font-black text-slate-800 tracking-tight">
            {isAdmin ? 'Global Order Lifecycle' : 'Confidential My Orders'}
          </h3>
          <p className="text-slate-500 text-sm font-medium">
            {isAdmin ? 'Monitoring all inter-carrier synchronized grid assets.' : 'Isolated carrier view ensuring business data sovereignty.'}
          </p>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto relative z-10">
          <button 
            onClick={handleBulkUploadClick}
            disabled={isUploading}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-4 border-2 border-slate-100 rounded-2xl font-black text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-50"
          >
            {isUploading ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
            {isUploading ? 'Calibrating...' : 'Bulk Upload'}
          </button>
          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl shadow-indigo-100 transition-all hover:bg-indigo-700"
          >
            <Plus size={20} /> {isAdmin ? 'Dispatch Unit' : 'Create Single'}
          </button>
        </div>

        {uploadFeedback && (
          <div className={`absolute inset-0 flex items-center justify-between px-8 animate-in slide-in-from-top duration-300 z-20 ${uploadFeedback.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'} text-white`}>
            <div className="flex items-center gap-4">
              {uploadFeedback.type === 'success' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
              <p className="font-black uppercase tracking-widest text-[10px]">
                {uploadFeedback.message || (uploadFeedback.type === 'success' 
                  ? `Protocol Success: ${uploadFeedback.count} Data Points Synchronized` 
                  : 'Critical Failure: Schema Parsing Error')}
              </p>
            </div>
            <button onClick={() => setUploadFeedback(null)} className="p-2 hover:bg-white/10 rounded-full">
              <X size={20} />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center gap-8 px-8 border-b border-slate-100">
            {['active', 'optimized', 'delivered'].map(tab => (
              <button 
                key={tab} 
                onClick={() => setActiveTab(tab)}
                className={`py-6 text-xs font-black uppercase tracking-[0.2em] relative transition-colors ${activeTab === tab ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {tab}
                <span className="ml-2 px-2 py-0.5 bg-slate-100 rounded-md text-[9px] text-slate-500">
                  {visibleOrders.filter(o => 
                    tab === 'active' ? o.status === 'Pending' : 
                    tab === 'optimized' ? o.status === 'Optimized' : 
                    o.status === 'Delivered'
                  ).length}
                </span>
                {activeTab === tab && <div className="absolute bottom-0 left-0 w-full h-1 bg-indigo-600 rounded-t-full" />}
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-50 min-h-[400px]">
            {filteredOrders.length > 0 ? filteredOrders.map(order => (
              <div key={order.id} className="p-8 flex flex-col md:flex-row items-center gap-8 hover:bg-slate-50/50 transition-colors group animate-in fade-in slide-in-from-left-4 duration-300">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${order.carrierId === carrierId ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'} group-hover:scale-110`}>
                  <Package size={28} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-black text-lg text-slate-800">#{order.id}</h4>
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${order.priority === 'High' ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}>{order.priority}</span>
                    {isAdmin && (
                      <span className="px-2 py-1 bg-slate-100 rounded text-[8px] font-black text-slate-400 uppercase tracking-widest">Carrier: {order.carrierId}</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500 font-medium">
                    <span className="flex items-center gap-2"><MapPin size={14} className="text-slate-400" /> {order.destination?.address || 'N/A'}</span>
                    <span className="flex items-center gap-2"><Clock size={14} className="text-slate-400" /> SLA: {new Date(order.deadline).toLocaleDateString()}</span>
                    <span className="text-indigo-600 font-bold">{order.weight}kg</span>
                  </div>
                </div>
                <div className="flex items-center gap-4 relative">
                  <div className="text-right">
                    <p className={`text-[10px] font-black uppercase tracking-widest ${order.status === 'Pending' ? 'text-amber-500' : order.status === 'Optimized' ? 'text-indigo-500' : 'text-emerald-500'}`}>{order.status}</p>
                    <p className="text-xs text-slate-400 font-medium italic">
                      {isAdmin ? 'Admin Verified' : (order.id.startsWith('UP-') ? 'Imported' : 'Direct Entry')}
                    </p>
                  </div>
                  
                  <div className="relative">
                    <button 
                      onClick={() => setActiveMenuId(activeMenuId === order.id ? null : order.id)}
                      className={`p-3 rounded-xl transition-all ${activeMenuId === order.id ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                    >
                      <MoreHorizontal size={20} />
                    </button>
                    
                    {activeMenuId === order.id && (
                      <div 
                        ref={menuRef}
                        className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-[60] animate-in zoom-in-95 duration-200"
                      >
                        <div className="px-4 py-2 border-b border-slate-50 mb-1">
                          <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">{isAdmin ? 'Governance Control' : 'Asset Status'}</p>
                        </div>
                        
                        {order.status === 'Pending' && (
                          <button 
                            onClick={() => updateOrderStatus(order.id, 'Optimized')}
                            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-indigo-50 transition-colors text-indigo-600"
                          >
                            <Zap size={16} />
                            <span className="text-xs font-black uppercase tracking-widest">{isAdmin ? 'Approve Optimization' : 'Execute Solver'}</span>
                          </button>
                        )}
                        
                        {(order.status === 'Optimized' || (isAdmin && order.status === 'Pending')) && (
                          <button 
                            onClick={() => updateOrderStatus(order.id, 'Delivered')}
                            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-emerald-50 transition-colors text-emerald-600"
                          >
                            <CheckCircle size={16} />
                            <span className="text-xs font-black uppercase tracking-widest">{isAdmin ? 'Verify Completion' : 'Mark Fulfilled'}</span>
                          </button>
                        )}
                        
                        {order.status !== 'Pending' && (
                          <button 
                            onClick={() => updateOrderStatus(order.id, 'Pending')}
                            className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors text-slate-600"
                          >
                            <RotateCcw size={16} />
                            <span className="text-xs font-black uppercase tracking-widest">Revert Logic</span>
                          </button>
                        )}
                        
                        <div className="my-1 border-t border-slate-50"></div>
                        
                        <button 
                          onClick={() => deleteOrder(order.id)}
                          className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-red-50 transition-colors text-red-600"
                        >
                          <Trash2 size={16} />
                          <span className="text-xs font-black uppercase tracking-widest">Purge Manifest</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center py-32 text-slate-400 space-y-4">
                <div className="p-6 bg-slate-50 rounded-full border-2 border-dashed border-slate-200">
                   <Package size={48} className="opacity-20" />
                </div>
                <div className="text-center">
                  <p className="font-black uppercase tracking-widest text-xs">No assets detected</p>
                  <p className="text-[10px] font-bold">Initiate an ingestion sequence to populate the manifest.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserOrderManagement;
