import { Colors } from "@/constants/Colors";
import { useRouter } from "expo-router";
import { ChevronLeft, Flame } from "lucide-react-native";
import React, { useState } from "react";
import {
    Alert,
    Keyboard,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { userService } from "@/services/userService";
import { useUser } from "@clerk/clerk-expo";

export default function ManualExerciseScreen() {
    const router = useRouter();
    const { user } = useUser();
    const [calories, setCalories] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLog = async () => {
        if (!calories || !user) return;

        setLoading(true);
        try {
            const date = new Date().toISOString().split('T')[0]; // Current date YYYY-MM-DD

            await userService.addExerciseLog(user.id, {
                name: "Manual Exercise",
                calories: parseInt(calories),
                duration: 0, // Manual entry implies calories focus
                date: date
            });

            Alert.alert("Success", "Exercise logged!", [
                {
                    text: "OK", onPress: () => {
                        router.dismissAll();
                        router.push("/(tabs)");
                    }
                }
            ]);
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to save exercise.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <SafeAreaView style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <ChevronLeft size={28} color={Colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Manual Entry</Text>
                </View>

                <View style={styles.content}>
                    {/* Icon & Input */}
                    <View style={styles.inputSection}>
                        <View style={styles.iconContainer}>
                            <Flame size={48} color="#FF9800" fill="#FF9800" />
                        </View>

                        <Text style={styles.label}>Calories Burned</Text>

                        <View style={styles.inputWrapper}>
                            <TextInput
                                style={styles.input}
                                placeholder="0"
                                placeholderTextColor={Colors.gray}
                                keyboardType="number-pad"
                                value={calories}
                                onChangeText={setCalories}
                                autoFocus
                                maxLength={4}
                            />
                            <Text style={styles.unit}>cal</Text>
                        </View>
                    </View>
                </View>

                {/* Footer Button */}
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={[styles.logBtn, !calories && styles.disabledBtn]}
                        onPress={handleLog}
                        disabled={!calories}
                    >
                        <Text style={styles.logBtnText}>Log Exercise</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </TouchableWithoutFeedback>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 16,
    },
    backBtn: {
        marginRight: 16,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
        paddingBottom: 100, // Push content up slightly
    },
    inputSection: {
        alignItems: 'center',
        width: '100%',
    },
    iconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#FFF3E0',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: "#FF9800",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 5,
    },
    label: {
        fontSize: 18,
        color: Colors.gray,
        marginBottom: 16,
        fontWeight: '500',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
    },
    input: {
        fontSize: 64,
        fontWeight: 'bold',
        color: Colors.text,
        textAlign: 'center',
        minWidth: 100,
    },
    unit: {
        fontSize: 24,
        color: Colors.gray,
        marginBottom: 12, // Align with baseline of huge text
        marginLeft: 8,
        fontWeight: '600',
    },
    footer: {
        padding: 24,
        paddingBottom: 40,
    },
    logBtn: {
        backgroundColor: Colors.primary,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    disabledBtn: {
        backgroundColor: '#E0E0E0',
        shadowOpacity: 0,
        elevation: 0,
    },
    logBtnText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#FFF',
    },
});
