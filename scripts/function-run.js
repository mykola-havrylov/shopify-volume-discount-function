/*
 * Runs the built function on fixtures through `shopify app function run --json` and prints the results.
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const functionPath = "extensions/volume-discount";
const fixturesDir = path.join(functionPath, "tests", "fixtures");
const requested = process.argv.slice(2);
const files = requested.length
  ? requested
  : fs.readdirSync(fixturesDir).filter((file) => file.endsWith(".json"));

for (const file of files) {
  const { payload } = JSON.parse(
    fs.readFileSync(path.join(fixturesDir, file), "utf8"),
  );
  const stdout = execSync(
    `shopify app function run --path ${functionPath} --export ${payload.export} --json`,
    { input: JSON.stringify(payload.input), encoding: "utf8" },
  );
  const result = JSON.parse(stdout);
  console.log(
    JSON.stringify({
      fixture: file,
      instructions: result.instructions,
      size: result.size,
      memoryUsage: result.memory_usage,
      output: result.output,
    }),
  );
}
