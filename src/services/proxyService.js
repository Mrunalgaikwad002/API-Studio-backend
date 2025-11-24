const fetch = (...args) =>
  import("node-fetch").then(({ default: nodeFetch }) => nodeFetch(...args));
const { buildUrlWithParams, sanitizeHeaders } = require("../utils/http");

async function forwardRequest(payload) {
  const targetUrl = buildUrlWithParams(payload.url, payload.params);
  const headers = sanitizeHeaders(payload.headers);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), payload.timeout);

  const requestInit = {
    method: payload.method,
    headers,
    signal: controller.signal,
  };

  if (payload.body && payload.method !== "GET") {
    requestInit.body = payload.body;
  }

  try {
    const response = await fetch(targetUrl, requestInit);
    const rawBody = await response.text();
    let parsedBody = rawBody;

    try {
      parsedBody = JSON.parse(rawBody);
    } catch {
      // keep text body
    }

    return {
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
      body: parsedBody,
    };
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = {
  forwardRequest,
};

