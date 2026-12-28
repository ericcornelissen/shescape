/**
 * @overview Contains tsd tests for `shescape`.
 * @license MIT
 */

import type { ShescapeOptions } from "../../src/index.d.ts";

import { expectAssignable, expectError, expectType } from "tsd";

import { Shescape } from "../../src/index.js";

const shescape = new Shescape();

/* API */

// constructor
expectError<never>(new Shescape());
expectError<never>(new Shescape({}));
expectError<never>(new Shescape({ shell: "eshample" }));
expectError(new Shescape("Hello tsd!"));

// escape
expectType<string>(shescape.escape("foobar"));
expectError(shescape.escape());
expectError(shescape.escape(["foo", "bar"]));
expectError(shescape.escape(42));

// escapeAll
expectType<string[]>(shescape.escapeAll(["foo", "bar"]));
expectError(shescape.escapeAll());
expectError(shescape.escapeAll("foobar"));
expectError(shescape.escapeAll(42));

// quote
expectType<string>(shescape.quote("foobar"));
expectError(shescape.quote());
expectError(shescape.quote(["foo", "bar"]));
expectError(shescape.quote(42));

// quoteAll
expectType<string[]>(shescape.quoteAll(["foo", "bar"]));
expectError(shescape.quoteAll());
expectError(shescape.quoteAll("foobar"));
expectError(shescape.quoteAll(42));

/* Options */

// Explicit empty object
expectAssignable<ShescapeOptions>({});

// Common example
expectAssignable<ShescapeOptions>({ shell: "eshample" });

// Exhaustive example
expectAssignable<ShescapeOptions>({
  flagProtection: true,
  rejectEmpty: true,
  rejectHoles: true,
  shell: "eshample",
});
