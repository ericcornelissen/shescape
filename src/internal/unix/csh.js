/**
 * @overview Provides functionality for the C shell (csh).
 * @license MPL-2.0
 */

import { TextEncoder } from "node:util";

import RegExp from "../regexp.cjs";

/**
 * Returns a function to escape an argument for use in csh when the argument is
 * NOT being quoted.
 *
 * @returns {function(string): string} A function to escape arguments.
 */
export function getEscapeFunction() {
  const controls = new RegExp(/[\0\u0008\r\u001B\u009B]/g);
  const newlines = new RegExp(/\n/g);
  const backslashes = new RegExp(/\\/g);
  const home = new RegExp(/(^|\s)~/g);
  const history = new RegExp(/!/g);
  const specials = new RegExp(/(["#$&'()*;<>?[`{|])/g);
  const whitespace = new RegExp(/([\t ])/g);
  const codePoints = /./gsu;

  const textEncoder = new TextEncoder();
  return (arg) =>
    arg
      .replaceAll(controls, "")
      .replaceAll(newlines, " ")
      .replaceAll(backslashes, "\\\\")
      .replaceAll(home, "$1\\~")
      .replaceAll(history, "\\!")
      .replaceAll(specials, "\\$1")
      .replaceAll(whitespace, "\\$1")
      .replaceAll(
        codePoints,
        // Due to a bug in C shell version 20110502-7, when a character whose
        // UTF-8 encoding includes the bytes 0xA0 (160 in decimal) appears in
        // an argument after an escaped character, it will hang and endlessly
        // consume memory unless the character is escaped with quotes.
        // ref: https://bugs.debian.org/cgi-bin/bugreport.cgi?bug=995013
        (char) => (textEncoder.encode(char).includes(160) ? `'${char}'` : char),
      );
}

/**
 * Returns a function to escape an argument for use in csh when the argument is
 * being quoted.
 *
 * @returns {function(string): string} A function to escape arguments.
 */
function getQuoteEscapeFunction() {
  const controls = new RegExp(/[\0\u0008\r\u001B\u009B]/g);
  const newlines = new RegExp(/\n/g);
  const quotes = new RegExp(/'/g);
  const history = new RegExp(/!/g);
  return (arg) =>
    arg
      .replaceAll(controls, "")
      .replaceAll(newlines, " ")
      .replaceAll(quotes, "'\\''")
      .replaceAll(history, "\\!");
}

/**
 * Quotes an argument for use in csh.
 *
 * @param {string} arg The argument to quote.
 * @returns {string} The quoted argument.
 */
function quoteArg(arg) {
  return `'${arg}'`;
}

/**
 * Returns a pair of functions to escape and quote arguments for use in csh.
 *
 * @returns {(function(string): string)[]} A function pair to escape & quote arguments.
 */
export function getQuoteFunction() {
  return [getQuoteEscapeFunction(), quoteArg];
}
