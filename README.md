# Wenut

Wenut is a mobile-first Pomodoro timer and focus tracker built with Expo and React Native.

## Timer

- Start or pause the countdown, save its current time, and restart the session.
- The pie chart shows elapsed and remaining time. The clock appears below it.
- Choose Focus, Short break, or Long break from the session selector.
- Create a custom session with a name and a duration from 1 to 180 minutes.

Timer sessions and custom session types are stored locally with AsyncStorage and remain available across app restarts.

## Technology Stack

- Expo SDK 57 and React Native for the mobile app
- Expo Router with the Timer, Log, Stats, and Settings tab routes
- React 19 and strict TypeScript
- Expo SQLite for sessions and custom session types
- Zustand with AsyncStorage persistence for preferences and active timer state
- NativeWind 4 and Tailwind CSS 3
- Inter via `@expo-google-fonts/inter`
- Lucide React Native for icons
- React Native SVG, Reanimated, and Gifted Charts
- Gorhom Bottom Sheet and Shopify Flash List
- Expo Notifications, Keep Awake, Haptics, FileSystem, and Sharing


## Run

```bash
npm install
npx expo start
```

## Checks

```bash
npx expo lint
npx tsc --noEmit
```
