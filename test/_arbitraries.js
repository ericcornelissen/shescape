/**
 * @overview Provides custom fast-check arbitraries for tests.
 * @license MIT
 */

import * as fc from "fast-check";

import { Shescape } from "shescape";
import { Stubscape } from "shescape/testing";

import * as constants from "./_constants.js";

/**
 * The env arbitrary generates objects modeled after `process.env`.
 *
 * For a description of `process.env`, see:
 * https://nodejs.org/api/process.html#processenv.
 *
 * @param {object} [args] Configuration for the arbitrary.
 * @param {string[]} [args.keys] Keys that should appear in the environment.
 * @returns {object} Arbitrary `process.env`s.
 */
export const env = ({ keys = [] } = {}) =>
  fc.dictionary(
    fc.oneof(fc.string(), ...keys.map((key) => fc.constant(key))),
    fc.string(),
  );

/**
 * The osType arbitrary generates known OS types.
 *
 * @returns {string | undefined} Arbitrary OS types.
 */
export const osType = () => fc.constantFrom(undefined, ...constants.osTypes);

/**
 * The platform arbitrary generates known platforms.
 *
 * For a list of platforms, see: https://nodejs.org/api/os.html#osplatform.
 *
 * @returns {string} Arbitrary OS platforms.
 */
export const platform = () => fc.constantFrom(...constants.platforms);

/**
 * The process arbitrary generates objects modeled after `process`. The
 * generated object may not represent `process` fully.
 *
 * For a description of `process`, see: https://nodejs.org/api/process.html.
 *
 * @returns {object} Arbitrary `process` objects.
 */
export const process = () =>
  fc
    .record({
      abort: fc.func(fc.constant(undefined)),
      allowedNodeEnvironmentFlags: fc
        .array(fc.string())
        .map((flags) => new Set(flags)),
      arch: fc.constantFrom(
        "arm",
        "arm64",
        "ia32",
        "mips",
        "mispel",
        "ppc",
        "ppc64",
        "s390",
        "s390x",
        "x64",
      ),
      argv: fc.array(fc.string()),
      chdir: fc.func(fc.constant(undefined)),
      config: fc.object(),
      connected: fc.boolean(),
      cpuUsage: fc.func(fc.record({ user: fc.nat(), system: fc.nat() })),
      cwd: fc.func(fc.string()),
      debugPort: fc.nat(),
      disconnect: fc.func(fc.constant(undefined)),
      dlopen: fc.func(fc.constant(undefined)),
      emitWarning: fc.func(fc.constant(undefined)),
      env: env(),
      execArgv: fc.array(fc.string()),
      execPath: fc.string(),
      exit: fc.func(fc.nat()),
      exitCode: fc.nat(),
      getActiveResourcesInfo: fc.array(fc.string()),
      getegid: fc.option(fc.func(fc.nat())),
      geteuid: fc.option(fc.func(fc.nat())),
      getgid: fc.option(fc.func(fc.nat())),
      getgroups: fc.option(fc.func(fc.nat())),
      getuid: fc.option(fc.func(fc.nat())),
      hasUncaughtExceptionCaptureCallback: fc.func(fc.boolean()),
      initgroups: fc.option(fc.func(fc.constant(undefined))),
      kill: fc.func(fc.constant(undefined)),
      memoryUsage: fc.func(
        fc.record({
          rss: fc.nat(),
          heapTotal: fc.nat(),
          heapUsed: fc.nat(),
          external: fc.nat(),
          arrayBuffers: fc.nat(),
        }),
      ),
      nextTick: fc.func(fc.constant(undefined)),
      noDeprecation: fc.boolean(),
      pid: fc.nat(),
      platform: fc.func(platform()),
      ppid: fc.nat(),
      release: fc.record({
        name: fc.constant("node"),
        sourceUrl: fc.webUrl(),
        headersUrl: fc.webUrl(),
        libUrl: fc.webUrl(),
        lts: fc.constantFrom(undefined, "Dubnium", "Erbium"),
      }),
      report: fc.record({
        compact: fc.boolean(),
        directory: fc.string(),
        filename: fc.string(),
        getReport: fc.func(fc.object()),
        reportOnFatalError: fc.boolean(),
        reportOnSignal: fc.boolean(),
        reportOnUncaughtException: fc.boolean(),
        signal: fc.string(),
        writeReport: fc.func(fc.string()),
      }),
      resourceUsage: fc.func(
        fc.record({
          userCPUTime: fc.nat(),
          systemCPUTime: fc.nat(),
          maxRSS: fc.nat(),
          sharedMemorySize: fc.nat(),
          unsharedDataSize: fc.nat(),
          unsharedStackSize: fc.nat(),
          minorPageFault: fc.nat(),
          majorPageFault: fc.nat(),
          swappedOut: fc.nat(),
          fsRead: fc.nat(),
          fsWrite: fc.nat(),
          ipcSent: fc.nat(),
          ipcReceived: fc.nat(),
          signalsCount: fc.nat(),
          voluntaryContextSwitches: fc.nat(),
          involuntaryContextSwitches: fc.nat(),
        }),
      ),
      send: fc.func(fc.boolean()),
      setegid: fc.option(fc.func(fc.nat())),
      seteuid: fc.option(fc.func(fc.nat())),
      setgid: fc.option(fc.func(fc.nat())),
      setgroups: fc.option(fc.func(fc.nat())),
      setuid: fc.option(fc.func(fc.nat())),
      setSourceMapsEnabled: fc.option(fc.func(fc.constant(undefined))),
      setUncaughtExceptionCaptureCallback: fc.func(fc.constant(undefined)),
      throwDeprecation: fc.boolean(),
      title: fc.string(),
      traceDeprecation: fc.boolean(),
      versions: fc.record({
        node: semver(),
        v8: fc.string(),
        uv: fc.string(),
        zlib: fc.string(),
        brotli: fc.string(),
        ares: fc.string(),
        modules: fc.string(),
        nghttp2: fc.string(),
        napi: fc.string(),
        llhttp: fc.string(),
        openssl: fc.string(),
        cldr: fc.string(),
        icu: fc.string(),
        tz: fc.string(),
        unicode: fc.string(),
      }),
    })
    .map((process) => {
      process.argv0 = process.argv[0];
      process.version = `v${process.versions.node}`;
      return process;
    });

/**
 * The semver arbitrary generates semver version strings.
 *
 * @param {object} [args] Configuration for the arbitrary.
 * @param {number} [args.maxMajor] The maximum major version.
 * @param {number} [args.minMajor] The minimum major version.
 * @returns {string} Arbitrary semver version strings.
 */
export const semver = ({ maxMajor, minMajor = 0 } = {}) =>
  fc
    .tuple(
      fc.oneof(
        fc.constantFrom(
          ...[minMajor, maxMajor].filter((value) => value !== undefined),
        ),
        fc.integer({ min: minMajor, max: maxMajor }),
      ),
      fc.integer({ min: 0 }),
      fc.integer({ min: 0 }),
    )
    .map(([major, minor, patch]) => `${major}.${minor}.${patch}`);

/**
 * The shescapeArg arbitrary generates strings that could be inputs to the
 * Shescape API for escaping.
 *
 * @returns {string | number | boolean} Arbitrary valid Shescape arguments.
 */
export const shescapeArg = () =>
  fc.oneof(fc.string(), fc.integer(), fc.float(), fc.double(), fc.boolean());

/**
 * The shescapeOptions arbitrary generates valid `options` arguments for the
 * Shescape API.
 *
 * @returns {object | undefined} Arbitrary valid Shescape options.
 */
export const shescapeOptions = () =>
  fc.option(
    fc.record(
      {
        flagProtection: fc.boolean(),
        rejectEmpty: fc.boolean(),
        rejectHoles: fc.boolean(),
        shell: fc.oneof(
          fc.boolean(),
          fc.constantFrom(null, undefined),
          constants.isWindows ? windowsShell() : unixShell(),
          fc.constant("not-actually-a-shell-that-exists"),
          fc.constant("node"),
        ),
      },
      { withDeletedKeys: true },
    ),
    { nil: undefined },
  );

/**
 * The sparseArray arbitrary generates (only) sparse arrays with values from the
 * provided arbitrary.
 *
 * @param {fc.Arbitrary} arbitrary An arbitrary for the contents of the array.
 * @returns {unknown[]} Arbitrary valid Shescape options.
 */
export const sparseArray = (arbitrary) =>
  fc.array(fc.array(arbitrary), { minLength: 2 }).map((arrays) => {
    const result = [];
    for (const array of arrays) {
      result.push(...array);
      result.length += 1; // Add a hole
    }
    result.length -= 1; // Remove trailing hole

    return result;
  });

/**
 * The escapeTestcase arbitrary generates valid (`options`, `arg`), (`options`,
 * `args`) or (`options`, `arg`, `extra`) tuples for Shescape' escaping APIs
 * depending on the provided options.
 *
 * The available options are:
 * - `escapeTestcase.array`: to generate an array of args instead of one arg.
 * - `escapeTestcase.extra`: to generate an extra arg, available at the
 *   `extraArg` property.
 *
 * @param {...symbol} [config] The configuration for the arbitrary.
 * @returns {object} Arbitrary tuples.
 */
export const escapeTestcase = (...config) =>
  fc
    .record({
      extraArg: config.includes(escapeTestcase.extra)
        ? shescapeArg()
        : fc.constant(null),
      options: shescapeOptions(),
      value: config.includes(escapeTestcase.array)
        ? config.includes(escapeTestcase.extra)
          ? fc.array(shescapeArg())
          : fc.oneof(fc.array(shescapeArg()), sparseArray(shescapeArg()))
        : shescapeArg(),
    })
    .filter(({ extraArg, options, value }) => {
      if (options?.rejectEmpty) {
        let shescape;
        try {
          shescape = new Shescape({
            ...options,
            rejectEmpty: false,
            rejectHoles: false,
          });
        } catch {
          shescape = new Stubscape({
            ...options,
            rejectEmpty: false,
            rejectHoles: false,
          });
        }

        const result = Array.isArray(value)
          ? shescape.escapeAll(value)
          : [shescape.escape(value)];
        if (result.includes("")) {
          return false;
        }

        if (extraArg !== null && shescape.escape(extraArg) === "") {
          return false;
        }
      }

      if (options?.rejectHoles && Array.isArray(value)) {
        for (let index = 0; index < value.length; index += 1) {
          if (!Object.hasOwn(value, index)) {
            return false;
          }
        }
      }

      return true;
    })
    .map(({ extraArg, options, value }) => ({
      options,
      ...(config.includes(escapeTestcase.array)
        ? { args: value }
        : { arg: value }),
      ...(config.includes(escapeTestcase.extra) && { extraArg }),
    }));

escapeTestcase.array = Symbol();
escapeTestcase.extra = Symbol();

/**
 * The quoteTestcase arbitrary generates valid (`options`, `arg`), (`options`,
 * `args`) or (`options`, `arg`, `extra`) tuples for Shescape' quoting APIs
 * depending on the provided options.
 *
 * The available options are:
 * - `quoteTestcase.array`: to generate an array of args instead of one arg.
 * - `quoteTestcase.extra`: to generate an extra arg, available at the
 *   `extraArg` property.
 *
 * @param {...symbol} [config] The configuration for the arbitrary.
 * @returns {object} Arbitrary tuples.
 */
export const quoteTestcase = (...config) =>
  fc
    .record({
      extraArg: config.includes(quoteTestcase.extra)
        ? shescapeArg()
        : fc.constant(null),
      options: shescapeOptions().filter((options) => options?.shell !== false),
      value: config.includes(quoteTestcase.array)
        ? config.includes(escapeTestcase.extra)
          ? fc.array(shescapeArg())
          : fc.oneof(fc.array(shescapeArg()), sparseArray(shescapeArg()))
        : shescapeArg(),
    })
    .filter(({ options, value }) => {
      if (options?.rejectHoles && Array.isArray(value)) {
        for (let index = 0; index < value.length; index += 1) {
          if (!Object.hasOwn(value, index)) {
            return false;
          }
        }
      }

      return true;
    })
    .map(({ extraArg, options, value }) => ({
      options,
      ...(config.includes(quoteTestcase.array)
        ? { args: value }
        : { arg: value }),
      ...(config.includes(quoteTestcase.extra) && { extraArg }),
    }));

quoteTestcase.array = escapeTestcase.array;
quoteTestcase.extra = escapeTestcase.extra;

/**
 * The unixPath arbitrary generates absolute Unix file/folder paths.
 *
 * @returns {string} Arbitrary Unix file/folder paths.
 */
export const unixPath = () => fc.string().map((path) => `/${path}`);

/**
 * The unixShells arbitrary generates Unix shells supported by Shescape.
 *
 * @returns {string} Arbitrary Unix shells supported by Shescape.
 */
export const unixShell = () => fc.constantFrom(...constants.shellsUnix);

/**
 * The unsupportedUnixShell arbitrary generates strings that are not Unix shells
 * supported by Shescape.
 *
 * @returns {string} Arbitrary non-Unix shell strings.
 */
export const unsupportedUnixShell = () =>
  fc.oneof(
    windowsShell(),
    fc
      .stringMatching(/^[0-9A-Za-z]+$/u)
      .filter((shell) => !constants.shellsUnix.includes(shell)),
  );

/**
 * The unsupportedWindowsShell arbitrary generates strings that are not Windows
 * shells supported by Shescape.
 *
 * @returns {string} Arbitrary non-Windows shell strings.
 */
export const unsupportedWindowsShell = () =>
  fc.oneof(
    unixShell(),
    fc
      .stringMatching(/^[0-9A-Za-z]+\.exe$/u)
      .filter(
        (shell) => !constants.shellsWindows.includes(shell.toLowerCase()),
      ),
  );

/**
 * The windowsPath arbitrary generates absolute Windows file/folder paths.
 *
 * @returns {string} Arbitrary Windows file/folder paths.
 */
export const windowsPath = () =>
  fc
    .tuple(fc.stringMatching(/^[A-Z]$/u), fc.string())
    .map(([driveLetter, path]) => `${driveLetter}:\\${path}`);

/**
 * The windowsShell arbitrary generates Windows shells supported by Shescape.
 *
 * @returns {string} Arbitrary Windows shells supported by Shescape.
 */
export const windowsShell = () => fc.constantFrom(...constants.shellsWindows);
