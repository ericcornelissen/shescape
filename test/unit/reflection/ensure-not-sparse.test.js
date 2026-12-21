/**
 * @overview Contains unit tests for the `ensureNotSparse` function.
 * @license MIT
 */

import * as assert from "node:assert/strict";
import { suite, test } from "node:test";

import * as fc from "fast-check";

import { arbitrary } from "./_.js";

import { ensureNotSparse } from "../../../src/internal/reflection.js";

suite("ensureNotSparse", () => {
  test("dense arrays", async () => {
    await fc.assert(
      fc.property(fc.array(fc.anything()), (value) => {
        assert.doesNotThrow(() => ensureNotSparse(value));
      }),
    );
  });

  test("sparse arrays", async () => {
    await fc.assert(
      fc.property(
        arbitrary.sparseArray(fc.anything(), { minNumElements: 1 }),
        (value) => {
          assert.throws(
            () => {
              ensureNotSparse(value);
            },
            {
              name: "TypeError",
              message: "Shescape requires argument lists to not contain holes",
            },
          );
        },
      ),
    );
  });
});
