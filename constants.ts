
import { Parcel, Carrier, Vehicle, UserAccount } from './types';

export const MOCK_USERS: UserAccount[] = [
  { id: 'u1', name: 'City Planner', email: 'admin@gmail.com', role: 'CityAdmin', status: 'Active', lastLogin: '2026-02-04T10:00:00' },
  { id: 'u2', name: 'Carrier Lead', email: 'user@gmail.com', role: 'Carrier', status: 'Active', lastLogin: '2026-02-04T09:30:00' }
];

export const MOCK_CARRIERS: Carrier[] = [
  { 
    id: 'c1', 
    name: 'Swift Logistics', 
    email: 'ops@swift.com',
    location: 'Chennai Central',
    consentLevel: 'Full', 
    sharedAssets: 50,
    totalVehicles: 50,
    activeOrders: 25000, // Used as capacity in UI
    performance: 40, // Used as % Electric in UI
    privacySettings: { maskLocation: false, anonymizeParcels: false, hideRevenue: false, protectOwnership: false, dataProcessingMode: 'Raw' }
  },
  { 
    id: 'c2', 
    name: 'EcoHaul', 
    email: 'ops@ecohaul.com',
    location: 'Chennai South',
    consentLevel: 'Full', 
    sharedAssets: 30,
    totalVehicles: 30,
    activeOrders: 15000,
    performance: 100,
    privacySettings: { maskLocation: false, anonymizeParcels: false, hideRevenue: false, protectOwnership: false, dataProcessingMode: 'Raw' }
  },
  { 
    id: 'c3', 
    name: 'City Movers', 
    email: 'ops@citymovers.com',
    location: 'T. Nagar',
    consentLevel: 'Partial', 
    sharedAssets: 25,
    totalVehicles: 25,
    activeOrders: 18000,
    performance: 20,
    privacySettings: { maskLocation: true, anonymizeParcels: true, hideRevenue: true, protectOwnership: true, dataProcessingMode: 'DeterministicMask' }
  },
  { 
    id: 'c4', 
    name: 'Green Parcel', 
    email: 'ops@greenparcel.com',
    location: 'Adyar',
    consentLevel: 'Full', 
    sharedAssets: 40,
    totalVehicles: 40,
    activeOrders: 20000,
    performance: 75,
    privacySettings: { maskLocation: false, anonymizeParcels: false, hideRevenue: false, protectOwnership: false, dataProcessingMode: 'Raw' }
  },
  { 
    id: 'c5', 
    name: 'Rapid Transport', 
    email: 'ops@rapid.com',
    location: 'Guindy',
    consentLevel: 'None', 
    sharedAssets: 60,
    totalVehicles: 60,
    activeOrders: 35000,
    performance: 10,
    privacySettings: { maskLocation: true, anonymizeParcels: true, hideRevenue: true, protectOwnership: true, dataProcessingMode: 'ZeroKnowledge' }
  }
];

export const MOCK_PARCELS: Parcel[] = [
  { id: 'p1', carrierId: 'c1', weight: 2.5, volume: 0.1, destination: { lat: 13.0827, lng: 80.2707, address: 'Chennai Central' }, priority: 'High', deadline: '2026-02-04T14:00:00', status: 'Pending' },
  { id: 'p2', carrierId: 'c1', weight: 1.2, volume: 0.05, destination: { lat: 13.0405, lng: 80.2337, address: 'T. Nagar' }, priority: 'Medium', deadline: '2026-02-04T18:00:00', status: 'Pending' },
  { id: 'p3', carrierId: 'c2', weight: 5.0, volume: 0.3, destination: { lat: 12.9716, lng: 80.2454, address: 'Adyar' }, priority: 'High', deadline: '2026-02-04T10:00:00', status: 'Pending' }
];

export const MOCK_VEHICLES: Vehicle[] = [
  { id: 'v1', carrierId: 'c1', name: 'Swift-EV-01', type: 'EV', capacity: 50, currentLoad: 12, efficiency: 0.05, status: 'Active' },
  { id: 'v2', carrierId: 'c2', name: 'Eco-EV-04', type: 'EV', capacity: 80, currentLoad: 35, efficiency: 0.02, status: 'Active' }
];
