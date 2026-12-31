/**
 * @overview Contains tsd tests for the options object of Shescape.
 * @license MIT
 */

import type { ShescapeOptions } from "../../src/index.d.ts";

import { expectAssignable } from "tsd";

// Explicit empty object
expectAssignable<ShescapeOptions>({});

// Common examples
expectAssignable<ShescapeOptions>({ shell: true });
expectAssignable<ShescapeOptions>({ shell: "eshample" });

// Exhaustive example
expectAssignable<ShescapeOptions>({
  flagProtection: true,
  rejectEmpty: true,
  rejectHoles: true,
  shell: "eshample",
});

// With child_process options
{
  const options = {
    cwd: ".",
    flagProtection: true,
    shell: true,
    stdio: [0, 1, 2],
  };

  expectAssignable<ShescapeOptions>(options);
}
