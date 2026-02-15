import { Colors } from "@/constants/Colors";
import { Minus, Plus, X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";

interface WaterLoggerModalProps {
    visible: boolean;
    onClose: () => void;
    onSave: (amount: number) => Promise<void>;
    currentAmount: number; // in ml
}

const GLASS_SIZE = 250; // ml

export const WaterLoggerModal = ({
    visible,
    onClose,
    onSave,
    currentAmount,
}: WaterLoggerModalProps) => {
    const [amount, setAmount] = useState(currentAmount);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (visible) {
            setAmount(currentAmount);
        }
    }, [visible, currentAmount]);

    const handleSave = async () => {
        setLoading(true);
        try {
            await onSave(amount);
            onClose();
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const addWater = (ml: number) => {
        setAmount(prev => Math.max(0, prev + ml));
    };

    const glasses = (amount / GLASS_SIZE).toFixed(1).replace('.0', '');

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
                        <View style={styles.modalContent}>
                            <View style={styles.header}>
                                <Text style={styles.title}>Log Water</Text>
                                <TouchableOpacity onPress={onClose} hitSlop={10}>
                                    <X size={24} color={Colors.gray} />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.counterContainer}>
                                <TouchableOpacity
                                    style={styles.controlBtn}
                                    onPress={() => addWater(-GLASS_SIZE)}
                                >
                                    <Minus size={24} color={Colors.text} />
                                </TouchableOpacity>

                                <View style={styles.display}>
                                    <Text style={styles.amountText}>{glasses}</Text>
                                    <Text style={styles.unitText}>glasses</Text>
                                    <Text style={styles.subText}>{amount} ml</Text>
                                </View>

                                <TouchableOpacity
                                    style={[styles.controlBtn, { backgroundColor: Colors.primary }]}
                                    onPress={() => addWater(GLASS_SIZE)}
                                >
                                    <Plus size={24} color="#FFF" />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.presets}>
                                <TouchableOpacity
                                    style={styles.presetBtn}
                                    onPress={() => addWater(125)}
                                >
                                    <Text style={styles.presetText}>+0.5 Glass</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.presetBtn}
                                    onPress={() => addWater(GLASS_SIZE)}
                                >
                                    <Text style={styles.presetText}>+1 Glass</Text>
                                </TouchableOpacity>
                            </View>

                            <TouchableOpacity
                                style={styles.saveBtn}
                                onPress={handleSave}
                                disabled={loading}
                            >
                                <Text style={styles.saveBtnText}>
                                    {loading ? "Saving..." : "Update Intake"}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    modalContent: {
        backgroundColor: Colors.surface,
        borderRadius: 24,
        padding: 24,
        width: "100%",
        alignItems: 'center',
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        width: '100%',
        marginBottom: 32,
    },
    title: {
        fontSize: 20,
        fontWeight: "700",
        color: Colors.text,
    },
    counterContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 32,
    },
    controlBtn: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: "#F3F4F6",
        alignItems: 'center',
        justifyContent: 'center',
    },
    display: {
        alignItems: 'center',
    },
    amountText: {
        fontSize: 48,
        fontWeight: "800",
        color: Colors.text,
        lineHeight: 56,
    },
    unitText: {
        fontSize: 16,
        fontWeight: "600",
        color: Colors.gray,
        marginBottom: 4,
    },
    subText: {
        fontSize: 14,
        color: Colors.gray,
        opacity: 0.7,
    },
    presets: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 24,
        width: '100%',
    },
    presetBtn: {
        flex: 1,
        backgroundColor: "#F3F4F6",
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
    },
    presetText: {
        fontWeight: "600",
        color: Colors.text,
    },
    saveBtn: {
        backgroundColor: Colors.primary,
        padding: 16,
        borderRadius: 16,
        alignItems: "center",
        width: '100%',
    },
    saveBtnText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "700",
    },
});
