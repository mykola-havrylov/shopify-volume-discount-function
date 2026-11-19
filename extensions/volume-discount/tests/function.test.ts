/*
 * Smoke test: builds the Wasm module and runs it on every fixture, comparing the output.
 */
import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, test } from "vitest";
import {
  buildFunction,
  getFunctionInfo,
  loadFixture,
  loadInputQuery,
  loadSchema,
  runFunction,
  validateTestAssets,
  type FunctionInfo,
} from "@shopify/shopify-function-test-helpers";

const functionDir = path.dirname(import.meta.dirname);
const fixturesDir = path.join(import.meta.dirname, "fixtures");
const fixtureFiles = fs
  .readdirSync(fixturesDir)
  .filter((file) => file.endsWith(".json"));

describe("volume-discount function", () => {
  let info: FunctionInfo;
  let schema: Awaited<ReturnType<typeof loadSchema>>;

  beforeAll(async () => {
    const build = await buildFunction(functionDir);
    expect(build.error).toBeNull();
    info = await getFunctionInfo(functionDir);
    schema = await loadSchema(info.schemaPath);
  }, 120000);

  test.each(fixtureFiles)("runs %s", async (file) => {
    const fixture = await loadFixture(path.join(fixturesDir, file));
    const inputQueryPath = info.targeting[fixture.target].inputQueryPath;
    const inputQueryAST = await loadInputQuery(inputQueryPath);

    const validation = await validateTestAssets({
      schema,
      fixture,
      inputQueryAST,
    });
    expect(validation.inputQuery.errors).toEqual([]);
    expect(validation.inputFixture.errors).toEqual([]);
    expect(validation.outputFixture.errors).toEqual([]);

    const run = await runFunction(
      fixture,
      info.functionRunnerPath,
      info.wasmPath,
      inputQueryPath,
      info.schemaPath,
    );
    expect(run.error).toBeNull();
    expect(run.result?.output).toEqual(fixture.expectedOutput);
  });
});
