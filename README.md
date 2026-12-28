# Poker Calculator (web version)

**Disclaimer:** This project is intended for educational purposes only. It does not encourage gambling and should not be used for gambling purposes.

Web version of the Android app from the [`main`](https://github.com/PejperO/PokerCalculator/tree/main) branch: the same
screen and the same calculations, in the browser of any phone or computer. The interface is in Polish.

**Open it: [pejpero.com/PokerCalculator](https://pejpero.com/PokerCalculator/)**

![A game where the amounts do not add up, and the same game settled](img/screens.png)

## How to use it

1. Type a name and tap **Dodaj** to add a player.
2. In **Wynik** enter how much money the player finished with, and in **Rebuy** how many times they bought in again.
   The price of one buy-in is next to the switch, 50 by default.
3. Tap **Oblicz** to see who pays whom. If the amounts do not add up, it shows the difference instead.
   Hold the result to copy it.

With the **Rebuy** switch off nothing is subtracted, so enter what each player won, or lost with a minus.

As in the Android app, games are not saved: refreshing the page starts a new one.

## Differences from the Android app

- Amounts are counted in whole grosze. The Android app can freeze on amounts like 0.10, because its `Double` values
  never reach exactly zero.
- The last typed number counts right away, without leaving its field first.
- Names edited in the list show up in the result.
- Both `12.5` and `12,5` work, and an unfinished `.` or `-` counts as 0 instead of closing the app.
- When nobody won anything, it says so instead of listing transfers of -0.00zł.

## Running it

Open `index.html`. There is nothing to install or build.

GitHub Pages serves this branch (Settings → Pages → Deploy from a branch → `web`). After adding the page to the home
screen of a phone it opens like an app and works offline too.

## Code

Plain HTML, CSS and JavaScript with no dependencies.

| File | What it does |
| --- | --- |
| `calc.js` | the settlement, ported from `MainActivity.kt`, no access to the page |
| `app.js` | the screen: players, fields, buttons, copying the result |
| `style.css` | the look, ported from `activity_main.xml` and `player_item.xml` |
| `sw.js` | offline support |
| `tests/` | settlement tests |

Run the tests with Node 20 or newer:

```bash
node --test
```

## License

[GPL-3.0](LICENSE)
