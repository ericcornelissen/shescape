/**
 * @overview Provides utilities for fuzzing.
 * @license MIT
 */

import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import * as process from "node:process";

import { bash } from "@ericcornelissen/arbitrary-bash";
import * as fc from "fast-check";

/**
 * Create a fast-check arbitrary that generates shell argument.
 *
 * @returns {string} Arbitrary shell arguments.
 */
export function arbitaryArg() {
  const arbitraries = [
    fc.string(),
    fc.string({ unit: "grapheme" }),
    fc.string({ unit: "grapheme-composite" }),
    fc.string({ unit: "binary" }),
  ];

  const shell = getFuzzShell();
  if (shell) {
    switch (true) {
      case shell.includes("cmd"): {
        arbitraries.push(stringOf("\0\u{8}\u{1B}\u{9B}\n\r!&()<>^|\"'%\\ a"));
        break;
      }
      case shell.includes("bash"): {
        arbitraries.push(
          stringOf("\0\u{8}\u{1B}\u{9B}\n\r\\#:=~\"$&'()*;<>?[]`{}| a"),
          bash().filter((cmd) => cmd.length < 2 ** 15),
        );
        break;
      }
      case shell.includes("busybox"): {
        arbitraries.push(
          stringOf("\0\u{8}\u{1B}\u{9B}\n\r\\#:=~\"$&'()*;<>?[]`{}| a"),
        );
        break;
      }
      case shell.includes("csh"): {
        arbitraries.push(
          stringOf("\0\u{8}\u{1B}\u{9B}\u{A0}\n\r\\~!\"#$&'()*;<>?[]`{}| a"),
        );
        break;
      }
      case shell.includes("dash"): {
        arbitraries.push(
          stringOf("\0\u{8}\u{1B}\u{9B}\n\r\\#:=~\"$&'()*;<>?[]`| a"),
        );
        break;
      }
      case shell.includes("powershell"): {
        arbitraries.push(
          stringOf(
            "\0\u{8}\u{1B}\u{9B}\u{85}\n\r`!*>#-:<>@]$&'(),;{}|‘’‚‛“”„\"\\ a1",
          ),
        );
        break;
      }
      case shell.includes("zsh"): {
        arbitraries.push(
          stringOf("\0\u{8}\u{1B}\u{9B}\n\r\\:=\"#$&'()*;<>?[]^`{}|~ a"),
        );
        break;
      }
    }
  }

  return fc.oneof(...arbitraries);
}

/**
 * Get the examples from the fuzz corpus.
 *
 * @returns {string[][]} The examples from the corpus.
 */
export function corpus() {
  const corpusDirectory = getCorpusLocation();
  const files = fs.readdirSync(corpusDirectory);

  const entries = [];
  for (const file of files) {
    const filepath = path.resolve(corpusDirectory, file);
    const example = fs.readFileSync(filepath, { encoding: "utf8" });
    entries.push([example]);
  }

  return entries;
}

/**
 * Add a new entry to the corpus.
 *
 * @param {string} value The value to add to the corpus.
 */
export function extendCorpus(value) {
  const corpusDirectory = getCorpusLocation();
  const filename = hash(value);
  const filepath = path.join(corpusDirectory, filename);
  fs.writeFileSync(filepath, value, { encoding: "utf8" });
}

/**
 * Returns the shell configured to be used for fuzzing.
 *
 * @returns {string | boolean} The configured shell.
 */
export function getFuzzShell() {
  const shell = process.env.FUZZ_SHELL;
  switch (shell) {
    case "":
    case "false":
    case undefined: {
      return false;
    }
    case "true": {
      return true;
    }
    default: {
      return shell;
    }
  }
}

/**
 * Returns the number of iterations configured to be used for fuzzing.
 *
 * @returns {number} The configured number of iterations.
 */
export function getIterations() {
  const iterations = process.env.FUZZ_ITERATIONS;
  if (iterations === undefined) {
    return Infinity;
  }

  const parsed = Number(iterations);
  return parsed;
}

const start = Date.now();
let last = 0;
let iterations = 0;

/**
 * Records a fuzz iteration and occasionally prints a status update.
 */
export function heartbeat() {
  iterations += 1;

  const elapsed = (Date.now() - start) / 1000;
  if (Math.floor(elapsed) === last) {
    return;
  }

  last = Math.floor(elapsed);

  const rate = Math.round(iterations / elapsed);
  process.stdout.write(`fuzz: `);
  process.stdout.write(`elapsed: ${elapsed.toFixed(2)}s; `);
  process.stdout.write(`execs: ${iterations} (${rate}/sec)`);
  process.stdout.write("\n");
}

/**
 * Get the location of the fuzz corpus on the file system.
 *
 * @returns {string} The path to the fuzz corpus.
 */
function getCorpusLocation() {
  const currentDirectory = import.meta.dirname;
  const corpusDirectory = path.resolve(currentDirectory, "corpus");
  return corpusDirectory;
}

/**
 * Return the hex-encoded hash of a value.
 *
 * @param {string} value The value to hash.
 * @returns {string} The hash of the value.
 */
function hash(value) {
  const hasher = crypto.createHash("sha256");
  hasher.update(value);
  const valueHash = hasher.digest("hex");
  return valueHash;
}

/**
 * Create an arbitrary to generate strings using a fixed character set.
 *
 * @param {string} characters A string of characters of interest.
 * @returns {string} Arbitrary strings consisting of `characters`.
 */
function stringOf(characters) {
  const unique = new Set(characters);
  return fc.string({ unit: fc.constantFrom(...unique) });
}
