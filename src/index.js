/**
 * A simple shell escape library. Use it to escape user-controlled inputs to
 * shell commands to prevent shell injection.
 *
 * @overview Entrypoint for the library.
 * @module shescape
 * @version 3.1.0
 * @license MPL-2.0
 */

import os from "node:os";
import process from "node:process";

import { compose } from "./internal/compose.js";
import { parseOptions } from "./internal/options.js";
import { getHelpersByPlatform } from "./internal/platforms.js";
import {
  checkedToString,
  ensureArray,
  ensureNotSparse,
} from "./internal/reflection.js";

/**
 * A class to escape user-controlled inputs to shell commands to prevent shell
 * injection.
 *
 * @example
 * import { spawn } from "node:child_process";
 * const shescape = new Shescape({ shell: false });
 * spawn(
 *   "echo",
 *   ["Hello", shescape.escape(userInput)],
 *   null // `options.shell` MUST be falsy
 * );
 * @example
 * import { spawn } from "node:child_process";
 * const shescape = new Shescape({ shell: false });
 * spawn(
 *   "echo",
 *   shescape.escapeAll(["Hello", userInput]),
 *   null // `options.shell` MUST be falsy
 * );
 * @example
 * import { spawn } from "node:child_process";
 * const spawnOptions = { shell: true }; // `options.shell` SHOULD be truthy
 * const shescape = new Shescape({ shell: spawnOptions.shell });
 * spawn(
 *   "echo",
 *   ["Hello", shescape.quote(userInput)],
 *   spawnOptions
 * );
 * @example
 * import { spawn } from "node:child_process";
 * const spawnOptions = { shell: true }; // `options.shell` SHOULD be truthy
 * const shescape = new Shescape({ shell: spawnOptions.shell });
 * spawn(
 *   "echo",
 *   shescape.quoteAll(["Hello", userInput]),
 *   spawnOptions
 * );
 */
export class Shescape {
  #escape;
  #quote;
  #rejectHoles;

  /**
   * Create a new {@link Shescape} instance.
   *
   * @param {object} [options] The escape options.
   * @param {boolean} [options.flagProtection=true] Is flag protection enabled.
   * @param {boolean} [options.rejectEmpty=false] Are empty arguments rejected.
   * @param {boolean} [options.rejectHoles=false] Are sparse arrays rejected.
   * @param {boolean | string} [options.shell=true] The shell to escape for.
   * @throws {Error} The shell is not supported or could not be found.
   * @since 2.0.0
   */
  constructor(options = {}) {
    const platform = getHelpersByPlatform({
      env: process.env,
      platform: os.platform(),
    });

    options = parseOptions({ env: process.env, options }, platform);
    const { flagProtection, rejectEmpty, rejectHoles, shellName } = options;

    this.#rejectHoles = rejectHoles;

    const shell = platform.getShellHelpers(shellName);
    const flagFn = flagProtection ? platform.getFlagFunction() : undefined;

    {
      const escapeFn = shell.getEscapeFunction();
      const escape = compose({ escapeFn, flagFn });
      if (rejectEmpty) {
        this.#escape = (arg) => {
          const escaped = escape(arg);
          if (escaped === "") {
            throw new Error("An empty argument is not allowed");
          }

          return escaped;
        };
      } else {
        this.#escape = escape;
      }
    }

    {
      const [escapeFn, quoteFn] = shell.getQuoteFunction();
      this.#quote = compose({ escapeFn, flagFn, quoteFn });
    }
  }

  /**
   * Take a single value, the argument, and escape any dangerous characters.
   *
   * Non-string inputs will be converted to strings using a `toString()` method.
   *
   * @param {string} arg The argument to escape.
   * @returns {string} The escaped argument.
   * @throws {TypeError} The argument is not stringable.
   * @throws {Error} The escaped argument is empty (and `rejectEmpty` is true).
   * @since 2.0.0
   */
  escape(arg) {
    const argAsString = checkedToString(arg);
    return this.#escape(argAsString);
  }

  /**
   * Take an array of values, the arguments, and escape any dangerous characters
   * in every argument.
   *
   * Non-array inputs are rejected. Non-string entries will be converted to
   * strings using a `toString()` method.
   *
   * @param {string[]} args The arguments to escape.
   * @returns {string[]} The escaped arguments.
   * @throws {TypeError} The arguments are not an array.
   * @throws {TypeError} The arguments are sparse (and `rejectHoles` is true).
   * @throws {TypeError} One of the arguments is not stringable.
   * @throws {Error} One escaped argument is empty (and `rejectEmpty` is true).
   * @since 2.0.0
   */
  escapeAll(args) {
    ensureArray(args);

    if (this.#rejectHoles) {
      ensureNotSparse(args);
    }

    return args.map((arg) => this.escape(arg));
  }

  /**
   * Take a single value, the argument, put shell-specific quotes around it and
   * escape any dangerous characters.
   *
   * Non-string inputs will be converted to strings using a `toString()` method.
   *
   * @param {string} arg The argument to quote and escape.
   * @returns {string} The quoted and escaped argument.
   * @throws {TypeError} The argument is not stringable.
   * @throws {Error} Quoting is not supported with `shell: false`.
   * @since 2.0.0
   */
  quote(arg) {
    const argAsString = checkedToString(arg);
    return this.#quote(argAsString);
  }

  /**
   * Take an array of values, the arguments, put shell-specific quotes around
   * every argument and escape any dangerous characters in every argument.
   *
   * Non-array inputs are rejected. Non-string entries will be converted to
   * strings using a `toString()` method.
   *
   * @param {string[]} args The arguments to quote and escape.
   * @returns {string[]} The quoted and escaped arguments.
   * @throws {TypeError} The arguments are not an array.
   * @throws {TypeError} One of the arguments is not stringable.
   * @throws {TypeError} The arguments are sparse (and `rejectHoles` is true).
   * @throws {Error} Quoting is not supported with `shell: false`.
   * @since 2.0.0
   */
  quoteAll(args) {
    ensureArray(args);

    if (this.#rejectHoles) {
      ensureNotSparse(args);
    }

    return args.map((arg) => this.quote(arg));
  }
}
