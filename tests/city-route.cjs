// Запуск из корня проекта — node tests/city-route.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../assets/city-route.js'), 'utf8');
const order = [8, 15, 6, 18, 16, 3, 12, 9, 1, 10, 13, 4, 2, 11, 14, 17, 5, 19];

function campaign(own) {
  const S = {own, money:25};
  const modal = new EventTarget();
  const layer = {querySelectorAll:() => []};
  const saves = [];
  const route = vm.runInNewContext(source + '\nCityRoute', {
    S, zoom:1, reward:() => 18,
    save:() => saves.push([...S.own]),
    renderPins() {},
    document: {
      body:{classList:{contains:name => name === 'still'}},
      querySelector:selector => ({'#modal':modal, '#city-route':layer})[selector]
    }
  });
  const targets = () => order.filter(id => route.canVisit(id) && !S.own.includes(id));
  function checkMap(visible) {
    route.paint();
    assert.equal((layer.innerHTML.match(/class="route-mark"/g) || []).length, visible);
    assert.equal((layer.innerHTML.match(/class="route-leg"/g) || []).length, visible-1);
  }
  return {route, S, saves, targets, checkMap, close:() => modal.dispatchEvent(new Event('close'))};
}

const game = campaign([0]);
assert.equal(game.route.school, order[0]);
assert.ok(game.route.canVisit(0));
assert.deepEqual(game.targets(), [8]);
game.checkMap(1);
game.route.capture(15);
assert.equal(game.saves.length, 0);

for (const [i,id] of order.entries()) {
  assert.deepEqual(game.targets(), [id]);
  game.route.capture(id, 6);
  game.route.capture(id, 6);
  assert.equal(game.saves.length, i+1);
  assert.deepEqual(game.saves[i], [0, ...order.slice(0, i+1)]);
  assert.equal(game.S.money, 25 + 24*(i+1));
  assert.deepEqual(game.targets(), []);
  game.checkMap(i+1);
  game.close();
  game.checkMap(Math.min(i+2, order.length));
  assert.deepEqual(game.targets(), order.slice(i+1, i+2));
  assert.ok(game.route.canVisit(id));
}
game.route.capture(8);
assert.equal(game.saves.length, order.length);

// Сохранение до ввода маршрута. Отдельные территории уже захвачены,
// а удалённая локация №7 не должна влиять на открытие следующих точек.
const legacy = campaign([0, 7, 8, 6, 18, 12]);
legacy.checkMap(2);
assert.deepEqual(legacy.targets(), [15]);
legacy.route.capture(15);
legacy.close();
legacy.checkMap(5);
assert.deepEqual(legacy.targets(), [16]);
assert.equal(legacy.S.money, 43);
assert.deepEqual(legacy.S.own, [0, 7, 8, 6, 18, 12, 15]);

// Даже до закрытия окна победы сохранение уже содержит новый захват.
legacy.route.capture(16);
const resumed = campaign(legacy.saves.at(-1));
resumed.checkMap(6);
assert.deepEqual(resumed.targets(), [3]);
console.log('Проверены 18 территорий, порядок открытия, награды и продолжение кампании');
