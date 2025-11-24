const { URL } = require("url");

function buildUrlWithParams(baseUrl, params = []) {
  try {
    const url = new URL(baseUrl);
    params
      .filter((item) => item.enabled !== false && item.key)
      .forEach((param) => {
        url.searchParams.set(param.key, param.value);
      });
    return url.toString();
  } catch (err) {
    throw new Error(`Invalid URL: ${baseUrl}`);
  }
}

function sanitizeHeaders(headers = []) {
  return headers
    .filter((item) => item.enabled !== false && item.key)
    .reduce((acc, header) => {
      acc[header.key] = header.value;
      return acc;
    }, {});
}

function safeJsonParse(body) {
  if (!body) return undefined;
  try {
    return JSON.parse(body);
  } catch (err) {
    return undefined;
  }
}

module.exports = {
  buildUrlWithParams,
  sanitizeHeaders,
  safeJsonParse,
};

