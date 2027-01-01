/**
 * @overview Provides instances of shescape for testing purposes.
 * @license MPL-2.0
 */

import {
  checkedToString,
  ensureArray,
  ensureNotSparse,
} from "./internal/reflection.js";

/**
 * A list of example shell injection strings to test whether or not a function
 * is vulnerable to shell injection.
 *
 * @example
 * for (const injectionString of injectionStrings) {
 *   const result = functionThatIsUsingShescape(injectionString);
 *   assert.equal(result, "no injection");
 * }
 * @since 1.6.7
 */
export const injectionStrings = [
  "\0world",
  "&& ls",
  "'; ls #",
  '"; ls #',
  "$PATH",
  "$Env:PATH",
  "%PATH%",
  "!PATH!",
];

/**
 * A test stub of Shescape that can be instantiated but all methods always fail.
 * This can be used to simulate a failure when using Shescape in your code.
 */
export class Failscape {
  /**
   * Always throws an error.
   *
   * @param {string} _arg The argument to escape.
   * @throws {Error} Always throws.
   * @since 2.1.1
   */
  escape(_arg) {
    throw new Error("escape can't succeed");
  }

  /**
   * Always throws an error.
   *
   * @param {string[]} _args The arguments to escape.
   * @throws {Error} Always throws.
   * @since 2.1.1
   */
  escapeAll(_args) {
    throw new Error("escapeAll can't succeed");
  }

  /**
   * Always throws an error.
   *
   * @param {string} _arg The argument to quote and escape.
   * @throws {Error} Always throws.
   * @since 2.1.1
   */
  quote(_arg) {
    throw new Error("quote can't succeed");
  }

  /**
   * Always throws an error.
   *
   * @param {string[]} _args The arguments to quote and escape.
   * @throws {Error} Always throws.
   * @since 2.1.1
   */
  quoteAll(_args) {
    throw new Error("quoteAll can't succeed");
  }
}

/**
 * An optimistic test stub of Shescape that has the same input-output profile as
 * the real Shescape implementation.
 *
 * In particular:
 * - The constructor never fails.
 * - Returns a string for all stringable inputs.
 * - Errors on non-stringable inputs.
 * - Errors on non-array inputs where arrays are expected.
 * - Errors when trying to quote when `shell: false`.
 * - Errors when the escaped string is empty when `rejectEmpty: true`.
 * - Errors when the array is sparse when `rejectHoles: true`.
 */
export class Stubscape {
  #rejectEmpty;
  #rejectHoles;

  /**
   * Create a new {@link Stubscape} instance.
   *
   * @param {object} [options] The escape options.
   * @param {boolean} [options.rejectEmpty=false] Are empty arguments rejected.
   * @param {boolean} [options.rejectHoles=false] Are sparse arrays rejected.
   * @param {boolean | string} [options.shell=true] The shell to escape for.
   * @since 2.1.0
   */
  constructor(options = {}) {
    this.#rejectEmpty = Boolean(options.rejectEmpty);
    this.#rejectHoles = Boolean(options.rejectHoles);
    this.shell = options.shell;
  }

  /**
   * Take a single value, the argument, and pretend to escape it.
   *
   * @param {string} arg The argument to escape.
   * @returns {string} The escaped argument.
   * @throws {TypeError} The argument is not stringable.
   * @throws {Error} One escaped argument is empty (and `rejectEmpty` is true).
   * @since 2.1.0
   */
  escape(arg) {
    const escaped = checkedToString(arg);
    if (escaped === "" && this.#rejectEmpty) {
      throw new Error("An empty argument is not allowed");
    }

    return escaped;
  }

  /**
   * Take an array of values, the arguments, and pretend to escape every
   * argument.
   *
   * @param {string[]} args The arguments to escape.
   * @returns {string[]} The escaped arguments.
   * @throws {TypeError} The arguments are not an array.
   * @throws {TypeError} The arguments are sparse (and `rejectHoles` is true).
   * @throws {TypeError} One of the arguments is not stringable.
   * @throws {Error} One escaped argument is empty (and `rejectEmpty` is true).
   * @since 2.1.0
   */
  escapeAll(args) {
    ensureArray(args);

    if (this.#rejectHoles) {
      ensureNotSparse(args);
    }

    return args.map((arg) => this.escape(arg));
  }

  /**
   * Take a single value, the argument, and pretend to quote and escape it.
   *
   * @param {string} arg The argument to quote and escape.
   * @returns {string} The quoted and escaped argument.
   * @throws {TypeError} The argument is not stringable.
   * @throws {Error} Quoting is not supported with `shell: false`.
   * @since 2.1.0
   */
  quote(arg) {
    const result = checkedToString(arg);
    if (this.shell !== false) {
      return result;
    }

    throw new Error("Quoting is not supported when no shell is used");
  }

  /**
   * Take an array of values, the arguments, and pretend to quote and escape
   * every argument.
   *
   * @param {string[]} args The arguments to quote and escape.
   * @returns {string[]} The quoted and escaped arguments.
   * @throws {TypeError} The arguments are not an array.
   * @throws {TypeError} The arguments are sparse (and `rejectHoles` is true).
   * @throws {TypeError} One of the arguments is not stringable.
   * @throws {Error} Quoting is not supported with `shell: false`.
   * @since 2.1.0
   */
  quoteAll(args) {
    ensureArray(args);

    if (this.#rejectHoles) {
      ensureNotSparse(args);
    }

    return args.map((arg) => this.quote(arg));
  }
}

/**
 * A test stub of Shescape that can't be instantiated. This can be used to
 * simulate a failure to instantiate Shescape in your code.
 */
export class Throwscape {
  /**
   * Always throws an error.
   *
   * @param {object} [_options] The escape options.
   * @throws {Error} Always throws.
   * @since 2.0.1
   */
  constructor(_options) {
    throw new Error("Can't be instantiated");
  }
}
