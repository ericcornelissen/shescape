/**
 * @overview Contains integration tests for invalid use of `Shescape#escapeAll`.
 * @license MIT
 */

import * as assert from "node:assert/strict";
import { suite, test } from "node:test";

import * as fc from "fast-check";

import { Shescape } from "shescape";

import { arbitrary, constants } from "../_.js";

suite("invalid inputs", () => {
  test("non-array input", () => {
    fc.assert(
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
              shescape.escapeAll(value);
            },
            { name: "TypeError" },
          );
        }
      }),
    );
  });

  test("individual argument", () => {
    fc.assert(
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
              shescape.escapeAll([value]);
            },
            { name: "TypeError" },
          );
        }
      }),
    );
  });
});
