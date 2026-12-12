import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {activeDialog} from '../dist/dialogs.mjs';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

test('every dialog has an accessible name or a linked title', () => {
  for (const [tag, id] of html.matchAll(/<dialog id="([^"]+)"[^>]*>/g)) {
    if (/aria-label="[^"]+"/.test(tag)) continue;
    const labelledBy = tag.match(/aria-labelledby="([^"]+)"/)?.[1];
    assert.ok(labelledBy && html.includes(`<h2 id="${labelledBy}">`), id);
  }
});

test('Back and shortcuts honor the focused layer and recover after controls lose focus', () => {
  const settings = {id: 'settings'}, pause = {id: 'pause-dialog'};
  const draft = {id: 'upgrade-dialog'}, banish = {id: 'banish-dialog'};
  const root = {
    open: [settings, pause],
    querySelectorAll() { return this.open; },
    querySelector(selector) { return this.open.find(d => selector.includes(`#${d.id}[open]`)); },
  };
  assert.equal(activeDialog(root), settings);
  const skins = {id: 'skins'};
  root.open = [skins, settings, pause];
  assert.equal(activeDialog(root), skins);
  root.open = [pause];
  assert.equal(activeDialog(root), pause);
  root.open = [draft, banish];
  assert.equal(activeDialog(root), banish);
  root.open = [draft];
  assert.equal(activeDialog(root), draft);
  const top = {id: 'new-dialog'};
  root.open = [top, pause];
  root.activeElement = {closest: () => top};
  assert.equal(activeDialog(root), top);
  root.open = [];
  root.activeElement = null;
  assert.equal(activeDialog(root), undefined);
});
