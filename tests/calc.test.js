'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Calc = require('../calc.js');

Calc.setLocale('en');

/** Wyniki w złotówkach po odjęciu wejścia i dokupień, tak jak liczy je app.js. */
const costs = (players, rebuyValue = 0) => players.map(([, cost, rebuy = 0]) => Calc.toGrosze(cost) - rebuyValue * 100 * (1 + rebuy));
const names = (players) => players.map(([name]) => name);

// Obie gry są na zrzutach ekranu w README brancha main.
const GAME = [['Aleksander', '150', 1], ['Antoni', '40'], ['Jan', '80'], ['Kamil', '120', 2], ['Mikolaj', '140'], ['Wojtek', '20', 2]];

test('gra ze zrzutu z Androida: te same przelewy w tej samej kolejności', () => {
  assert.equal(Calc.checkValues(costs(GAME, 50)), '');
  assert.deepEqual(Calc.calculateTransfers(names(GAME), costs(GAME, 50)), [
    'Wojtek daje 90.00zł dla Mikolaj',
    'Wojtek daje 40.00zł dla Aleksander',
    'Kamil daje 30.00zł dla Jan',
    'Antoni daje 10.00zł dla Aleksander',
  ]);
});

test('drugi zrzut: suma się nie zgadza', () => {
  const game = GAME.map(([name, cost, rebuy]) => [name, name === 'Wojtek' ? '30' : cost, rebuy]);
  assert.equal(Calc.checkValues(costs(game, 50)), 'Niepoprawny Wynik, brakuje 10.00zł.');
});

test('komunikaty o sumie', () => {
  assert.equal(Calc.checkValues([]), '');
  assert.equal(Calc.checkValues([500, -500]), '');
  assert.equal(Calc.checkValues([500]), 'Niepoprawny Wynik, brakuje 5.00zł.');
  assert.equal(Calc.checkValues([-1250]), 'Niepoprawny Wynik, jest ponad 12.50zł.');
});

test('bez graczy i gdy nikt nic nie wygrał', () => {
  assert.deepEqual(Calc.calculateTransfers([], []), ['Nie ma graczy']);
  assert.deepEqual(Calc.calculateTransfers(['Ala', 'Ola'], [0, 0]), ['Wszyscy wychodzą na zero']);
});

test('grosze: na Androidzie ta gra nigdy się nie kończy', () => {
  assert.deepEqual(Calc.calculateTransfers(['A', 'B', 'C'], ['0.1', '0.2', '-0.3'].map(Calc.toGrosze)), [
    'C daje 0.20zł dla B',
    'C daje 0.10zł dla A',
  ]);
});

test('wpisywane kwoty', () => {
  const cases = { '12.5': 1250, '12,5': 1250, '-7': -700, '-0,05': -5, '.5': 50, '3.': 300, 0.29: 29, 1.005: 100, '': 0, '-': 0, '.': 0, ',': 0, '-.': 0 };
  for (const [text, grosze] of Object.entries(cases)) assert.equal(Calc.toGrosze(text), grosze, text);
  assert.ok(Object.is(Calc.toGrosze('-0'), 0), 'bez minus zera');
});

test('kwota w polu wygląda jak na Androidzie', () => {
  const cases = { 0: '0.0', 15000: '150.0', 1250: '12.5', 1205: '12.05', '-3000': '-30.0', '-5': '-0.05' };
  for (const [grosze, text] of Object.entries(cases)) assert.equal(Calc.toText(Number(grosze)), text);
});

test('przecinek w wyniku zależy od języka telefonu', () => {
  Calc.setLocale('pl');
  assert.equal(Calc.money(123456), '1234,56zł');
  Calc.setLocale('en');
  assert.equal(Calc.money(123456), '1234.56zł');
});

test('po przelewach każdy jest na zero, a przelewów jest mniej niż graczy', () => {
  let seed = 1;
  const random = (n) => (seed = (seed * 48271) % 2147483647) % n;
  for (let game = 0; game < 5000; game++) {
    const count = 2 + random(9), step = [1, 10, 50, 100, 500][random(5)];
    const balance = Array.from({ length: count - 1 }, () => (random(401) - 200) * step);
    balance.push(-balance.reduce((a, b) => a + b, 0));
    const left = Object.fromEntries(balance.map((cost, i) => [`g${i}`, cost]));
    const transfers = Calc.calculateTransfers(Object.keys(left), balance);
    if (balance.every((cost) => cost === 0)) continue;
    for (const line of transfers) {
      const [, from, amount, to] = line.match(/^(g\d+) daje (\d+\.\d\d)zł dla (g\d+)$/);
      assert.notEqual(amount, '0.00');
      left[from] += Math.round(amount * 100);
      left[to] -= Math.round(amount * 100);
    }
    assert.ok(Object.values(left).every((cost) => cost === 0), JSON.stringify(balance));
    assert.ok(transfers.length < count);
  }
});
