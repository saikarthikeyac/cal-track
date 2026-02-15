import { Colors } from "@/constants/Colors";
import { useRouter } from "expo-router";
import { ChevronLeft, ChevronRight, Dumbbell, Flame, Footprints } from "lucide-react-native";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LogExerciseScreen() {
    const router = useRouter();

    const options = [
        {
            id: 'cardio',
            title: "Cardio",
            description: "Running, Walking, Cycling etc",
            icon: Footprints,
            color: "#4CAF50",
            bg: "#E8F5E9"
        },
        {
            id: 'weights',
            title: "Weight Lifting",
            description: "Gym, Machine, Dumbbells etc",
            icon: Dumbbell,
            color: "#2196F3",
            bg: "#E3F2FD"
        },
        {
            id: 'manual',
            title: "Manual Entry",
            description: "Enter calories burned manually",
            icon: Flame,
            color: "#FF9800",
            bg: "#FFF3E0"
        }
    ];

    const handleSelect = (option: typeof options[0]) => {
        if (option.id === 'manual') {
            router.push("/log-exercise/manual");
        } else {
            router.push({
                pathname: "/log-exercise/details",
                params: {
                    title: option.title,
                    description: option.description
                }
            });
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft size={28} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.title}>Log Exercise</Text>
            </View>

            {/* Options List */}
            <View style={styles.list}>
                {options.map((option) => (
                    <TouchableOpacity
                        key={option.id}
                        style={styles.card}
                        onPress={() => handleSelect(option)}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.iconBox, { backgroundColor: option.bg }]}>
                            <option.icon size={28} color={option.color} />
                        </View>

                        <View style={styles.cardContent}>
                            <Text style={styles.cardTitle}>{option.title}</Text>
                            <Text style={styles.cardDesc}>{option.description}</Text>
                        </View>

                        <ChevronRight size={24} color={Colors.gray} />
                    </TouchableOpacity>
                ))}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        padding: 24,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 32,
    },
    backBtn: {
        marginRight: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.text,
    },
    list: {
        gap: 16,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: Colors.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.border,
        // Shadow
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    iconBox: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    cardContent: {
        flex: 1,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 4,
    },
    cardDesc: {
        fontSize: 14,
        color: Colors.gray,
    },
});
