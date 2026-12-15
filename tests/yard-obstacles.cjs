const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../assets/yard-simple.js'), 'utf8');
const yard = vm.runInNewContext(source + '\nYard');
for (const rear of [24, 50, 83]) {
  const g = yard.create([[2], [0]]);
  const bird = g.units[g.active = 0];
  bird.pos = rear - 1;
  const paths = yard.routes(g, bird);
  for (const cell of [rear, rear + 15, rear + 16]) {
    assert(yard.blocks.has(cell));
    assert(!paths.has(cell));
    assert.equal(yard.step(g, bird, cell), false);
    assert.equal(yard.cast(g, bird, 2, cell), false);
    assert.equal(yard.cast(g, bird, 1, cell), false);
  }
  assert(!yard.sight(rear - 1, rear + 1));
  const detour = yard.routes(g, bird, 6).get(rear + 1);
  assert(detour && detour.every(p => !yard.blocks.has(p)));
}
console.log('Проверены три больших препятствия');
