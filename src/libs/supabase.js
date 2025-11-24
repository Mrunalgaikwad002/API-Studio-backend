const { createClient } = require("@supabase/supabase-js");
const { supabaseUrl, supabaseKey } = require("../config/env");

let supabaseClient;

function getSupabaseClient() {
  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Supabase credentials are missing");
  }

  if (!supabaseClient) {
    supabaseClient = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });
  }
  return supabaseClient;
}

async function verifySupabaseConnection() {
  if (!supabaseUrl || !supabaseKey) {
    return false;
  }

  try {
    const client = getSupabaseClient();
    const { data, error } = await client.from("history").select("id").limit(1);
    if (error) {
      throw error;
    }
    return Boolean(data);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn("Supabase verification failed:", err.message);
    return false;
  }
}

module.exports = {
  getSupabaseClient,
  verifySupabaseConnection,
};

