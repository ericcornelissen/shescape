/**
 * @overview Contains tsd tests for `shescape/stateless`.
 * @license MIT
 */

import { expectError, expectType } from "tsd";

import * as shescape from "../../src/stateless.js";

const options = { shell: "eshample" };

/* API */

// escape
expectType<string>(shescape.escape("foobar"));
expectType<string>(shescape.escape("foobar", options));
expectError(shescape.escape());
expectError(shescape.escape(["foo", "bar"]));
expectError(shescape.escape(["foo", "bar"], options));
expectError(shescape.escape(42));
expectError(shescape.escape(42, options));

// escapeAll
expectType<string[]>(shescape.escapeAll(["foo", "bar"]));
expectType<string[]>(shescape.escapeAll(["foo", "bar"], options));
expectError(shescape.escapeAll());
expectError(shescape.escapeAll("foobar"));
expectError(shescape.escapeAll("foobar", options));
expectError(shescape.escapeAll(42));
expectError(shescape.escapeAll(42, options));

// quote
expectType<string>(shescape.quote("foobar"));
expectType<string>(shescape.quote("foobar", options));
expectError(shescape.quote());
expectError(shescape.quote(["foo", "bar"]));
expectError(shescape.quote(["foo", "bar"], options));
expectError(shescape.quote(42));
expectError(shescape.quote(42, options));

// quoteAll
expectType<string[]>(shescape.quoteAll(["foo", "bar"]));
expectType<string[]>(shescape.quoteAll(["foo", "bar"], options));
expectError(shescape.quoteAll());
expectError(shescape.quoteAll("foobar"));
expectError(shescape.quoteAll("foobar", options));
expectError(shescape.quoteAll(42));
expectError(shescape.quoteAll(42, options));
