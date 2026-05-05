const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function isPublishableKey(key) {
  if (!key) return false;
  const k = String(key).toLowerCase();
  return k.includes("publishable") || k.startsWith("sb_publishable_") || k.startsWith("sb_") && k.includes("publishable");
}

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment variables");
}

if (isPublishableKey(supabaseKey)) {
  throw new Error(
    "SUPABASE_SERVICE_ROLE_KEY appears to be a publishable/anon key. Replace it with the project's service_role key (Project → Settings → API). Do NOT expose the service role key to clients."
  );
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

module.exports = { supabase };
