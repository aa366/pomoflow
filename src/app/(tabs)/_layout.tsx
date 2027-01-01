import { Tabs } from 'expo-router';
import { ChartNoAxesCombined, Settings, Timer, List } from "lucide-react-native";
import { Text, View } from "react-native";
import { useAppTheme } from "../../theme/theme";

export default function Layout() {
    const { colors, name } = useAppTheme();
    return (
        // Tab Navigator - Timer, Log, Stats, and Settings routes
        <Tabs
            initialRouteName='timer'
            screenOptions={{
                headerShown: true,
                headerTitle: "",
                headerTitleAlign: "left",
                headerLeft: () => (
                    <View className="ml-0">
                        <Text
                            className="text-xl"
                            style={{ color: colors.text, fontFamily: "ArchivoBlack_400Regular" }}
                        >
                            Wenut
                        </Text>
                    </View>
                ),
                headerLeftContainerStyle: {
                    paddingLeft: 20,
                },
                headerTitleStyle: {
                    fontFamily: "Outfit_600SemiBold",
                    fontSize: 20,
                },
                headerStyle: {
                    backgroundColor: colors.surface,
                    height: 56,
                },
                headerShadowVisible: false,
                headerTintColor: colors.text,
                tabBarActiveTintColor: name === "dark" ? "#F59E0B" : "#B45309",
                tabBarInactiveTintColor: colors.muted,
                tabBarLabelStyle: {
                    fontFamily: "Outfit_600SemiBold",
                    fontSize: 11,
                    marginBottom: 2,
                },
                tabBarStyle: {
                    height: 68,
                    margin: 0,
                    marginBottom: 8,
                    marginLeft: 0,
                    marginRight: 0,
                    padding: 0,
                    paddingTop: 8,
                    paddingBottom: 8,
                    backgroundColor: colors.container,
                    borderTopColor: colors.outline,
                }
            }} >
            <Tabs.Screen name='timer'
                options={{
                    tabBarIcon: ({ color }) => <Timer size={32} color={color} />
                }}
            />
            <Tabs.Screen name='log'
                options={{
                    tabBarIcon: ({ color }) => <List size={32} color={color} />
                }}
            />
            <Tabs.Screen name='stats'
                options={{
                    title: 'Stats',
                    tabBarIcon: ({ color }) => <ChartNoAxesCombined size={32} color={color} />
                }} />
            <Tabs.Screen name='settings'
                options={{
                    tabBarIcon: ({ color }) => <Settings size={32} color={color} />
                }} />
        </Tabs>
    )
}