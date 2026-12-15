/**
 * @overview Contains integration tests for valid use of `Shescape#escape`.
 * @license MIT
 */

import * as assert from "node:assert/strict";
import { suite, test } from "node:test";

import * as fc from "fast-check";

import { Shescape } from "shescape";

import { arbitrary } from "../_.js";

suite("valid inputs", () => {
  test("return value", () => {
    fc.assert(
      fc.property(
        arbitrary.shescapeArg(),
        arbitrary.shescapeOptions(),
        (arg, options) => {
          let shescape;
          try {
            shescape = new Shescape(options);
          } catch {
            return;
          }

          const result = shescape.escape(arg);
          assert.equal(typeof result, "string");
        },
      ),
    );
  });

  test("rejectEmpty: true", () => {
    fc.assert(
      fc.property(
        arbitrary.shescapeArg(),
        arbitrary.shescapeOptions().filter((options) => options !== undefined),
        (arg, options) => {
          let shescape;
          try {
            shescape = new Shescape(options);
          } catch {
            return;
          }

          const expected = shescape.escape(arg);
          fc.pre(expected !== "");

          options.rejectEmpty = true;
          shescape = new Shescape(options);

          const result = shescape.escape(arg);
          assert.equal(result, expected);
        },
      ),
    );
  });
});
