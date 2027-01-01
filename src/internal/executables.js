/**
 * @overview Provides functionality related to working with executables.
 * @license MPL-2.0
 */

import { hasOwn } from "./reflection.js";

/**
 * Resolves the location of an executable given an arbitrary valid string
 * representation of that executable.
 *
 * To obtain the location of the executable this function (if necessary):
 * - Expands the provided string to an absolute path.
 * - Follows symbolic links.
 *
 * @param {object} args The arguments for this function.
 * @param {Object<string, string>} args.env The environment variables.
 * @param {string} args.executable A string representation of the executable.
 * @param {object} deps The dependencies for this function.
 * @param {function(): boolean} deps.exists A function to check if a file exists.
 * @param {function(): string} deps.followLinks A function to follow (sym)links.
 * @param {function(): string} deps.which A function to perform a `which(1)`-like lookup.
 * @returns {string} The full path to the binary of the executable.
 * @throws {Error} If the executable could not be found.
 */
export function resolveExecutable(
  { env, executable },
  { exists, followLinks, which },
) {
  const PATH = hasOwn(env, "PATH")
    ? env.PATH
    : hasOwn(env, "Path")
      ? env.Path
      : undefined;

  let resolved = executable;
  try {
    resolved = which(resolved, { path: PATH });
  } catch {
    throw new Error(`No executable could be found for ${executable}`);
  }

  if (!exists(resolved)) {
    throw new Error(`No executable could be found for ${executable}`);
  }

  try {
    return followLinks(resolved);
  } catch {
    throw new Error(`No executable could be found for ${executable}`);
  }
}
