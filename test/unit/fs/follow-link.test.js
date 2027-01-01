/**
 * @overview Contains unit tests for the functionality to follow links on the
 * file system.
 * @license MIT
 */

import * as assert from "node:assert/strict";
import * as path from "node:path/posix";
import { beforeEach, suite, test } from "node:test";

import * as fc from "fast-check";

import { followLinks } from "../../../src/internal/fs.js";

suite("followLinks", () => {
  const $fs = {};
  const $path = {};

  beforeEach((t) => {
    $fs.readlinkSync = t.mock.fn(() => {
      throw new Error("not a link");
    });
    $path.dirname = t.mock.fn();
    $path.resolve = t.mock.fn();
  });

  test("the path is a file", async () => {
    await fc.assert(
      fc.property(fc.string(), (filepath) => {
        const result = followLinks(filepath, $fs, $path);
        assert.equal(result, filepath);

        assert.equal($fs.readlinkSync.mock.callCount(), 1);
        assert.deepEqual($fs.readlinkSync.mock.calls[0].arguments, [filepath]);

        assert.equal($path.dirname.mock.callCount(), 0);
        assert.equal($path.resolve.mock.callCount(), 0);
      }),
      {
        plugins: [
          fc.beforeEach(() => {
            $fs.readlinkSync.mock.resetCalls();
            $path.dirname.mock.resetCalls();
            $path.resolve.mock.resetCalls();
          }),
        ],
      },
    );
  });

  test("the path is a (sym)link", async () => {
    await fc.assert(
      fc.property(
        fc.string(),
        fc.string(),
        fc.string(),
        fc.string(),
        (link, target, dirname, resolved) => {
          fc.pre(link !== resolved);

          $fs.readlinkSync.mock.mockImplementationOnce(() => target, 0);
          $path.dirname.mock.mockImplementationOnce(() => dirname);
          $path.resolve.mock.mockImplementationOnce(() => resolved);

          const result = followLinks(link, $fs, $path);
          assert.equal(result, resolved);

          assert.equal($fs.readlinkSync.mock.callCount(), 2);
          assert.deepEqual(
            [
              $fs.readlinkSync.mock.calls[0].arguments,
              $fs.readlinkSync.mock.calls[1].arguments,
            ],
            [[link], [resolved]],
          );

          assert.equal($path.dirname.mock.callCount(), 1);
          assert.deepEqual($path.dirname.mock.calls[0].arguments, [link]);

          assert.equal($path.resolve.mock.callCount(), 1);
          assert.deepEqual($path.resolve.mock.calls[0].arguments, [
            dirname,
            target,
          ]);
        },
      ),
      {
        plugins: [
          fc.beforeEach(() => {
            $fs.readlinkSync.mock.resetCalls();
            $path.dirname.mock.resetCalls();
            $path.resolve.mock.resetCalls();
          }),
        ],
      },
    );
  });

  test("the path is a (sym)link to a (sym)link, absolute path", () => {
    const start = "/path/to/sh";
    const linked = "/path/to/link-to-link";
    const final = "/bin/bash";

    $fs.readlinkSync.mock.mockImplementationOnce(() => linked, 0);
    $fs.readlinkSync.mock.mockImplementationOnce(() => final, 1);

    const result = followLinks(start, $fs, path);
    assert.equal(result, final);

    assert.equal($fs.readlinkSync.mock.callCount(), 3);
    assert.deepEqual(
      [
        $fs.readlinkSync.mock.calls[0].arguments,
        $fs.readlinkSync.mock.calls[1].arguments,
        $fs.readlinkSync.mock.calls[2].arguments,
      ],
      [[start], [linked], [final]],
    );
  });

  test("the path is a (sym)link to a (sym)link, relative path", () => {
    const start = "/path/to/sh";
    const linked = "./link-to-link";
    const final = "/bin/bash";

    $fs.readlinkSync.mock.mockImplementationOnce(() => linked, 0);
    $fs.readlinkSync.mock.mockImplementationOnce(() => final, 1);

    const result = followLinks(start, $fs, path);
    assert.equal(result, final);

    assert.equal($fs.readlinkSync.mock.callCount(), 3);
    assert.deepEqual(
      [
        $fs.readlinkSync.mock.calls[0].arguments,
        $fs.readlinkSync.mock.calls[1].arguments,
        $fs.readlinkSync.mock.calls[2].arguments,
      ],
      [[start], ["/path/to/link-to-link"], [final]],
    );
  });

  test("there is a (sym)link cycle", async () => {
    await fc.assert(
      fc.property(
        fc.string(),
        fc.array(fc.stringMatching(/^\/[a-z]{2,}$/u), {
          minLength: 1,
          maxLength: 64,
        }),
        (start, links) => {
          $fs.readlinkSync.mock.mockImplementation(
            () => links[$fs.readlinkSync.mock.callCount() % links.length],
          );

          assert.throws(
            () => {
              followLinks(start, $fs, path);
            },
            {
              name: "Error",
              message: `${start} points to a link loop`,
            },
          );
        },
      ),
      {
        plugins: [
          fc.beforeEach(() => {
            $fs.readlinkSync.mock.resetCalls();
          }),
        ],
      },
    );
  });
});
