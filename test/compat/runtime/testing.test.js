/**
 * @overview Contains smoke tests for the shescape testing module to verify
 * compatibility with Node.js versions.
 * @license MIT
 */

import * as fc from "fast-check";

import { Stubscape, Throwscape } from "../../../src/testing.js";

import { arbitrary } from "./_.js";

export async function testStubscapeEscape() {
  await fc.assert(
    fc.property(
      arbitrary.shescapeArg(),
      arbitrary.shescapeOptions(),
      (arg, options) => {
        let stubscape;

        try {
          stubscape = new Stubscape(options);
        } catch (error) {
          throw new Error(`Unexpected error:\n${error}`);
        }

        try {
          stubscape.escape(arg);
        } catch (error) {
          const knownErrors = ["An empty argument is not allowed"];

          if (!knownErrors.includes(error.message)) {
            throw new Error(`Unexpected error:\n${error}`);
          }
        }
      },
    ),
  );
}

export async function testStubscapeEscapeAll() {
  await fc.assert(
    fc.property(
      fc.array(arbitrary.shescapeArg()),
      arbitrary.shescapeOptions(),
      (args, options) => {
        let stubscape;

        try {
          stubscape = new Stubscape(options);
        } catch (error) {
          throw new Error(`Unexpected error:\n${error}`);
        }

        try {
          stubscape.escapeAll(args);
        } catch (error) {
          const knownErrors = ["An empty argument is not allowed"];

          if (!knownErrors.includes(error.message)) {
            throw new Error(`Unexpected error:\n${error}`);
          }
        }
      },
    ),
  );
}

export async function testStubscapeQuote() {
  await fc.assert(
    fc.property(
      arbitrary.shescapeOptions(),
      arbitrary.shescapeArg(),
      (options, arg) => {
        let stubscape;

        try {
          stubscape = new Stubscape(options);
        } catch (error) {
          throw new Error(`Unexpected error:\n${error}`);
        }

        try {
          stubscape.quote(arg);
        } catch (error) {
          const knownErrors = [
            "Quoting is not supported when no shell is used",
          ];

          if (!knownErrors.includes(error.message)) {
            throw new Error(`Unexpected error:\n${error}`);
          }
        }
      },
    ),
  );
}

export async function testStubscapeQuoteAll() {
  await fc.assert(
    fc.property(
      arbitrary.shescapeOptions(),
      fc.array(arbitrary.shescapeArg()),
      (options, args) => {
        let stubscape;

        try {
          stubscape = new Stubscape(options);
        } catch (error) {
          throw new Error(`Unexpected error:\n${error}`);
        }

        try {
          stubscape.quoteAll(args);
        } catch (error) {
          const knownErrors = [
            "Quoting is not supported when no shell is used",
          ];

          if (!knownErrors.includes(error.message)) {
            throw new Error(`Unexpected error:\n${error}`);
          }
        }
      },
    ),
  );
}

export async function testThrowscapeConstructor() {
  await fc.assert(
    fc.property(arbitrary.shescapeOptions(), (options) => {
      try {
        // eslint-disable-next-line no-new
        new Throwscape(options);
      } catch (error) {
        const knownErrors = ["Can't be instantiated"];

        if (!knownErrors.includes(error.message)) {
          throw new Error(`Unexpected error:\n${error}`);
        }
      }
    }),
  );
}
