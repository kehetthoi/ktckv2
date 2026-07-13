export const sendError = (res, statusCode, message, error) => {
  const payload = { message };
  if (error !== undefined) {
    payload.error = error;
  }
  return res.status(statusCode).json(payload);
};
