/**
 * @overview The test runner for runtime compatibility tests.
 * @license MIT
 *
 * This test suite intentionally doesn't use a test framework since the tests
 * are required to run on old Node.js versions - which may not be supported by
 * the test framework used - and the tests are relatively simple anyway.
 * Instead, this minimal test runner is used, where execution just terminates
 * early with a non-zero exit code when a test fails.
 *
 * This may be migrated to the Node.js' builtin testing library when that is
 * available on the lowest Node.js version supported by the library.
 */

import * as index from "./index.test.js";
import * as stateless from "./stateless.test.js";
import * as testing from "./testing.test.js";

await index.testShescapeEscape();
await index.testShescapeEscapeAll();
await index.testShescapeQuote();
await index.testShescapeQuoteAll();

await stateless.testShescapeEscape();
await stateless.testShescapeEscapeAll();
await stateless.testShescapeQuote();
await stateless.testShescapeQuoteAll();

await testing.testStubscapeEscape();
await testing.testStubscapeEscapeAll();
await testing.testStubscapeQuote();
await testing.testStubscapeQuoteAll();
await testing.testThrowscapeConstructor();
