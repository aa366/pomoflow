import Constants from "expo-constants";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

export const TIMER_NOTIFICATION_ID = "wenut-timer";
export const TIMER_CATEGORY_ID = "wenut-timer-actions";

async function safely<T>(operation: () => Promise<T>): Promise<T | null> {
  try {
    return await operation();
  } catch {
    return null;
  }
}

export async function setupNotifications() {
  // Permissions
  await safely(() => Notifications.requestPermissionsAsync());

  // Foreground presentation
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Constants.appOwnership !== "expo") {
    // Native notification actions
    await safely(() =>
      Notifications.setNotificationCategoryAsync(TIMER_CATEGORY_ID, [
        { identifier: "wenut-pause", buttonTitle: "Pause / Resume" },
        { identifier: "wenut-close", buttonTitle: "Close" },
      ]),
    );
  }

  if (Platform.OS === "android" && Constants.appOwnership !== "expo") {
    // Android timer channel
    await safely(() =>
      Notifications.setNotificationChannelAsync("wenut-timer", {
        name: "Wenut Timer",
        importance: Notifications.AndroidImportance.HIGH,
        sound: "default",
        vibrationPattern: [0, 250, 250, 250],
      }),
    );
  }
}

export async function scheduleTimerNotification(title: string, body: string) {
  await safely(() =>
    Notifications.scheduleNotificationAsync({
      identifier: TIMER_NOTIFICATION_ID,
      content: {
        title,
        body,
        sticky: true,
        categoryIdentifier: TIMER_CATEGORY_ID,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: null,
    }),
  );
}

export async function dismissTimerNotification() {
  await safely(() => Notifications.dismissNotificationAsync(TIMER_NOTIFICATION_ID));
}

export async function sendTimerFinishedNotification(sessionName: string) {
  await safely(() =>
    Notifications.scheduleNotificationAsync({
      identifier: "wenut-timer-finished",
      content: {
        title: "Wenut timer finished",
        body: `${sessionName} is complete.`,
        categoryIdentifier: TIMER_CATEGORY_ID,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: null,
    }),
  );
}
