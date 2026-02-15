import { Colors } from "@/constants/Colors";
import { Dumbbell, GlassWater, Lock, Scan, Utensils } from "lucide-react-native";
import React from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native";

interface FabMenuProps {
    visible: boolean;
    onClose: () => void;
    onOptionSelect: (option: string) => void;
}

export const FabMenu = ({ visible, onClose, onOptionSelect }: FabMenuProps) => {
    return (
        <Modal
            transparent
            visible={visible}
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.overlay}>
                    {/* Menu Container - Positioned above FAB */}
                    <View style={styles.menuContainer}>
                        {/* Option: Log Exercise */}
                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => onOptionSelect('exercise')}
                        >
                            <View style={[styles.iconBox, { backgroundColor: '#E3F2FD' }]}>
                                <Dumbbell size={24} color="#1565C0" />
                            </View>
                            <Text style={styles.menuText}>Log Exercise</Text>
                        </TouchableOpacity>

                        {/* Option: Add Water */}
                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => onOptionSelect('water')}
                        >
                            <View style={[styles.iconBox, { backgroundColor: '#E0F7FA' }]}>
                                <GlassWater size={24} color="#006064" />
                            </View>
                            <Text style={styles.menuText}>Drink Water</Text>
                        </TouchableOpacity>

                        {/* Option: Food Database */}
                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => onOptionSelect('food')}
                        >
                            <View style={[styles.iconBox, { backgroundColor: '#F3E5F5' }]}>
                                <Utensils size={24} color="#7B1FA2" />
                            </View>
                            <Text style={styles.menuText}>Food Database</Text>
                        </TouchableOpacity>

                        {/* Option: Scan Food (Premium) */}
                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => onOptionSelect('scan')}
                        >
                            <View style={[styles.iconBox, { backgroundColor: '#FFF3E0' }]}>
                                <Scan size={24} color="#E65100" />
                                <View style={styles.badge}>
                                    <Lock size={10} color="#FFF" />
                                </View>
                            </View>
                            <Text style={styles.menuText}>Scan Food</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'flex-end',
        alignItems: 'flex-end', // Align to right side where FAB is
    },
    menuContainer: {
        marginBottom: 90, // Above FAB (60 height + 20 margin + 10 gap)
        marginRight: 20, // Align with FAB
        width: 250,
        backgroundColor: Colors.surface,
        borderRadius: 24,
        padding: 16,
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        // Shadow
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 8,
        gap: 12,
    },
    menuItem: {
        width: '46%', // 2 columns with gap
        alignItems: 'center',
        paddingVertical: 12,
        backgroundColor: '#FCFCFC',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    iconBox: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        position: 'relative',
    },
    menuText: {
        fontSize: 12,
        fontWeight: '600',
        color: Colors.text,
        textAlign: 'center',
    },
    badge: {
        position: 'absolute',
        top: -2,
        right: -2,
        backgroundColor: '#FEC542', // Gold/Yellow for premium
        width: 16,
        height: 16,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FFF',
    }
});
