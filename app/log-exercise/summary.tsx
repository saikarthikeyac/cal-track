import { Colors } from "@/constants/Colors";
import { userService } from "@/services/userService";
import { useUser } from "@clerk/clerk-expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Check, Flame } from "lucide-react-native";
import React, { useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ExerciseSummaryScreen() {
    const router = useRouter();
    const { user } = useUser();
    const params = useLocalSearchParams();

    const { calories, duration, type, date, intensity } = params;
    const [loading, setLoading] = useState(false);

    const caloriesNum = Math.round(parseFloat(calories as string) || 0);
    const durationNum = parseInt(duration as string) || 0;

    const handleLogWorkout = async () => {
        if (!user) return;
        setLoading(true);

        try {
            await userService.addExerciseLog(user.id, {
                name: type as string || "Workout",
                calories: caloriesNum,
                duration: durationNum,
                date: (date as string || new Date().toISOString()).split('T')[0], // YYYY-MM-DD
                intensity: intensity as string,
                exerciseType: type as string,
            });

            // Success & Navigate Home
            router.dismissAll();
            router.push("/(tabs)");
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to save workout.");
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <View style={styles.iconCircle}>
                    <Flame size={64} color="#FF9800" fill="#FF9800" />
                </View>

                <Text style={styles.title}>Your Workout Burned</Text>

                <Text style={styles.caloriesValue}>
                    {caloriesNum} <Text style={styles.caloriesUnit}>cals</Text>
                </Text>

                <View style={styles.detailsContainer}>
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Duration</Text>
                        <Text style={styles.detailValue}>{durationNum} min</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Type</Text>
                        <Text style={styles.detailValue}>{type}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.logBtn}
                    onPress={handleLogWorkout}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFF" />
                    ) : (
                        <>
                            <Check size={24} color="#FFF" style={{ marginRight: 8 }} />
                            <Text style={styles.logBtnText}>Log Workout</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
    },
    iconCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#FFF3E0',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
        shadowColor: "#FF9800",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
        elevation: 8,
    },
    title: {
        fontSize: 20,
        fontWeight: '600',
        color: Colors.gray,
        marginBottom: 16,
    },
    caloriesValue: {
        fontSize: 64,
        fontWeight: '800',
        color: Colors.text,
        marginBottom: 48,
    },
    caloriesUnit: {
        fontSize: 24,
        fontWeight: '600',
        color: Colors.gray,
    },
    detailsContainer: {
        flexDirection: 'row',
        backgroundColor: Colors.surface,
        borderRadius: 20,
        padding: 24,
        width: '100%',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    detailItem: {
        flex: 1,
        alignItems: 'center',
    },
    detailLabel: {
        fontSize: 14,
        color: Colors.gray,
        marginBottom: 8,
    },
    detailValue: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.text,
    },
    divider: {
        width: 1,
        height: 40,
        backgroundColor: Colors.border,
    },
    footer: {
        padding: 24,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
    logBtn: {
        backgroundColor: Colors.primary,
        height: 56,
        borderRadius: 28,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    logBtnText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#FFF',
    }
});
