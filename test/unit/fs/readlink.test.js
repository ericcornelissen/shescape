/**
 * @overview Contains unit tests for the functionality to read a file system
 * link.
 * @license MIT
 */

import * as assert from "node:assert/strict";
import { beforeEach, suite, test } from "node:test";

import * as fc from "fast-check";

import { readlinkSync } from "../../../src/internal/fs.js";

suite("readlink", () => {
  const deps = {};

  beforeEach((t) => {
    /* eslint-disable test/prefer-mock-method */
    deps.readlinkSync = t.mock.fn();
    /* eslint-enable test/prefer-mock-method */
  });

  test("return value", async () => {
    await fc.assert(
      fc.property(fc.string(), fc.string(), (path, returnValue) => {
        deps.readlinkSync.mock.resetCalls();
        deps.readlinkSync.mock.mockReturnValue(returnValue);

        const result = readlinkSync(path, deps);
        assert.equal(result, returnValue);
      }),
    );
  });

  test("error", async () => {
    await fc.assert(
      fc.property(
        fc.string(),
        fc.string().map((message) => new Error(message)),
        (path, error) => {
          deps.readlinkSync.mock.resetCalls();
          deps.readlinkSync.mock.mockThrownValue(error);

          assert.throws(
            () => {
              readlinkSync(path, deps);
            },
            { name: "Error" },
          );
        },
      ),
    );
  });

  test("fs usage", async () => {
    await fc.assert(
      fc.property(fc.string(), fc.string(), (path, returnValue) => {
        deps.readlinkSync.mock.resetCalls();
        deps.readlinkSync.mock.mockReturnValue(returnValue);

        readlinkSync(path, deps);
        assert.equal(deps.readlinkSync.mock.callCount(), 1);
        assert.deepEqual(deps.readlinkSync.mock.calls[0].arguments, [path]);
      }),
    );
  });
});
