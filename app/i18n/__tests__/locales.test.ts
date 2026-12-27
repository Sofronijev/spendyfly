import { t } from "app/i18n";
import { DEFAULT_LANGUAGE, languages } from "app/i18n/languages";

type Tree = { readonly [key: string]: string | Tree };

const flatten = (tree: Tree, prefix = ""): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]): [string, string][] =>
    typeof value === "string" ? [[prefix + key, value]] : flatten(value, `${prefix}${key}.`),
  );

const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;

const describeTexts = (tree: Tree) => {
  const texts = new Map<string, { forms: string[]; params: Set<string> }>();
  for (const [key, text] of flatten(tree)) {
    const base = key.replace(PLURAL_SUFFIX, "");
    const entry = texts.get(base) ?? { forms: [], params: new Set() };
    const form = key.match(PLURAL_SUFFIX)?.[1];
    if (form) entry.forms.push(form);
    for (const [, param] of text.matchAll(/\{\{(\w+)\}\}/g)) entry.params.add(param);
    texts.set(base, entry);
  }
  return texts;
};

const source = describeTexts(languages[DEFAULT_LANGUAGE].translation);
// A plural text always receives a count, even when the English wording leaves it out
const allowedParams = (key: string) => {
  const { forms, params } = source.get(key) ?? { forms: [], params: new Set<string>() };
  return forms.length ? new Set([...params, "count"]) : params;
};
const withoutCount = (params: Set<string>) => [...params].filter((param) => param !== "count").sort();

describe.each(Object.entries(languages))("%s texts", (tag, { translation }) => {
  const texts = describeTexts(translation);

  it("has the same keys as the default language", () => {
    expect([...texts.keys()].sort()).toEqual([...source.keys()].sort());
  });

  it("has no empty text", () => {
    expect(flatten(translation).filter(([, text]) => !text.trim())).toEqual([]);
  });

  it("uses the same parameters as the default language", () => {
    for (const [key, { params }] of texts) {
      const sourceParams = source.get(key)?.params ?? new Set<string>();
      expect({ key, params: withoutCount(params) }).toEqual({
        key,
        params: withoutCount(sourceParams),
      });
      expect({ key, unknown: [...params].filter((p) => !allowedParams(key).has(p)) }).toEqual({
        key,
        unknown: [],
      });
    }
  });

  it("has every plural form the language needs", () => {
    const needed = [...new Intl.PluralRules(tag).resolvedOptions().pluralCategories].sort();
    for (const [key, { forms }] of texts) {
      if (forms.length) expect({ key, forms: forms.sort() }).toEqual({ key, forms: needed });
    }
  });
});

describe("Serbian plurals", () => {
  it.each([
    [1, "1 transakcija"],
    [2, "2 transakcije"],
    [5, "5 transakcija"],
    [11, "11 transakcija"],
    [12, "12 transakcija"],
    [21, "21 transakcija"],
    [22, "22 transakcije"],
    [25, "25 transakcija"],
    [111, "111 transakcija"],
  ])("picks the form for %i", (count, expected) => {
    expect(t("deletion.transactionCount", { count, lng: "sr-Latn" })).toBe(expected);
  });

  it("uses plural forms where English has a single text", () => {
    expect(t("dateAndTime.inDays", { count: 21, lng: "sr-Latn" })).toBe("za 21 dan");
    expect(t("dateAndTime.inDays", { count: 3, lng: "sr-Latn" })).toBe("za 3 dana");
  });

  it("picks the same forms in Cyrillic", () => {
    expect(t("dateAndTime.inDays", { count: 21, lng: "sr-Cyrl" })).toBe("за 21 дан");
    expect(t("deletion.transactionCount", { count: 3, lng: "sr-Cyrl" })).toBe("3 трансакције");
  });
});

const CYRILLIC = [..."абвгдђежзијклљмнњопрстћуфхцчџш"];
const LATIN = "a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š".split(" ");

const toLatin = (text: string) =>
  text.replace(/[\u0400-\u04ff]/g, (letter) => {
    const lower = letter.toLowerCase();
    const latin = LATIN[CYRILLIC.indexOf(lower)] ?? letter;
    return letter === lower ? latin : latin.charAt(0).toUpperCase() + latin.slice(1);
  });

describe("Serbian scripts", () => {
  it("have the same text in Cyrillic and Latin", () => {
    const cyrillic = flatten(languages["sr-Cyrl"].translation);

    expect(cyrillic.map(([key, text]) => [key, toLatin(text)])).toEqual(
      flatten(languages["sr-Latn"].translation),
    );
  });
});
