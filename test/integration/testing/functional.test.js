/**
 * @overview Contains integration tests for the testing utilities provided with
 * Shescape.
 * @license MIT
 */

import * as assert from "node:assert/strict";
import { suite, test } from "node:test";

import * as fc from "fast-check";

import { Shescape } from "shescape";
import {
  Failscape,
  injectionStrings,
  Stubscape,
  Throwscape,
} from "shescape/testing";

import { arbitrary, constants } from "../_.js";

suite("testing", () => {
  test("injection strings", () => {
    assert.ok(Array.isArray(injectionStrings));
    assert.ok(injectionStrings.length > 0);

    for (const injectionString of injectionStrings) {
      assert.equal(typeof injectionString, "string");
      assert.ok(injectionString.length > 0);
    }
  });

  suite("Failscape", () => {
    test("escape", async () => {
      await fc.assert(
        fc.property(
          fc.anything(),
          arbitrary.shescapeOptions(),
          (arg, options) => {
            const failscape = new Failscape(options);
            assert.throws(
              () => {
                failscape.escape(arg);
              },
              {
                name: "Error",
                message: "escape can't succeed",
              },
            );
          },
        ),
      );
    });

    test("escapeAll", async () => {
      await fc.assert(
        fc.property(
          fc.anything(),
          arbitrary.shescapeOptions(),
          (args, options) => {
            const failscape = new Failscape(options);
            assert.throws(
              () => {
                failscape.escapeAll(args);
              },
              {
                name: "Error",
                message: "escapeAll can't succeed",
              },
            );
          },
        ),
      );
    });

    test("quote", async () => {
      await fc.assert(
        fc.property(
          fc.anything(),
          arbitrary.shescapeOptions(),
          (args, options) => {
            const failscape = new Failscape(options);
            assert.throws(
              () => {
                failscape.quote(args);
              },
              {
                name: "Error",
                message: "quote can't succeed",
              },
            );
          },
        ),
      );
    });

    test("quoteAll", async () => {
      await fc.assert(
        fc.property(
          fc.anything(),
          arbitrary.shescapeOptions(),
          (args, options) => {
            const failscape = new Failscape(options);
            assert.throws(
              () => {
                failscape.quoteAll(args);
              },
              {
                name: "Error",
                message: "quoteAll can't succeed",
              },
            );
          },
        ),
      );
    });
  });

  suite("Stubscape", () => {
    test("escape", async () => {
      await fc.assert(
        fc.property(
          fc.oneof(
            arbitrary.escapeTestcase(),
            fc.record({
              arg: fc.oneof(
                fc.constantFrom(
                  ...constants.illegalArguments.map((arg) => arg.value),
                ),
                fc.anything().filter((value) => typeof value !== "string"),
              ),
              options: arbitrary.shescapeOptions(),
            }),
          ),
          ({ arg, options }) => {
            let actual, actualError;
            let expected, expectedError;

            let shescape;
            try {
              shescape = new Shescape(options);
            } catch {
              fc.pre(false);
            }

            const stubscape = new Stubscape(options);

            try {
              expected = shescape.escape(arg);
            } catch (error) {
              expectedError = error;
            }

            try {
              actual = stubscape.escape(arg);
            } catch (error) {
              actualError = error;
            }

            assert.deepEqual(actualError, expectedError);
            assert.equal(typeof actual, typeof expected);
          },
        ),
      );
    });

    test("escape, rejectEmpty", async () => {
      await fc.assert(
        fc.property(
          fc.oneof(fc.constantFrom(""), arbitrary.shescapeArg()),
          arbitrary
            .shescapeOptions()
            .filter((options) => typeof options === "object"),
          (arg, options) => {
            options.rejectEmpty = true;

            let actual, actualError;
            let expected, expectedError;

            let shescape;
            try {
              shescape = new Shescape(options);
            } catch {
              fc.pre(false);
            }

            const stubscape = new Stubscape(options);

            try {
              expected = shescape.escape(arg);
            } catch (error) {
              expectedError = error;
            }

            try {
              actual = stubscape.escape(arg);
            } catch (error) {
              actualError = error;
            }

            assert.deepEqual(actualError, expectedError);
            assert.equal(typeof actual, typeof expected);
          },
        ),
      );
    });

    test("escapeAll", async () => {
      await fc.assert(
        fc.property(
          fc.oneof(
            arbitrary.escapeTestcase(arbitrary.escapeTestcase.array),
            fc.record({
              args: fc.oneof(
                fc.constantFrom(
                  ...constants.illegalArgumentLists.map((args) => args.value),
                ),
                fc
                  .anything()
                  .filter(
                    (value) =>
                      !(
                        Array.isArray(value) &&
                        value.every((entry) => typeof entry === "string")
                      ),
                  ),
              ),
              options: arbitrary.shescapeOptions(),
            }),
          ),
          ({ args, options }) => {
            let actual, actualError;
            let expected, expectedError;

            let shescape;
            try {
              shescape = new Shescape(options);
            } catch {
              fc.pre(false);
            }

            const stubscape = new Stubscape(options);

            try {
              expected = shescape.escapeAll(args);
            } catch (error) {
              expectedError = error;
            }

            try {
              actual = stubscape.escapeAll(args);
            } catch (error) {
              actualError = error;
            }

            assert.deepEqual(actualError, expectedError);
            assert.equal(typeof actual, typeof expected);
          },
        ),
      );
    });

    test("escapeAll, rejectEmpty", async () => {
      await fc.assert(
        fc.property(
          fc.array(fc.oneof(fc.constantFrom(""), arbitrary.shescapeArg())),
          arbitrary
            .shescapeOptions()
            .filter((options) => typeof options === "object"),
          (args, options) => {
            options.rejectEmpty = true;

            let actual, actualError;
            let expected, expectedError;

            let shescape;
            try {
              shescape = new Shescape(options);
            } catch {
              fc.pre(false);
            }

            const stubscape = new Stubscape(options);

            try {
              expected = shescape.escapeAll(args);
            } catch (error) {
              expectedError = error;
            }

            try {
              actual = stubscape.escapeAll(args);
            } catch (error) {
              actualError = error;
            }

            assert.deepEqual(actualError, expectedError);
            assert.equal(typeof actual, typeof expected);
          },
        ),
      );
    });

    test("escapeAll, rejectHoles", async () => {
      await fc.assert(
        fc.property(
          fc.oneof(
            fc.array(arbitrary.shescapeArg()),
            arbitrary.sparseArray(arbitrary.shescapeArg()),
          ),
          arbitrary
            .shescapeOptions()
            .filter((options) => typeof options === "object"),
          (args, options) => {
            options.rejectHoles = true;

            let actual, actualError;
            let expected, expectedError;

            let shescape;
            try {
              shescape = new Shescape(options);
            } catch {
              fc.pre(false);
            }

            const stubscape = new Stubscape(options);

            try {
              expected = shescape.escapeAll(args);
            } catch (error) {
              expectedError = error;
            }

            try {
              actual = stubscape.escapeAll(args);
            } catch (error) {
              actualError = error;
            }

            assert.deepEqual(actualError, expectedError);
            assert.equal(typeof actual, typeof expected);
          },
        ),
      );
    });

    test("quote, with shell", async () => {
      await fc.assert(
        fc.property(
          fc.oneof(
            fc.anything(),
            fc.constantFrom(
              ...constants.illegalArguments.map((arg) => arg.value),
            ),
          ),
          arbitrary.shescapeOptions(),
          (arg, options) => {
            let actual, actualError;
            let expected, expectedError;

            let shescape;
            try {
              shescape = new Shescape(options);
            } catch {
              fc.pre(false);
            }

            const stubscape = new Stubscape(options);

            try {
              expected = shescape.quote(arg);
            } catch (error) {
              expectedError = error;
            }

            try {
              actual = stubscape.quote(arg);
            } catch (error) {
              actualError = error;
            }

            assert.deepEqual(actualError, expectedError);
            assert.equal(typeof actual, typeof expected);
          },
        ),
      );
    });

    test("quote, without shell", () => {
      const stubscape = new Stubscape({ shell: false });
      assert.throws(
        () => {
          stubscape.quote("anything");
        },
        {
          name: "Error",
          message: "Quoting is not supported when no shell is used",
        },
      );
    });

    test("quoteAll, with shell", async () => {
      await fc.assert(
        fc.property(
          fc.oneof(
            fc.array(arbitrary.shescapeArg()),
            arbitrary.sparseArray(arbitrary.shescapeArg()),
            fc.constantFrom(
              ...constants.illegalArgumentLists.map((args) => args.value),
            ),
            fc.anything(),
          ),
          arbitrary.shescapeOptions(),
          (args, options) => {
            let actual, actualError;
            let expected, expectedError;

            let shescape;
            try {
              shescape = new Shescape(options);
            } catch {
              fc.pre(false);
            }

            const stubscape = new Stubscape(options);

            try {
              expected = shescape.quoteAll(args);
            } catch (error) {
              expectedError = error;
            }

            try {
              actual = stubscape.quoteAll(args);
            } catch (error) {
              actualError = error;
            }

            assert.deepEqual(actualError, expectedError);
            assert.equal(typeof actual, typeof expected);
          },
        ),
      );
    });

    test("quoteAll, without shell", () => {
      const stubscape = new Stubscape({ shell: false });
      assert.throws(
        () => {
          stubscape.quoteAll(["any", "thing"]);
        },
        {
          name: "Error",
          message: "Quoting is not supported when no shell is used",
        },
      );
    });

    test("quoteAll, rejectHoles", async () => {
      await fc.assert(
        fc.property(
          fc.oneof(
            fc.array(arbitrary.shescapeArg()),
            arbitrary.sparseArray(arbitrary.shescapeArg()),
          ),
          arbitrary
            .shescapeOptions()
            .filter((options) => typeof options === "object"),
          (args, options) => {
            options.rejectHoles = true;

            let actual, actualError;
            let expected, expectedError;

            let shescape;
            try {
              shescape = new Shescape(options);
            } catch {
              fc.pre(false);
            }

            const stubscape = new Stubscape(options);

            try {
              expected = shescape.quoteAll(args);
            } catch (error) {
              expectedError = error;
            }

            try {
              actual = stubscape.quoteAll(args);
            } catch (error) {
              actualError = error;
            }

            assert.deepEqual(actualError, expectedError);
            assert.equal(typeof actual, typeof expected);
          },
        ),
      );
    });
  });

  test("Throwscape", async () => {
    await fc.assert(
      fc.property(arbitrary.shescapeOptions(), (options) => {
        assert.throws(
          () => {
            new Throwscape(options); // eslint-disable-line no-new
          },
          {
            name: "Error",
            message: "Can't be instantiated",
          },
        );
      }),
    );
  });
});
