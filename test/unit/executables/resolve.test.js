/**
 * @overview Contains unit tests for the functionality to resolve executables.
 * @license MIT
 */

import * as assert from "node:assert/strict";
import * as path from "node:path/posix";
import { beforeEach, suite, test } from "node:test";

import * as fc from "fast-check";
import * as ppTestKit from "pp-test-kit/simulate";

import { resolveExecutable } from "../../../src/internal/executables.js";

import { arbitrary } from "./_.js";

suite("resolve", () => {
  const executable = "/bin/sh";
  const resolvedExecutable = "/path/to/sh";
  const linkedExecutable = "/bin/bash";

  const deps = {};
  const env = {
    PATH: "/bin:/usr/bin",
  };

  beforeEach((t) => {
    /* eslint-disable test/prefer-mock-method */
    deps.dirname = path.dirname;
    deps.exists = t.mock.fn(() => true);
    deps.readlink = t.mock.fn(() => {
      throw new Error("not a link");
    });
    deps.resolve = path.resolve;
    deps.which = t.mock.fn(() => undefined);
    /* eslint-enable test/prefer-mock-method */
  });

  test("pre-condition", () => {
    /* eslint-disable test/no-constant-assertion */
    assert.notEqual(executable, resolvedExecutable);
    assert.notEqual(executable, linkedExecutable);
    assert.notEqual(resolvedExecutable, linkedExecutable);
    /* eslint-enable test/no-constant-assertion */
  });

  test("env.PATH is defined", async () => {
    await fc.assert(
      fc.property(
        arbitrary.env({ keys: ["PATH", "Path"] }),
        fc.string(),
        (env, envPath) => {
          deps.which.mock.resetCalls();

          env.PATH = envPath;

          const args = { env, executable };

          resolveExecutable(args, deps);
          assert.equal(deps.which.mock.callCount(), 1);
          assert.deepEqual(deps.which.mock.calls[0].arguments[1], {
            path: env.PATH,
          });
        },
      ),
    );
  });

  test("env.Path is defined (not env.PATH)", async () => {
    await fc.assert(
      fc.property(
        arbitrary.env({ keys: ["PATH", "Path"] }),
        fc.string(),
        (env, envPath) => {
          deps.which.mock.resetCalls();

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
    );
  });

  test("env.PATH and env.Path are missing", async () => {
    await fc.assert(
      fc.property(arbitrary.env(), (env) => {
        deps.which.mock.resetCalls();

        delete env.PATH;
        delete env.Path;

        const args = { env, executable };

        resolveExecutable(args, deps);
        assert.equal(deps.which.mock.callCount(), 1);
        assert.deepEqual(deps.which.mock.calls[0].arguments[1], {
          path: undefined,
        });
      }),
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

          deps.which.mock.resetCalls();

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

    assert.equal(deps.which.mock.callCount(), 1);
    assert.equal(deps.which.mock.calls[0].arguments[0], executable);

    assert.equal(deps.exists.mock.callCount(), 0);
    assert.equal(deps.readlink.mock.callCount(), 0);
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

    assert.equal(deps.which.mock.callCount(), 1);
    assert.equal(deps.readlink.mock.callCount(), 0);
  });

  test("the executable exists and is not a (sym)link", () => {
    const args = { env, executable };

    deps.exists.mock.mockReturnValue(true);
    deps.which.mock.mockReturnValue(resolvedExecutable);

    const result = resolveExecutable(args, deps);
    assert.equal(result, resolvedExecutable);

    assert.equal(deps.readlink.mock.callCount(), 1);
    assert.deepEqual(deps.exists.mock.calls[0].arguments, [resolvedExecutable]);

    assert.equal(deps.which.mock.callCount(), 1);
    assert.equal(deps.exists.mock.callCount(), 1);
  });

  test("the executable exists as a (sym)link", () => {
    const args = { env, executable };

    deps.exists.mock.mockReturnValue(true);
    deps.which.mock.mockReturnValue(resolvedExecutable);

    deps.readlink.mock.mockImplementationOnce(() => linkedExecutable, 0);

    const result = resolveExecutable(args, deps);
    assert.equal(result, linkedExecutable);

    assert.equal(deps.readlink.mock.callCount(), 2);
    assert.deepEqual(deps.readlink.mock.calls[0].arguments, [
      resolvedExecutable,
    ]);

    assert.equal(deps.which.mock.callCount(), 1);
    assert.equal(deps.exists.mock.callCount(), 1);
  });

  test("the executable exists as a (sym)link to a (sym)link (absolute)", () => {
    const args = { env, executable };
    const intermediaryLink = "/path/to/link-to-link";

    deps.exists.mock.mockReturnValue(true);
    deps.which.mock.mockReturnValue(resolvedExecutable);

    deps.readlink.mock.mockImplementationOnce(() => intermediaryLink, 0);
    deps.readlink.mock.mockImplementationOnce(() => linkedExecutable, 1);

    const result = resolveExecutable(args, deps);
    assert.equal(result, linkedExecutable);

    assert.equal(deps.readlink.mock.callCount(), 3);
    assert.deepEqual(deps.readlink.mock.calls[0].arguments, [
      resolvedExecutable,
    ]);
    assert.deepEqual(deps.readlink.mock.calls[1].arguments, [intermediaryLink]);

    assert.equal(deps.which.mock.callCount(), 1);
    assert.equal(deps.exists.mock.callCount(), 1);
  });

  test("the executable exists as a (sym)link to a (sym)link (relative)", () => {
    const args = { env, executable };
    const intermediaryLink = "./link-to-link";

    deps.exists.mock.mockReturnValue(true);
    deps.which.mock.mockReturnValue(resolvedExecutable);

    deps.readlink.mock.mockImplementationOnce(() => intermediaryLink, 0);
    deps.readlink.mock.mockImplementationOnce(() => linkedExecutable, 1);

    const result = resolveExecutable(args, deps);
    assert.equal(result, linkedExecutable);

    assert.equal(deps.readlink.mock.callCount(), 3);
    assert.deepEqual(deps.readlink.mock.calls[0].arguments, [
      resolvedExecutable,
    ]);
    assert.deepEqual(deps.readlink.mock.calls[1].arguments, [
      "/path/to/link-to-link",
    ]);

    assert.equal(deps.which.mock.callCount(), 1);
    assert.equal(deps.exists.mock.callCount(), 1);
  });

  test("the executable exists but there is a link cycle", async () => {
    await fc.assert(
      fc.property(
        fc.array(fc.stringMatching(/^\/[a-z]{2,}$/u), {
          minLength: 1,
          maxLength: 64,
        }),
        (links) => {
          const args = { env, executable };

          deps.readlink.mock.resetCalls();

          deps.exists.mock.mockReturnValue(true);
          deps.which.mock.mockReturnValue(resolvedExecutable);

          for (const index in links) {
            deps.readlink.mock.mockImplementationOnce(
              () => links[index],
              Number(index),
            );
          }
          deps.readlink.mock.mockImplementationOnce(
            () => links[0],
            links.length,
          );

          assert.throws(
            () => {
              resolveExecutable(args, deps);
            },
            {
              name: "Error",
              message: `${executable} points to a link loop, cannot resolve shell`,
            },
          );
        },
      ),
    );
  });
});
