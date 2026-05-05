const express = require("express");
const { asyncHandler } = require("../utils/async-handler");
const { ok, fail } = require("../utils/http");
const { findByUsername, createUser, verifyPassword } = require("../utils/user-repo");

function formatSupabaseError(error) {
  if (!error) return "Unknown Supabase error";
  const message = String(error.message || "").trim();
  if (message.includes("Invalid API key")) {
    return "Invalid Supabase API key. Verify SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are correct for this Supabase project.";
  }
  if (message.includes("permission") || message.includes("Access denied") || message.includes("RLS")) {
    return "Supabase permission error. Confirm your service role key has the necessary rights and the table policies allow server-side access.";
  }
  return message || "Unknown Supabase error";
}

const router = express.Router();

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return fail(res, "username and password are required", 400);
    }

    const { data, passwordHash, error } = await findByUsername(username);

    if (error) return fail(res, error.message, 500);
    if (!data || !verifyPassword(password, passwordHash)) return fail(res, "Invalid credentials", 401);

    return ok(res, {
      user: {
        id: data.id,
        username: data.username,
        role: data.role,
        talukId: data.taluk_id,
        gpId: data.gp_id,
        mrfId: data.mrf_id,
        createdAt: data.created_at,
      },
      token: null,
    });
  })
);

router.post(
  "/signup",
  asyncHandler(async (req, res) => {
    const { username, password, role, assignedTo } = req.body;

    if (!username || !password || !role) {
      return fail(res, "username, password, and role are required", 400);
    }

    const { data, error } = await createUser({
      username,
      password,
      role,
      assignedTo,
    });

    if (error) {
      console.error("createUser error:", error);
      return fail(res, formatSupabaseError(error), 500, {
        original: error.message,
      });
    }

    return ok(
      res,
      {
        user: {
          id: data.id,
          username: data.username,
          role: data.role,
          talukId: data.taluk_id,
          gpId: data.gp_id,
          mrfId: data.mrf_id,
          createdAt: data.created_at,
        },
      },
      201
    );
  })
);

module.exports = router;
