const express = require("express");
const { supabase } = require("../config/supabase");
const { asyncHandler } = require("../utils/async-handler");
const { ok, fail } = require("../utils/http");

const router = express.Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { data, error } = await supabase
      .from("complaints")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return fail(res, error.message, 500);
    return ok(res, data || []);
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const row = {
      id: payload.id || `c-${Date.now()}`,
      raised_by: payload.raisedBy,
      raised_by_role: payload.raisedByRole,
      subject: payload.subject,
      description: payload.description,
      status: payload.status || "open",
      created_at: payload.createdAt || new Date().toISOString(),
      updated_at: payload.updatedAt || new Date().toISOString(),
    };

    const { data, error } = await supabase.from("complaints").insert(row).select("*").single();

    if (error) return fail(res, error.message, 500);
    return ok(res, data, 201);
  })
);

router.patch(
  "/:complaintId",
  asyncHandler(async (req, res) => {
    const { complaintId } = req.params;
    const { status } = req.body || {};

    const { data, error } = await supabase
      .from("complaints")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", complaintId)
      .select("*")
      .single();

    if (error) return fail(res, error.message, 500);
    return ok(res, data);
  })
);

router.delete(
  "/:complaintId",
  asyncHandler(async (req, res) => {
    const { complaintId } = req.params;

    const { error } = await supabase
      .from("complaints")
      .delete()
      .eq("id", complaintId);

    if (error) return fail(res, error.message, 500);
    return ok(res, { id: complaintId });
  })
);

module.exports = router;
