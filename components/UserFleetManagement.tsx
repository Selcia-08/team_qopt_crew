
import React, { useState } from 'react';
import { Truck, PlusCircle, Edit, Trash, Fuel, Activity, Clock, X, Loader2, CheckCircle2 } from 'lucide-react';
import { doc, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase";
import { Vehicle } from '../types';

interface UserFleetManagementProps {
  fleet: Vehicle[];
  setFleet: (newFleet: Vehicle[]) => void;
}

const UserFleetManagement: React.FC<UserFleetManagementProps> = ({ fleet, setFleet }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    type: 'EV' as 'EV' | 'Hybrid' | 'Diesel',
    capacity: ''
  });

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const id = `V-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
      const newUnit: Vehicle = {
        id,
        carrierId: 'c1',
        name: formData.name,
        type: formData.type,
        capacity: parseInt(formData.capacity) || 0,
        currentLoad: 0,
        efficiency: formData.type === 'EV' ? 0.02 : formData.type === 'Hybrid' ? 0.08 : 0.15,
        status: 'Idle',
        currentLocation: { lat: 13.0827, lng: 80.2707 }
      };

      // Persist to Firestore
      await setDoc(doc(db, "fleet", id), newUnit);

      setIsSubmitting(false);
      setIsModalOpen(false);
      setFormData({ name: '', type: 'EV', capacity: '' });
    } catch (e) {
      console.error("Fleet ingestion failed", e);
      setIsSubmitting(false);
    }
  };

  const removeVehicle = async (id: string) => {
    try {
      await deleteDoc(doc(db, "fleet", id));
    } catch (e) {
      console.error("Removal failed", e);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header with Add Button */}
      <div className="flex flex-col md:flex-row gap-6 items-center justify-between bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mt-16" />
        <div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tight">Manage Your Fleet</h3>
          <p className="text-slate-500 text-sm font-medium">Register assets, track maintenance, and view unit efficiency.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black shadow-xl shadow-emerald-100 transition-all active:scale-95"
        >
          <PlusCircle size={20} /> Add New Unit
        </button>
      </div>

      {/* Fleet Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {fleet.map(v => (
          <div key={v.id} className="bg-white rounded-[32px] border border-slate-200 p-8 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-24 h-24 blur-3xl -mr-12 -mt-12 transition-colors ${v.status === 'Active' ? 'bg-emerald-400/20' : 'bg-slate-400/20'}`} />
            
            <div className="flex justify-between items-start mb-6">
              <div className={`p-4 rounded-2xl shadow-sm ${v.type === 'EV' ? 'bg-emerald-100 text-emerald-600' : v.type === 'Hybrid' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                <Truck size={28} />
              </div>
              <div className="flex gap-1 relative z-10">
                <button className="p-2 text-slate-300 hover:text-indigo-600 transition-colors"><Edit size={16} /></button>
                <button 
                  onClick={() => removeVehicle(v.id)}
                  className="p-2 text-slate-300 hover:text-red-600 transition-colors"
                >
                  <Trash size={16} />
                </button>
              </div>
            </div>

            <h4 className="text-xl font-black text-slate-800 mb-1">{v.name}</h4>
            <div className="flex items-center gap-2 mb-6">
              <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest ${v.status === 'Active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-500'}`}>{v.status}</span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{v.type} MANIFOLD</span>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Load Factor</span>
                <span className="text-xs font-black text-slate-700">{v.capacity > 0 ? Math.round((v.currentLoad / v.capacity) * 100) : 0}%</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${v.type === 'EV' ? 'bg-emerald-500' : 'bg-indigo-500'}`} 
                  style={{ width: `${v.capacity > 0 ? (v.currentLoad / v.capacity) * 100 : 0}%` }} 
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-slate-400"><Fuel size={14} /><span className="text-[10px] font-black uppercase tracking-widest">Efficiency</span></div>
                  <p className="text-sm font-black">{v.efficiency} kg/km</p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-slate-400"><Clock size={14} /><span className="text-[10px] font-black uppercase tracking-widest">Cap</span></div>
                  <p className="text-sm font-black">{v.capacity} kg</p>
                </div>
              </div>
            </div>
          </div>
        ))}
        {fleet.length === 0 && (
          <div className="col-span-full py-20 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[40px] flex flex-col items-center justify-center text-slate-400 italic font-medium">
            No assets registered. Click 'Add New Unit' to begin.
          </div>
        )}
      </div>

      {/* Registration Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setIsModalOpen(false)} />
          <div className="bg-white/95 backdrop-blur-2xl w-full max-w-lg rounded-[40px] shadow-2xl border border-white overflow-hidden relative z-10 animate-in zoom-in-95 duration-300">
            <div className="p-10">
              <div className="flex justify-between items-start mb-10">
                <div className="flex gap-4 items-center">
                  <div className="w-14 h-14 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-emerald-200">
                    <Truck size={28} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Asset Ingestion</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">New Unit Registration</p>
                  </div>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-3 hover:bg-slate-100 rounded-2xl transition-colors text-slate-400">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddVehicle} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Unit Display Name</label>
                  <input 
                    required
                    placeholder="e.g. Swift-EV-Express-05"
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all font-bold text-sm"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Drive Manifold</label>
                    <select 
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:ring-4 focus:ring-emerald-500/10 appearance-none"
                      value={formData.type}
                      onChange={e => setFormData({...formData, type: e.target.value as any})}
                    >
                      <option value="EV">Electric (EV)</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Diesel">Diesel</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Max Payload (KG)</label>
                    <input 
                      required
                      type="number"
                      placeholder="800"
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-sm"
                      value={formData.capacity}
                      onChange={e => setFormData({...formData, capacity: e.target.value})}
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-5 bg-slate-900 text-white rounded-[24px] font-black text-xs uppercase tracking-[0.2em] shadow-2xl hover:bg-black transition-all mt-4 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : <CheckCircle2 size={20} />}
                  {isSubmitting ? 'Validating Unit Specs...' : 'Authorize Registration'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserFleetManagement;
