/**
 * @overview Contains unit tests for the functionality to check if a file
 * exists.
 * @license MIT
 */

import * as assert from "node:assert/strict";
import { beforeEach, suite, test } from "node:test";

import * as fc from "fast-check";

import { existsSync } from "../../../src/internal/fs.js";

suite("exists", () => {
  const deps = {};

  beforeEach((t) => {
    /* eslint-disable test/prefer-mock-method */
    deps.existsSync = t.mock.fn();
    /* eslint-enable test/prefer-mock-method */
  });

  test("return value", async () => {
    await fc.assert(
      fc.property(fc.string(), fc.boolean(), (path, returnValue) => {
        deps.existsSync.mock.resetCalls();
        deps.existsSync.mock.mockReturnValue(returnValue);

        const result = existsSync(path, deps);
        assert.equal(result, returnValue);
      }),
    );
  });

  test("fs usage", async () => {
    await fc.assert(
      fc.property(fc.string(), fc.boolean(), (path, returnValue) => {
        deps.existsSync.mock.resetCalls();
        deps.existsSync.mock.mockReturnValue(returnValue);

        existsSync(path, deps);
        assert.equal(deps.existsSync.mock.callCount(), 1);
        assert.deepEqual(deps.existsSync.mock.calls[0].arguments, [path]);
      }),
    );
  });
});
