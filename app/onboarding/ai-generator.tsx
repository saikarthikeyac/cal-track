import { Button } from "@/components/Button";
import { Colors } from "@/constants/Colors";
import { saveNutritionPlan } from "@/services/userService";
import { useUser } from "@clerk/clerk-expo";
import { GoogleGenerativeAI } from "@google/generative-ai";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Bot, CheckCircle2, Sparkles } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

export default function AIGeneratorScreen() {
    const router = useRouter();
    const { user } = useUser();
    const params = useLocalSearchParams();

    // Safe Parse Helpers
    let gender = params.gender as string || "male";
    let goal = params.goal as string || "lose";
    let workoutFrequency = params.workoutFrequency as string || "3-4";
    let age = 25;
    let height = { ft: "5", cm: "170" };
    let weight = { kg: "70", lbs: "154" };

    try {
        if (params.age) age = JSON.parse(params.age as string);
        if (params.height) height = JSON.parse(params.height as string);
        if (params.weight) weight = JSON.parse(params.weight as string);
    } catch (e) {
        console.error("Param Parse Error", e);
    }

    const [loadingStep, setLoadingStep] = useState(0);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const [loadingMessage, setLoadingMessage] = useState("Initializing AI...");
    const [error, setError] = useState<string | null>(null);

    const steps = [
        "Analyzing your profile...",
        "Calculating metabolic rate...",
        "Optimizing macro-nutrients...",
        "Generating workout suggestions...",
        "Finalizing your personalized plan..."
    ];

    useEffect(() => {
        if (!GEMINI_API_KEY) {
            setError("Gemini API Key is missing. Please check configuration.");
            return;
        }
        generatePlan();
    }, []);

    useEffect(() => {
        if (loadingStep < steps.length - 1 && !error) {
            const timer = setTimeout(() => {
                setLoadingStep((prev) => prev + 1);
                setLoadingMessage(steps[loadingStep + 1]);
            }, 2000); // Simulate progress for better UX
            return () => clearTimeout(timer);
        }
    }, [loadingStep, error]);

    const generatePlan = async () => {
        try {
            // map params to a prompt
            const prompt = `
            Act as an expert nutritionist and fitness coach. 
            Generate a personalized nutrition and workout plan for a user with these stats:
            - Gender: ${gender}
            - Age: ${age}
            - Height: ${height.ft}ft (${height.cm}cm)
            - Weight: ${weight.kg}kg (${weight.lbs}lbs)
            - Goal: ${goal} (lose/gain/maintain)
            - Workout Frequency: ${workoutFrequency} days/week

            Return a valid JSON object strictly adhering to this structure:
            {
                "calories": number (daily target),
                "protein": number (grams),
                "carbs": number (grams),
                "fat": number (grams),
                "water": number (liters),
                "fitnessGoal": "string summary of goal",
                "workoutPlan": "string summary of weekly routine"
            }
            Do not include any markdown formatting (like \`\`\`json). Just the raw JSON string.
            `;

            const genAI = new GoogleGenerativeAI(GEMINI_API_KEY!);
            const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

            const result = await model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Sanitize text if it has markdown code blocks
            const jsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();
            const plan = JSON.parse(jsonStr);

            // Save to Firestore
            if (user?.id) {
                // Ensure we update the onboarding status AND the plan
                // We might have already set onboardingComplete in index.tsx, but let's be safe
                await saveNutritionPlan(user.id, plan);
                await AsyncStorage.setItem("onboarding_complete", "true");
            }

            // Artificial delay to show "Finalizing" if api was too fast
            timeoutRef.current = setTimeout(() => {
                router.replace("/(tabs)");
            }, 1000);

        } catch (err) {
            console.error(err);
            setError("Failed to generate plan. Please try again.");
        }
    };

    const handleSkip = async () => {
        if (user?.id) {
            // Create default plan
            const defaultPlan = {
                calories: 2000,
                protein: 150,
                carbs: 200,
                fat: 65,
                water: 3,
                fitnessGoal: goal,
                workoutPlan: "General fitness routine",
                generatedAt: new Date(),
            };
            await saveNutritionPlan(user.id, defaultPlan);
            await AsyncStorage.setItem("onboarding_complete", "true");
        }
        router.replace("/(tabs)");
    };

    useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    if (error) {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.errorText}>{error}</Text>
                <Button title="Retry" onPress={() => { setError(null); setLoadingStep(0); generatePlan(); }} />
                <Button title="Skip AI (Go Home)" onPress={handleSkip} style={{ marginTop: 10, backgroundColor: Colors.secondary }} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.iconContainer}>
                <Bot size={80} color={Colors.primary} />
                <View style={styles.sparkleContainer}>
                    <Sparkles size={30} color={Colors.secondary} />
                </View>
            </View>

            <Text style={styles.title}>AI is building your plan</Text>
            <Text style={styles.subtitle}>{loadingMessage}</Text>

            <View style={styles.stepsContainer}>
                {steps.map((step, index) => {
                    const isActive = index === loadingStep;
                    const isCompleted = index < loadingStep;

                    return (
                        <View key={index} style={styles.stepRow}>
                            {isCompleted ? (
                                <CheckCircle2 size={24} color={Colors.primary} />
                            ) : isActive ? (
                                <ActivityIndicator size="small" color={Colors.primary} />
                            ) : (
                                <View style={styles.pendingCircle} />
                            )}
                            <Text style={[
                                styles.stepText,
                                isActive && styles.activeStepText,
                                isCompleted && styles.completedStepText
                            ]}>
                                {step}
                            </Text>
                        </View>
                    );
                })}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        padding: 24,
        alignItems: "center",
        justifyContent: "center",
    },
    errorText: {
        color: 'red',
        fontSize: 16,
        marginBottom: 20,
        textAlign: 'center',
    },
    iconContainer: {
        position: 'relative',
        marginBottom: 40,
    },
    sparkleContainer: {
        position: 'absolute',
        top: -10,
        right: -10,
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        color: Colors.text,
        textAlign: "center",
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: Colors.gray,
        textAlign: "center",
        marginBottom: 50,
        minHeight: 24,
    },
    stepsContainer: {
        width: '100%',
        paddingHorizontal: 20,
    },
    stepRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    pendingCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: Colors.lightGray,
    },
    stepText: {
        fontSize: 16,
        color: Colors.gray,
        marginLeft: 15,
    },
    activeStepText: {
        color: Colors.text,
        fontWeight: "600",
    },
    completedStepText: {
        color: Colors.primary,
        fontWeight: "600",
    }
});
