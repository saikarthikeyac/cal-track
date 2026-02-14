import { Button } from "@/components/Button";
import { Colors } from "@/constants/Colors";
import { useUser } from "@clerk/clerk-expo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React from "react";
import { StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
    const { user } = useUser();

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.greeting}>Hello, {user?.firstName}!</Text>
            <Text style={styles.subtitle}>Let's track your calories today.</Text>

            {/* Temporary Debug Button */}
            <Button
                title="Clear Onboarding (Debug)"
                onPress={async () => {
                    await AsyncStorage.removeItem("onboarding_complete");
                    alert("Onboarding status cleared! Restart app.");
                }}
                style={{ marginTop: 20, backgroundColor: 'red' }}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        padding: 24,
    },
    greeting: {
        fontSize: 28,
        fontWeight: "bold",
        color: Colors.text,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: Colors.gray,
    },
});
