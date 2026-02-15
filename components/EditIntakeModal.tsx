import { Colors } from "@/constants/Colors";
import { Beef, Droplet, Flame, Wheat, X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";

interface EditTargetsModalProps {
    visible: boolean;
    onClose: () => void;
    onSave: (targets: {
        calories: number;
        protein: number;
        fat: number;
        carbs: number;
    }) => Promise<void>;
    initialValues: {
        calories: number;
        protein: number;
        fat: number;
        carbs: number;
    };
}

export const EditIntakeModal = ({
    visible,
    onClose,
    onSave,
    initialValues,
}: EditTargetsModalProps) => {
    const [calories, setCalories] = useState(String(initialValues.calories));
    const [protein, setProtein] = useState(String(initialValues.protein));
    const [fat, setFat] = useState(String(initialValues.fat));
    const [carbs, setCarbs] = useState(String(initialValues.carbs));
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (visible) {
            setCalories(String(initialValues.calories));
            setProtein(String(initialValues.protein));
            setFat(String(initialValues.fat));
            setCarbs(String(initialValues.carbs));
        }
    }, [visible, initialValues]);

    const handleSave = async () => {
        setLoading(true);
        try {
            await onSave({
                calories: Number(calories) || 0,
                protein: Number(protein) || 0,
                fat: Number(fat) || 0,
                carbs: Number(carbs) || 0,
            });
            onClose();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay}>
                    <TouchableWithoutFeedback>
                        <KeyboardAvoidingView
                            behavior={Platform.OS === "ios" ? "padding" : "height"}
                            style={styles.modalContainer}
                        >
                            <View style={styles.modalContent}>
                                <View style={styles.header}>
                                    <Text style={styles.title}>Edit Daily Intake</Text>
                                    <TouchableOpacity onPress={onClose} hitSlop={10}>
                                        <X size={24} color={Colors.gray} />
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.form}>
                                    <InputItem
                                        icon={Flame}
                                        label="Calories"
                                        value={calories}
                                        onChange={setCalories}
                                        color="#F43F5E"
                                        unit="kcal"
                                    />
                                    <InputItem
                                        icon={Beef}
                                        label="Protein"
                                        value={protein}
                                        onChange={setProtein}
                                        color="#8B5CF6"
                                        unit="g"
                                    />
                                    <InputItem
                                        icon={Droplet}
                                        label="Fats"
                                        value={fat}
                                        onChange={setFat}
                                        color="#F59E0B"
                                        unit="g"
                                    />
                                    <InputItem
                                        icon={Wheat}
                                        label="Carbs"
                                        value={carbs}
                                        onChange={setCarbs}
                                        color="#10B981"
                                        unit="g"
                                    />
                                </View>

                                <TouchableOpacity
                                    style={styles.saveBtn}
                                    onPress={handleSave}
                                    disabled={loading}
                                >
                                    <Text style={styles.saveBtnText}>
                                        {loading ? "Saving..." : "Save Changes"}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </KeyboardAvoidingView>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

const InputItem = ({
    icon: Icon,
    label,
    value,
    onChange,
    color,
    unit,
}: {
    icon: any;
    label: string;
    value: string;
    onChange: (text: string) => void;
    color: string;
    unit: string;
}) => (
    <View style={styles.inputRow}>
        <View style={[styles.iconWrapper, { backgroundColor: `${color}15` }]}>
            <Icon size={20} color={color} strokeWidth={2.5} />
        </View>
        <View style={styles.inputWrapper}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={onChange}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={Colors.gray}
                />
                <Text style={styles.unit}>{unit}</Text>
            </View>
        </View>
    </View>
);

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    modalContainer: {
        width: "100%",
    },
    modalContent: {
        backgroundColor: Colors.surface,
        borderRadius: 24,
        padding: 24,
        width: "100%",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 10,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 24,
    },
    title: {
        fontSize: 20,
        fontWeight: "700",
        color: Colors.text,
    },
    form: {
        gap: 16,
        marginBottom: 24,
    },
    inputRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 16,
    },
    iconWrapper: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
    },
    inputWrapper: {
        flex: 1,
    },
    label: {
        fontSize: 12,
        fontWeight: "600",
        color: Colors.gray,
        marginBottom: 4,
    },
    inputContainer: {
        flexDirection: "row",
        alignItems: "center",
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
        paddingBottom: 4,
    },
    input: {
        flex: 1,
        fontSize: 18,
        fontWeight: "600",
        color: Colors.text,
        padding: 0,
    },
    unit: {
        fontSize: 14,
        fontWeight: "500",
        color: Colors.gray,
        marginLeft: 8,
    },
    saveBtn: {
        backgroundColor: Colors.primary,
        padding: 16,
        borderRadius: 16,
        alignItems: "center",
    },
    saveBtnText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "700",
    },
});
