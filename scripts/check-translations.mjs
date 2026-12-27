// Lists texts whose English wording changed since a base commit while other languages stayed the same.
// Usage: node scripts/check-translations.mjs <base commit or branch>
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';

const LOCALES_DIR = 'app/i18n/locales';
const SOURCE = 'en';
const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;

const git = (...args) => {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
};

const flatten = (tree, prefix = '') =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [[prefix + key, value]] : flatten(value, `${prefix}${key}.`),
  );

// Plural forms are one text: languages have different forms, so they can't be compared one by one
const readTexts = (code) => {
  const { outputText } = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  });
  const exported = {};
  new Function('exports', outputText)(exported);
  const texts = new Map();
  for (const [key, text] of flatten(Object.values(exported)[0])) {
    const base = key.replace(PLURAL_SUFFIX, '');
    texts.set(base, `${texts.get(base) ?? ''}${key}=${text}\n`);
  }
  return texts;
};

const target = process.argv[2];
if (!target) {
  console.error('Usage: node scripts/check-translations.mjs <base commit or branch>');
  process.exit(1);
}
if (git('rev-parse', '--verify', '--quiet', `${target}^{commit}`) === null) {
  console.log(`Changed English texts not compared: ${target} not found.`);
  process.exit(0);
}
// Where the branch started, so newer commits on the target branch are not counted
const base = git('merge-base', target, 'HEAD')?.trim() || target;

const locales = readdirSync(LOCALES_DIR).map((file) => {
  const path = `${LOCALES_DIR}/${file}`;
  const before = git('show', `${base}:${path}`);
  return {
    language: file.replace(/\.ts$/, ''),
    before: before === null ? null : readTexts(before),
    after: readTexts(readFileSync(path, 'utf8')),
  };
});

const source = locales.find(({ language }) => language === SOURCE);
if (!source.before) {
  console.log('Changed English texts not compared: the base has no translations yet.');
  process.exit(0);
}

const isChanged = ({ before, after }, key) => before.get(key) !== after.get(key);
// A key or a language missing from the base is new, the tests check that those are complete
const outdated = [...source.after.keys()]
  .filter((key) => source.before.has(key) && isChanged(source, key))
  .map((key) => ({
    key,
    languages: locales
      .filter((locale) => locale !== source && locale.before && !isChanged(locale, key))
      .map(({ language }) => language),
  }))
  .filter(({ languages }) => languages.length > 0);

if (outdated.length === 0) {
  console.log('Every changed English text was also updated in the other languages.');
} else {
  console.log(`${outdated.length} ${outdated.length === 1 ? 'text' : 'texts'} to check`);
  for (const { key, languages } of outdated) {
    console.log(`- ${key}: English changed, not updated in ${languages.join(', ')}`);
  }
}
