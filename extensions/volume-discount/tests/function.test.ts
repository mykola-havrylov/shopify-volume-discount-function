/*
 * Fixture tests: build the Wasm module, run it on every fixture, compare the output and check the resource budgets.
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

const INSTRUCTION_BUDGET = 8_000_000;
const INPUT_LIMIT_BYTES = 128_000;
const OUTPUT_LIMIT_BYTES = 40_000;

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

    expect(run.metadata?.instructionCount).toBeLessThanOrEqual(
      INSTRUCTION_BUDGET,
    );
    expect(
      Buffer.byteLength(JSON.stringify(fixture.input)),
    ).toBeLessThanOrEqual(INPUT_LIMIT_BYTES);
    expect(
      Buffer.byteLength(JSON.stringify(run.result?.output)),
    ).toBeLessThanOrEqual(OUTPUT_LIMIT_BYTES);
  });
});
