/**
 * @overview Contains integration tests for invalid use of `Shescape#quoteAll`.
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
        fc.array(arbitrary.shescapeArg(), { minLength: 1 }),
        arbitrary
          .shescapeOptions()
          .filter((options) => options?.shell === false),
        (args, options) => {
          const shescape = new Shescape(options);
          assert.throws(
            () => {
              shescape.quoteAll(args);
            },
            { name: "Error" },
          );
        },
      ),
    );
  });

  test("non-array input", async () => {
    await fc.assert(
      fc.property(arbitrary.shescapeOptions(), (options) => {
        let shescape;
        try {
          shescape = new Shescape(options);
        } catch {
          fc.pre(false);
        }

        for (const { value } of constants.illegalArgumentLists) {
          assert.throws(
            () => {
              shescape.quoteAll(value);
            },
            { name: "TypeError" },
          );
        }
      }),
    );
  });

  test("individual argument", async () => {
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
              shescape.quoteAll([value]);
            },
            { name: "TypeError" },
          );
        }
      }),
    );
  });

  test("rejectHoles: true", async () => {
    await fc.assert(
      fc.property(
        arbitrary.sparseArray(arbitrary.shescapeArg()),
        arbitrary.shescapeOptions(),
        (args, options) => {
          let shescape;
          try {
            shescape = new Shescape({ ...options, rejectHoles: true });
          } catch {
            fc.pre(false);
          }

          assert.throws(
            () => {
              shescape.quoteAll(args);
            },
            { name: "TypeError" },
          );
        },
      ),
    );
  });
});
