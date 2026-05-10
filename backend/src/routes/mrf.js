const express = require("express");
const { supabase } = require("../config/supabase");
const { asyncHandler } = require("../utils/async-handler");
const { ok, fail } = require("../utils/http");

const router = express.Router();

router.get(
  "/:mrfId/setup",
  asyncHandler(async (req, res) => {
    const { mrfId } = req.params;
    const { data, error } = await supabase.from("mrfs").select("*").eq("id", mrfId).maybeSingle();
    if (error) return fail(res, error.message, 500);
    return ok(res, data);
  })
);

// Get MRF setup by user (for operator first-time login)
router.get(
  "/user/:userId/setup",
  asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const { data, error } = await supabase
      .from("mrfs")
      .select("*")
      .eq("created_by_user_id", userId)
      .maybeSingle();
    
    if (error) return fail(res, error.message, 500);
    return ok(res, data);
  })
);

router.post(
  "/setup",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const userId = payload.userId;

    if (!userId) {
      return fail(res, "userId is required", 400);
    }

    // Check if user already has an MRF setup
    const { data: existing, error: checkError } = await supabase
      .from("mrfs")
      .select("id, is_complete")
      .eq("created_by_user_id", userId)
      .maybeSingle();

    if (checkError && checkError.code !== "PGRST116") {
      // PGRST116 is "no rows returned" - that's fine
      return fail(res, checkError.message, 500);
    }

    if (existing) {
      // User already has a setup - prevent editing if it's complete
      if (existing.is_complete) {
        return fail(
          res,
          "MRF setup is already complete and cannot be modified",
          403
        );
      }
      // If not complete, allow update
      const updates = {
        taluk_id: payload.talukId,
        mrf_name: payload.mrfName,
        operator_name: payload.operatorName,
        manpower: payload.manpower ?? 0,
        contact: payload.contact,
        is_complete: !!payload.isComplete,
      };

      if (payload.zpId) {
        updates.zp_id = payload.zpId;
      }

      const { data, error } = await supabase
        .from("mrfs")
        .update(updates)
        .eq("id", existing.id)
        .select("*")
        .single();

      if (error) return fail(res, error.message, 500);
      return ok(res, data, 200);
    }

    // New setup - create it
    const row = {
      id: payload.id || `mrf-${Date.now()}`,
      taluk_id: payload.talukId,
      mrf_name: payload.mrfName,
      operator_name: payload.operatorName,
      manpower: payload.manpower ?? 0,
      contact: payload.contact,
      is_complete: !!payload.isComplete,
      created_by_user_id: userId,
      created_at: payload.createdAt || new Date().toISOString(),
    };

    // Only include zp_id if it has a valid value (avoid foreign key constraint error)
    if (payload.zpId) {
      row.zp_id = payload.zpId;
    }

    const { data, error } = await supabase
      .from("mrfs")
      .insert(row)
      .select("*")
      .single();

    if (error) return fail(res, error.message, 500);
    return ok(res, data, 201);
  })
);

router.post(
  "/financials",
  asyncHandler(async (req, res) => {

    const payload = req.body || {};

    const row = {
      id: payload.id || `fin-${Date.now()}`,

      mrf_id: payload.mrfId,

      date: payload.date,

      plastic_sold: payload.plasticSold || 0,
      plastic_revenue: payload.plasticRevenue || 0,

      rdf: payload.rdf || 0,
      rdf_revenue: payload.rdfRevenue || 0,

      road_usage: payload.roadUsage || 0,
      road_usage_revenue: payload.roadUsageRevenue || 0,

      other_waste: payload.otherWaste || 0,
      other_revenue: payload.otherRevenue || 0,

      total_revenue: payload.totalRevenue || 0,

      expenses: payload.expenses || 0,

      profit_loss:
        (payload.totalRevenue || 0) -
        (payload.expenses || 0),

      created_at:
        payload.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("financial_entries")
      .insert(row)
      .select("*")
      .single();

    if (error) return fail(res, error.message, 500);

    return ok(res, data, 201);
  })
);

router.get(
  "/:mrfId/requests",
  asyncHandler(async (req, res) => {
    const { mrfId } = req.params;
    const { data, error } = await supabase
      .from("waste_requests")
      .select("*")
      .eq("mrf_id", mrfId)
      .order("created_at", { ascending: false });

    if (error) return fail(res, error.message, 500);
    return ok(res, data || []);
  })
);

router.patch(
  "/requests/:requestId",
  asyncHandler(async (req, res) => {
    const { requestId } = req.params;
    const { status, date, time, vehicleId } = req.body || {};

    const updates = {
      status,
      scheduled_date: date || null,
      scheduled_time: time || null,
      vehicle_id: vehicleId || null,
    };

    const { data, error } = await supabase
      .from("waste_requests")
      .update(updates)
      .eq("id", requestId)
      .select("*")
      .single();

    if (error) return fail(res, error.message, 500);
    return ok(res, data);
  })
);

router.post(
  "/received",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const row = {
      id: payload.id || `wr-${Date.now()}`,
      mrf_id: payload.mrfId,
      request_id: payload.requestId,
      gp_id: payload.gpId,
      gp_name: payload.gpName,
      weighbridge_weight: payload.weighbridgeWeight,
      received_date: payload.receivedDate,
      created_at: payload.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase.from("waste_received").insert(row).select("*").single();

    if (error) return fail(res, error.message, 500);
    return ok(res, data, 201);
  })
);

router.post(
  "/vehicles",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    
    if (!payload.registrationNumber || !payload.mrfId) {
      return fail(res, "registrationNumber and mrfId are required", 400);
    }

    const registrationNumber = String(payload.registrationNumber).trim().toUpperCase();

    // Enforce uniqueness at API level as well (helps even if DB migration is pending).
    const { data: existingVehicle, error: existingVehicleError } = await supabase
      .from("vehicles")
      .select("id")
      .eq("registration_number", registrationNumber)
      .maybeSingle();

    if (existingVehicleError && existingVehicleError.code !== "PGRST116") {
      return fail(res, existingVehicleError.message, 500);
    }

    if (existingVehicle) {
      return fail(res, "Vehicle registration number already exists", 409);
    }

    const row = {
      id: payload.id || `mv-${Date.now()}`,
      registration_number: registrationNumber,
      vehicle_type: payload.vehicleType,
      condition: payload.condition,
      gp_id: null,
      mrf_id: payload.mrfId,
      created_at: payload.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase.from("vehicles").insert(row).select("*").single();

    if (error) {
      if (error.code === "23505") {
        return fail(res, "Vehicle registration number already exists", 409);
      }
      return fail(res, error.message, 500);
    }
    return ok(res, data, 201);
  })
);

// Get vehicles by MRF ID
router.get(
  "/:mrfId/vehicles",
  asyncHandler(async (req, res) => {
    const { mrfId } = req.params;
    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .eq("mrf_id", mrfId)
      .order("created_at", { ascending: false });

    if (error) return fail(res, error.message, 500);
    return ok(res, data || []);
  })
);

// Update vehicle
router.patch(
  "/vehicles/:vehicleId",
  asyncHandler(async (req, res) => {
    const { vehicleId } = req.params;
    const payload = req.body || {};

    const registrationNumber = payload.registrationNumber
      ? String(payload.registrationNumber).trim().toUpperCase()
      : undefined;

    if (registrationNumber) {
      const { data: duplicateVehicle, error: duplicateVehicleError } = await supabase
        .from("vehicles")
        .select("id")
        .eq("registration_number", registrationNumber)
        .neq("id", vehicleId)
        .maybeSingle();

      if (duplicateVehicleError && duplicateVehicleError.code !== "PGRST116") {
        return fail(res, duplicateVehicleError.message, 500);
      }

      if (duplicateVehicle) {
        return fail(res, "Vehicle registration number already exists", 409);
      }
    }

    const updates = {
      registration_number: registrationNumber,
      vehicle_type: payload.vehicleType,
      condition: payload.condition,
    };

    // Remove undefined fields
    Object.keys(updates).forEach(key => updates[key] === undefined && delete updates[key]);

    const { data, error } = await supabase
      .from("vehicles")
      .update(updates)
      .eq("id", vehicleId)
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return fail(res, "Vehicle registration number already exists", 409);
      }
      return fail(res, error.message, 500);
    }
    return ok(res, data);
  })
);

// Delete vehicle
router.delete(
  "/vehicles/:vehicleId",
  asyncHandler(async (req, res) => {
    const { vehicleId } = req.params;

    const { error } = await supabase
      .from("vehicles")
      .delete()
      .eq("id", vehicleId);

    if (error) return fail(res, error.message, 500);
    return ok(res, { message: "Vehicle deleted successfully" });
  })
);

module.exports = router;
