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
  test("non-array input", async () => {
    await fc.assert(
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

  test("individual argument", async () => {
    await fc.assert(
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

  suite("rejectEmpty: true", () => {
    const testCases = {
      "empty string": {
        arg: "",
        options: { rejectEmpty: true },
      },
      "<null> (\\0)": {
        arg: "\0",
        options: { rejectEmpty: true },
      },
      "<backspace> (\\b)": {
        arg: "\b",
        options: { rejectEmpty: true },
      },
      "<carriage return> (\\r)": {
        arg: "\r",
        options: { rejectEmpty: true },
      },
      "<escape> (\\u001B)": {
        arg: "\u001B",
        options: { rejectEmpty: true },
      },
      "<control sequence introducer> (\\u009B)": {
        arg: "\u009B",
        options: { rejectEmpty: true },
      },
      "empty string after flag protection": {
        arg: "--",
        options: { flagProtection: true, rejectEmpty: true },
      },
    };

    for (const [name, { arg, options }] of Object.entries(testCases)) {
      test(name, () => {
        let shescape;
        try {
          shescape = new Shescape(options);
        } catch {
          return;
        }

        assert.throws(
          () => {
            shescape.escapeAll([arg]);
          },
          {
            name: "Error",
            message: "An empty argument is not allowed",
          },
        );
      });
    }
  });

  test("rejectHoles: true", async () => {
    await fc.assert(
      fc.property(
        arbitrary.sparseArray(arbitrary.shescapeArg()),
        arbitrary.shescapeOptions(),
        (args, options) => {
          let shescape;
          try {
            shescape = new Shescape({ ...options, rejectHoles: true });
          } catch {
            fc.pre(false);
          }

          assert.throws(
            () => {
              shescape.escapeAll(args);
            },
            { name: "TypeError" },
          );
        },
      ),
    );
  });
});
