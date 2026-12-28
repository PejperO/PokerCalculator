/*
 * Rozliczenie gry, przeniesione z MainActivity.kt (branch main): te same funkcje, komunikaty i kolejność przelewów.
 *
 * Kwoty są tu w groszach, jako liczby całkowite. Na Androidzie są typu Double i przy kwotach z groszami,
 * np. 0.1, 0.2 i -0.3, pętla w calculateTransfers potrafi się nigdy nie skończyć.
 */
'use strict';

const Calc = (() => {
  let locale; // brak = język telefonu, testy ustawiają własny

  /** Jak "%.2f" w Kotlinie: kropka albo przecinek, zależnie od języka telefonu. */
  const money = (grosze) => new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false,
  }).format(grosze / 100) + 'zł';

  /** "12.5" i "12,5" to 1250 groszy, a puste albo niedokończone pole ("-", ".") to 0. */
  const toGrosze = (text) => Math.round(parseFloat(text.replace(',', '.')) * 100) || 0;

  /** Jak Double.toString w Kotlinie: 15000 groszy to "150.0", a 1250 to "12.5". */
  const toText = (grosze) => (grosze % 100 ? String(grosze / 100) : grosze / 100 + '.0');

  /** Suma wszystkich wyników musi wyjść zero. Pusty tekst oznacza, że się zgadza. */
  function checkValues(costs) {
    const sum = costs.reduce((a, b) => a + b, 0);
    if (sum === 0) return '';
    return `Niepoprawny Wynik, ${sum > 0 ? 'brakuje' : 'jest ponad'} ${money(Math.abs(sum))}.`;
  }

  /** Największy dług spłaca największą wygraną, aż wszyscy będą na zero. */
  function calculateTransfers(people, costs) {
    if (!people.length) return ['Nie ma graczy'];
    const list = people.map((name, i) => ({ name, cost: costs[i] }));
    const result = [];
    while (list.some((p) => p.cost !== 0)) {
      list.sort((a, b) => b.cost - a.cost);
      const top = list[0], bottom = list[list.length - 1];
      const amount = Math.min(top.cost, -bottom.cost);
      result.push(`${bottom.name} daje ${money(amount)} dla ${top.name}`);
      top.cost -= amount;
      bottom.cost += amount;
    }
    return result.length ? result : ['Wszyscy wychodzą na zero'];
  }

  return { money, toGrosze, toText, checkValues, calculateTransfers, setLocale: (l) => { locale = l; } };
})();

if (typeof module !== 'undefined') module.exports = Calc;
