/**
 * @overview Contains integration tests for invalid use of `Shescape#quote`.
 * @license MIT
 */

import * as assert from "node:assert/strict";
import { suite, test } from "node:test";

import * as fc from "fast-check";

import { Shescape } from "shescape";

import { arbitrary, constants } from "../_.js";

suite("invalid inputs", () => {
  test("shell", async () => {
    await fc.assert(
      fc.property(
        arbitrary.shescapeArg(),
        arbitrary
          .shescapeOptions()
          .filter((options) => options?.shell === false),
        (arg, options) => {
          const shescape = new Shescape(options);
          assert.throws(
            () => {
              shescape.quote(arg);
            },
            { name: "Error" },
          );
        },
      ),
    );
  });

  test("argument", async () => {
    await fc.assert(
      fc.property(arbitrary.shescapeOptions(), (options) => {
        let shescape;
        try {
          shescape = new Shescape(options);
        } catch {
          fc.pre(false);
        }

        for (const { value } of constants.illegalArguments) {
          assert.throws(
            () => {
              shescape.quote(value);
            },
            { name: "TypeError" },
          );
        }
      }),
    );
  });
});
