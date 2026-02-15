import { Colors } from "@/constants/Colors";
import { userService } from "@/services/userService";
import { useUser } from "@clerk/clerk-expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
    Keyboard,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const INTENSITY_OPTIONS = [
    { label: "Low", value: "low", color: "#81C784" },
    { label: "Medium", value: "medium", color: "#FFB74D" },
    { label: "High", value: "high", color: "#E57373" }
];

const DURATION_CHIPS = [15, 30, 60, 90];

export default function ExerciseDetailsScreen() {

    const { user } = useUser();
    const router = useRouter();
    const params = useLocalSearchParams();
    const { title, description } = params;

    const [intensity, setIntensity] = useState("medium");
    const [duration, setDuration] = useState<number | null>(30); // Default 30 min
    const [manualDuration, setManualDuration] = useState("");
    const [userWeight, setUserWeight] = useState(70); // Default fallback kg

    // Fetch User Weight
    useEffect(() => {
        if (!user) return;
        const fetchWeight = async () => {
            const userData = await userService.getUser(user.id);
            if (userData?.weight?.kg) {
                setUserWeight(parseFloat(userData.weight.kg));
            }
        };
        fetchWeight();
    }, [user]);

    const handleContinue = () => {
        const finalDuration = manualDuration ? parseInt(manualDuration) : duration;
        if (!finalDuration || isNaN(finalDuration)) return;

        // MET Values Estimation
        // Cardio: Low(5), Med(8), High(11)
        // Weights: Low(3), Med(5), High(7)
        let met = 5;
        const isCardio = title?.toString().toLowerCase().includes("cardio");

        if (isCardio) {
            if (intensity === "low") met = 5;
            if (intensity === "medium") met = 8;
            if (intensity === "high") met = 11;
        } else {
            // Weight Lifting / Strength
            if (intensity === "low") met = 3;
            if (intensity === "medium") met = 5;
            if (intensity === "high") met = 7;
        }

        // Formula: Calories = MET * Weight(kg) * Duration(hours)
        const calories = Math.round(met * userWeight * (finalDuration / 60));

        // Navigate to Summary
        router.push({
            pathname: "/log-exercise/summary",
            params: {
                calories,
                duration: finalDuration,
                type: title,
                date: new Date().toISOString(),
                intensity // Pass intensity
            }
        });
    };

    const handleDurationSelect = (min: number) => {
        setDuration(min);
        setManualDuration(""); // Clear manual if chip selected
    };

    const handleManualChange = (text: string) => {
        setManualDuration(text);
        if (text) setDuration(null); // Clear chip selection
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <ChevronLeft size={28} color={Colors.text} />
                    </TouchableOpacity>
                    <View>
                        <Text style={styles.title}>{title || "Exercise"}</Text>
                        <Text style={styles.subtitle}>{description || "Details"}</Text>
                    </View>
                </View>

                <ScrollView contentContainerStyle={styles.content}>
                    {/* Intensity Slider Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Intensity</Text>
                        <View style={styles.sliderContainer}>
                            {/* Track Line */}
                            <View style={styles.trackLine} />

                            <View style={styles.sliderOptions}>
                                {INTENSITY_OPTIONS.map((opt, index) => {
                                    const isSelected = intensity === opt.value;
                                    return (
                                        <TouchableOpacity
                                            key={opt.value}
                                            style={styles.sliderOption}
                                            onPress={() => setIntensity(opt.value)}
                                            activeOpacity={0.8}
                                        >
                                            <View style={[
                                                styles.knob,
                                                isSelected && { backgroundColor: opt.color, transform: [{ scale: 1.2 }] },
                                                !isSelected && { backgroundColor: Colors.border }
                                            ]} />
                                            <Text style={[
                                                styles.sliderLabel,
                                                isSelected && { color: opt.color, fontWeight: '700' }
                                            ]}>
                                                {opt.label}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </View>
                    </View>

                    {/* Duration Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Duration</Text>

                        <View style={styles.chipsContainer}>
                            {DURATION_CHIPS.map((min) => (
                                <TouchableOpacity
                                    key={min}
                                    style={[
                                        styles.chip,
                                        duration === min && styles.activeChip
                                    ]}
                                    onPress={() => handleDurationSelect(min)}
                                >
                                    <Text style={[
                                        styles.chipText,
                                        duration === min && styles.activeChipText
                                    ]}>{min} min</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={styles.manualLabel}>Or enter manually</Text>
                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.input}
                                placeholder="0"
                                keyboardType="numeric"
                                value={manualDuration}
                                onChangeText={handleManualChange}
                                maxLength={3}
                            />
                            <Text style={styles.unitText}>min</Text>
                        </View>
                    </View>
                </ScrollView>

                <View style={styles.footer}>
                    <TouchableOpacity style={styles.continueBtn} onPress={handleContinue}>
                        <Text style={styles.continueBtnText}>Continue</Text>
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
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    backBtn: {
        marginRight: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
    },
    subtitle: {
        fontSize: 14,
        color: Colors.gray,
    },
    content: {
        padding: 24,
    },
    section: {
        marginBottom: 32,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 16,
    },
    // Custom Slider Styles
    sliderContainer: {
        height: 60,
        justifyContent: 'center',
        position: 'relative',
    },
    trackLine: {
        position: 'absolute',
        top: 20, // Middle of knobs roughly
        left: 20,
        right: 20,
        height: 4,
        backgroundColor: Colors.border,
        borderRadius: 2,
        zIndex: -1,
    },
    sliderOptions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
    },
    sliderOption: {
        alignItems: 'center',
        width: 80,
    },
    knob: {
        width: 24,
        height: 24,
        borderRadius: 12,
        marginBottom: 8,
        borderWidth: 2,
        borderColor: '#FFF',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    sliderLabel: {
        fontSize: 14,
        color: Colors.gray,
    },
    // Chips
    chipsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 20,
    },
    chip: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    activeChip: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    chipText: {
        fontSize: 14,
        fontWeight: '500',
        color: Colors.text,
    },
    activeChipText: {
        color: '#FFF',
    },
    manualLabel: {
        fontSize: 14,
        color: Colors.gray,
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 50,
        width: 120,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: Colors.text,
        fontWeight: '600',
    },
    unitText: {
        fontSize: 14,
        color: Colors.gray,
        marginLeft: 8,
    },
    // Footer
    footer: {
        padding: 24,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
        backgroundColor: Colors.background,
    },
    continueBtn: {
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
    continueBtnText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#FFF',
    },
});
