/**
 * @overview Echos back all arguments to standard out. Expects to be invoked as
 * `node echo.js arg1 arg2 ... argN`.
 * @license MIT
 */

import process from "node:process";

const count = process.argv.length - 2;
const stdout = process.argv
  // Slice off the "node" and "path/to/this/file.js" arguments as those
  // shouldn't be echoed.
  .slice(2)
  // Protect against arguments being `undefined`. On certain shells, if an
  // argument is an empty string it's `undefined`.
  ?.map((arg) => {
    if (typeof arg === "string") {
      return arg;
    }

    if (arg === undefined) {
      return "";
    }

    throw new Error(`unexpected argument ${arg} (${typeof arg})`);
  })
  // Reduce arguments to a single string to print all at once. This prevents
  // unexpected behavior due to a partial output buffer being flushed.
  ?.join(" ");

process.stdout.write(`${count} ${stdout}\n`);
