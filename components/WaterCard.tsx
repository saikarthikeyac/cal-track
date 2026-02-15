import { Colors } from "@/constants/Colors";
import { Edit2 } from "lucide-react-native";
import React from "react";
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// Responsive Scaling
const isSmallDevice = SCREEN_HEIGHT < 700;
const scale = (size: number) => isSmallDevice ? size * 0.85 : size;

const BASE_GLASS_SIZE = 250; // Standard glass
const MAX_GLASSES = 16; // strict 8x2 limit

interface WaterCardProps {
    current: number; // in ml
    target?: number; // Daily goal in ml (default 4000)
    onEdit: () => void;
}

export const WaterCard = ({ current, target = 4000, onEdit }: WaterCardProps) => {
    // Safety check: specific min target to avoid "1 glass" issues if data is bad
    const safeTarget = Math.max(target || 4000, BASE_GLASS_SIZE);

    // 1. Determine "effective" glass size.
    // Standard is 250ml. 
    // If target is huge (>4000ml), we scale the glass size up so it fits in 16 slots.
    const maxStandardCapacity = MAX_GLASSES * BASE_GLASS_SIZE; // 4000ml
    const glassSize = safeTarget > maxStandardCapacity
        ? safeTarget / MAX_GLASSES
        : BASE_GLASS_SIZE;

    // 2. Determine how many slots to show.
    // If target is 2000ml, and glassSize is 250ml -> 8 slots.
    const totalSlots = Math.min(Math.ceil(safeTarget / glassSize), MAX_GLASSES);

    // 3. Calculate Progress
    const glassesDrank = current / glassSize;
    const remainingGlasses = Math.max((safeTarget / glassSize) - glassesDrank, 0);

    const renderGlasses = () => {
        const icons = [];
        for (let i = 0; i < totalSlots; i++) {
            let type = "empty";

            // Full glass
            if (i < Math.floor(glassesDrank)) {
                type = "full";
            }
            // Half glass
            else if (i === Math.floor(glassesDrank)) {
                const remainder = glassesDrank % 1;
                if (remainder >= 0.1) { // Show half if at least 10% filled
                    type = "half";
                }
            }

            icons.push(
                <View key={i} style={styles.glassContainer}>
                    <Image
                        source={
                            type === "full"
                                ? require("@/assets/images/full_glass.png")
                                : type === "half"
                                    ? require("@/assets/images/half_glass.png")
                                    : require("@/assets/images/empty_glass.png")
                        }
                        style={styles.glassIcon}
                        resizeMode="contain"
                    />
                </View>
            );
        }
        return icons;
    };

    return (
        <View style={styles.card}>
            {/* Header */}
            <View style={styles.headerRow}>
                <View style={styles.headerLeft}>
                    <Text style={styles.title}>Water</Text>
                    <Text style={styles.subtitle}>
                        {remainingGlasses > 0.05
                            ? `${remainingGlasses.toFixed(1).replace('.0', '')} glasses left`
                            : "Goal reached!"}
                    </Text>
                </View>
                <TouchableOpacity onPress={onEdit} hitSlop={10}>
                    <Edit2 size={scale(16)} color={Colors.primary} />
                </TouchableOpacity>
            </View>

            {/* Grid */}
            <View style={styles.gridContainer}>
                {renderGlasses()}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: scale(20),
        padding: scale(16),
        marginBottom: scale(16),
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: scale(16),
    },
    headerLeft: {
        gap: 2,
    },
    title: {
        fontSize: scale(14),
        fontWeight: "700",
        color: Colors.text,
    },
    subtitle: {
        fontSize: scale(11),
        color: Colors.gray,
        fontWeight: "500",
    },
    gridContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "flex-start",
        // No 'gap' here. We use padding/width calculation for precise grid.
    },
    glassContainer: {
        width: "12.5%", // Exactly 100/8. Ensures 8 items per row.
        aspectRatio: 1,
        padding: scale(4), // This acts as the visual gap
        alignItems: 'center',
        justifyContent: 'center',
    },
    glassIcon: {
        width: "100%",
        height: "100%",
    }
});
