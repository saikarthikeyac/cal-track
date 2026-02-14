import { Colors } from "@/constants/Colors";
import { Tabs } from "expo-router";
import { BarChart3, Home, Plus, User } from "lucide-react-native";
import React from "react";
import { Dimensions, StyleSheet, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const TabBar = ({ state, descriptors, navigation }: any) => {
    const insets = useSafeAreaInsets();

    // We strictly focus on these 3 routes for the pill
    const mainRoutes = ["index", "analytics", "profile"];

    const icons: any = {
        index: (props: any) => <Home {...props} />,
        analytics: (props: any) => <BarChart3 {...props} />,
        profile: (props: any) => <User {...props} />,
    };

    return (
        <View style={[styles.tabBarContainer, { paddingBottom: insets.bottom > 0 ? insets.bottom + 10 : 20 }]}>

            {/* 1. The Pill (Left Side) */}
            <View style={styles.pillContainer}>
                {state.routes.map((route: any, index: number) => {
                    // If this route isn't in our main list (e.g. 'add'), skip it in the pill
                    if (!mainRoutes.includes(route.name)) return null;

                    const { options } = descriptors[route.key];
                    const isFocused = state.index === index;

                    const onPress = () => {
                        const event = navigation.emit({
                            type: "tabPress",
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name);
                        }
                    };

                    const IconComponent = icons[route.name];

                    return (
                        <TouchableOpacity
                            key={route.key}
                            onPress={onPress}
                            style={styles.tabItem}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.iconContainer, isFocused && styles.activeIconContainer]}>
                                {IconComponent && <IconComponent size={24} color={isFocused ? Colors.primary : Colors.gray} />}
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* 2. The FAB (Right Side) */}
            <TouchableOpacity
                style={styles.fab}
                activeOpacity={0.8}
                onPress={() => alert("Add Item")}
            >
                <Plus size={28} color="#FFF" />
            </TouchableOpacity>
        </View>
    );
};

export default function TabLayout() {
    return (
        <Tabs
            tabBar={(props) => <TabBar {...props} />}
            screenOptions={{ headerShown: false }}
        >
            <Tabs.Screen name="index" options={{ title: "Home" }} />
            <Tabs.Screen name="analytics" options={{ title: "Analytics" }} />
            <Tabs.Screen name="profile" options={{ title: "Profile" }} />
            {/* We can have 'add' route or just omit it if FAB is handled manually above. 
          If we omit it, the router won't know about it, which is fine for a modal action. 
          But if 'add' is a screen, include it but filter it out in TabBar map. */}
        </Tabs>
    );
}

const styles = StyleSheet.create({
    tabBarContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 20,
        backgroundColor: "transparent",
        // Make sure we can click through empty space? 
        // In RN, View captures touches if it has size. 
        // Here we wrap content. But flex-row wraps tightly?
        // We added separate views. 
        // Actually, tabBarContainer spans full width. 
        // To allow clicks through empty areas (if any), pointerEvents="box-none" 
        // But TabBars are usually solid interaction zones.
    },
    pillContainer: {
        flex: 1, // Take available space
        flexDirection: "row",
        backgroundColor: Colors.surface,
        borderRadius: 30,
        height: 60,
        alignItems: "center",
        justifyContent: "space-between", // Distribute evenly
        marginRight: 15,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
        paddingHorizontal: 15,
    },
    tabItem: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
    },
    iconContainer: {
        padding: 8,
        borderRadius: 12,
    },
    activeIconContainer: {
        backgroundColor: "rgba(98, 54, 255, 0.1)",
    },
    fab: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: Colors.primary,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
});
