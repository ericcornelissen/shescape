/**
 * @overview Contains unit tests for the functionality to filter empty strings.
 * @license MIT
 */

import * as assert from "node:assert/strict";
import { suite, test } from "node:test";

import * as fc from "fast-check";

import { throwIfEmpty } from "../../../src/internal/filters.js";

suite("throwIfEmpty", () => {
  test("empty string", () => {
    assert.throws(
      () => {
        throwIfEmpty("");
      },
      {
        name: "Error",
        message: "An empty argument is not allowed",
      },
    );
  });

  test("non-empty string", async () => {
    await fc.assert(
      fc.property(fc.string(), (value) => {
        fc.pre(value !== "");
        assert.equal(throwIfEmpty(value), value);
      }),
    );
  });

  test("non string", async () => {
    await fc.assert(
      fc.property(fc.anything(), (value) => {
        fc.pre(value !== "");
        assert.equal(throwIfEmpty(value), value);
      }),
      {
        examples: [[false], [0], [[]], [{ length: 0 }]],
      },
    );
  });
});
