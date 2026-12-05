import crypto from "crypto";

/**
 * Attaches a request correlation ID for traceable server logs without leaking internals.
 */
export function attachCorrelationId(req, res, next) {
  const incoming = req.headers["x-correlation-id"];
  const correlationId =
    typeof incoming === "string" && /^[a-zA-Z0-9_-]{8,64}$/.test(incoming)
      ? incoming
      : crypto.randomUUID();

  req.correlationId = correlationId;
  res.setHeader("X-Correlation-Id", correlationId);
  next();
}

/**
 * Handles unmatched API routes with a safe 404 envelope.
 */
export function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    code: "NOT_FOUND",
    message: "Resource not found",
    correlationId: req.correlationId,
  });
}

/**
 * Central Express error handler. Never exposes raw stack traces or database internals.
 */
export function errorHandler(err, req, res, next) {
  const correlationId = req.correlationId || crypto.randomUUID();

  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      code: "INVALID_JSON",
      message: "Malformed JSON request body",
      correlationId,
    });
  }

  if (err?.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      code: "PAYLOAD_TOO_LARGE",
      message: "Request body exceeds maximum allowed size",
      correlationId,
    });
  }

  // Log diagnostic summary server-side only (avoid secrets/tokens)
  console.error(
    JSON.stringify({
      level: "error",
      correlationId,
      method: req.method,
      path: req.originalUrl,
      name: err?.name || "Error",
      message: err?.message || "Unexpected error",
    })
  );

  const statusCode =
    Number.isInteger(err?.statusCode) && err.statusCode >= 400 && err.statusCode < 600
      ? err.statusCode
      : 500;

  return res.status(statusCode).json({
    success: false,
    code: statusCode >= 500 ? "INTERNAL_ERROR" : err?.code || "REQUEST_ERROR",
    message:
      statusCode >= 500
        ? "An unexpected error occurred. Please try again later."
        : err?.message || "Request could not be completed",
    correlationId,
  });
}
