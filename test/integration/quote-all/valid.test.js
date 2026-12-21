/**
 * @overview Contains integration tests for valid use of `Shescape#quoteAll`.
 * @license MIT
 */

import * as assert from "node:assert/strict";
import { suite, test } from "node:test";

import * as fc from "fast-check";

import { Shescape } from "shescape";

import { arbitrary } from "../_.js";

suite("valid inputs", () => {
  test("return value", async () => {
    await fc.assert(
      fc.property(
        arbitrary.quoteTestcase(arbitrary.quoteTestcase.array),
        ({ args, options }) => {
          let shescape;
          try {
            shescape = new Shescape(options);
          } catch {
            fc.pre(false);
          }

          const result = shescape.quoteAll(args);
          assert.deepEqual(
            result,
            args.map((arg) => shescape.quote(arg)),
          );
        },
      ),
    );
  });

  test("return length", async () => {
    await fc.assert(
      fc.property(
        arbitrary.quoteTestcase(arbitrary.quoteTestcase.array),
        ({ args, options }) => {
          let shescape;
          try {
            shescape = new Shescape(options);
          } catch {
            fc.pre(false);
          }

          const result = shescape.quoteAll(args);
          assert.equal(result.length, args.length);
        },
      ),
    );
  });

  test("extra arguments", async () => {
    await fc.assert(
      fc.property(
        arbitrary.quoteTestcase(
          arbitrary.quoteTestcase.array,
          arbitrary.quoteTestcase.extra,
        ),
        ({ args, extraArg, options }) => {
          let shescape;
          try {
            shescape = new Shescape(options);
          } catch {
            fc.pre(false);
          }

          const r1 = shescape.quoteAll(args);

          const r2 = shescape.quoteAll([...args, extraArg]);
          assert.deepEqual(r2, [...r1, shescape.quote(extraArg)]);

          const r3 = shescape.quoteAll([extraArg, ...args]);
          assert.deepEqual(r3, [shescape.quote(extraArg), ...r1]);
        },
      ),
    );
  });
});
