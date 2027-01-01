/**
 * @overview Contains integration tests for valid use of `Shescape#escapeAll`.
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
        arbitrary.escapeTestcase(arbitrary.escapeTestcase.array),
        ({ args, options }) => {
          let shescape;
          try {
            shescape = new Shescape(options);
          } catch {
            fc.pre(false);
          }

          const result = shescape.escapeAll(args);
          assert.deepEqual(
            result,
            args.map((arg) => shescape.escape(arg)),
          );
        },
      ),
    );
  });

  test("return length", async () => {
    await fc.assert(
      fc.property(
        arbitrary.escapeTestcase(arbitrary.escapeTestcase.array),
        ({ args, options }) => {
          let shescape;
          try {
            shescape = new Shescape(options);
          } catch {
            fc.pre(false);
          }

          const result = shescape.escapeAll(args);
          assert.equal(result.length, args.length);
        },
      ),
    );
  });

  test("extra arguments", async () => {
    await fc.assert(
      fc.property(
        arbitrary.escapeTestcase(
          arbitrary.escapeTestcase.extra,
          arbitrary.escapeTestcase.array,
        ),
        ({ args, extraArg, options }) => {
          let shescape;
          try {
            shescape = new Shescape(options);
          } catch {
            fc.pre(false);
          }

          const r1 = shescape.escapeAll(args);

          const r2 = shescape.escapeAll([...args, extraArg]);
          assert.deepEqual(r2, [...r1, shescape.escape(extraArg)]);

          const r3 = shescape.escapeAll([extraArg, ...args]);
          assert.deepEqual(r3, [shescape.escape(extraArg), ...r1]);
        },
      ),
    );
  });
});
