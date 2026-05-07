const { supabase } = require("../config/supabase");
const { randomBytes, scryptSync, timingSafeEqual } = require("crypto");

let cachedUserTable = null;

function isMissingTableError(error) {
  if (!error) return false;
  const msg = String(error.message || "").toLowerCase();
  return msg.includes("could not find the table") || msg.includes("relation") || msg.includes("does not exist");
}

function mapUserRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    role: row.role,
    talukId: row.taluk_id,
    gpId: row.gp_id,
    mrfId: row.mrf_id,
    createdAt: row.created_at,
  };
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!password || !storedHash) return false;
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;
  const derived = scryptSync(password, salt, 64).toString("hex");
  return timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(derived, "hex"));
}

async function resolveUserTable() {
  if (cachedUserTable) return cachedUserTable;

  const candidates = ["app_users", "profiles"];

  for (const table of candidates) {
    const { error } = await supabase.from(table).select("id").limit(1);
    if (!error) {
      cachedUserTable = table;
      return table;
    }
    // If the error indicates the table is missing, try the next candidate.
    if (isMissingTableError(error)) {
      continue;
    }
    // Any other error (permissions, RLS, network) should be surfaced to caller.
    throw error;
  }

  throw new Error(
    "Neither app_users nor profiles table exists in Supabase. Create the table using the SQL migration at backend/migrations/001_create_app_users.sql or create a compatible 'profiles' table in your Supabase project. Also ensure SUPABASE_SERVICE_ROLE_KEY is set to the project's service_role key (Project → Settings → API)."
  );
}

async function findByUsername(username) {
  const table = await resolveUserTable();
  const { data, error } = await supabase
    .from(table)
    .select("id, username, role, taluk_id, gp_id, mrf_id, created_at, password_hash")
    .eq("username", username)
    .maybeSingle();

  return {
    data: mapUserRow(data),
    passwordHash: data?.password_hash || null,
    error,
    table,
  };
}

async function createUser({ username, password, role, assignedTo }) {
  const table = await resolveUserTable();

  const base = {
    username,
    role,
    taluk_id: assignedTo?.talukId || null,
    gp_id: assignedTo?.gpId || null,
    mrf_id: assignedTo?.mrfId || null,
    password_hash: password ? hashPassword(password) : null,
    created_at: new Date().toISOString(),
  };

  const payload =
    table === "app_users"
      ? {
          id: `user-${Date.now()}`,
          ...base,
        }
      : base;

  const { data, error } = await supabase
    .from(table)
    .insert(payload)
    .select("id, username, role, taluk_id, gp_id, mrf_id, created_at")
    .single();

  return { data: mapUserRow(data), error, table };
}

async function listUsers() {
  const table = await resolveUserTable();
  const { data, error } = await supabase
    .from(table)
    .select("id, username, role, taluk_id, gp_id, mrf_id, created_at")
    .order("created_at", { ascending: false });

  return { data: (data || []).map(mapUserRow), error, table };
}

async function deleteUserById(userId) {
  const table = await resolveUserTable();
  const { error } = await supabase.from(table).delete().eq("id", userId);
  return { error, table };
}

async function updateUserById(userId, updates) {
  const table = await resolveUserTable();
  const payload = {};

  if (updates.talukId !== undefined) payload.taluk_id = updates.talukId;
  if (updates.gpId !== undefined) payload.gp_id = updates.gpId;
  if (updates.mrfId !== undefined) payload.mrf_id = updates.mrfId;

  const { data, error } = await supabase
    .from(table)
    .update(payload)
    .eq("id", userId)
    .select("id, username, role, taluk_id, gp_id, mrf_id, created_at")
    .single();

  return { data: mapUserRow(data), error, table };
}

module.exports = {
  findByUsername,
  createUser,
  listUsers,
  deleteUserById,
  updateUserById,
  verifyPassword,
};
