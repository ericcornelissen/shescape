<!-- SPDX-License-Identifier: CC0-1.0 -->

# Contributing Guidelines

The _Shescape_ project welcomes contributions and corrections of all forms. This
includes improvements to the documentation or code base, new tests, bug fixes,
and implementations of new features. We recommend you open an issue before
making any substantial changes so you can be sure your work won't be rejected.
But for small changes, such as fixing a typo, you can open a Pull Request
directly.

If you plan to make a contribution, please do make sure to read through the
relevant sections of this document.

- [Reporting Issues](#reporting-issues)
  - [Security](#security)
  - [Bug Reports](#bug-reports)
  - [Feature Requests](#feature-requests)
  - [Corrections](#corrections)
- [Making Changes](#making-changes)
  - [Prerequisites](#prerequisites)
  - [Workflow](#workflow)
  - [Development Details](#development-details)
- [Testing](#testing)
  - [Test Organization](#test-organization)
  - [Writing Tests](#writing-tests)
- [Documentation](#documentation)
  - [Package Documentation](#package-documentation)
  - [Code Documentation](#code-documentation)
- [Guides](#guides)
- [AI Use Policy](#ai-use-policy)

---

## Reporting Issues

### Security

For security related issues, please refer to the [security policy].

### Bug Reports

If you have problems with the library or think you've found a bug, please report
it to the developers. We ask you to always open an issue describing the bug as
soon as possible so that we, and others, are aware of the bug.

Before reporting a bug, make sure you've actually found a real bug. Carefully
read the documentation and see if it really says you can do what you're trying
to do. If it's not clear whether you should be able to do something or not,
report that too; it's a bug in the documentation! Also, make sure the bug has
not already been reported.

When preparing to report a bug, try to isolate it to a small working example
that reproduces the problem. Then, create a bug report including this example
and its results as well as any error or warning messages. Please don't
paraphrase these messages: it's best to copy and paste them into your report.
Finally, be sure to explain what you expected to happen; this will help us
decide whether it is a bug or a problem with the documentation.

Once you have a precise problem you can report it as a [bug report].

### Feature Requests

The scope of the library is intentionally limited. Please avoid implementing a
new feature before submitting an issue for it first. To request a feature, make
sure you have a clear idea what you need and why. Also, make sure the feature
has not already been requested.

When you have a clear idea of what you need, you can submit a [feature request].

### Corrections

Corrections, such as fixing typos or refactoring code, are important. For small
changes you can open a Pull Request directly, or you can first [open an issue].

---

## Making Changes

You are always free to contribute by working on one of the confirmed or accepted
and unassigned [open issues] and opening a Pull Request for it.

It is advised to indicate that you will be working on an issue by commenting on
that issue. This is so others don't start working on the same issue as you are.
Also, don't start working on an issue which someone else is working on - give
everyone a chance to make contributions.

When you open a Pull Request that implements an issue make sure to link to that
issue in the Pull Request description and explain how you implemented the issue
as clearly as possible.

**NOTE:** If you, for whatever reason, can no longer continue your contribution
please share this in the issue or your Pull Request. This gives others the
opportunity to work on it. If we don't hear from you for an extended period of
time we may decide to allow others to work on the issue you were assigned to.

### Prerequisites

To be able to contribute you need the following tooling:

- [git];
- [Node.js] v26.0.0 or higher and [npm] v11.10.0 or higher;
- (Recommended) a code editor with [EditorConfig] support;

### Workflow

If you decide to make a contribution, please do use the following workflow:

- Fork the repository.
- Create a new branch from the latest `main`.
- Make your changes on the new branch.
- Commit to the new branch and push the commit(s).
- Open a Pull Request against `main`.

### Getting Started

Before you start making changes you should run `npm clean-install`. This ensures
your local development environment is set up and ready to go. Next, consider
running `npm run verify` to make sure you're ready to get started.

If these steps do not _just work_, please [open an issue] and share your
experience. This way, we can improve the experience for future contributors.

### Development Details

When making contributions, make sure your changes are [formatted](#formatting),
[tested](#testing), [analyzed](#analyzing), and [documented](#documentation).

#### Formatting

The source code of the project is formatted using [Prettier]. Run the command
`npm run format` to format the source code, or `npm run check:formatting` to
check if your changes follow the expected format.

#### Analyzing

On top of that, the project uses static analysis tools to catch mistakes. Use
`npm run check` to run all checks, or use one of the following commands to check
your changes if applicable:

| What                | Command                      |
| :------------------ | :--------------------------- |
| Config files        | `npm run check:config`       |
| Dependencies        | `npm run check:dependencies` |
| JavaScript          | `npm run check:js`           |
| JSON                | `npm run check:json`         |
| Licenses            | `npm run check:licenses`     |
| `package-lock.json` | `npm run check:lockfile`     |
| `package.json`      | `npm run check:manifest`     |
| MarkDown            | `npm run check:md`           |
| TypeScript          | `npm run check:types`        |
| YAML                | `npm run check:yml`          |

#### Typings

Even though this project is written in JavaScript, it provides [TypeScript] type
definitions out-of-the-box. All type definitions are specified in `*.d.ts`. Such
files only need to change if the public API of the project changes. The type
definitions are checked using [tsd] with tests defined at `test/types`.

#### Building

Before publishing to the npm registry some source code transformations are
performed, these occur through `npm run package`. As a contributor you should
never have to run this command. It may change source tracked files in ways that
should not be committed.

#### Auditing

##### Deprecations

To audit the deprecation warnings of all npm dependencies, use:

```shell
npm run audit:deprecations
```

To scan only runtime npm dependencies, use:

```shell
npm run audit:deprecations:runtime
```

##### Vulnerabilities

To audit the vulnerabilities of all npm dependencies, use:

```shell
npm run audit:vulnerabilities
```

To scan only runtime npm dependencies, use:

```shell
npm run audit:vulnerabilities:runtime
```

#### Resetting

You can reset the repository to a clean state by running:

```shell
npm run clean
npm clean-install
```

---

## Testing

It is important to test any changes and equally important to add tests for
previously untested code. Tests for the project are written in the [`node:test`]
framework with [`node:assert`] for assertions.

All tests go into the `test/` folder and use the `[FILENAME].test.js` naming
convention, non-test files in the `test/` folder follow the naming convention
`_[FILENAME].js`.

To run tests use `npm run [SCRIPT]:[MODIFIER]`, e.g. `npm run test:unit` or
`npm run coverage:e2e`.

| Script                         | Modifier             | Description                                        |
| :----------------------------- | :------------------- | :------------------------------------------------- |
| `test`, `coverage`, `mutation` | _None_               | Run tests at each level                            |
| `test`, `coverage`, `mutation` | `unit`               | Run unit tests                                     |
| `test`, `coverage`, `mutation` | `integration`        | Run integration tests                              |
| `test`, `coverage`             | `e2e`                | Run end-to-end (e2e) tests                         |
| `test`                         | `compat:assumptions` | Run runtime assumptions tests                      |
| `test`, `coverage`             | `compat:runtime`     | Run runtime compatibility tests                    |
| `test`, `coverage`             | `compat:regexp`      | Run experimental regexp engine compatibility tests |
| `test`, `coverage`             | `breakage`           | Run breakage tests                                 |
| `fuzz`                         | _None_               | Run fuzz tests                                     |

Whenever you use the `coverage` variant of a script, a code coverage report will
be generated at `_reports/coverage/`. Similarly, whenever you use the `mutation`
variant of a script, a mutant report will be generated at `_reports/mutation/`.

### Test Organization

The tests for the project are organized into the levels unit, integration,
end-to-end (e2e), compatibility, and breakage. Each level focusses on testing
different aspects of the project.

#### Unit Testing

The unit tests aim to test isolated units of code, typically a single function.
All unit test suites go into the `test/unit/` folder. You can run unit tests
using the command `npm run test:unit`.

The structure of the unit tests folder roughly follows that of `src/internal/`.
Each file in `src/internal/` is represented by a folder in the test structure,
where files represent individual units within the respective file.

When writing unit tests, aim to test one thing at the time. Correspondingly, the
test title should describe what is being tested - not how it is tested, or what
is expected.

The effectiveness of the unit tests is ensured through [mutation testing]. You
can run mutation tests for unit tests using the command `npm run mutation:unit`.

#### Integration Testing

The integration tests aim to test the library as it would be used by users. All
integration test suites go into the `test/integration/` folder. You can run the
integration tests using the command `npm run test:integration`.

The structure of the integration test folder roughly follows that of the public
API of the project. Each test file should correspond to one aspect of the public
API.

When writing integration tests, focus on behavior that emerges from the
composition of units.

The effectiveness of the integration tests is ensured by [mutation testing]. You
can run mutation tests for integration tests using the command
`npm run mutation:integration`.

#### End-to-end Testing

The end-to-end (e2e) tests aim to test the library when used to invoke shell
commands. All end-to-end test suites go into the `test/e2e/` folder. You can run
the end-to-end tests using the command `npm run test:e2e`.

Test files in the end-to-end test folder should correspond to use cases for
Shescape.

When writing end-to-end tests, focus on the interaction between the library and
the shell.

##### End-to-end Fuzz Testing

There are also end-to-end [fuzz tests] for this project. All fuzz tests go into
the `test/fuzz/` folder. You can start fuzzing using the command `npm run fuzz`,
which will provide more instructions.

When writing fuzz tests the goal is to find unknown bugs, logic flaws, and
unhandled error scenarios. The primary use is finding insufficient escaping.

When you discover a bug by fuzzing keep the new entry in the corpus, created
automatically, and the seed. For example `-1939664877` in:

```log
✘ [fail]: fuzz (with seed=-1939664877) Assertion failed
```

If you do not plan to fix the bug, either follow the [security policy] or file a
[bug report] - depending on the type of bug - and include the new corpus entry
and/or seed. If you do plan to fix the problem, include the new corpus entry in
the Pull Request fixing the bug. By adding it in this folder the bug will
automatically be retested when fuzzing again.

###### Fuzz Test Configuration

By default, the default system shell is used when fuzzing. You can change this
with the `FUZZ_SHELL` environment variable. The easiest way to change this is
with a `.env` file, for example:

```ini
# Unix example
FUZZ_SHELL=/bin/sh

# Windows example
FUZZ_SHELL=powershell.exe

# Default system shell (platform agnostic)
FUZZ_SHELL=true

# No shell (platform agnostic)
FUZZ_SHELL=false
```

By default, fuzzing goes on forever - until a problem is found. This can be
changed using the `FUZZ_ITERATIONS` environment variable. This allows you to
specify how many test cases should be run. For example, to fuzz for 1000
iterations:

```ini
FUZZ_ITERATIONS=1000
```

#### Compatibility Testing

The compatibility tests aim to test that the library is compatible with all
intended Node.js and runtime dependency versions (as declared in the project
manifest) and configurations.

When writing compatibility, keep in mind that the goal is to detect unsupported
language features, regardless of functional correctness. As such, the primary
goal is code coverage, not assertions.

In general compatibility tests do not need to be updated. Only when a problem
occurred in practice that was not caught by the existing suite is it necessary
to update the tests. Of course, any improvements to the suite are welcome at any
point in time.

These test suites use a home-grown test runner so that they can always be run on
the oldest supported Node.js version and using custom configurations.

##### Runtime Compatibility Testing

The runtime compatibility tests aim to test that the library is backwards
compatible with older versions of Node.js. All runtime compatibility test suites
go into the `test/compat/runtime` folder.

To run the runtime compatibility tests run `npm run test:compat:runtime`. Note
that this runs the tests only for the current Node.js version, thus not fully
covering compatibility testing. Using [nve], `npm run test:compat:runtime:all`
runs the compatibility tests on all applicable Node.js versions. The project's
continuous integration also runs this test suite on all supported Node.js
versions.

Test files in the test folder should correspond to the exported package modules.
To run, they must be manually invoked in the `runner.js` file.

##### Experimental Regular Expression Engine Compatibility Testing

The experimental regular expression (regexp) engine compatibility tests aim to
test that regexps in the project are compatible with the experimental
(linear-time) regular expression engine. All experimental regexp engine
compatibility test suites go into the `test/compat/regexp-engine` folder.

To run the regexp compatibility tests run `npm run test:compat:regexp`. Note
that this runs the tests only for the current Node.js version while there is
slight variation in supported regexp features between Node.js versions. The
project's continuous integration also runs this test suite on all supported
Node.js versions.

Test files in the test folder must be manually invoked in the `runner.js` file.

##### Runtime Assumption Testing

The runtime assumptions tests aim to test that assumptions the implementation of
the library depends on hold in the current version of Node.js. All assumption
test suites go into the `test/compat/assumptions` folder.

To run the runtime compatibility tests run `npm run test:compat:assumptions`.
Note that this runs the tests only for the current Node.js version, thus not
fully covering compatibility testing. Run `npm run test:compat:assumptions:all`,
which uses [nve], to test the assumptions on all applicable Node.js versions.
The project's continuous integration also runs this test suite on all supported
Node.js versions.

Test files in the test folder should correspond to the domain over which it is
testing assumptions. To run, they must be manually invoked in the `runner.js`
file.

##### Runtime Dependencies Compatibility Testing

The runtime dependencies compatibility tests aim to test that the library is
compatible with the full range of declared dependency versions. To do this a
recurring continuous integration job (see `.github/workflows/nightly.yml`) does
the following:

1. Update all runtime dependencies to the latest version.
1. Run the integration tests to verify that the library still behaves as
   expected with the new dependency versions.
1. Run the end-to-end tests to verify that the library still protects against
   injection.

#### Breakage Testing

The breakage tests aim to ensure that the API of the library isn't broken from
release to release. All breakage tests go into the `test/breakage/` folder. You
can run the breakage test using the command `npm run test:breakage`.

Test files in the breakage test folder should correspond to the exported package
modules.

When writing breakage tests focus on verifying that the API itself as well as
the generic behavior of the API is unchanged when compared to the last release.
This comparison is achieved by depending on the latest version of the library
and using it to write differential test against the development head.

Unless the API is extended or a breaking API change is introduced this suite
does not need to be updated. Of course, any improvements to the suite are
welcome at any point in time.

### Writing Tests

Tests can be written in different ways and using different strategies. This
section describes the test types and test strategies used in this project.

#### Test Types

##### Oracle Tests

An oracle test checks an implementation against a given input-output pair (the
oracle). This kind of test is useful for testing standard use cases, edge cases,
regressions, or otherwise interesting cases.

An example of an oracle test is one that asserts that the maximum of the numbers
`3` and `14` is `14`.

##### Property Tests

A property test checks whether a given property holds, typically for many
random inputs. A property can be many things, some named examples are listed
below. This kind of test is useful for creating confidence that the code being
tested is working for any input.

An example of a property test is one that asserts that addition is commutative,
regardless of the numbers being added.

###### Differential Tests

A differential test checks that two similar functionalities behave the same. A
common use case is testing a known good implementation against a second
implementation.

For example, this is used to test that the development head of the library
behaves the same (in a non-breaking sense) as a previous release of the library.

###### Metamorphic Tests

A metamorphic test checks that similar action have similar results, without the
need to know what exactly the result is. This kind of test can be useful to
provide consistency guarantees as well as test implementations that have a
complex input-output relation.

For example, escaping `N` arguments should have the same outcome as escaping
`N-1` arguments and separately escaping the `N`th argument.

#### Test Strategies

##### Simple Tests

A simple test is just a test that runs once and verifies some behavior. For
example:

```javascript
test("simple test", (t) => {
  t.is(functionUnderTest("input"), "expected");
});
```

##### Parameterized Tests

A parameterized test extends simple tests by running the same test with more
than one predetermined scenario (the parameter). This can be useful to reduce
duplication, but one should be careful to not bend the test too far as that can
make it less useful.

Parameterized tests in this project are written by looping over a list and
running a test (or multiple tests) in each iteration of the loop. For example:

```javascript
for (const { name, input, expected } of cases) {
  test(`parameterized test, ${name}`, (t) => {
    t.is(functionUnderTest(input), expected);
  });
}
```

##### Generative Tests

A generative test is a twist on parameterized tests where the scenarios aren't
predetermined but generated randomly at runtime. This can be extremely useful
when testing that certain properties (such as invariants) hold for a certain set
of inputs.

Generative tests in this project are written using [fast-check], for example:

```javascript
testProp("generative test", [fc.string()], (t, input) => {
  t.is(typeof functionUnderTest(input), "string");
});
```

### Mutation testing

The effectiveness of some test suites is ensured through [mutation testing
(Wikipedia)] using the [Stryker Mutator] framework. Mutation testing will tell
you if there are behavior changing modification that can be made to source code
without the tests catching the change. Such modifications are labeled as
_survived_.

This project has a zero survived mutants policy in order to ensure consistent
quality of test suites over time.

---

## Documentation

It is important to document the behavior of _Shescape_. The documentation for
this project is split between package documentation and code documentation. In
this section you can find guidelines for both types of documentation.

### Package Documentation

The _Shescape_ package is documented in MarkDown files, in particular in the
`README.md` and in the `docs/` folder. The following guidelines apply to this
documentation:

- Sentences should use active voice rather than passive voice.
- Sentences should be shorter rather than longer. Avoid unnecessary words.
- Code snippets should be complete, they should be copyable and work as is.
- Links should have descriptive text.
- Documents and sections should have introductions.

This kind of documentation is to be made available under the [CC BY-SA 4.0]
license with code snippets available under the [MIT license].

### Code Documentation

The source code of _Shescape_ is documented following the [JSDoc] standard. In
general, code documentation should be written in plain English using full
sentences. It is allowed to use [MarkDown] syntax in code documentation.

#### File Documentation

The documentation of a source file (excluding `src/index.js`) or test file
should follow the following guidelines:

- `@overview`: Should describe the contents of the file. Must be written in the
  present tense with an active voice. In the first sentence, the subject must be
  omitted for brevity.
- `@license`: Must be `MPL-2.0` for all source code files. Must be either `MIT`
  (preferred) or `MPL-2.0` for all test files.

##### Structure

```javascript
/**
 * @overview [description]
 * @license [identifier]
 */
```

##### Example

```javascript
/**
 * @overview Provides utility functions.
 * @license MPL-2.0
 */

import foo from "bar";
```

#### Function Documentation

The documentation of a function should follow the following guidelines:

- **Description**: Must be written in the present tense with an active voice.
  In the first sentence, the subject must be omitted for brevity.
- `@param`: Must include the type, name, and a description of the parameter.
- `@returns`: Must include the type and a description of the return value.
- `@throws`: Should only be present if the function may throw an error. Must
  include the type and a description of when the error occurs. If multiple
  distinct errors may be thrown, multiple `@throws` tags should be used.
- `@since`: Must be present if the function is exported by _Shescape_ and must
  be omitted if it is not. The value must be the version of _Shescape_ in which
  the function was first exported (without "v" prefix).

##### Structure

```javascript
/**
 * [description]
 *
 * @param {[type]} [name] [description]
 * @returns {[type]} [description]
 * @throws {[type]} [description]
 * @since [version]
 */
```

##### Example

```javascript
/**
 * Checks if the value is valid.
 *
 * @param {string} value The value to check.
 * @returns {boolean} `true` if the value is valid, `false` otherwise.
 * @throws {TypeError} The value is not a string.
 * @since 3.1.4
 */
function isValid(value) {
  // Omitted for brevity
}
```

#### Constants Documentation

The documentation of a constant should follow the following guidelines:

- **Description**: Must start with "The".
- `@constant`: Must be present.
- `@type`: Must specify the type of the constant.

##### Structure

```javascript
/**
 * [description]
 *
 * @constant
 * @type {[type]}
 */
```

##### Example

```javascript
/**
 * The full name of John.
 *
 * @constant
 * @type {string}
 */
const john = "John Doe";
```

---

## Guides

This section provides suggestion to help with the development of this library.

### CMD on Linux

For testing purposes, it is possible to use [Wine] to run CMD. Wine ships with
CMD included so all that is necessary is to install it. Note that this should
only be used for testing and must not be considered ground truth.

For example, with `apt`:

```shell
apt install -y wine
```

Then, you can invoke CMD as shown below. Import the escaping logic for CMD
directly from the internals to bypass the system-dependent shell resolution.

```javascript
import { exec } from "node:child_process";
import { getEscapeFunction } from "./src/internal/win/cmd.js";
const escape = getEscapeFunction();
const escaped = escape("&& ls");
exec(`wine cmd.exe /d /s /c 'echo ${escaped}'`, (error, stdout) => {
  console.log(error || stdout);
});
```

---

## AI Use Policy

This project accepts contributions made with the help of AI, but the commit
author must always be a person. All contributions made with the help of AI
should include an `Assisted-by` tag at the end of the commit message. For
example:

```text
Assisted-by: Claude Sonnet 4.6
```

The tag's value should include at least the model version and may include an
agent name.

AI tools must not be the commit author or listed in a `Co-authored-by` tag.

[`node:assert`]: https://nodejs.org/api/assert.html
[`node:test`]: https://nodejs.org/api/test.html
[cc by-sa 4.0]: https://creativecommons.org/licenses/by-sa/4.0/
[bug report]: https://github.com/ericcornelissen/shescape/issues/new?labels=bug&template=bug_report.md
[editorconfig]: https://editorconfig.org/
[fast-check]: https://github.com/dubzzz/fast-check
[feature request]: https://github.com/ericcornelissen/shescape/issues/new?labels=enhancement
[fuzz tests]: https://en.wikipedia.org/wiki/Fuzzing
[git]: https://git-scm.com/
[jsdoc]: https://jsdoc.app/
[markdown]: https://en.wikipedia.org/wiki/Markdown
[mit license]: https://opensource.org/license/mit/
[mutation testing]: #mutation-testing
[mutation testing (Wikipedia)]: https://en.wikipedia.org/wiki/Mutation_testing
[node.js]: https://nodejs.org/en/
[npm]: https://www.npmjs.com/
[nve]: https://www.npmjs.com/package/nve
[open an issue]: https://github.com/ericcornelissen/shescape/issues/new
[open issues]: https://github.com/ericcornelissen/shescape/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee
[prettier]: https://prettier.io/
[security policy]: ./SECURITY.md
[stryker mutator]: https://stryker-mutator.io/
[tsd]: https://www.npmjs.com/package/tsd
[typescript]: https://www.typescriptlang.org/
[wine]: https://www.winehq.org/
