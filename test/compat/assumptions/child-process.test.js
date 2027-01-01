/**
 * @overview Contains tests for assumptions this library makes about the Node.js
 * builtin module `node:child_process`.
 * @license MIT
 */

import * as cp from "node:child_process";

/**
 * Test if the 'shell' value from the option's prototype is used or not.
 *
 * @throws {Error} If the test fails.
 */
export function testShellInheritance() {
  const command = "echo 'Hello world!'";

  const direct = { shell: "this is definitely not a real shell" };
  const inherited = Object.assign(Object.create({ shell: direct.shell }), {});

  let didErrorForOwnProperty = false;
  try {
    cp.execSync(command, direct);
  } catch {
    didErrorForOwnProperty = true;
  }

  let didErrorForPrototypeProperty = false;
  try {
    cp.execSync(command, inherited);
  } catch {
    didErrorForPrototypeProperty = true;
  }

  const got = didErrorForPrototypeProperty;
  const want = !didErrorForOwnProperty;
  if (got !== want) {
    throw new Error("own and prototype shell property behavior mismatch");
  }
}
