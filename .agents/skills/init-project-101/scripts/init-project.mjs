import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const assets = fileURLToPath(new URL('../assets/', import.meta.url));
const usage = 'node init-project.mjs [project-name] [--locales th,en]';
const json = (value) => JSON.stringify(value, null, 2) + '\n';

async function loadFiles(folder, files, replacements, path = '') {
  const entries = await readdir(join(folder, path), { withFileTypes: true });
  for (const entry of entries) {
    const key = join(path, entry.name);
    if (entry.isDirectory()) {
      await loadFiles(folder, files, replacements, key);
      continue;
    }
    if (!entry.isFile() || files.has(key)) throw new Error('Invalid template entry: ' + key);
    const source = await readFile(join(folder, key), 'utf8');
    files.set(
      key,
      source.replace(/__(?:PROJECT_NAME|LANGUAGE|LANGUAGES|GREETING)__/g, (token) => replacements[token]),
    );
  }
}

function greeting(locale) {
  const language = new Intl.Locale(locale).language;
  if (language === 'th') return 'ยินดีต้อนรับ';
  if (language === 'en') return 'Welcome';
  return new Intl.DisplayNames([locale], { type: 'language' }).of(language);
}

async function initProject() {
  const { values, positionals } = parseArgs({
    options: { locales: { type: 'string', default: 'th' }, help: { type: 'boolean', short: 'h' } },
    allowPositionals: true,
  });
  if (values.help) {
    console.log(usage);
    return;
  }
  const [name = 'project'] = positionals;
  if (
    positionals.length > 1 ||
    !/^[a-z0-9][a-z0-9._-]{0,213}$/.test(name) ||
    ['node_modules', 'favicon.ico'].includes(name)
  ) {
    throw new Error('Use a lowercase package name, e.g. project or my-shop. Run in the parent directory.');
  }
  const locales = Intl.getCanonicalLocales(values.locales.split(',').map((value) => value.trim()));
  const [language] = locales;
  if (!language) throw new Error('Provide at least one language.');
  const localized = locales.length > 1;
  const settings = {
    __PROJECT_NAME__: name,
    __LANGUAGE__: language,
    __LANGUAGES__: '[' + locales.map((locale) => "'" + locale + "'").join(', ') + ']',
    __GREETING__: greeting(language),
  };
  const files = new Map();
  await loadFiles(join(assets, 'base'), files, settings);
  await loadFiles(join(assets, localized ? 'localized' : 'single'), files, settings);
  const pkg = JSON.parse(files.get('package.json'));
  pkg.name = name;
  if (localized) {
    pkg.dependencies['next-intl'] = '4.14.9';
    for (const locale of locales) {
      files.set(join('messages', locale + '.json'), json({ Home: { greeting: greeting(locale) } }));
    }
  }
  files.set('package.json', json(pkg));

  // Reserve a new directory before writing. Never merge into an existing checkout.
  const destination = resolve(name);
  await mkdir(destination);
  for (const [key, content] of files) {
    const path = join(destination, key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content, { flag: 'wx' });
  }
  console.log('Created ' + destination + ' (' + locales.join(', ') + ')');
  console.log('cd ' + name + '\npnpm install\npnpm dev');
}

initProject().catch((error) => {
  console.error(
    error.code === 'EEXIST'
      ? 'Destination already exists. No existing files were overwritten.'
      : error.message,
  );
  process.exitCode = 1;
});
