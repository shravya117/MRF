const express = require("express");
const { supabase } = require("../config/supabase");
const { asyncHandler } = require("../utils/async-handler");
const { ok, fail } = require("../utils/http");
const {
  listUsers,
  createUser,
  deleteUserById,
  updateUserById,
} = require("../utils/user-repo");

function isMissingTableError(error) {
  if (!error) return false;
  const message = String(error.message || "").toLowerCase();
  return (
    message.includes("could not find the table") ||
    message.includes("relation") ||
    message.includes("does not exist")
  );
}

const router = express.Router();

router.get(
  "/:zpId/setup",
  asyncHandler(async (req, res) => {
    const { zpId } = req.params;
    const { data, error } = await supabase
      .from("zps")
      .select("*")
      .eq("id", zpId)
      .maybeSingle();
    if (error) return fail(res, error.message, 500);
    return ok(res, data);
  }),
);

router.post(
  "/setup",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const row = {
      id: payload.id || `zp-${Date.now()}`,
      zp_name: payload.zpName,
      contact: payload.contact,
      is_complete: !!payload.isComplete,
      created_at: payload.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("zps")
      .upsert(row, { onConflict: "id" })
      .select("*")
      .single();

    if (error) return fail(res, error.message, 500);
    return ok(res, data, 201);
  }),
);

router.get(
  "/users",
  asyncHandler(async (req, res) => {
    const { data, error } = await listUsers();

    if (error) return fail(res, error.message, 500);
    return ok(res, data || []);
  }),
);

router.post(
  "/users",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const { data, error } = await createUser({
      username: payload.username,
      role: payload.role,
      assignedTo: {
        talukId: payload.talukId,
        gpId: payload.gpId,
        mrfId: payload.mrfId,
      },
    });

    if (error) return fail(res, error.message, 500);
    return ok(res, data, 201);
  }),
);

router.get(
  "/taluks",
  asyncHandler(async (req, res) => {
    const { data, error } = await supabase
      .from("taluks")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) return fail(res, error.message, 500);
    return ok(res, data || []);
  }),
);

router.post(
  "/taluks",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const row = {
      id: payload.id || `taluk-${Date.now()}`,
      zp_id: payload.zpId || null,
      taluk_name: payload.talukName,
      name: payload.talukName,
      contact: payload.contact,
      households: payload.households ?? 0,
      shops: payload.shops ?? 0,
      institutions: payload.institutions ?? 0,
      swm_sheds: payload.swmSheds ?? 0,
      vehicles_count: payload.vehiclesCount ?? 0,
      created_at: payload.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("taluks")
      .insert(row)
      .select("*")
      .single();
    if (error) return fail(res, error.message, 500);
    return ok(res, data, 201);
  }),
);

router.post(
  "/mappings",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const row = {
      id: payload.id || `map-${Date.now()}`,
      gp_id: payload.gpId,
      gp_name: payload.gpName,
      mrf_id: payload.mrfId,
      mrf_name: payload.mrfName,
      created_at: payload.createdAt || new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("gp_mrf_mappings")
      .insert(row)
      .select("*")
      .single();

    if (error) return fail(res, error.message, 500);
    return ok(res, data, 201);
  }),
);

router.patch(
  "/users/:userId",
  asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const payload = req.body || {};
    const { data, error } = await updateUserById(userId, {
      talukId: payload.talukId,
      gpId: payload.gpId,
      mrfId: payload.mrfId,
    });
    if (error) return fail(res, error.message, 500);
    return ok(res, data, 200);
  }),
);

router.delete(
  "/users/:userId",
  asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const { error } = await deleteUserById(userId);
    if (error) return fail(res, error.message, 500);
    return ok(res, { deleted: true });
  }),
);

router.get(
  "/dashboard",
  asyncHandler(async (req, res) => {
    const [taluksQ, gpsQ, vehiclesQ, wasteQ, finQ, swmQ] = await Promise.all([
      supabase
        .from("taluks")
        .select("id, swm_sheds", { count: "exact", head: true }),
      supabase.from("gps").select("households, shops, institutions"),
      supabase.from("vehicles").select("id", { count: "exact", head: true }),
      supabase
        .from("daily_waste_entries")
        .select("wet_waste, dry_waste, sanitary_waste"),
      supabase
        .from("financial_entries")
        .select(
          "plastic_sold, rdf, road_usage, total_revenue, profit_loss, other_waste",
        ),
      supabase.from("taluks").select("swm_sheds"),
    ]);

    if (taluksQ.error && !isMissingTableError(taluksQ.error)) {
      return fail(res, "Failed to load total taluks", 500, {
        error: taluksQ.error.message,
      });
    }
    if (gpsQ.error && !isMissingTableError(gpsQ.error)) {
      return fail(res, "Failed to load GP metrics", 500, {
        error: gpsQ.error.message,
      });
    }
    if (vehiclesQ.error && !isMissingTableError(vehiclesQ.error)) {
      return fail(res, "Failed to load vehicle metrics", 500, {
        error: vehiclesQ.error.message,
      });
    }
    if (wasteQ.error && !isMissingTableError(wasteQ.error)) {
      return fail(res, "Failed to load waste metrics", 500, {
        error: wasteQ.error.message,
      });
    }
    if (finQ.error && !isMissingTableError(finQ.error)) {
      return fail(res, "Failed to load financial metrics", 500, {
        error: finQ.error.message,
      });
    }

    const gps = gpsQ.data || [];
    const waste = wasteQ.data || [];
    const financials = finQ.data || [];
    const swmSheds = swmQ.data || [];

    const totalPlasticSold = financials.reduce(
      (s, r) => s + Number(r.plastic_sold || 0),
      0,
    );
    const totalOtherWaste = financials.reduce(
      (s, r) => s + Number(r.other_waste || 0),
      0,
    );

    const metrics = {
      totalTaluks: taluksQ.count || 0,
      totalGPs: gps.length,
      totalHouseholds: gps.reduce((s, r) => s + (r.households || 0), 0),
      totalShops: gps.reduce((s, r) => s + (r.shops || 0), 0),
      totalInstitutions: gps.reduce((s, r) => s + (r.institutions || 0), 0),
      totalVehicles: vehiclesQ.count || 0,
      totalSwmSheds: swmQ.error
        ? 0
        : swmSheds.reduce((s, r) => s + (r.swm_sheds || 0), 0),
      totalWetWaste: waste.reduce((s, r) => s + Number(r.wet_waste || 0), 0),
      totalDryWaste: waste.reduce((s, r) => s + Number(r.dry_waste || 0), 0),
      totalSanitaryWaste: waste.reduce(
        (s, r) => s + Number(r.sanitary_waste || 0),
        0,
      ),
      totalPlasticSold,
      totalPlasticSentToRDF: financials.reduce(
        (s, r) => s + Number(r.rdf || 0),
        0,
      ),
      totalPlasticSentForRoad: financials.reduce(
        (s, r) => s + Number(r.road_usage || 0),
        0,
      ),
      totalOtherWaste,
      totalOtherNonBiodegradableWaste: totalOtherWaste,
      totalWasteHandled: totalPlasticSold + totalOtherWaste,
      totalRevenue: financials.reduce(
        (s, r) => s + Number(r.total_revenue || 0),
        0,
      ),
      totalProfitLoss: financials.reduce(
        (s, r) => s + Number(r.profit_loss || 0),
        0,
      ),
    };

    return ok(res, metrics);
  }),
);

module.exports = router;
