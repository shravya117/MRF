// Centralized API service layer
// In production, these would make actual fetch/axios calls to your backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
class ApiService {
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const config = {
            headers: {
                "Content-Type": "application/json",
                ...options.headers,
            },
            ...options,
        };
        try {
            const response = await fetch(url, config);
            const text = await response.text();
            let body = null;
            try {
                body = text ? JSON.parse(text) : null;
            }
            catch (parseError) {
                body = null;
            }
            if (!response.ok) {
                const message = body?.message || response.statusText || `HTTP ${response.status}`;
                throw new Error(`API Error: ${message}`);
            }
            return body;
        }
        catch (error) {
            console.error("API request failed:", error);
            throw error;
        }
    }
    // Auth endpoints
    async login(username, password) {
        return this.request("/auth/login", {
            method: "POST",
            body: JSON.stringify({ username, password }),
        });
    }
    async signup(data) {
        return this.request("/auth/signup", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    // GP endpoints
    async getGPSetup(gpId) {
        return this.request(`/gp/${gpId}/setup`);
    }
    async saveGPSetup(data) {
        return this.request("/gp/setup", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async getDailyWasteEntries(gpId) {
        return this.request(`/gp/${gpId}/waste-entries`);
    }
    async saveDailyWasteEntry(data) {
        return this.request("/gp/waste-entry", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async saveSupervisor(data) {
        return this.request("/gp/supervisors", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async saveGPVehicle(data) {
        return this.request("/gp/vehicles", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async createWasteRequest(data) {
        return this.request("/gp/requests", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    // MRF endpoints
    async getMRFSetup(mrfId) {
        return this.request(`/mrf/${mrfId}/setup`);
    }
    async saveMRFSetup(data) {
        return this.request("/mrf/setup", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async getIncomingRequests(mrfId) {
        return this.request(`/mrf/${mrfId}/requests`);
    }
    async updateRequestStatus(requestId, status, data) {
        return this.request(`/mrf/requests/${requestId}`, {
            method: "PATCH",
            body: JSON.stringify({ status, ...data }),
        });
    }
    async saveMRFVehicle(data) {
        return this.request("/mrf/vehicles", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async saveWasteReceived(data) {
        return this.request("/mrf/received", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async saveFinancialEntry(data) {
        return this.request("/mrf/financials", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    // ZP endpoints
    async getZPSetup(zpId) {
        return this.request(`/zp/${zpId}/setup`);
    }
    async saveZPSetup(data) {
        return this.request("/zp/setup", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async getUsers() {
        return this.request("/zp/users");
    }
    async createUser(data) {
        return this.request("/zp/users", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async deleteUser(userId) {
        return this.request(`/zp/users/${userId}`, {
            method: "DELETE",
        });
    }
    async createGPMRFMapping(data) {
        return this.request("/zp/mappings", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async getTaluks() {
        return this.request("/zp/taluks");
    }
    async createTaluk(data) {
        return this.request("/zp/taluks", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async getDashboardMetrics() {
        return this.request("/zp/dashboard");
    }
    // Complaint endpoints
    async getComplaints() {
        return this.request("/complaints");
    }
    async createComplaint(data) {
        return this.request("/complaints", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }
    async updateComplaintStatus(complaintId, status) {
        return this.request(`/complaints/${complaintId}`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        });
    }
}
export const api = new ApiService();
