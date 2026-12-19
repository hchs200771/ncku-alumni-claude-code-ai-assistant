import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const deckJs = await readFile(new URL('../js/deck.js', import.meta.url), 'utf8');
const chapters = html.split('<section class="chapter"').slice(1);

test('deck has 11 chapters', () => {
  assert.equal(chapters.length, 11);
});

test('every chapter opens with a why-slide (prep after the how-to slide, chapter 01 after the cover)', () => {
  chapters.forEach((chapter, i) => {
    const slides = [...chapter.matchAll(/<section class="slide([^"]*)"/g)].map(m => m[1]);
    const first = i === 0 || slides[0].includes('cover') ? slides[1] : slides[0];
    assert.ok(first.includes('why-slide'), `chapter ${i}`);
  });
});

test('linked local assets and imported modules exist', async () => {
  for (const [, path] of html.matchAll(/(?:src|href)="((?:css|js|img)\/[^"]+)"/g))
    await access(new URL(`../${path}`, import.meta.url));
  for (const [, path] of deckJs.matchAll(/from '\.\/([^']+)'/g))
    await access(new URL(`../js/${path}`, import.meta.url));
});

test('ids are unique and tabs reference existing panels', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, id] of html.matchAll(/data-tab="([^"]+)"/g)) assert.ok(ids.includes(id), id);
});

test('course content stays free of Git and Lovable', () => {
  // 唯一例外：「改壞了怎麼辦」那頁預告進階班會教 Git
  const teaser = /<p class="callout" data-teaser="git">[^<]*<\/p>/g;
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  assert.equal((main.match(teaser) ?? []).length, 1);
  const body = main.replace(teaser, '');
  assert.doesNotMatch(body, /\bgit\b|github|lovable/i);
});
