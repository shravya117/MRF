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

router.post(
  "/setup",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const row = {
      id: payload.id || `mrf-${Date.now()}`,
      taluk_id: payload.talukId,
      zp_id: payload.zpId || null,
      mrf_name: payload.mrfName,
      operator_name: payload.operatorName,
      manpower: payload.manpower ?? 0,
      contact: payload.contact,
      is_complete: !!payload.isComplete,
      created_at: payload.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("mrfs")
      .upsert(row, { onConflict: "id" })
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
  "/vehicles",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const row = {
      id: payload.id || `mv-${Date.now()}`,
      uuid: payload.uuid,
      registration_number: payload.registrationNumber,
      vehicle_type: payload.vehicleType,
      condition: payload.condition,
      gp_id: null,
      mrf_id: payload.mrfId || payload.assignedTo,
      created_at: payload.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase.from("vehicles").insert(row).select("*").single();

    if (error) return fail(res, error.message, 500);
    return ok(res, data, 201);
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
  "/financials",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const row = {
      id: payload.id || `fin-${Date.now()}`,
      mrf_id: payload.mrfId,
      date: payload.date,
      plastic_sold: payload.plasticSold ?? 0,
      plastic_revenue: payload.plasticRevenue ?? 0,
      rdf: payload.rdf ?? 0,
      rdf_revenue: payload.rdfRevenue ?? 0,
      road_usage: payload.roadUsage ?? 0,
      road_usage_revenue: payload.roadUsageRevenue ?? 0,
      other_waste: payload.otherWaste ?? 0,
      other_revenue: payload.otherRevenue ?? 0,
      total_revenue: payload.totalRevenue ?? 0,
      expenses: payload.expenses ?? 0,
      profit_loss: payload.profitLoss ?? 0,
      created_at: payload.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase.from("financial_entries").insert(row).select("*").single();

    if (error) return fail(res, error.message, 500);
    return ok(res, data, 201);
  })
);

module.exports = router;
