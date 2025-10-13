export const errorHandler = (error, req, res, next) => {
  console.error('Error:', error.message);
  res.status(error.status ?? 500).json({ error: error.message ?? 'Internal server error' });
};
