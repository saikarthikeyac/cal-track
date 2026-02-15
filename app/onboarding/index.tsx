import { Button } from "@/components/Button";
import { Colors } from "@/constants/Colors";
import { getUserData, updateUserProfile } from "@/services/userService";
import { useUser } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import {
    ArrowLeft,
    CircleUser,
    Dumbbell,
    Equal,
    TrendingDown,
    TrendingUp,
    User
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
    Alert,
    Dimensions,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function OnboardingScreen() {
    const router = useRouter();
    const { user } = useUser();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const checkExistingData = async () => {
            if (user?.id) {
                console.log("Checking for existing onboarding data directly...");
                const userData = await getUserData(user.id);
                console.log("User Data Found:", userData ? "Yes" : "No");

                if (userData) {
                    console.log("Has Height:", !!userData.height, "Has Nutrition Plan:", !!userData.nutritionPlan);
                }

                if (userData && userData.height && userData.weight && !userData.nutritionPlan) {
                    // User has profile but missed AI generation -> Redirect to AI
                    console.log("Resuming onboarding to AI Generator...");
                    router.push({
                        pathname: "/onboarding/ai-generator",
                        params: {
                            gender: userData.gender || "male",
                            goal: userData.goal || "lose",
                            workoutFrequency: userData.workoutFrequency || "3-4",
                            age: "25", // Default or fetch if available
                            height: JSON.stringify(userData.height),
                            weight: JSON.stringify(userData.weight),
                        }
                    });
                }
            }
        };
        checkExistingData();
    }, [user]);

    // Form State
    const [gender, setGender] = useState<"male" | "female" | null>(null);
    const [goal, setGoal] = useState<"lose" | "gain" | "maintain" | null>(null);
    const [workoutFrequency, setWorkoutFrequency] = useState<"2-3" | "3-4" | "5-6" | null>(null);
    const [day, setDay] = useState("");
    const [month, setMonth] = useState("");
    const [year, setYear] = useState("");
    const [heightFt, setHeightFt] = useState("");
    const [heightCm, setHeightCm] = useState(""); // Not used in UI yet but good effectively
    const [weightKg, setWeightKg] = useState("");
    const [weightLbs, setWeightLbs] = useState(""); // Not used in UI yet but good effectively

    const totalSteps = 5;

    const handleNext = async () => {
        if (step === 1 && !gender) return Alert.alert("Required", "Please select your gender");
        if (step === 2 && !goal) return Alert.alert("Required", "Please select your goal");
        if (step === 3 && !workoutFrequency) return Alert.alert("Required", "Please select workout frequency");
        if (step === 4 && (!day || !month || !year)) return Alert.alert("Required", "Please enter birthdate");
        if (step === 5 && (!heightFt || !weightKg)) return Alert.alert("Required", "Please enter measurements");

        if (step < totalSteps) {
            setStep(step + 1);
        } else {
            await finishOnboarding();
        }
    };

    const handleBack = () => {
        if (step > 1) setStep(step - 1);
    };

    const finishOnboarding = async () => {
        if (!user) return;
        setLoading(true);
        try {
            // Format Birthday
            const mm = month.padStart(2, '0');
            const dd = day.padStart(2, '0');
            const birthDateStr = `${year}-${mm}-${dd}`;

            // Calculate Age
            const birthDate = new Date(birthDateStr);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const m = today.getMonth() - birthDate.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }

            // Conversions (Simple)
            const cmVal = (parseFloat(heightFt) * 30.48).toFixed(1);
            const lbsVal = (parseFloat(weightKg) * 2.20462).toFixed(1);

            const onboardingData = {
                gender: gender!,
                goal: goal!,
                workoutFrequency: workoutFrequency!,
                birthday: birthDateStr,
                height: { ft: heightFt, cm: cmVal },
                weight: { kg: weightKg, lbs: lbsVal },
                // Defer onboardingComplete until AI plan is generated
            };

            // 1. Save Profile to Firestore
            await updateUserProfile(user.id, onboardingData);

            // 2. Navigate to AI Generator
            router.push({
                pathname: "/onboarding/ai-generator",
                params: {
                    gender,
                    goal,
                    workoutFrequency,
                    age: age.toString(),
                    height: JSON.stringify(onboardingData.height),
                    weight: JSON.stringify(onboardingData.weight),
                }
            });

        } catch (error) {
            console.error(error);
            Alert.alert("Error", "Failed to save data. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const renderStep1 = () => (
        <View style={styles.stepContainer}>
            <Text style={styles.question}>Select Gender</Text>
            <View style={styles.row}>
                <TouchableOpacity
                    style={[styles.box, gender === "male" && styles.selectedBox]}
                    onPress={() => setGender("male")}
                >
                    <User size={60} color={gender === "male" ? Colors.surface : Colors.primary} />
                    <Text style={[styles.boxLabel, gender === "male" && styles.selectedText]}>Male</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.box, gender === "female" && styles.selectedBox]}
                    onPress={() => setGender("female")}
                >
                    <CircleUser size={60} color={gender === "female" ? Colors.surface : Colors.primary} />
                    <Text style={[styles.boxLabel, gender === "female" && styles.selectedText]}>Female</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderStep2 = () => (
        <View style={styles.stepContainer}>
            <Text style={styles.question}>What is your Goal?</Text>
            {["lose", "gain", "maintain"].map((g) => (
                <TouchableOpacity
                    key={g}
                    style={[styles.listOption, goal === g && styles.selectedListOption]}
                    onPress={() => setGoal(g as any)}
                >
                    {g === 'lose' && <TrendingDown size={30} color={goal === g ? Colors.surface : Colors.primary} style={{ marginRight: 20 }} />}
                    {g === 'gain' && <TrendingUp size={30} color={goal === g ? Colors.surface : Colors.primary} style={{ marginRight: 20 }} />}
                    {g === 'maintain' && <Equal size={30} color={goal === g ? Colors.surface : Colors.primary} style={{ marginRight: 20 }} />}
                    <Text style={[styles.listText, goal === g && styles.selectedText]}>
                        {g === "lose" ? "Lose Weight" : g === "gain" ? "Gain Weight" : "Maintain Weight"}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );

    const renderStep3 = () => (
        <View style={styles.stepContainer}>
            <Text style={styles.question}>Workout Frequency</Text>
            {["2-3", "3-4", "5-6"].map((freq) => (
                <TouchableOpacity
                    key={freq}
                    style={[styles.listOption, workoutFrequency === freq && styles.selectedListOption]}
                    onPress={() => setWorkoutFrequency(freq as any)}
                >
                    <Dumbbell size={30} color={workoutFrequency === freq ? Colors.surface : Colors.primary} style={{ marginRight: 20 }} />
                    <Text style={[styles.listText, workoutFrequency === freq && styles.selectedText]}>
                        {freq} Days / Week
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    );

    const renderStep4 = () => (
        <View style={styles.stepContainer}>
            <Text style={styles.question}>Your Birthdate</Text>
            <View style={styles.dateRow}>
                <TextInput
                    style={styles.dateInput}
                    placeholder="DD"
                    keyboardType="numeric"
                    maxLength={2}
                    value={day}
                    onChangeText={setDay}
                    placeholderTextColor={Colors.textSecondary}
                />
                <TextInput
                    style={styles.dateInput}
                    placeholder="MM"
                    keyboardType="numeric"
                    maxLength={2}
                    value={month}
                    onChangeText={setMonth}
                    placeholderTextColor={Colors.textSecondary}
                />
                <TextInput
                    style={[styles.dateInput, { flex: 2 }]}
                    placeholder="YYYY"
                    keyboardType="numeric"
                    maxLength={4}
                    value={year}
                    onChangeText={setYear}
                    placeholderTextColor={Colors.textSecondary}
                />
            </View>
            <Text style={styles.helperText}>Used to calculate calorie needs</Text>
        </View>
    );

    const renderStep5 = () => (
        <View style={styles.stepContainer}>
            <Text style={styles.question}>Measurements</Text>

            <Text style={styles.inputLabel}>Height (ft)</Text>
            <TextInput
                style={styles.input}
                placeholder="e.g. 5.9"
                keyboardType="numeric"
                value={heightFt}
                onChangeText={setHeightFt}
                placeholderTextColor={Colors.textSecondary}
            />

            <Text style={styles.inputLabel}>Weight (kg)</Text>
            <TextInput
                style={styles.input}
                placeholder="e.g. 70"
                keyboardType="numeric"
                value={weightKg}
                onChangeText={setWeightKg}
                placeholderTextColor={Colors.textSecondary}
            />
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Progress Bar */}
            <View style={styles.progressContainer}>
                <View style={[styles.progressBar, { width: `${(step / totalSteps) * 100}%` }]} />
            </View>

            <View style={styles.header}>
                {step > 1 && (
                    <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                        <ArrowLeft size={24} color={Colors.text} />
                    </TouchableOpacity>
                )}
                <Text style={styles.stepIndicator}>Step {step} of {totalSteps}</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {step === 1 && renderStep1()}
                {step === 2 && renderStep2()}
                {step === 3 && renderStep3()}
                {step === 4 && renderStep4()}
                {step === 5 && renderStep5()}
            </ScrollView>

            <View style={styles.footer}>
                <Button
                    title={step === totalSteps ? "Finish" : "Next"}
                    onPress={handleNext}
                    isLoading={loading}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        paddingTop: Platform.OS === 'android' ? 30 : 0,
    },
    progressContainer: {
        height: 6,
        backgroundColor: Colors.border,
        width: "100%",
    },
    progressBar: {
        height: "100%",
        backgroundColor: Colors.primary,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        justifyContent: 'center',
        position: 'relative',
    },
    backButton: {
        position: 'absolute',
        left: 16,
        zIndex: 10,
    },
    stepIndicator: {
        color: Colors.textSecondary,
        fontWeight: '600',
    },
    content: {
        flexGrow: 1,
        padding: 24,
    },
    stepContainer: {
        alignItems: 'center',
    },
    question: {
        fontSize: 26,
        fontWeight: "bold",
        color: Colors.text,
        marginBottom: 40,
        marginTop: 10,
        textAlign: "center",
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-around",
        width: "100%",
    },
    box: {
        width: width * 0.38,
        height: width * 0.38,
        backgroundColor: Colors.surface,
        borderRadius: 20,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderColor: Colors.border,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    selectedBox: {
        borderColor: Colors.primary,
        backgroundColor: Colors.primary,
    },
    boxLabel: {
        marginTop: 12,
        fontSize: 18,
        fontWeight: "bold",
        color: Colors.text,
    },
    listOption: {
        width: '100%',
        backgroundColor: Colors.surface,
        padding: 20,
        marginVertical: 8,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        flexDirection: 'row',
        alignItems: 'center',
    },
    selectedListOption: {
        borderColor: Colors.primary,
        backgroundColor: Colors.primary,
    },
    listText: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.text,
    },
    selectedText: {
        color: Colors.surface,
    },
    dateRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
    },
    dateInput: {
        flex: 1,
        backgroundColor: Colors.surface,
        height: 60,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.border,
        textAlign: 'center',
        fontSize: 20,
        marginHorizontal: 5,
        color: Colors.text,
    },
    helperText: {
        marginTop: 16,
        color: Colors.textSecondary,
    },
    input: {
        width: '100%',
        height: 60,
        backgroundColor: Colors.surface,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingHorizontal: 20,
        fontSize: 18,
        marginBottom: 20,
        color: Colors.text,
    },
    inputLabel: {
        alignSelf: 'flex-start',
        marginBottom: 8,
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },
    footer: {
        padding: 24,
        backgroundColor: Colors.background,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    }
});
