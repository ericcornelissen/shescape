<!-- SPDX-License-Identifier: CC-BY-SA-4.0 -->

# Shescape API

This document provides a description of the full Application Programming
Interface (API) of Shescape.

Please [open an issue] if you found a mistake or if you have a suggestion for
how to improve the documentation.

[open an issue]: https://github.com/ericcornelissen/shescape/issues/new?labels=documentation&template=documentation.md

## `Shescape([options])`

The class to create a `shescape` instance for quoting and escaping. Optionally
takes an [options] object.

[options]: #options

### `Shescape#escape(arg)`

The `escape` function escapes a single argument. Always returns a string, the
escaped argument.

Non-string arguments are converted to strings; an error is thrown if this is not
possible.

### `Shescape#escapeAll(args)`

The `escapeAll` function escapes an array of arguments. Always returns an array
of strings (same length as the input array), the escaped arguments.

Non-string entries are converted to strings; an error is thrown if this is not
possible or if the input isn't an array.

### `Shescape#quote(arg)`

The `quote` function escapes and quotes a single argument. Always returns a
string, the escaped and quoted argument.

Non-string arguments are converted to strings; an error is thrown if this is not
possible.

When Shescape is configured with `shell: false` this function should not be
called and will throw an error.

### `Shescape#quoteAll(args)`

The `quoteAll` function escapes and quotes an array of arguments. Always returns
an array of strings (same length as the input array), the escaped and quoted
arguments.

Non-string entries are converted to strings; an error is thrown if this is not
possible or if the input isn't an array.

When Shescape is configured with `shell: false` this function should not be
called and will throw an error.

## Options

### `flagProtection`

| Type      | Required | Default |
| --------- | -------- | ------- |
| `boolean` | No       | `true`  |

Whether or not to protect against flag/option injection - e.g. an attacker
enabling `--verbose` mode to leak system information. Note that this may not
work for your use case since flags/options are specific to the implementation of
the program you invoke.

It is recommended to leave this `true` unless you use (and verified the program
you invoke supports) the special `--` option. Also, if the program you invoke
has a non-standard flag implementation you should disable this option and add
program-specific protection of your own.

### `rejectEmpty`

| Type      | Required | Default |
| --------- | -------- | ------- |
| `boolean` | No       | `false` |

Whether or not to reject empty arguments _after_ escaping. An empty argument may
not be seen by the shell, which may cause issues with positional arguments.

It is recommended to enable this option unless you are sure you only use
`execFile(Sync)`, `fork`, or `spawn(Sync)` _without_ a shell.

This option does not affect the behavior of the `quote` and `quoteAll` APIs.

### `rejectHoles`

| Type      | Required | Default |
| --------- | -------- | ------- |
| `boolean` | No       | `false` |

Whether or not to reject holes in argument lists (also known as sparse arrays)
provided to the `escapeAll` and `quoteAll` APIs. A hole will be received by the
invoked program as the string `"undefined"`, which is most likely unintentional,
or possibly a polluted value.

It is recommended to enable this option. The only reason it is not enabled by
default is to provide backwards compatibility.

This option does not affect the `escape` and `quote` APIs.

### `shell`

| Type                  | Required | Default |
| --------------------- | -------- | ------- |
| `string` or `boolean` | No       | `true`  |

Which shell to escape for. If omitted it defaults to `true` to prevent
accidental misuse, however this may lead to unnecessary and/or incorrect
escaping.

For usage with [`node:child_process`]'s `exec` and `execSync` functions the
value must be `true` or the same as the `shell` option for `child_process`
unless you set it to `false` (which is incorrect). For `spawn`, `spawnSync`,
`execFile`, and `execFileSync` the value must be the same as the `shell` option
for `child_process`, or `false` if no shell is used. For `fork` it should always
be `false` (because it can't be used with a shell).

[`node:child_process`]: https://nodejs.org/api/child_process.html

---

_Content licensed under [CC BY-SA 4.0]; Code snippets under [MIT-0]._

[cc by-sa 4.0]: ./LICENSE-CC-BY-SA-4.0
[mit-0]: ./LICENSE-MIT-0
