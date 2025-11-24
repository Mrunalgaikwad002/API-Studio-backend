const { getSupabaseClient } = require("../libs/supabase");

function sanitizeKeyValueRows(rows = []) {
  if (!Array.isArray(rows)) {
    return [];
  }

  return rows
    .filter((row) => row && row.enabled !== false && row.key)
    .map((row) => ({
      key: row.key,
      value: row.value ?? "",
    }));
}

function normalizeRequestPayload(payload) {
  return {
    url: payload.url,
    method: payload.method,
    headers: sanitizeKeyValueRows(payload.headers),
    params: sanitizeKeyValueRows(payload.params),
    body: payload.body ?? "",
  };
}

async function recordHistoryEntry({ userId, request, response, duration }) {
  if (!userId) {
    return;
  }

  const client = getSupabaseClient();
  const normalizedRequest = normalizeRequestPayload(request);

  const entry = {
    user_id: userId,
    url: normalizedRequest.url,
    method: normalizedRequest.method,
    status: response?.status ?? null,
    duration_ms: Math.round(duration ?? 0),
    request: normalizedRequest,
    response_body: response?.body ?? null,
  };

  const { error } = await client.from("history").insert(entry);
  if (error) {
    throw error;
  }
}

async function listHistory({ userId, limit = 20 }) {
  if (!userId) {
    return [];
  }

  const client = getSupabaseClient();
  const { data, error } = await client
    .from("history")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    url: row.url,
    method: row.method,
    status: row.status,
    durationMs: row.duration_ms,
    createdAt: row.created_at,
    request: row.request,
  }));
}

async function clearHistory({ userId }) {
  if (!userId) {
    return 0;
  }

  const client = getSupabaseClient();
  const { error, count } = await client
    .from("history")
    .delete({ count: "exact" })
    .eq("user_id", userId);

  if (error) {
    throw error;
  }

  return count ?? 0;
}

module.exports = {
  recordHistoryEntry,
  listHistory,
  clearHistory,
};


