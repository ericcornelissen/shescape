/**
 * @overview Provides functions intended to filter arguments.
 * @license MPL-2.0
 */

/**
 * Checks if the provided value is an empty string. If so, it throws an error.
 * Otherwise it returns the value as is.
 *
 * @param {string} value The value of interest.
 * @returns {string} The provided value.
 * @throws {Error} If `value` is an empty string.
 */
export function throwIfEmpty(value) {
  if (value === "") {
    throw new Error("An empty argument is not allowed");
  }

  return value;
}
