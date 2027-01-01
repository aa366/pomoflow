import { Tabs } from 'expo-router';
import { ChartNoAxesCombined, Settings, Timer, List } from "lucide-react-native";
import { useAppTheme } from "../../theme/theme";

export default function Layout() {
    const { colors, name } = useAppTheme();
    return (
        // Tab Navigator - Timer, Log, Stats, and Settings routes
        <Tabs
            initialRouteName='timer'
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: name === "dark" ? "#F59E0B" : "#B45309",
                tabBarInactiveTintColor: colors.muted,
                tabBarStyle: {
                    height: 60,
                    margin: 0,
                    padding: 0,
                    paddingTop: 10,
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