/**
 * Checks that the built library still works with the oldest Angular it declares support for.
 *
 * The workspace builds and tests with the latest Angular only, so nothing else notices when the
 * library starts to rely on a newer API (e.g. a signal `input()`). Everything ships in one bundle,
 * so such an API breaks every consumer on an older Angular, not only the ones that use it.
 *
 * The minimums are read from the peer dependencies of the library (`>=16.0.0` for `@angular/core`
 * and `@angular/common`, `>=7.0.0` for `rxjs`, raised to the lowest version that Angular itself
 * accepts), and exactly those versions are installed in a temporary folder, together with the
 * library packed out of `dist/` with `npm pack`, as a consumer would get it. Then:
 *   1. runtime, for each bundle:
 *      - the Angular linker of that version links it: it refuses a declaration whose `minVersion`
 *        is newer than itself (e.g. a signal input needs 17.1.0);
 *      - esbuild bundles it against those packages: it fails on an import the old Angular does
 *        not export (e.g. `linkedSignal`);
 *      - Node loads the result, which runs the directive definitions against the old runtime;
 *   2. types: `ngc` of that version, with its own TypeScript, under `strictTemplates` and without
 *      `skipLibCheck`, compiles the components in `min-angular/`:
 *      - `app.ts` must compile cleanly: the `.d.ts` files and the template type checking work;
 *      - each `type-errors*.ts` must report exactly the lines that end with `<!-- expect-error -->`
 *        (in a template) or `// expect-error` (in TypeScript): the type checker still sees the
 *        types of the directive input and of the decorator, so the first check can not pass just
 *        because nothing was checked.
 *
 * Usage (after `npm run build ng-lock`):
 *   node .github/scripts/check-min-angular.mjs
 */
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const LIB = 'ng-lock';
const LIB_MANIFEST = join(ROOT, `projects/${LIB}/package.json`);
const DIST = join(ROOT, `dist/${LIB}`);
const FIXTURES = join(import.meta.dirname, 'min-angular');
const EXPECT_ERROR = ['<!-- expect-error -->', '// expect-error'];

const peers = JSON.parse(readFileSync(LIB_MANIFEST, 'utf8')).peerDependencies ?? {};
const minimumOf = (pkg) => {
  const version = /^>=\s*(\d+\.\d+\.\d+)$/.exec(peers[pkg] ?? '')?.[1];
  if (!version) {
    console.error(
      `::error::cannot read a minimum out of the ${pkg} peer dependency "${peers[pkg]}"`,
    );
    process.exit(1);
  }
  return version;
};
const range = peers['@angular/core'];
const minimum = minimumOf('@angular/core');
const minimumCommon = minimumOf('@angular/common');
const minimumRxjs = minimumOf('rxjs');
if (!existsSync(join(DIST, 'package.json'))) {
  console.error(`::error::no package in ${DIST}: run "npm run build ${LIB}" first`);
  process.exit(1);
}

// a failed check does not exit at once: the temporary folder is still removed, and the other
// checks still run, so a single run reports everything that is wrong
const failed = (message) => {
  console.error(`::error::${message}`);
  process.exitCode = 1;
};

const work = mkdtempSync(join(process.env.RUNNER_TEMP ?? tmpdir(), `${LIB}-min-angular-`));
const run = (command, args) => {
  const result = spawnSync(command, args, { cwd: work, encoding: 'utf8' });
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}${result.error?.message ?? ''}`;
  return { ok: result.status === 0, output: output.trim() };
};
// every tool runs as a JS file under this Node: on Windows `npm` and `.bin/*` are `.cmd` files,
// which spawnSync can not run without a shell
const node = process.execPath;
const npmCli = process.env.npm_execpath ?? join(node, '..', 'node_modules/npm/bin/npm-cli.js');
const npm = (args) => run(node, [npmCli, ...args]);
const bin = (pkg, name) => {
  const dir = join(work, 'node_modules', pkg);
  const { bin } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  return join(dir, typeof bin === 'string' ? bin : bin[name]);
};

// the library minimum of rxjs, raised to the lowest version of the same major that the minimum
// Angular accepts (`^6.5.3 || ^7.4.0` for 16.0.0), or npm can not install both
const rxjsFor = (angularRange) => {
  const parse = (version) => version.split('.').map(Number);
  const [major] = parse(minimumRxjs);
  const floor = angularRange
    .split('||')
    .map((part) => /^\s*\^(\d+\.\d+\.\d+)\s*$/.exec(part)?.[1])
    .find((version) => version && parse(version)[0] === major);
  if (!floor)
    throw new Error(`Angular ${minimum} does not accept rxjs ${major}: "${angularRange}"`);
  const [a, b] = [parse(floor), parse(minimumRxjs)];
  const newer = a[1] - b[1] || a[2] - b[2];
  return newer > 0 ? floor : minimumRxjs;
};

try {
  const angularRxjs = npm([
    'view',
    '--loglevel=error',
    `@angular/core@${minimum}`,
    'peerDependencies.rxjs',
  ]);
  if (!angularRxjs.ok) throw new Error(`npm view failed:\n${angularRxjs.output}`);
  const rxjs = rxjsFor(angularRxjs.output);
  console.log(
    `Installing Angular ${minimum} and rxjs ${rxjs}, the minimums declared by the library ` +
      `(${range}, rxjs ${peers.rxjs}) and accepted by Angular (rxjs ${angularRxjs.output})`,
  );
  writeFileSync(join(work, 'package.json'), '{ "private": true, "type": "module" }\n');
  const packed = npm(['pack', DIST, '--pack-destination', work, '--silent']);
  if (!packed.ok) throw new Error(`npm pack failed:\n${packed.output}`);
  const installed = npm([
    'install',
    '--no-audit',
    '--no-fund',
    '--ignore-scripts',
    '--loglevel=error',
    `@angular/core@${minimum}`,
    `@angular/common@${minimumCommon}`,
    `@angular/compiler@${minimum}`,
    `@angular/compiler-cli@${minimum}`,
    `rxjs@${rxjs}`,
    '@babel/core@7',
    'esbuild',
    join(work, packed.output.split('\n').pop()),
  ]);
  if (!installed.ok) throw new Error(`npm install failed:\n${installed.output}`);

  checkRuntime();
  checkTypes();
} catch (error) {
  failed(error instanceof Error ? error.message : String(error));
} finally {
  rmSync(work, { recursive: true, force: true });
}

function checkRuntime() {
  // the linker runs in its own process, from the temporary folder, so it is the old one
  writeFileSync(
    join(work, 'link.mjs'),
    `import { readFileSync, writeFileSync } from 'node:fs';
import { transformAsync } from '@babel/core';
import { ConsoleLogger, LogLevel, NodeJSFileSystem } from '@angular/compiler-cli';
import { createEs2015LinkerPlugin } from '@angular/compiler-cli/linker/babel';

const [source, target] = process.argv.slice(2);
const linker = createEs2015LinkerPlugin({
  fileSystem: new NodeJSFileSystem(),
  logger: new ConsoleLogger(LogLevel.warn),
  linkerJitMode: false,
});
const { code } = await transformAsync(readFileSync(source, 'utf8'), {
  filename: source,
  plugins: [linker],
});
writeFileSync(target, code);
`,
  );

  const fesm = join(work, 'node_modules', LIB, 'fesm2022');
  for (const bundle of readdirSync(fesm).filter((file) => file.endsWith('.mjs'))) {
    const entry = `entry-${bundle}`;
    const output = `out-${bundle}`;
    writeFileSync(
      join(work, entry),
      // @angular/common ships partially compiled and is not linked here: the JIT compiler
      // compiles it at load time. The library bundle itself is linked above.
      `import '@angular/compiler';\nimport * as lib from './linked-${bundle}';\n` +
        `console.log(Object.keys(lib).sort().join(', '));\n`,
    );
    const steps = [
      ['the Angular linker', node, ['link.mjs', join(fesm, bundle), `linked-${bundle}`]],
      [
        'esbuild',
        node,
        [
          bin('esbuild', 'esbuild'),
          entry,
          '--bundle',
          '--platform=node',
          '--format=esm',
          '--log-level=error',
          `--outfile=${output}`,
        ],
      ],
      ['Node', node, [output]],
    ];
    let loaded;
    for (const [name, command, args] of steps) {
      loaded = run(command, args);
      if (!loaded.ok) {
        console.error(loaded.output);
        failed(
          `${bundle} does not work with Angular ${minimum}: ${name} failed (see above). ` +
            'Avoid the newer API, or raise the minimum in the peer dependency in a new major.',
        );
        break;
      }
    }
    if (loaded.ok) {
      console.log(
        `✔ runtime: ${bundle} links, bundles and loads with Angular ${minimum}: ${loaded.output}`,
      );
    }
  }
}

function checkTypes() {
  const typescript = JSON.parse(
    readFileSync(join(work, 'node_modules/typescript/package.json'), 'utf8'),
  ).version;
  mkdirSync(join(work, 'src'));
  cpSync(FIXTURES, join(work, 'src'), { recursive: true });

  const compile = (file) => {
    const config = `tsconfig.${file}.json`;
    writeFileSync(
      join(work, config),
      JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          module: 'ES2022',
          moduleResolution: 'node',
          lib: ['ES2022', 'dom'],
          strict: true,
          experimentalDecorators: true,
          // the library's own .d.ts files are what this checks
          skipLibCheck: false,
          noEmit: true,
          pretty: false,
        },
        angularCompilerOptions: { strictTemplates: true, strictInjectionParameters: true },
        files: [`src/${file}`],
      }),
    );
    return run(node, [bin('@angular/compiler-cli', 'ngc'), '-p', config]);
  };

  const app = compile('app.ts');
  if (app.ok) {
    console.log(`✔ types: app.ts compiles with ngc ${minimum} and TypeScript ${typescript}`);
  } else {
    console.error(app.output);
    failed(
      `app.ts does not compile with ngc ${minimum} and TypeScript ${typescript} (see above): ` +
        'the published types or the template type checking do not work on the minimum Angular.',
    );
  }

  // one file each: ngc skips the template diagnostics when there are TypeScript errors
  const fixtures = readdirSync(FIXTURES).filter((file) => /^type-errors.*\.ts$/.test(file));
  for (const file of fixtures) {
    const expected = readFileSync(join(FIXTURES, file), 'utf8')
      .split('\n')
      .flatMap((line, index) =>
        EXPECT_ERROR.some((mark) => line.trimEnd().endsWith(mark)) ? [index + 1] : [],
      );
    const errors = compile(file);
    // ngc prints template diagnostics in the pretty format whatever `pretty` says: read both
    // `file(line,col): error` and `file:line:col - error`, once the colors are stripped
    const plain = errors.output.replace(/\x1b\[[0-9;]*m/g, '');
    const reported = [
      ...new Set(
        [...plain.matchAll(/src\/([\w.-]+\.ts)(?:\((\d+),\d+\)|:(\d+):\d+ -) error/g)]
          .filter(([, name]) => name === file)
          .map(([, , a, b]) => Number(a ?? b)),
      ),
    ];
    const missing = expected.filter((line) => !reported.includes(line));
    const unexpected = reported.filter((line) => !expected.includes(line));
    if (!errors.ok && missing.length === 0 && unexpected.length === 0) {
      console.log(`✔ types: ${file} reports exactly its ${expected.length} expected errors`);
    } else {
      console.error(errors.output || '(ngc reported nothing)');
      failed(
        `${file}: expected errors on lines ${expected.join(', ')}, ` +
          `got them on ${reported.join(', ') || 'none'}: the type checking of ngc ` +
          `${minimum} does not see the types of the library as expected.`,
      );
    }
  }
}
