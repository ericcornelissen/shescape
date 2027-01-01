/**
 * @overview Provides an interface for interacting with the file system.
 * @license MPL-2.0
 */

import * as fs from "node:fs";
import * as path from "node:path";

import { hasOwn } from "./reflection.js";

/**
 * Synchronously look up if a path exists.
 *
 * @param {string} filepath The path to look up.
 * @param {object} [$fs] The `node:fs` module.
 * @returns {boolean} `true` if the path exists, `false` otherwise.
 */
export function existsSync(filepath, $fs = fs) {
  return $fs.existsSync(filepath);
}

/**
 * Synchronously look up the (target) location of a symbolic link.
 *
 * @param {string} filepath The path to look up.
 * @param {object} [$fs] The `node:fs` module.
 * @returns {string} The contents of `path`.
 * @throws {Error} If `path` is not a symbolic link.
 */
export function readlinkSync(filepath, $fs = fs) {
  return $fs.readlinkSync(filepath);
}

/**
 * Synchronously find the (final) location of a path. If the path is a
 * (non-link) file, it is returned as is. Otherwise, the link is followed
 * until a (non-link) file is found, which is then returned.
 *
 * @param {string} filepath The path to look up.
 * @param {object} [$fs] The `node:fs` module.
 * @param {object} [$path] The `node:path` module.
 * @returns {string} The final non-(sym)link file.
 * @throws {Error} If there is a cycle and no non-link file could be found.
 */
export function followLinks(filepath, $fs = fs, $path = path) {
  const seen = {};
  let resolved = filepath;
  while (!hasOwn(seen, resolved)) {
    try {
      seen[resolved] = null;
      const link = $fs.readlinkSync(resolved);
      const base = $path.dirname(resolved);
      resolved = $path.resolve(base, link);
    } catch {
      // An error is thrown if the argument is not a (sym)link, this is what we
      // want so we return.
      return resolved;
    }
  }

  throw new Error(`${filepath} points to a link loop`);
}
