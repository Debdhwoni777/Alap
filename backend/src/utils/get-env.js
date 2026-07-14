export const getEnv = (key, defaultValue = "") => {
  const val = process.env[key] ?? defaultValue;

  if (!val) {
    throw new Error(`Missing env variable: ${key}`);
  }

  return val;
};