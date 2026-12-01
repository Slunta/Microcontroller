# Microcontroller Practice Lab

A browser-based study tool and offline Android app for the 60-question RP2040 question bank from WS 2025/26.

- **Study Guide** covers all 14 lecture topics, with worked examples, course slide references, and theory self-checks. It is included in the offline app.
- **Practice** displays the full question bank, with feedback for each question and a grade for the full set.
- **Exam Mode** presents one question at a time. Each submission is locked. The final screen shows the grade and separate lists of correct and incorrect answers. Incorrect items show your selection and the answer key.
- Each question earns one point for an exact match. The grade thresholds use strict comparisons at 87.5%, 75%, 62.5%, and 50%.
- Both modes save progress locally. Restarting clears that mode's attempt and shuffles both the questions and the choices.

## Website

Open `dist/index.html` in a browser, or serve `dist/` using any static HTTP server. The site uses relative paths and requires no runtime dependencies.

## Android

Download the [debug APK](dist/downloads/microcontroller-practice-lab.apk) to install the offline app on an Android device. The device may ask you to allow installation from the app that opened the APK. This build is distributed directly.

Open `android/` in Android Studio, or run `./gradlew assembleDebug` from that directory with JDK 17+ and Android SDK 35. The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. The app supports Android 6.0 and newer and bundles the same website for offline use.

## Source

`dist/questions.js` preserves the supplied HTML's prompts, choices, grading keys, and relevant notes. The web and Android builds share that question bank.
