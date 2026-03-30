export function sendSuccess(res, message, data = null, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function sendError(res, message, statusCode = 400, stack) {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(stack ? { stack } : {}),
  });
}
