/*
 * Loads .env into process.env when the file exists; variables may also come from the environment.
 */
export function loadEnv(path = ".env") {
  try {
    process.loadEnvFile(path);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
