const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../assets/yard-simple.js'), 'utf8');
const yard = vm.runInNewContext(source + '\nYard');
const g = yard.create([[3, 0], [0, 2, 4]]);
const [magpie, ally, a, b, hidden] = g.units;
magpie.pos = 0;
a.pos = 14;
b.pos = 164;
hidden.hidden = 1;
assert.equal(yard.options(g, magpie, 1).length, 0);
assert.equal(yard.options(g, magpie, 2).length, 2);
for (const invalid of [ally, hidden, a]) {
  assert.equal(yard.cast(g, magpie, 2, a.pos, invalid.pos), false);
}
assert(yard.cast(g, magpie, 2, a.pos, b.pos));
assert.deepEqual([a.pos, b.pos, magpie.cd[2]], [164, 14, 5]);
for (let turn = 1; turn <= 5; turn++) {
  while (g.active !== magpie.id) yard.end(g);
  assert.equal(magpie.cd[2], 5-turn);
  assert.equal(yard.options(g, magpie, 2).length > 0, turn === 5);
  yard.end(g);
}
console.log('Подмена проверена на всём поле, откат 5 ходов');
