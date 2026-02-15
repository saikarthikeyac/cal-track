import { FabMenu } from "@/components/FabMenu";
import { Colors } from "@/constants/Colors";
import { Tabs, useRouter } from "expo-router";
import { BarChart3, Home, Plus, User } from "lucide-react-native";
import React, { useState } from "react";
import { Alert, Dimensions, StyleSheet, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const TabBar = ({ state, descriptors, navigation, menuVisible, setMenuVisible }: any) => {
    const router = useRouter();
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
                onPress={() => setMenuVisible(true)}
            >
                <Plus size={28} color="#FFF" />
            </TouchableOpacity>
        </View>
    );
};

export default function TabLayout() {
    const [menuVisible, setMenuVisible] = useState(false);
    const router = useRouter();

    const handleOptionSelect = (option: string) => {
        setMenuVisible(false);
        switch (option) {
            case 'exercise':
                setMenuVisible(false); // Close menu
                router.push("/log-exercise");
                break;
            case 'water':
                // How to open water modal in Home? 
                // For now, navigate to home. We can add context later if needed.
                router.push("/(tabs)");
                break;
            case 'food':
                // Open Food Database (Add Log)
                // Based on previous code, maybe "add-log" screen?
                // router.push("/add-log");
                Alert.alert("Coming Soon", "Full food database coming soon!");
                break;
            case 'scan':
                Alert.alert("Premium Feature", "Scan Food is a premium feature.");
                break;
        }
    };

    return (
        <>
            <Tabs
                tabBar={(props) => (
                    <TabBar
                        {...props}
                        menuVisible={menuVisible}
                        setMenuVisible={setMenuVisible}
                    />
                )}
                screenOptions={{ headerShown: false }}
            >
                <Tabs.Screen name="index" options={{ title: "Home" }} />
                <Tabs.Screen name="analytics" options={{ title: "Analytics" }} />
                <Tabs.Screen name="profile" options={{ title: "Profile" }} />
            </Tabs>

            <FabMenu
                visible={menuVisible}
                onClose={() => setMenuVisible(false)}
                onOptionSelect={handleOptionSelect}
            />
        </>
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
        pointerEvents: 'box-none', // Allow touches to pass through empty areas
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
