/**
 * @overview Contains (additional) unit tests for the escaping functionality for
 * the C shell (csh).
 * @license MIT
 */

import * as assert from "node:assert/strict";
import { suite, test } from "node:test";
import { TextEncoder } from "node:util";

import * as fc from "fast-check";

import * as csh from "../../../src/internal/unix/csh.js";

const textEncoder = new TextEncoder();

suite("csh", () => {
  test("characters with 0xA0 when utf encoded", async () => {
    await fc.assert(
      fc.property(
        fc
          .string()
          .chain((str) => fc.tuple(fc.constant(str), fc.nat(str.length))),
        fc
          .oneof(
            fc.integer({ min: 0x80, max: 0xff_ff }),
            fc.integer({ min: 0x1_00_00, max: 0x10_ff_ff }),
          )
          .filter((codePoint) => codePoint < 0xd8_00 || codePoint > 0xdf_ff)
          .map((codePoint) => String.fromCodePoint(codePoint))
          .filter((character) => textEncoder.encode(character).includes(0xa0)),
        ([baseString, insertIndex], testCharacter) => {
          const testStr =
            baseString.slice(0, insertIndex) +
            testCharacter +
            baseString.slice(insertIndex);

          const escapeFn = csh.getEscapeFunction();
          const result = escapeFn(testStr);
          assert.ok(result.includes(`'${testCharacter}'`));
        },
      ),
    );
  });
});
