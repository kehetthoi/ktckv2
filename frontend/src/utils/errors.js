export const getApiErrorMessage = (error, fallbackMessage) => {
  const responseMessage = error?.response?.data?.message;
  return typeof responseMessage === 'string' && responseMessage
    ? responseMessage
    : fallbackMessage;
};

export const isFormValidationError = (error) =>
  Array.isArray(error?.errorFields);
