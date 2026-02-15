import { Button } from "@/components/Button";
import { Colors } from "@/constants/Colors";
import { userService } from "@/services/userService";
import { useUser } from "@clerk/clerk-expo";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import React, { useState } from "react";
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AddLogScreen() {
    const router = useRouter();
    const { user } = useUser();
    const { date } = useLocalSearchParams<{ date: string }>(); // Expected format YYYY-MM-DD

    const [name, setName] = useState("");
    const [calories, setCalories] = useState("");
    const [protein, setProtein] = useState("");
    const [fat, setFat] = useState("");
    const [carbs, setCarbs] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        if (!name || !calories) {
            Alert.alert("Missing Data", "Please enter at least a name and calories.");
            return;
        }

        if (!user) return;

        setLoading(true);
        try {
            await userService.addFoodLog(user.id, {
                name,
                calories: Number(calories),
                protein: Number(protein) || 0,
                fat: Number(fat) || 0,
                carbs: Number(carbs) || 0,
                date: date || (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })(),
            });
            Alert.alert("Success", "Log added successfully!", [
                { text: "OK", onPress: () => router.back() }
            ]);
        } catch (error) {
            Alert.alert("Error", "Failed to save log. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={24} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Add Activity / Food</Text>
                <View style={{ width: 24 }} />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.content}>
                    <Text style={styles.dateLabel}>
                        Adding for {date || "Today"}
                    </Text>

                    <View style={styles.formGroup}>
                        <Text style={styles.label}>Item Name</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. Chicken Salad"
                            placeholderTextColor={Colors.gray}
                            value={name}
                            onChangeText={setName}
                        />
                    </View>

                    <View style={styles.row}>
                        <View style={[styles.formGroup, { flex: 1 }]}>
                            <Text style={styles.label}>Calories (kcal)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="0"
                                placeholderTextColor={Colors.gray}
                                keyboardType="numeric"
                                value={calories}
                                onChangeText={setCalories}
                            />
                        </View>
                    </View>

                    <Text style={styles.sectionHeader}>Macros (Optional)</Text>

                    <View style={styles.row}>
                        <View style={[styles.formGroup, { flex: 1 }]}>
                            <Text style={styles.label}>Protein (g)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="0"
                                placeholderTextColor={Colors.gray}
                                keyboardType="numeric"
                                value={protein}
                                onChangeText={setProtein}
                            />
                        </View>
                        <View style={[styles.formGroup, { flex: 1 }]}>
                            <Text style={styles.label}>Fats (g)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="0"
                                placeholderTextColor={Colors.gray}
                                keyboardType="numeric"
                                value={fat}
                                onChangeText={setFat}
                            />
                        </View>
                        <View style={[styles.formGroup, { flex: 1 }]}>
                            <Text style={styles.label}>Carbs (g)</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="0"
                                placeholderTextColor={Colors.gray}
                                keyboardType="numeric"
                                value={carbs}
                                onChangeText={setCarbs}
                            />
                        </View>
                    </View>

                    <View style={styles.spacer} />

                    <Button
                        title={loading ? "Saving..." : "Add Log"}
                        onPress={handleSave}
                        disabled={loading}
                    />

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    backBtn: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: Colors.text,
    },
    content: {
        padding: 20,
    },
    dateLabel: {
        fontSize: 14,
        color: Colors.gray,
        marginBottom: 20,
        textAlign: "center",
    },
    formGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: Colors.text,
        marginBottom: 8,
    },
    input: {
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: Colors.text,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    sectionHeader: {
        fontSize: 16,
        fontWeight: "700",
        color: Colors.text,
        marginTop: 10,
        marginBottom: 20,
    },
    row: {
        flexDirection: "row",
        gap: 15,
    },
    spacer: {
        height: 40,
    },
});
