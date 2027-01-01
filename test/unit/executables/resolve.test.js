/**
 * @overview Contains unit tests for the functionality to resolve executables.
 * @license MIT
 */

import * as assert from "node:assert/strict";
import { beforeEach, suite, test } from "node:test";

import * as fc from "fast-check";
import * as ppTestKit from "pp-test-kit/simulate";

import { resolveExecutable } from "../../../src/internal/executables.js";

import { arbitrary } from "./_.js";

suite("resolve", () => {
  const executable = "/bin/sh";
  const resolvedExecutable = "/path/to/sh";
  const followedExecutable = "/bin/bash";

  const deps = {};
  const env = {
    PATH: "/bin:/usr/bin",
  };

  beforeEach((t) => {
    deps.exists = t.mock.fn(() => true);
    deps.followLinks = t.mock.fn(() => undefined);
    deps.which = t.mock.fn(() => undefined);
  });

  test("pre-condition", () => {
    /* eslint-disable test/no-constant-assertion */
    assert.notEqual(executable, resolvedExecutable);
    assert.notEqual(executable, followedExecutable);
    assert.notEqual(resolvedExecutable, followedExecutable);
    /* eslint-enable test/no-constant-assertion */
  });

  test("env.PATH is defined", async () => {
    await fc.assert(
      fc.property(
        arbitrary.env({ keys: ["PATH", "Path"] }),
        fc.string(),
        (env, envPath) => {
          env.PATH = envPath;

          const args = { env, executable };

          resolveExecutable(args, deps);

          assert.equal(deps.which.mock.callCount(), 1);
          assert.deepEqual(deps.which.mock.calls[0].arguments[1], {
            path: env.PATH,
          });
        },
      ),
      {
        plugins: [
          fc.beforeEach(() => {
            deps.which.mock.resetCalls();
          }),
        ],
      },
    );
  });

  test("env.Path is defined (not env.PATH)", async () => {
    await fc.assert(
      fc.property(
        arbitrary.env({ keys: ["PATH", "Path"] }),
        fc.string(),
        (env, envPath) => {
          delete env.PATH;
          env.Path = envPath;

          const args = { env, executable };

          resolveExecutable(args, deps);

          assert.equal(deps.which.mock.callCount(), 1);
          assert.deepEqual(deps.which.mock.calls[0].arguments[1], {
            path: env.Path,
          });
        },
      ),
      {
        plugins: [
          fc.beforeEach(() => {
            deps.which.mock.resetCalls();
          }),
        ],
      },
    );
  });

  test("env.PATH and env.Path are missing", async () => {
    await fc.assert(
      fc.property(arbitrary.env(), (env) => {
        delete env.PATH;
        delete env.Path;

        const args = { env, executable };

        resolveExecutable(args, deps);

        assert.equal(deps.which.mock.callCount(), 1);
        assert.deepEqual(deps.which.mock.calls[0].arguments[1], {
          path: undefined,
        });
      }),
      {
        plugins: [
          fc.beforeEach(() => {
            deps.which.mock.resetCalls();
          }),
        ],
      },
    );
  });

  test("env.PATH is polluted", async () => {
    await fc.assert(
      fc.property(
        arbitrary.env({ keys: ["PATH", "Path"] }),
        fc.constantFrom("PATH", "Path"),
        fc.string(),
        (env, pathName, prototypePath) => {
          fc.pre(env.PATH !== prototypePath && env.Path !== prototypePath);

          env = ppTestKit.simulatePollution(env, {
            property: pathName,
            value: prototypePath,
          });

          const args = { env, executable };

          resolveExecutable(args, deps);

          assert.equal(deps.which.mock.callCount(), 1);
          assert.notEqual(
            deps.which.mock.calls[0].arguments[1].path,
            prototypePath,
          );
        },
      ),
      {
        plugins: [
          fc.beforeEach(() => {
            deps.which.mock.resetCalls();
          }),
        ],
      },
    );
  });

  test("the executable cannot be resolved", () => {
    const args = { env, executable };

    deps.which.mock.mockThrownValue(new Error("not found"));

    assert.throws(
      () => {
        resolveExecutable(args, deps);
      },
      {
        name: "Error",
        message: `No executable could be found for ${executable}`,
      },
    );

    assert.equal(deps.exists.mock.callCount(), 0);

    assert.equal(deps.followLinks.mock.callCount(), 0);

    assert.equal(deps.which.mock.callCount(), 1);
    assert.equal(deps.which.mock.calls[0].arguments[0], executable);
  });

  test("the executable doesn't exist", () => {
    const args = { env, executable };

    deps.exists.mock.mockReturnValue(false);
    deps.which.mock.mockReturnValue(resolvedExecutable);

    assert.throws(
      () => {
        resolveExecutable(args, deps);
      },
      {
        name: "Error",
        message: `No executable could be found for ${executable}`,
      },
    );

    assert.equal(deps.exists.mock.callCount(), 1);
    assert.deepEqual(deps.exists.mock.calls[0].arguments, [resolvedExecutable]);

    assert.equal(deps.followLinks.mock.callCount(), 0);

    assert.equal(deps.which.mock.callCount(), 1);
    assert.equal(deps.which.mock.calls[0].arguments[0], executable);
  });

  test("the executable couldn't be followed", () => {
    const args = { env, executable };

    deps.exists.mock.mockReturnValue(true);
    deps.followLinks.mock.mockThrownValue(new Error("not found"));
    deps.which.mock.mockReturnValue(resolvedExecutable);

    assert.throws(
      () => {
        resolveExecutable(args, deps);
      },
      {
        name: "Error",
        message: `No executable could be found for ${executable}`,
      },
    );

    assert.equal(deps.exists.mock.callCount(), 1);
    assert.deepEqual(deps.exists.mock.calls[0].arguments, [resolvedExecutable]);

    assert.equal(deps.followLinks.mock.callCount(), 1);
    assert.deepEqual(deps.followLinks.mock.calls[0].arguments, [
      resolvedExecutable,
    ]);

    assert.equal(deps.which.mock.callCount(), 1);
    assert.equal(deps.which.mock.calls[0].arguments[0], executable);
  });

  test("the executable was found", () => {
    const args = { env, executable };

    deps.exists.mock.mockReturnValue(true);
    deps.followLinks.mock.mockReturnValue(followedExecutable);
    deps.which.mock.mockReturnValue(resolvedExecutable);

    const result = resolveExecutable(args, deps);
    assert.equal(result, followedExecutable);

    assert.equal(deps.exists.mock.callCount(), 1);
    assert.deepEqual(deps.exists.mock.calls[0].arguments, [resolvedExecutable]);

    assert.equal(deps.followLinks.mock.callCount(), 1);
    assert.deepEqual(deps.followLinks.mock.calls[0].arguments, [
      resolvedExecutable,
    ]);

    assert.equal(deps.which.mock.callCount(), 1);
    assert.equal(deps.which.mock.calls[0].arguments[0], executable);
  });
});
