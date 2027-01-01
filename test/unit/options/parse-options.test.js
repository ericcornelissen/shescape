/**
 * @overview Contains unit tests for the functionality to parse options.
 * @license MIT
 */

import * as assert from "node:assert/strict";
import { beforeEach, suite, test } from "node:test";

import * as fc from "fast-check";

import { resolveExecutable } from "../../../src/internal/executables.js";
import { noShell, parseOptions } from "../../../src/internal/options.js";

import { arbitrary } from "./_.js";

const arbitraryInput = () =>
  fc
    .tuple(arbitrary.env(), arbitrary.shescapeOptions())
    .map(([env, options = {}]) => ({ env, options }));

suite("parseOptions", () => {
  const deps = {};

  beforeEach((t) => {
    deps.getDefaultShell = t.mock.fn();
    deps.getShellName = t.mock.fn();
    deps.isShellSupported = t.mock.fn(() => true);
  });

  test("flag protection not specified", async () => {
    await fc.assert(
      fc.property(arbitraryInput(), (args) => {
        delete args.options.flagProtection;

        const result = parseOptions(args, deps);
        assert.equal(result.flagProtection, true);
      }),
    );
  });

  test("flag protection set to true", async () => {
    await fc.assert(
      fc.property(arbitraryInput(), (args) => {
        args.options.flagProtection = true;

        const result = parseOptions(args, deps);
        assert.equal(result.flagProtection, true);
      }),
    );
  });

  test("flag protection set to false", async () => {
    await fc.assert(
      fc.property(arbitraryInput(), (args) => {
        args.options.flagProtection = false;

        const result = parseOptions(args, deps);
        assert.equal(result.flagProtection, false);
      }),
    );
  });

  test("flag protection is not inherited", async () => {
    await fc.assert(
      fc.property(arbitraryInput(), fc.boolean(), (args, inherited) => {
        delete args.options.flagProtection;

        args.options = Object.assign(
          Object.create({ flagProtection: inherited }),
          args.options,
        );

        const result = parseOptions(args, deps);
        assert.equal(result.flagProtection, true);
      }),
    );
  });

  test("reject empty not specified", async () => {
    await fc.assert(
      fc.property(arbitraryInput(), (args) => {
        delete args.options.rejectEmpty;

        const result = parseOptions(args, deps);
        assert.equal(result.rejectEmpty, false);
      }),
    );
  });

  test("reject empty set to true", async () => {
    await fc.assert(
      fc.property(arbitraryInput(), (args) => {
        args.options.rejectEmpty = true;

        const result = parseOptions(args, deps);
        assert.equal(result.rejectEmpty, true);
      }),
    );
  });

  test("reject empty set to false", async () => {
    await fc.assert(
      fc.property(arbitraryInput(), (args) => {
        args.options.rejectEmpty = false;

        const result = parseOptions(args, deps);
        assert.equal(result.rejectEmpty, false);
      }),
    );
  });

  test("reject empty is not inherited", async () => {
    await fc.assert(
      fc.property(arbitraryInput(), fc.boolean(), (args, inherited) => {
        delete args.options.rejectEmpty;

        args.options = Object.assign(
          Object.create({ rejectEmpty: inherited }),
          args.options,
        );

        const result = parseOptions(args, deps);
        assert.equal(result.rejectEmpty, false);
      }),
    );
  });

  test("reject holes not specified", async () => {
    await fc.assert(
      fc.property(arbitraryInput(), (args) => {
        delete args.options.rejectHoles;

        const result = parseOptions(args, deps);
        assert.equal(result.rejectHoles, false);
      }),
    );
  });

  test("reject holes set to true", async () => {
    await fc.assert(
      fc.property(arbitraryInput(), (args) => {
        args.options.rejectHoles = true;

        const result = parseOptions(args, deps);
        assert.equal(result.rejectHoles, true);
      }),
    );
  });

  test("reject holes set to false", async () => {
    await fc.assert(
      fc.property(arbitraryInput(), (args) => {
        args.options.rejectHoles = false;

        const result = parseOptions(args, deps);
        assert.equal(result.rejectHoles, false);
      }),
    );
  });

  test("reject holes is not inherited", async () => {
    await fc.assert(
      fc.property(arbitraryInput(), fc.boolean(), (args, inherited) => {
        delete args.options.rejectHoles;

        args.options = Object.assign(
          Object.create({ rejectHoles: inherited }),
          args.options,
        );

        const result = parseOptions(args, deps);
        assert.equal(result.rejectHoles, false);
      }),
    );
  });

  test("shell is false", async () => {
    await fc.assert(
      fc.property(
        arbitraryInput(),
        fc.constantFrom(false),
        (args, providedShell) => {
          args.options.shell = providedShell;

          const result = parseOptions(args, deps);
          assert.equal(result.shellName, noShell);

          assert.equal(deps.getDefaultShell.mock.callCount(), 0);
          assert.equal(deps.getShellName.mock.callCount(), 0);
        },
      ),
      {
        plugins: [
          fc.beforeEach(() => {
            deps.getDefaultShell.mock.resetCalls();
            deps.getShellName.mock.resetCalls();
          }),
        ],
      },
    );
  });

  test("shell is omitted", async () => {
    await fc.assert(
      fc.property(
        arbitraryInput(),
        fc.string(),
        fc.string(),
        (args, defaultShell, shellName) => {
          deps.getDefaultShell.mock.mockReturnValue(defaultShell);
          deps.getShellName.mock.mockReturnValue(shellName);

          const env = args.env;
          delete args.options.shell;

          const result = parseOptions(args, deps);
          assert.equal(result.shellName, shellName);

          assert.equal(deps.getDefaultShell.mock.callCount(), 1);
          assert.deepEqual(deps.getDefaultShell.mock.calls[0].arguments, [
            { env },
          ]);

          assert.equal(deps.getShellName.mock.callCount(), 1);
          assert.deepEqual(deps.getShellName.mock.calls[0].arguments, [
            { env, shell: defaultShell },
            { resolveExecutable },
          ]);
        },
      ),
      {
        plugins: [
          fc.beforeEach(() => {
            deps.getDefaultShell.mock.resetCalls();
            deps.getShellName.mock.resetCalls();
          }),
        ],
      },
    );
  });

  test("shell is nil", async () => {
    await fc.assert(
      fc.property(
        arbitraryInput(),
        fc.constantFrom(null, undefined),
        fc.string(),
        fc.string(),
        (args, providedShell, defaultShell, shellName) => {
          deps.getDefaultShell.mock.mockReturnValue(defaultShell);
          deps.getShellName.mock.mockReturnValue(shellName);

          const env = args.env;
          args.options.shell = providedShell;

          const result = parseOptions(args, deps);
          assert.equal(result.shellName, shellName);

          assert.equal(deps.getDefaultShell.mock.callCount(), 1);
          assert.deepEqual(deps.getDefaultShell.mock.calls[0].arguments, [
            { env },
          ]);

          assert.equal(deps.getShellName.mock.callCount(), 1);
          assert.deepEqual(deps.getShellName.mock.calls[0].arguments, [
            { env, shell: defaultShell },
            { resolveExecutable },
          ]);
        },
      ),
      {
        plugins: [
          fc.beforeEach(() => {
            deps.getDefaultShell.mock.resetCalls();
            deps.getShellName.mock.resetCalls();
          }),
        ],
      },
    );
  });

  test("shell is truthy", async () => {
    await fc.assert(
      fc.property(
        arbitraryInput(),
        fc.constantFrom(true),
        fc.string(),
        fc.string(),
        (args, providedShell, defaultShell, shellName) => {
          deps.getDefaultShell.mock.mockReturnValue(defaultShell);
          deps.getShellName.mock.mockReturnValue(shellName);

          const env = args.env;
          args.options.shell = providedShell;

          const result = parseOptions(args, deps);
          assert.equal(result.shellName, shellName);

          assert.equal(deps.getDefaultShell.mock.callCount(), 1);
          assert.deepEqual(deps.getDefaultShell.mock.calls[0].arguments, [
            { env },
          ]);

          assert.equal(deps.getShellName.mock.callCount(), 1);
          assert.deepEqual(deps.getShellName.mock.calls[0].arguments, [
            { env, shell: defaultShell },
            { resolveExecutable },
          ]);
        },
      ),
      {
        plugins: [
          fc.beforeEach(() => {
            deps.getDefaultShell.mock.resetCalls();
            deps.getShellName.mock.resetCalls();
          }),
        ],
      },
    );
  });

  test("shell is specified", async () => {
    await fc.assert(
      fc.property(
        arbitraryInput(),
        fc.string(),
        fc.string(),
        (args, providedShell, shellName) => {
          deps.getShellName.mock.mockReturnValue(shellName);

          const env = args.env;
          args.options.shell = providedShell;

          const result = parseOptions(args, deps);
          assert.equal(result.shellName, shellName);

          assert.equal(deps.getDefaultShell.mock.callCount(), 0);

          assert.equal(deps.getShellName.mock.callCount(), 1);
          assert.deepEqual(deps.getShellName.mock.calls[0].arguments, [
            { env, shell: providedShell },
            { resolveExecutable },
          ]);
        },
      ),
      {
        plugins: [
          fc.beforeEach(() => {
            deps.getDefaultShell.mock.resetCalls();
            deps.getShellName.mock.resetCalls();
          }),
        ],
      },
    );
  });

  test("shell is not inherited", async () => {
    await fc.assert(
      fc.property(arbitraryInput(), fc.string(), (args, inheritedShell) => {
        delete args.options.shell;

        args.options = Object.assign(
          Object.create({ shell: inheritedShell }),
          args.options,
        );

        parseOptions(args, deps);

        assert.equal(deps.getShellName.mock.callCount(), 1);
        assert.equal(
          deps.getShellName.mock.calls[0].arguments[0].shell,
          undefined,
        );
      }),
      {
        plugins: [
          fc.beforeEach(() => {
            deps.getShellName.mock.resetCalls();
          }),
        ],
      },
    );
  });

  test("shell is supported", async () => {
    await fc.assert(
      fc.property(arbitraryInput(), (args) => {
        deps.isShellSupported.mock.mockReturnValue(true);

        assert.doesNotThrow(() => {
          parseOptions(args, deps);
        });

        assert.equal(deps.isShellSupported.mock.callCount(), 1);
      }),
      {
        plugins: [
          fc.beforeEach(() => {
            deps.isShellSupported.mock.resetCalls();
          }),
        ],
      },
    );
  });

  test("shell is unsupported", async () => {
    await fc.assert(
      fc.property(
        arbitraryInput(),
        fc.oneof(fc.string(), fc.constantFrom(true, null, undefined)),
        fc.string(),
        (args, providedShell, shellName) => {
          deps.getShellName.mock.mockReturnValue(shellName);
          deps.isShellSupported.mock.mockReturnValue(false);

          args.options.shell = providedShell;

          assert.throws(
            () => {
              parseOptions(args, deps);
            },
            {
              name: "Error",
              message: `Shescape does not support the shell ${shellName}`,
            },
          );

          assert.equal(deps.isShellSupported.mock.callCount(), 1);
        },
      ),
      {
        plugins: [
          fc.beforeEach(() => {
            deps.isShellSupported.mock.resetCalls();
          }),
        ],
      },
    );
  });
});
