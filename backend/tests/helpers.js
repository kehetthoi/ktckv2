import { vi } from "vitest";

// Minimal Express response stub whose chainable methods are spies.
export const mockRes = () => {
  const res = {};
  res.status = vi.fn(() => res);
  res.json = vi.fn(() => res);
  return res;
};

// Builds a chainable Mongoose query stub. Every chained method returns the
// same object, and the terminal `.sort()` resolves to `result`.
export const mockQuery = (result) => {
  const query = {};
  query.populate = vi.fn(() => query);
  query.skip = vi.fn(() => query);
  query.limit = vi.fn(() => query);
  query.sort = vi.fn(() => Promise.resolve(result));
  return query;
};

// Builds a Mongoose session stub with spies for the transaction lifecycle.
export const mockSession = () => ({
  startTransaction: vi.fn(),
  commitTransaction: vi.fn().mockResolvedValue(undefined),
  abortTransaction: vi.fn().mockResolvedValue(undefined),
  endSession: vi.fn(),
});
