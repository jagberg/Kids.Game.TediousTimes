// Run: node tools/check-save.mjs — fails if old saves stop carrying over.
import assert from 'node:assert';
import { restore } from '../js/save.js';
const fresh = () => ({ v: 2, area: 'corridor', spawn: 'start', flags: {}, words: [], gadgets: [], heart: 0, newField: 'default' });
const has = id => ['corridor', 'ward'].includes(id);

let r = restore(null, fresh(), 2, has);
assert(!r.restarted && r.S.area === 'corridor', 'no save: fresh start');

r = restore({ v: 2, area: 'ward', spawn: 'door', words: ['ominous'], gadgets: ['glove'], heart: 3 }, fresh(), 2, has);
assert(!r.restarted && r.S.area === 'ward' && r.S.heart === 3 && r.S.gadgets[0] === 'glove', 'same version: carries on');
assert(r.S.newField === 'default', 'fields added by an update get their default');

r = restore({ v: 1, area: 'ward', words: ['ominous'], gadgets: ['glove'] }, fresh(), 2, has);
assert(r.restarted && r.S.area === 'corridor' && r.S.gadgets.length === 0, 'version bumped: chapter restarts');
assert(r.S.words.includes('ominous') && r.S.v === 2, 'version bumped: words kept, version updated');

r = restore({ v: 2, area: 'cellar', words: [] }, fresh(), 2, has);
assert(r.restarted && r.S.area === 'corridor', 'room removed: chapter restarts');
console.log('save checks pass');
