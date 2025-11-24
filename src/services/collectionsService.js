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

async function listCollections({ userId } = {}) {
  const client = getSupabaseClient();

  let query = client
    .from("collections")
    .select("id,name,created_at,collection_items(count)")
    .order("created_at", { ascending: false });

  if (userId) {
    query = query.eq("user_id", userId);
  }

  const { data, error } = await query;
  if (error) {
    throw error;
  }

  return (data ?? []).map((collection) => ({
    id: collection.id,
    name: collection.name,
    createdAt: collection.created_at,
    itemCount: collection.collection_items?.[0]?.count ?? 0,
  }));
}

async function createCollection({ name, userId } = {}) {
  const client = getSupabaseClient();
  const payload = { name };

  if (userId) {
    payload.user_id = userId;
  }

  const { data, error } = await client
    .from("collections")
    .insert(payload)
    .select("id,name,created_at")
    .single();

  if (error) {
    throw error;
  }

  return {
    id: data.id,
    name: data.name,
    createdAt: data.created_at,
    itemCount: 0,
  };
}

async function addCollectionItem(collectionId, { name, request, userId }) {
  const client = getSupabaseClient();
  const normalizedRequest = normalizeRequestPayload(request);
  const payload = {
    collection_id: collectionId,
    name: name ?? normalizedRequest.url,
    request: normalizedRequest,
    url: normalizedRequest.url,
    method: normalizedRequest.method,
  };

  if (userId) {
    payload.user_id = userId;
  }

  const { data, error } = await client
    .from("collection_items")
    .insert(payload)
    .select("id,collection_id,name,created_at")
    .single();

  if (error) {
    throw error;
  }

  return {
    id: data.id,
    collectionId: data.collection_id,
    name: data.name,
    createdAt: data.created_at,
  };
}

module.exports = {
  listCollections,
  createCollection,
  addCollectionItem,
};


