const express = require("express");
const { supabase } = require("../config/supabase");
const { asyncHandler } = require("../utils/async-handler");
const { ok, fail } = require("../utils/http");

const router = express.Router();

router.get(
  "/:gpId/setup",
  asyncHandler(async (req, res) => {
    const { gpId } = req.params;
    const { data, error } = await supabase.from("gps").select("*").eq("id", gpId).maybeSingle();
    if (error) return fail(res, error.message, 500);
    return ok(res, data);
  })
);

router.post(
  "/setup",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const row = {
      id: payload.id || `gp-${Date.now()}`,
      taluk_id: payload.talukId,
      taluk_name: payload.talukName,
      gp_name: payload.gpName,
      households: payload.households ?? 0,
      shops: payload.shops ?? 0,
      institutions: payload.institutions ?? 0,
      pdo_contact: payload.pdoContact,
      is_complete: !!payload.isComplete,
      created_at: payload.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("gps")
      .upsert(row, { onConflict: "id" })
      .select("*")
      .single();

    if (error) return fail(res, error.message, 500);
    return ok(res, data, 201);
  })
);

router.get(
  "/:gpId/waste-entries",
  asyncHandler(async (req, res) => {
    const { gpId } = req.params;
    const { data, error } = await supabase
      .from("daily_waste_entries")
      .select("*")
      .eq("gp_id", gpId)
      .order("date", { ascending: false });

    if (error) return fail(res, error.message, 500);
    return ok(res, data || []);
  })
);

router.post(
  "/waste-entry",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const row = {
      id: payload.id || `we-${Date.now()}`,
      gp_id: payload.gpId,
      date: payload.date,
      households_covered: payload.householdsCovered ?? 0,
      shops_covered: payload.shopsCovered ?? 0,
      wet_waste: payload.wetWaste ?? 0,
      dry_waste: payload.dryWaste ?? 0,
      sanitary_waste: payload.sanitaryWaste ?? 0,
      stored_waste: payload.storedWaste ?? 0,
      dispatched_waste: payload.dispatchedWaste ?? 0,
      created_at: payload.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase.from("daily_waste_entries").insert(row).select("*").single();

    if (error) return fail(res, error.message, 500);
    return ok(res, data, 201);
  })
);

router.post(
  "/supervisors",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const row = {
      id: payload.id || `sup-${Date.now()}`,
      name: payload.name,
      contact: payload.contact,
      gp_id: payload.gpId,
      mrf_id: payload.mrfId || null,
      created_at: payload.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase.from("supervisors").insert(row).select("*").single();

    if (error) return fail(res, error.message, 500);
    return ok(res, data, 201);
  })
);

router.post(
  "/vehicles",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const row = {
      id: payload.id || `v-${Date.now()}`,
      uuid: payload.uuid,
      registration_number: payload.registrationNumber,
      vehicle_type: payload.vehicleType,
      condition: payload.condition,
      gp_id: payload.gpId || payload.assignedTo,
      mrf_id: null,
      created_at: payload.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase.from("vehicles").insert(row).select("*").single();

    if (error) return fail(res, error.message, 500);
    return ok(res, data, 201);
  })
);

router.post(
  "/requests",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const row = {
      id: payload.id || `req-${Date.now()}`,
      gp_id: payload.gpId,
      gp_name: payload.gpName,
      mrf_id: payload.mrfId,
      quantity: payload.quantity,
      status: payload.status || "pending",
      scheduled_date: payload.scheduledDate || null,
      scheduled_time: payload.scheduledTime || null,
      vehicle_id: payload.vehicleId || null,
      created_at: payload.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase.from("waste_requests").insert(row).select("*").single();

    if (error) return fail(res, error.message, 500);
    return ok(res, data, 201);
  })
);

module.exports = router;
