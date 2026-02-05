
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  Handshake, 
  Menu,
  Leaf,
  Loader2,
  Truck,
  Package,
  Shield,
  Activity,
  Navigation,
  Calculator,
  Zap,
  ChevronDown,
  Cpu,
  History,
  LogOut,
  UserCheck,
  ShieldCheck
} from 'lucide-react';
import { collection, onSnapshot, query } from "firebase/firestore";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { db, auth } from "./firebase";
import Dashboard from './components/Dashboard';
import AdminManagement from './components/AdminManagement';
import RoutePlanner from './components/RoutePlanner';
import CollaborationPanel from './components/CollaborationPanel';
import UserFleetManagement from './components/UserFleetManagement';
import UserOrderManagement from './components/UserOrderManagement';
import LiveTrackingMap from './components/LiveTrackingMap';
import HybridOptimization from './components/HybridOptimization';
import { User, Vehicle, Parcel } from './types';
import { MOCK_VEHICLES, MOCK_PARCELS, MOCK_USERS } from './constants';

type AdminView = 'dashboard' | 'optimize' | 'carriers' | 'orders' | 'tracking' | 'solver' | 'privacy' | 'activity';
type UserView = 'dashboard' | 'tracking' | 'fleet' | 'orders' | 'planner' | 'collaboration';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [activeAdminView, setActiveAdminView] = useState<AdminView>('dashboard');
  const [activeUserView, setActiveUserView] = useState<UserView>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [globalFleet, setGlobalFleet] = useState<Vehicle[]>(MOCK_VEHICLES);
  const [globalOrders, setGlobalOrders] = useState<Parcel[]>(MOCK_PARCELS);

  // Monitor Firebase Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // Map email to role for the demo
        const role = firebaseUser.email === 'admin@gmail.com' ? 'CityAdmin' : 'Carrier';
        setUser({ email: firebaseUser.email || '', role });
      } else {
        setUser(null);
      }
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  // Real-time Firestore Sync for Orders and Fleet
  useEffect(() => {
    if (!user) return;
    const ordersQuery = query(collection(db, "orders"));
    const fleetQuery = query(collection(db, "fleet"));

    const unsubOrders = onSnapshot(ordersQuery, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Parcel));
      if (ordersData.length > 0) setGlobalOrders(ordersData);
    });

    const unsubFleet = onSnapshot(fleetQuery, (snapshot) => {
      const fleetData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vehicle));
      if (fleetData.length > 0) setGlobalFleet(fleetData);
    });

    return () => {
      unsubOrders();
      unsubFleet();
    };
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsAuthenticating(true);
    try {
      // Note: This requires the users to be registered in your Firebase Console
      // with the passwords '123456'.
      await signInWithEmailAndPassword(auth, loginForm.email, loginForm.password);
    } catch (error: any) {
      // Fallback for demo if Firebase project users aren't set up yet
      if (
        (loginForm.email === 'admin@gmail.com' || loginForm.email === 'user@gmail.com') && 
        loginForm.password === '123456'
      ) {
        const role = loginForm.email === 'admin@gmail.com' ? 'CityAdmin' : 'Carrier';
        setUser({ email: loginForm.email, role });
      } else {
        setLoginError('Authentication failed. Check logic node credentials.');
      }
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (e) {
      setUser(null);
    }
  };

  const prefill = (role: 'Admin' | 'User') => {
    setLoginForm({ 
      email: role === 'Admin' ? 'admin@gmail.com' : 'user@gmail.com', 
      password: '123456' 
    });
  };

  const adminNav = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'activity', name: 'Network Activity', icon: History },
    { id: 'solver', name: 'Route Engineering', icon: Cpu },
    { id: 'optimize', name: 'Hybrid Engine', icon: Zap },
    { id: 'carriers', name: 'Carrier Network', icon: Shield },
    { id: 'orders', name: 'Global Orders', icon: Package },
    { id: 'tracking', name: 'Live Tracking', icon: Navigation },
    { id: 'privacy', name: 'Governance', icon: Calculator },
  ];

  const userNav = [
    { id: 'dashboard', name: 'My Dashboard', icon: LayoutDashboard },
    { id: 'tracking', name: 'Live Grid', icon: Navigation },
    { id: 'fleet', name: 'My Fleet', icon: Truck },
    { id: 'orders', name: 'My Orders', icon: Package },
    { id: 'planner', name: 'Route Status', icon: MapIcon },
    { id: 'collaboration', name: 'Collaboration Hub', icon: Handshake },
  ];

  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <Loader2 className="text-indigo-500 animate-spin" size={48} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-100 via-slate-50 to-emerald-50">
        <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-900 p-10 text-white text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
            <div className="inline-flex p-4 bg-white/15 rounded-3xl mb-6 backdrop-blur-md relative z-10 border border-white/20">
              <ShieldCheck size={48} className="text-emerald-400" />
            </div>
            <h1 className="text-4xl font-black tracking-tight relative z-10">QuantumMiles</h1>
            <p className="text-indigo-100 mt-2 relative z-10 font-bold opacity-80 uppercase tracking-widest text-[10px]">Deterministic Logistics Platform</p>
          </div>
          <div className="p-10 space-y-8">
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest">Logic Node Email</label>
                <input 
                  type="email" 
                  required 
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest">Auth Key</label>
                <input 
                  type="password" 
                  required 
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                />
              </div>
              {loginError && <p className="text-xs font-bold text-red-500 text-center uppercase tracking-widest">{loginError}</p>}
              <button 
                type="submit" 
                disabled={isAuthenticating}
                className="w-full py-5 bg-slate-900 hover:bg-black text-white rounded-2xl font-black shadow-xl transition-all flex items-center justify-center gap-2"
              >
                {isAuthenticating ? <Loader2 className="animate-spin" size={20} /> : 'Authenticate Logic'}
              </button>
            </form>
            <div className="flex gap-2">
              <button onClick={() => prefill('Admin')} className="flex-1 py-3 text-[10px] font-black uppercase tracking-widest border-2 border-slate-100 rounded-xl hover:bg-slate-50 transition-colors text-slate-600">Admin</button>
              <button onClick={() => prefill('User')} className="flex-1 py-3 text-[10px] font-black uppercase tracking-widest border-2 border-slate-100 rounded-xl hover:bg-slate-50 transition-colors text-slate-600">User</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const activeNav = user.role === 'CityAdmin' || user.role === 'Admin' ? adminNav : userNav;
  const activeViewId = user.role === 'CityAdmin' || user.role === 'Admin' ? activeAdminView : activeUserView;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static`}>
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center gap-4 px-2 py-6 mb-8">
            <div className="p-3 bg-emerald-500 rounded-xl shadow-lg shadow-emerald-100"><Leaf size={24} className="text-white" /></div>
            <h1 className="font-black text-lg tracking-tight text-slate-800">QuantumMiles</h1>
          </div>
          
          <nav className="flex-1 space-y-1">
            {activeNav.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    (user.role === 'CityAdmin' || user.role === 'Admin') ? setActiveAdminView(item.id as AdminView) : setActiveUserView(item.id as UserView);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${activeViewId === item.id ? 'bg-slate-50 text-indigo-600 font-bold' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 font-medium'}`}
                >
                  <Icon size={18} />
                  <span className="text-sm">{item.name}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto pt-8 border-t border-slate-100 space-y-3">
             <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-4 px-4 py-3 text-red-400 hover:bg-red-50 rounded-xl transition-all font-bold text-sm"
            >
              <LogOut size={18} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-8 sticky top-0 z-40">
          <div className="flex items-center gap-6">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden p-3 bg-slate-50 rounded-xl"><Menu size={24} /></button>
            <div className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
              <Activity size={14} className="text-emerald-500 animate-pulse" />
              Quantum Grid Active
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 py-2 px-4 hover:bg-slate-50 rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-100">
              <div className="h-8 w-8 rounded-full overflow-hidden border border-slate-200 bg-slate-50">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`} alt="Avatar" />
              </div>
              <div className="hidden sm:block text-right">
                <p className="text-xs font-black text-slate-900 leading-tight">{user.role === 'CityAdmin' ? 'City Planner' : 'Carrier Lead'}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{user.email}</p>
              </div>
              <ChevronDown size={14} className="text-slate-400" />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-10">
          {(user.role === 'CityAdmin' || user.role === 'Admin') ? (
            <>
              {activeAdminView === 'dashboard' && <Dashboard adminMode onViewOrders={() => setActiveAdminView('orders')} />}
              {activeAdminView === 'activity' && <AdminManagement type="activity" fleet={globalFleet} orders={globalOrders} users={MOCK_USERS} />}
              {activeAdminView === 'solver' && <RoutePlanner user={user} orders={globalOrders} />}
              {activeAdminView === 'optimize' && <HybridOptimization />}
              {activeAdminView === 'carriers' && <AdminManagement type="carriers" fleet={globalFleet} orders={globalOrders} users={MOCK_USERS} />}
              {activeAdminView === 'orders' && <UserOrderManagement user={user} orders={globalOrders} setOrders={setGlobalOrders} />}
              {activeAdminView === 'tracking' && <LiveTrackingMap userRole="Admin" fleet={globalFleet} />}
              {activeAdminView === 'privacy' && <AdminManagement type="privacy" fleet={globalFleet} orders={globalOrders} users={MOCK_USERS} />}
            </>
          ) : (
            <>
              {activeUserView === 'dashboard' && <Dashboard onViewOrders={() => setActiveUserView('orders')} />}
              {activeUserView === 'tracking' && <LiveTrackingMap userRole="Carrier" currentCarrierId="c1" fleet={globalFleet} />}
              {activeUserView === 'fleet' && <UserFleetManagement fleet={globalFleet.filter(v => v.carrierId === 'c1')} setFleet={(newFleet: any) => {
                setGlobalFleet(prev => {
                  const others = prev.filter(v => v.carrierId !== 'c1');
                  return [...others, ...newFleet];
                });
              }} />}
              {activeUserView === 'orders' && <UserOrderManagement user={user} orders={globalOrders} setOrders={setGlobalOrders} />}
              {activeUserView === 'planner' && <RoutePlanner user={user} orders={globalOrders} />}
              {activeUserView === 'collaboration' && <CollaborationPanel />}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
