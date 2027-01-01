/**
 * @overview Contains unit tests for the functionality to compose escape
 * functions.
 * @license MIT
 */

import * as assert from "node:assert/strict";
import { suite, test } from "node:test";

import * as fc from "fast-check";

import { compose } from "../../../src/internal/compose.js";

suite("compose", () => {
  test("escapeFn only", async (t) => {
    await fc.assert(
      fc.property(
        fc.record({
          input: fc.string(),
          escapeResult: fc.string(),
        }),
        ({ input, escapeResult }) => {
          const escapeFn = t.mock.fn(() => escapeResult);

          const fn = compose({ escapeFn });
          const result = fn(input);
          assert.equal(result, escapeResult);

          assert.equal(escapeFn.mock.callCount(), 1);
          assert.deepEqual(escapeFn.mock.calls[0].arguments, [input]);
        },
      ),
    );
  });

  test("escapeFn with flagFn, one fragment", async (t) => {
    await fc.assert(
      fc.property(
        fc.record({
          input: fc.string(),
          escapeResult: fc.string(),
          flagResult: fc.string(),
        }),
        ({ input, escapeResult, flagResult }) => {
          const flagFn = t.mock.fn(() => [flagResult]);
          const escapeFn = t.mock.fn(() => escapeResult);

          const fn = compose({ escapeFn, flagFn });
          const result = fn(input);
          assert.equal(result, escapeResult);

          assert.deepEqual(flagFn.mock.calls[0].arguments, [input]);
          assert.deepEqual(escapeFn.mock.calls[0].arguments, [flagResult]);
        },
      ),
    );
  });

  test("escapeFn with flagFn, all fragments", async (t) => {
    await fc.assert(
      fc.property(
        fc.record({
          input: fc.string(),
          escapeResult: fc.string(),
          flagResult: fc
            .array(fc.tuple(fc.string(), fc.string(), fc.string()), {
              minLength: 1,
            })
            .map((arr) => arr.flat()),
        }),
        ({ input, escapeResult, flagResult }) => {
          const iterations = Math.ceil((flagResult.length - 2) / 2);

          const flagFn = t.mock.fn(() => flagResult);

          const escapeFn = t.mock.fn(() => {
            if (escapeFn.mock.callCount() < iterations) {
              return "";
            }

            return escapeResult;
          });

          const fn = compose({ escapeFn, flagFn });
          const result = fn(input);
          assert.equal(result, escapeResult);

          assert.equal(flagFn.mock.callCount(), 1);
          assert.deepEqual(flagFn.mock.calls[0].arguments, [input]);

          assert.deepEqual(
            escapeFn.mock.calls
              .slice(0, iterations)
              .map((call) => call.arguments),
            flagResult
              .slice(0, iterations * 2)
              .filter((_, idx) => idx % 2 === 0)
              .map((value) => [value]),
          );
          assert.deepEqual(escapeFn.mock.calls[iterations].arguments, [
            flagResult.slice(iterations * 2).join(""),
          ]);
        },
      ),
    );
  });

  test("escapeFn with flagFn, some fragments", async (t) => {
    await fc.assert(
      fc.property(
        fc.record({
          input: fc.string(),
          escapeResult: fc.string({ minLength: 1 }),
          flagResult: fc
            .tuple(
              fc.integer({ min: 1 }),
              fc
                .array(fc.tuple(fc.string(), fc.string(), fc.string()), {
                  minLength: 1,
                })
                .map((arr) => arr.flat()),
            )
            .map(([emptyCnt, arr]) => [emptyCnt % (arr.length / 3), arr])
            .filter(([emptyCnt]) => emptyCnt > 0),
        }),
        ({ input, escapeResult, flagResult }) => {
          const [emptyCnt, fragments] = flagResult;

          const flagFn = t.mock.fn(() => fragments);

          const escapeFn = t.mock.fn(() => {
            if (escapeFn.mock.callCount() < emptyCnt) {
              return "";
            }

            return escapeResult;
          });

          const fn = compose({ escapeFn, flagFn });
          const result = fn(input);
          assert.equal(result, escapeResult);

          assert.equal(flagFn.mock.callCount(), 1);
          assert.deepEqual(flagFn.mock.calls[0].arguments, [input]);

          assert.deepEqual(
            escapeFn.mock.calls
              .slice(0, emptyCnt + 1)
              .map((call) => call.arguments),
            fragments
              .slice(0, (emptyCnt + 1) * 2)
              .filter((_, idx) => idx % 2 === 0)
              .map((value) => [value]),
          );
          assert.deepEqual(escapeFn.mock.calls[emptyCnt + 1].arguments, [
            fragments.slice(emptyCnt * 2).join(""),
          ]);
        },
      ),
    );
  });

  test("escapeFn and quoteFn", async (t) => {
    await fc.assert(
      fc.property(
        fc.record({
          input: fc.string(),
          escapeResult: fc.string(),
          quoteResult: fc.string(),
        }),
        ({ input, escapeResult, quoteResult }) => {
          const escapeFn = t.mock.fn(() => escapeResult);
          const quoteFn = t.mock.fn(() => quoteResult);

          const fn = compose({ escapeFn, quoteFn });
          const result = fn(input);
          assert.equal(result, quoteResult);

          assert.equal(escapeFn.mock.callCount(), 1);
          assert.deepEqual(escapeFn.mock.calls[0].arguments, [input]);

          assert.equal(quoteFn.mock.callCount(), 1);
          assert.deepEqual(quoteFn.mock.calls[0].arguments, [escapeResult]);
        },
      ),
    );
  });

  test("escapeFn and quoteFn with flagFn, one fragment", async (t) => {
    await fc.assert(
      fc.property(
        fc.record({
          input: fc.string(),
          escapeResult: fc.string(),
          flagResult: fc.string(),
          quoteResult: fc.string(),
        }),
        ({ input, escapeResult, flagResult, quoteResult }) => {
          const flagFn = t.mock.fn(() => [flagResult]);
          const escapeFn = t.mock.fn(() => escapeResult);
          const quoteFn = t.mock.fn(() => quoteResult);

          const fn = compose({ escapeFn, flagFn, quoteFn });
          const result = fn(input);
          assert.equal(result, quoteResult);

          assert.deepEqual(flagFn.mock.calls[0].arguments, [input]);
          assert.deepEqual(escapeFn.mock.calls[0].arguments, [flagResult]);
          assert.deepEqual(quoteFn.mock.calls[0].arguments, [escapeResult]);
        },
      ),
    );
  });

  test("escapeFn and quoteFn with flagFn, all fragments", async (t) => {
    await fc.assert(
      fc.property(
        fc.record({
          input: fc.string(),
          escapeResult: fc.string(),
          flagResult: fc
            .array(fc.tuple(fc.string(), fc.string(), fc.string()), {
              minLength: 1,
            })
            .map((arr) => arr.flat()),
          quoteResult: fc.string(),
        }),
        ({ input, escapeResult, flagResult, quoteResult }) => {
          const iterations = Math.ceil((flagResult.length - 2) / 2);

          const flagFn = t.mock.fn(() => flagResult);
          const quoteFn = t.mock.fn(() => quoteResult);

          const escapeFn = t.mock.fn(() => {
            if (escapeFn.mock.callCount() < iterations) {
              return "";
            }

            return escapeResult;
          });

          const fn = compose({ escapeFn, flagFn, quoteFn });
          const result = fn(input);
          assert.equal(result, quoteResult);

          assert.equal(flagFn.mock.callCount(), 1);
          assert.deepEqual(flagFn.mock.calls[0].arguments, [input]);

          assert.deepEqual(
            escapeFn.mock.calls
              .slice(0, iterations)
              .map((call) => call.arguments),
            flagResult
              .slice(0, iterations * 2)
              .filter((_, idx) => idx % 2 === 0)
              .map((value) => [value]),
          );
          assert.deepEqual(escapeFn.mock.calls[iterations].arguments, [
            flagResult.slice(iterations * 2).join(""),
          ]);
          assert.deepEqual(quoteFn.mock.calls[0].arguments, [escapeResult]);
        },
      ),
    );
  });

  test("escapeFn and quoteFn with flagFn, some fragments", async (t) => {
    await fc.assert(
      fc.property(
        fc.record({
          input: fc.string(),
          escapeResult: fc.string({ minLength: 1 }),
          flagResult: fc
            .tuple(
              fc.integer({ min: 1 }),
              fc
                .array(fc.tuple(fc.string(), fc.string(), fc.string()), {
                  minLength: 1,
                })
                .map((arr) => arr.flat()),
            )
            .map(([emptyCnt, arr]) => [emptyCnt % (arr.length / 3), arr])
            .filter(([emptyCnt]) => emptyCnt > 0),
          quoteResult: fc.string(),
        }),
        ({ input, escapeResult, flagResult, quoteResult }) => {
          const [emptyCnt, fragments] = flagResult;

          const flagFn = t.mock.fn(() => fragments);
          const quoteFn = t.mock.fn(() => quoteResult);

          const escapeFn = t.mock.fn(() => {
            if (escapeFn.mock.callCount() < emptyCnt) {
              return "";
            }

            return escapeResult;
          });

          const fn = compose({ escapeFn, flagFn, quoteFn });
          const result = fn(input);
          assert.equal(result, quoteResult);

          assert.equal(flagFn.mock.callCount(), 1);
          assert.deepEqual(flagFn.mock.calls[0].arguments, [input]);

          assert.deepEqual(
            escapeFn.mock.calls
              .slice(0, emptyCnt + 1)
              .map((call) => call.arguments),
            fragments
              .slice(0, (emptyCnt + 1) * 2)
              .filter((_, idx) => idx % 2 === 0)
              .map((value) => [value]),
          );
          assert.deepEqual(escapeFn.mock.calls[emptyCnt + 1].arguments, [
            fragments.slice(emptyCnt * 2).join(""),
          ]);
          assert.deepEqual(quoteFn.mock.calls[0].arguments, [escapeResult]);
        },
      ),
    );
  });

  test("large number of flag fragments (GHSA-gm3r-q2wp-hw87)", (t) => {
    const fragments = [];
    fragments.length = 100_000;

    const flagFn = t.mock.fn(() => fragments);
    const escapeFn = t.mock.fn(() => "");

    const start = Date.now();
    const fn = compose({ escapeFn, flagFn });
    fn();
    const end = Date.now();

    const durationMs = end - start;
    const max = 2500;
    assert.ok(durationMs < max, `${durationMs} should be less than ${max}`);
  });
});
