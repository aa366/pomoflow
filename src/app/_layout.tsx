import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import {
  useFonts as useOutfitFonts,
  Outfit_600SemiBold,
} from "@expo-google-fonts/outfit";
import {
  useFonts as useArchivoFonts,
  ArchivoBlack_400Regular,
} from "@expo-google-fonts/archivo-black";
import "../global.css";
import { ThemeProvider, useAppTheme } from "../theme/theme";
import { AppDataProvider } from "../context/AppDataContext";

function AppShell() {
  // Root Layout - Theme and system UI synchronization
  const { name, colors } = useAppTheme();
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [outfitLoaded] = useOutfitFonts({ Outfit_600SemiBold });
  const [archivoLoaded] = useArchivoFonts({ ArchivoBlack_400Regular });

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.surface).catch(() => undefined);
  }, [colors.surface]);

  if (!fontsLoaded || !outfitLoaded || !archivoLoaded) return null;

  return (
    <>
      <StatusBar
        style={name === "dark" ? "light" : "dark"}
      />
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.surface }}>
        <BottomSheetModalProvider>
          <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surface } }} />
          </SafeAreaView>
        </BottomSheetModalProvider>
      </GestureHandlerRootView>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AppDataProvider>
        <AppShell />
      </AppDataProvider>
    </ThemeProvider>
  );
}
