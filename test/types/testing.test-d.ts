/**
 * @overview Contains tsd tests for `shescape/testing`.
 * @license MIT
 */

import type { Shescape } from "../../src/index.d.ts";

import { expectError, expectType } from "tsd";

import { Failscape, Stubscape, Throwscape } from "../../src/testing.js";

const failscape = new Failscape();
expectType<Shescape>(failscape);

const stubscape = new Stubscape();
expectType<Shescape>(stubscape);

const throwscape = new Throwscape();
expectType<Shescape>(throwscape);
