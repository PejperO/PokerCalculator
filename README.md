# Poker Calculator (Educational Project)

**Disclaimer:** This project is intended for educational purposes only. It does not encourage gambling and should not be used for gambling purposes.

## Overview

Poker Calculator settles a poker game played with friends. Enter how much money each player finished with and how many times they bought in again, and the app shows who pays whom and how much. The interface is in Polish.

There are three versions, each on its own branch:

| Version | Where to get it | Code |
| --- | --- | --- |
| Android (Kotlin) | APK in [Releases](https://github.com/PejperO/PokerCalculator/releases) | [`main`](https://github.com/PejperO/PokerCalculator/tree/main), this branch |
| Web (HTML, CSS, JavaScript) | [pejpero.com/PokerCalculator](https://pejpero.com/PokerCalculator/) | [`web`](https://github.com/PejperO/PokerCalculator/tree/web) |
| iOS (Swift) | build it in Xcode | [`iOS`](https://github.com/PejperO/PokerCalculator/tree/iOS) |

The web version looks and works like the Android app, in the browser of any phone or computer. There is nothing to install, and once opened it also works offline.

## Features

- Add players by name. Everyone starts with a result of 0 and no rebuys.
- Enter each player's result and number of rebuys. The price of one buy-in can be changed.
- Turn rebuys off to enter only wins and losses.
- See who pays whom. The largest debt goes to the largest win, so there are always fewer transfers than players.
- See how much is missing or left over if the amounts do not add up.
- Hold the result to copy it.

## Screenshots

![poker](https://github.com/user-attachments/assets/19de7a08-626c-4a09-acaf-b6b63948e58f)

## Development Roadmap

### Current Features
- Basic UI for adding players.
- Calculation logic for player balances including rebuys.
- Android, web and iOS versions.

### Future Improvements
1. **Persist Player Data:**
   - Integrate a local database (e.g., SQLite or Room) to save player information.
   - Ensure player data persists between app sessions.

2. **Historical Data Analysis:**
   - Add functionality to store historical game results.
   - Implement analysis features to track player performance over time.

3. **Advanced Calculations:**
   - Include more advanced poker metrics and calculations.
   - Allow users to input and calculate more complex poker scenarios.

4. **Enhanced User Interface:**
   - Improve the design and usability of the app.
   - Add animations and transitions for better user experience.

## Code Structure
### MainActivity.kt
- Handles the main screen of the app: adding players and showing the result.
### Calc.kt
- Calculates balances and transfers in whole grosze. Tested in `CalcTest.kt`.
### activity_main.xml
- Defines the main user interface layout.
### PlayerAdapter.kt
- Adapter for binding player data to the RecyclerView.

## Getting Started

### Prerequisites
- Android Studio
- Kotlin

### Installation
1. Clone the repo:
   ```bash
   git clone https://github.com/PejperO/PokerCalculator.git
   ```
2. Open the project in Android Studio.
3. Build and run the project on an Android device or emulator.

### Installing on a Mobile Device
1. Go to the [Releases](https://github.com/PejperO/PokerCalculator/releases) section of this repository.
2. Download the `.apk` file of the latest version directly to your mobile device.
3. Once the download is complete, tap on the file to begin the installation process.
>Note: Depending on your Android version, you may need to allow installations from unknown sources. This option is typically found in your device's security settings.

On an iPhone, or to avoid installing anything, use the [web version](https://pejpero.com/PokerCalculator/).

## License

This project is licensed under the GPL-3.0 License. See the [LICENSE](LICENSE) file for details.

## What I Learned
- **Kotlin for Android Development:** Enhanced my understanding and proficiency in Kotlin.
- **Android UI Design:** Learned to design and implement user interfaces in Android.
- **RecyclerView and Adapters:** Gained experience in using RecyclerView to display lists of data.
- **Cross-Platform Mobile Development:** Explored the potential of Kotlin Multiplatform Mobile (KMM) for creating cross-platform apps.
- **Software Licensing:** Understood the implications of GPL-3.0 license for open-source projects.
