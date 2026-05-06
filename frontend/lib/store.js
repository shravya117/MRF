import { create } from "zustand";
import { persist } from "zustand/middleware";
import { api } from "./api";
export const useAuthStore = create()(persist((set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    login: async (username, password) => {
        set({ isLoading: true });
        try {
            const result = await api.login(username, password);
            if (result?.user) {
                useDataStore.getState()?.reset?.();
                set({ user: result.user, isAuthenticated: true, isLoading: false });
                useDataStore.getState()?.fetchTaluks?.().catch(() => null);
                return true;
            }
            set({ isLoading: false });
            return false;
        }
        catch (error) {
            set({ isLoading: false });
            return false;
        }
    },
    signup: async (username, password, role, assignedTo) => {
        set({ isLoading: true });
        try {
            await api.signup({
                username,
                password,
                role,
                assignedTo,
            });
            set({ isLoading: false });
            return true;
        }
        catch (error) {
            set({ isLoading: false });
            return false;
        }
    },
    logout: () => {
        set({ user: null, isAuthenticated: false });
        useDataStore.getState()?.reset?.();
    },
}), {
    name: "wms-auth",
}));
// Mock data for demo
const mockTaluks = [
    { id: "taluk-001", name: "Taluk A", zpId: "zp-001" },
    { id: "taluk-002", name: "Taluk B", zpId: "zp-001" },
    { id: "taluk-003", name: "Taluk C", zpId: "zp-001" },
];
const mockWasteRequests = [
    {
        id: "req-001",
        gpId: "gp-001",
        gpName: "Village Panchayat A",
        mrfId: "mrf-001",
        quantity: 500,
        status: "pending",
        createdAt: new Date().toISOString(),
    },
    {
        id: "req-002",
        gpId: "gp-002",
        gpName: "Village Panchayat B",
        mrfId: "mrf-001",
        quantity: 350,
        status: "accepted",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
        id: "req-003",
        gpId: "gp-003",
        gpName: "Village Panchayat C",
        mrfId: "mrf-001",
        quantity: 200,
        status: "scheduled",
        scheduledDate: "2024-02-15",
        scheduledTime: "10:00",
        vehicleId: "v-001",
        createdAt: new Date(Date.now() - 172800000).toISOString(),
    },
];
const mockComplaints = [
    {
        id: "c-001",
        raisedBy: "gp_user",
        raisedByRole: "gp",
        subject: "Delayed Pickup",
        description: "Waste pickup has been delayed by 3 days",
        status: "open",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: "c-002",
        raisedBy: "mrf_user",
        raisedByRole: "mrf",
        subject: "Vehicle Breakdown",
        description: "Collection vehicle KA-01-1234 needs urgent repair",
        status: "in-progress",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date().toISOString(),
    },
];
export const useDataStore = create()(persist((set) => ({
    // Initial State
    gpSetup: null,
    supervisors: [],
    gpVehicles: [],
    dailyWasteEntries: [],
    wasteRequests: mockWasteRequests.filter((r) => r.gpId === "gp-001"),
    mrfSetup: null,
    mrfVehicles: [],
    incomingRequests: mockWasteRequests,
    wasteReceived: [],
    financialEntries: [],
    zpSetup: null,
    users: [],
    gpMrfMappings: [],
    taluks: [],
    complaints: mockComplaints,
    dashboardMetrics: null,
    // GP Actions
    setGPSetup: (setup) => {
        api.saveGPSetup(setup).catch(() => null);
        set({ gpSetup: setup });
    },
    addSupervisor: (supervisor) => {
        api.saveSupervisor(supervisor).catch(() => null);
        set((state) => ({ supervisors: [...state.supervisors, supervisor] }));
    },
    updateSupervisor: (id, updates) => set((state) => ({
        supervisors: state.supervisors.map((s) => s.id === id ? { ...s, ...updates } : s),
    })),
    addGPVehicle: (vehicle) => {
        api.saveGPVehicle(vehicle).catch(() => null);
        set((state) => ({ gpVehicles: [...state.gpVehicles, vehicle] }));
    },
    addDailyWasteEntry: (entry) => {
        api.saveDailyWasteEntry(entry).catch(() => null);
        set((state) => ({
            dailyWasteEntries: [...state.dailyWasteEntries, entry],
        }));
    },
    addWasteRequest: (request) => {
        api.createWasteRequest(request).catch(() => null);
        set((state) => ({
            wasteRequests: [...state.wasteRequests, request],
            incomingRequests: [...state.incomingRequests, request],
        }));
    },
    // MRF Actions
    setMRFSetup: (setup) => {
        api.saveMRFSetup(setup).catch(() => null);
        set({ mrfSetup: setup });
    },
    addMRFVehicle: (vehicle) => {
        api.saveMRFVehicle(vehicle).catch(() => null);
        set((state) => ({ mrfVehicles: [...state.mrfVehicles, vehicle] }));
    },
    updateRequestStatus: (id, status, scheduleData) => {
        api.updateRequestStatus(id, status, scheduleData).catch(() => null);
        set((state) => ({
            incomingRequests: state.incomingRequests.map((r) => r.id === id
                ? {
                    ...r,
                    status,
                    ...(scheduleData && {
                        scheduledDate: scheduleData.date,
                        scheduledTime: scheduleData.time,
                        vehicleId: scheduleData.vehicleId,
                    }),
                }
                : r),
            wasteRequests: state.wasteRequests.map((r) => r.id === id
                ? {
                    ...r,
                    status,
                    ...(scheduleData && {
                        scheduledDate: scheduleData.date,
                        scheduledTime: scheduleData.time,
                        vehicleId: scheduleData.vehicleId,
                    }),
                }
                : r),
        }));
    },
    addWasteReceived: (received) => {
        api.saveWasteReceived(received).catch(() => null);
        set((state) => ({
            wasteReceived: [...state.wasteReceived, received],
        }));
    },
    addFinancialEntry: (entry) => {
        api.saveFinancialEntry(entry).catch(() => null);
        set((state) => ({
            financialEntries: [...state.financialEntries, entry],
        }));
    },
    // ZP Actions
    setZPSetup: (setup) => {
        api.saveZPSetup(setup).catch(() => null);
        set({ zpSetup: setup });
    },
    reset: () => {
        set({
            gpSetup: null,
            supervisors: [],
            gpVehicles: [],
            dailyWasteEntries: [],
            wasteRequests: mockWasteRequests.filter((r) => r.gpId === "gp-001"),
            mrfSetup: null,
            mrfVehicles: [],
            incomingRequests: mockWasteRequests,
            wasteReceived: [],
            financialEntries: [],
            zpSetup: null,
            users: [],
            gpMrfMappings: [],
            taluks: [],
            complaints: mockComplaints,
            dashboardMetrics: null,
        });
    },
    fetchUsers: async () => {
        try {
            const result = await api.getUsers();
            set({ users: result || [] });
            return result || [];
        }
        catch (error) {
            return [];
        }
    },
    createUser: async (user) => {
        try {
            const result = await api.createUser(user);
            if (result) {
                set((state) => ({ users: [result, ...state.users] }));
            }
            return result;
        }
        catch (error) {
            return null;
        }
    },
    deleteUser: async (id) => {
        try {
            await api.deleteUser(id);
            set((state) => ({ users: state.users.filter((u) => u.id !== id) }));
            return true;
        }
        catch (error) {
            return false;
        }
    },
    fetchTaluks: async () => {
        try {
            const result = await api.getTaluks();
            set({ taluks: result || [] });
            return result || [];
        }
        catch (error) {
            return [];
        }
    },
    createTaluk: async (taluk) => {
        try {
            const result = await api.createTaluk(taluk);
            if (result) {
                set((state) => ({ taluks: [result, ...state.taluks] }));
            }
            return result;
        }
        catch (error) {
            return null;
        }
    },
    fetchDashboardMetrics: async () => {
        try {
            const result = await api.getDashboardMetrics();
            set({ dashboardMetrics: result });
            return result;
        }
        catch (error) {
            return null;
        }
    },
    addGPMRFMapping: (mapping) => {
        api.createGPMRFMapping(mapping).catch(() => null);
        set((state) => ({ gpMrfMappings: [...state.gpMrfMappings, mapping] }));
    },
    // Complaint Actions
    addComplaint: (complaint) => {
        api.createComplaint(complaint).catch(() => null);
        set((state) => ({ complaints: [...state.complaints, complaint] }));
    },
    updateComplaintStatus: (id, status) => {
        api.updateComplaintStatus(id, status).catch(() => null);
        set((state) => ({
            complaints: state.complaints.map((c) => c.id === id
                ? { ...c, status, updatedAt: new Date().toISOString() }
                : c),
        }));
    },
}), {
    name: "wms-data",
}));
