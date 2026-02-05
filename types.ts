
export interface Parcel {
  id: string;
  carrierId: string;
  weight: number;
  volume: number;
  destination: { lat: number; lng: number; address: string };
  priority: 'High' | 'Medium' | 'Low';
  deadline: string;
  status: 'Pending' | 'Optimized' | 'Delivered';
  co2Saved?: number;
  originalEta?: string;
  customerAnonymized?: boolean;
}

export interface AIRanking {
  rankId: string;
  alias: string;
  sustainabilityScore: number;
  efficiencyScore: number;
  isCurrentUser: boolean;
}

export interface PrivacyAudit {
  timestamp: string;
  action: string;
  fieldsRedacted: string[];
  noiseLevel: string;
}

export interface Carrier {
  id: string;
  name: string;
  email: string;
  location: string;
  consentLevel: 'None' | 'Partial' | 'Full';
  sharedAssets: number;
  totalVehicles: number;
  activeOrders: number;
  performance: number;
  privacySettings: {
    maskLocation: boolean;
    anonymizeParcels: boolean;
    hideRevenue: boolean;
    protectOwnership: boolean;
    dataProcessingMode: 'Raw' | 'DeterministicMask' | 'ZeroKnowledge'; // Renamed from aiProcessingMode
  };
}

export interface Vehicle {
  id: string;
  carrierId: string;
  name: string;
  type: 'EV' | 'Hybrid' | 'Diesel';
  capacity: number;
  currentLoad: number;
  efficiency: number;
  status: 'Active' | 'Idle' | 'In Maintenance';
  currentLocation?: { lat: number; lng: number };
}

export interface RiskEvent {
  id: string;
  type: 'Traffic' | 'Weather' | 'Regulation';
  severity: 'High' | 'Medium' | 'Low';
  message: string;
  impactRadius: number;
  location: { lat: number; lng: number };
}

export interface UserAccount {
  id: string;
  email: string;
  role: 'Admin' | 'Carrier' | 'Dispatcher' | 'CityAdmin';
  name: string;
  status: 'Active' | 'Inactive';
  lastLogin: string;
}

export interface User {
  email: string;
  role: 'Admin' | 'Carrier' | 'Dispatcher' | 'CityAdmin';
}
