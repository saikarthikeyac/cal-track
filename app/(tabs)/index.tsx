import { CaloriesCard } from "@/components/CaloriesCard";
import { EditIntakeModal } from "@/components/EditIntakeModal";
import { HomeHeader } from "@/components/HomeHeader";
import { WaterCard } from "@/components/WaterCard";
import { WaterLoggerModal } from "@/components/WaterLoggerModal";
import { WeekCalendar } from "@/components/WeekCalendar";
import { Colors } from "@/constants/Colors";
import { FoodLog, userService } from "@/services/userService";
import { useUser } from "@clerk/clerk-expo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Button, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ClipboardList, Dumbbell, Flame } from "lucide-react-native";

export default function HomeScreen() {
    const { user } = useUser();
    const router = useRouter();
    const [selectedDate, setSelectedDate] = useState(new Date());

    const [todaysLogs, setTodaysLogs] = useState<FoodLog[]>([]);
    const [waterIntake, setWaterIntake] = useState(0); // in ml
    const [nutritionTargets, setNutritionTargets] = useState({
        calories: 2000,
        protein: 150,
        fat: 70,
        carbs: 250
    });

    const [editModalVisible, setEditModalVisible] = useState(false);
    const [waterModalVisible, setWaterModalVisible] = useState(false);
    const [loading, setLoading] = useState(false);
    const [burnedCalories, setBurnedCalories] = useState(0);
    const [dailyIntake, setDailyIntake] = useState({
        calories: 0,
        protein: 0,
        fat: 0,
        carbs: 0
    });

    // Helpers - Use LOCAL date, NOT UTC (toISOString converts to UTC which shifts days in IST)
    const formatDateKey = (date: Date) => {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    };

    // Track the latest requested date to prevent race conditions
    const latestRequestRef = useRef<string>("");

    // 1. Fetch User Plan (Once on Mount)
    useEffect(() => {
        if (!user) return;

        const fetchUserPlan = async () => {
            try {
                const userData = await userService.getUser(user.id);
                if (userData?.nutritionPlan) {
                    const plan = userData.nutritionPlan;
                    const parseVal = (val: any) => {
                        const num = parseInt(String(val).replace(/[^0-9]/g, ''));
                        return isNaN(num) ? 0 : num;
                    };

                    setNutritionTargets({
                        calories: parseVal(plan.calories) || 2000,
                        protein: parseVal(plan.protein) || 150,
                        fat: parseVal(plan.fat) || 70,
                        carbs: parseVal(plan.carbs) || 250,
                    });
                }
            } catch (error) {
                console.error("Error fetching user plan:", error);
            }
        };

        fetchUserPlan();
    }, [user]);

    // 2. Fetch Logs & Water for Selected Date
    const fetchLogs = useCallback(async () => {
        if (!user) return;

        const dateKey = formatDateKey(selectedDate);
        latestRequestRef.current = dateKey; // Mark this as the latest request

        // Don't clear immediately to prevent flicker, just set loading if needed
        // setTodaysLogs([]); 
        setLoading(true);

        try {
            const [logs, stats] = await Promise.all([
                userService.getFoodLogs(user.id, dateKey),
                userService.getDailyStats(user.id, dateKey)
            ]);

            // Only update if this is still the latest request
            if (latestRequestRef.current === dateKey) {
                setTodaysLogs(logs);
                setWaterIntake(stats?.water || 0);
                setBurnedCalories(stats?.caloriesBurned || 0);

                // Use stats for intake if available, otherwise fallback to 0 (or log sum if we prefer, but stats is authoritative)
                setDailyIntake({
                    calories: stats?.calories || 0,
                    protein: stats?.protein || 0,
                    fat: stats?.fat || 0,
                    carbs: stats?.carbs || 0,
                });

                setLoading(false);
            }
        } catch (error) {
            console.error(error);
            if (latestRequestRef.current === dateKey) {
                setLoading(false);
            }
        }
    }, [user, selectedDate]);

    // Re-fetch when date changes
    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    // Re-fetch when screen comes into focus (e.g. back from Add Log)
    useFocusEffect(
        useCallback(() => {
            fetchLogs();
        }, [fetchLogs])
    );

    const handleAdjustIntake = async (newIntake: typeof dailyIntake) => {
        if (!user) return;
        try {
            // Optimistic Update
            const oldIntake = { ...dailyIntake };
            setDailyIntake(newIntake);

            await userService.logManualAdjustment(user.id, {
                name: "Manual Adjustment",
                calories: 0, // Not used in calculation anymore
                protein: 0,
                fat: 0,
                carbs: 0,
                date: formatDateKey(selectedDate),
            }, newIntake);

            Alert.alert("Success", "Daily intake adjusted.");
            setEditModalVisible(false);

            // Background refresh to ensure sync
            fetchLogs();
        } catch (error) {
            Alert.alert("Error", "Failed to adjust intake.");
            fetchLogs(); // Revert on error
        }
    };

    const handleWaterSave = async (amount: number) => {
        if (!user) return;
        try {
            // Optimistic update
            const prevWater = waterIntake;
            setWaterIntake(amount);

            await userService.updateWaterIntake(user.id, formatDateKey(selectedDate), amount);
        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to get water update");
            fetchLogs(); // Revert on error
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <HomeHeader />

            <WeekCalendar
                selectedDate={selectedDate}
                onDateSelect={setSelectedDate}
            />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.sectionDate}>
                    {selectedDate.toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                    })}
                </Text>

                <CaloriesCard
                    current={dailyIntake.calories}
                    target={nutritionTargets.calories}
                    protein={dailyIntake.protein}
                    fat={dailyIntake.fat}
                    carbs={dailyIntake.carbs}
                    targetProtein={nutritionTargets.protein}
                    targetFat={nutritionTargets.fat}
                    targetCarbs={nutritionTargets.carbs}
                    burned={burnedCalories}
                    onEdit={() => setEditModalVisible(true)}
                />

                <WaterCard
                    current={waterIntake}
                    onEdit={() => setWaterModalVisible(true)}
                />

                {/* Recent Activity Section */}
                <View style={styles.logsContainer}>
                    <Text style={styles.logsTitle}>Recent Activity</Text>

                    {todaysLogs.filter(log => log.name !== "Manual Adjustment").length === 0 ? (
                        <View style={styles.emptyState}>
                            <View style={[styles.emptyIconContainer, { backgroundColor: '#E8F5E9' }]}>
                                <ClipboardList size={24} color={Colors.primary} />
                            </View>
                            <Text style={styles.emptyTitle}>No activity found</Text>
                            <Text style={styles.emptySubtitle}>Add your first meal to track calories</Text>
                        </View>
                    ) : (
                        todaysLogs.filter(log => log.name !== "Manual Adjustment").map((log) => {
                            if (log.type === 'exercise') {
                                // Exercise Log Card
                                const isCardio = log.name?.toLowerCase().includes('cardio');
                                return (
                                    <View key={log.id} style={styles.exerciseCard}>
                                        {/* Left Big Icon */}
                                        <View style={[styles.exerciseIconCircle, { backgroundColor: isCardio ? '#FFF3E0' : '#E3F2FD' }]}>
                                            {isCardio ? (
                                                <Flame size={32} color="#FF9800" fill="#FF9800" />
                                            ) : (
                                                <Dumbbell size={32} color="#2196F3" fill="#2196F3" />
                                            )}
                                        </View>

                                        {/* Right Content */}
                                        <View style={styles.exerciseContent}>
                                            {/* Row 1: Name + Time */}
                                            <View style={styles.exerciseHeader}>
                                                <Text style={styles.exerciseName}>{log.name || "Workout"}</Text>
                                                <Text style={styles.exerciseTime}>
                                                    {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </Text>
                                            </View>

                                            {/* Row 2: Fire + Calories */}
                                            <View style={styles.exerciseStatsRow}>
                                                <Flame size={16} color="#FF9800" fill="#FF9800" />
                                                <Text style={styles.exerciseCalories}>{log.calories} Cals</Text>
                                            </View>

                                            {/* Row 3: Intensity + Duration */}
                                            <View style={styles.exerciseDetailsRow}>
                                                {(log as any).intensity && (
                                                    <>
                                                        <Text style={styles.exerciseDetailText}>
                                                            {(log as any).intensity.charAt(0).toUpperCase() + (log as any).intensity.slice(1)} Intensity
                                                        </Text>
                                                        <View style={styles.detailDot} />
                                                    </>
                                                )}
                                                <Text style={styles.exerciseDetailText}>
                                                    {(log as any).duration || 0} min
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                );
                            } else {
                                // Food Log Card (Original)
                                return (
                                    <View key={log.id} style={styles.logItem}>
                                        <View style={styles.logLeft}>
                                            <View style={styles.logIcon}>
                                                <Text style={{ fontSize: 16 }}>🍎</Text>
                                            </View>
                                            <View>
                                                <Text style={styles.logName}>{log.name}</Text>
                                                <Text style={styles.logTime}>
                                                    {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </Text>
                                            </View>
                                        </View>
                                        <Text style={styles.logCals}>{log.calories} kcal</Text>
                                    </View>
                                );
                            }
                        })
                    )}
                </View>

                {__DEV__ && (
                    <View style={{ marginTop: 20 }}>
                        <Button
                            title="Clear Onboarding (Debug)"
                            color="red"
                            onPress={async () => {
                                await AsyncStorage.removeItem("onboarding_complete");
                                Alert.alert("Success", "Onboarding status cleared! Restart app.");
                            }}
                        />
                    </View>
                )}
            </ScrollView>

            <EditIntakeModal
                visible={editModalVisible}
                onClose={() => setEditModalVisible(false)}
                initialValues={dailyIntake}
                onSave={handleAdjustIntake}
            />

            <WaterLoggerModal
                visible={waterModalVisible}
                onClose={() => setWaterModalVisible(false)}
                currentAmount={waterIntake}
                onSave={handleWaterSave}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 100,
    },
    sectionDate: {
        fontSize: 16,
        fontWeight: "600",
        color: Colors.gray,
        marginBottom: 16,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    logsContainer: {
        marginTop: 20,
    },
    logsTitle: {
        fontSize: 16,
        fontWeight: "700",
        marginBottom: 10,
        color: Colors.text,
    },
    // Food Log Styles
    logItem: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    logLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    logIcon: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: Colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logName: {
        fontSize: 15,
        color: Colors.text,
        fontWeight: '500',
    },
    logTime: {
        fontSize: 12,
        color: Colors.gray,
    },
    logCals: {
        fontSize: 15,
        fontWeight: "600",
        color: Colors.gray,
    },
    // Exercise Card Styles
    exerciseCard: {
        flexDirection: 'row',
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    exerciseIconCircle: {
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    exerciseContent: {
        flex: 1,
    },
    exerciseHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    exerciseName: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.text,
    },
    exerciseTime: {
        fontSize: 12,
        color: Colors.gray,
    },
    exerciseStatsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
        gap: 4,
    },
    exerciseCalories: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FF9800',
    },
    exerciseDetailsRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    exerciseDetailText: {
        fontSize: 12,
        color: Colors.gray,
        fontWeight: '500',
    },
    detailDot: {
        width: 3,
        height: 3,
        borderRadius: 1.5,
        backgroundColor: Colors.gray,
        marginHorizontal: 6,
    },
    // Empty State
    emptyState: {
        marginTop: 10,
        padding: 40,
        backgroundColor: Colors.surface,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: 'center',
        borderStyle: 'dashed',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    emptyIconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#F5F5F5',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: Colors.text,
        marginBottom: 4,
    },
    emptySubtitle: {
        fontSize: 14,
        color: Colors.gray,
    }
});
