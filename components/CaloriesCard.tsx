import { SegmentedHalfCircleProgress30 } from "@/components/HalfProgress";
import { Colors } from "@/constants/Colors";
import { Beef, Droplet, Edit2, Flame, Wheat } from "lucide-react-native";
import React, { useState } from "react";
import { Dimensions, NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");

// Responsive Scaling
const isSmallDevice = SCREEN_HEIGHT < 700;
const isLargeDevice = SCREEN_HEIGHT > 850;

const scale = (size: number) => {
    if (isSmallDevice) return size * 0.85;
    if (isLargeDevice) return size * 1.0;
    return size * 0.9;
};

// Card width calculation (Screen width - 40px padding)
const CARD_WIDTH = SCREEN_WIDTH - 40;

interface CaloriesCardProps {
    current: number;
    target: number;
    protein?: number;
    fat?: number;
    carbs?: number;
    targetProtein?: number;
    targetFat?: number;
    targetCarbs?: number;
    burned?: number; // New Prop
    onEdit?: () => void;
}

export const CaloriesCard = ({
    current,
    target,
    protein = 0,
    fat = 0,
    carbs = 0,
    targetProtein = 150,
    targetFat = 70,
    targetCarbs = 250,
    burned = 0,
    onEdit
}: CaloriesCardProps) => {
    const [activeIndex, setActiveIndex] = useState(0);

    const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const slide = Math.ceil(
            event.nativeEvent.contentOffset.x / event.nativeEvent.layoutMeasurement.width
        );
        if (slide !== activeIndex) {
            setActiveIndex(slide);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={onScroll}
                scrollEventThrottle={16}
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* PAGE 1: CALORIES EATEN */}
                <View style={styles.cardPage}>
                    <CaloriesEatenView
                        current={current}
                        target={target}
                        protein={protein}
                        fat={fat}
                        carbs={carbs}
                        targetProtein={targetProtein}
                        targetFat={targetFat}
                        targetCarbs={targetCarbs}
                        onEdit={onEdit}
                    />
                </View>

                {/* PAGE 2: CALORIES BURNED */}
                <View style={styles.cardPage}>
                    <CaloriesBurnedView
                        burned={burned}
                    />
                </View>
            </ScrollView>

            {/* Pagination Dots */}
            <View style={styles.pagination}>
                <View style={[styles.dot, activeIndex === 0 && styles.activeDot]} />
                <View style={[styles.dot, activeIndex === 1 && styles.activeDot]} />
            </View>
        </View>
    );
};

// --- SUB-COMPONENTS ---

const CaloriesEatenView = ({ current, target, protein, fat, carbs, targetProtein, targetFat, targetCarbs, onEdit }: any) => {
    const progress = Math.min(Math.max(current / target, 0), 1);
    const remaining = target - current;

    return (
        <View style={styles.cardContent}>
            {/* Header */}
            <View style={styles.headerRow}>
                <Text style={styles.title}>Calories Eaten</Text>
                <TouchableOpacity
                    onPress={onEdit}
                    hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                    style={{ padding: 8, margin: -8 }} // Increase touch target without shifting layout drastically
                >
                    <Edit2 size={scale(18)} color={Colors.primary} />
                </TouchableOpacity>
            </View>

            {/* Main Content */}
            <View style={styles.contentRow}>
                <View style={styles.leftInfo}>
                    <Text style={styles.currentVal}>{current}</Text>
                    <Text style={styles.targetVal}>/ {target} kcal</Text>
                    <Text style={styles.remainingText}>
                        {remaining > 0 ? `${remaining} remaining` : "Goal reached!"}
                    </Text>
                </View>

                <View style={styles.chartContainer}>
                    <SegmentedHalfCircleProgress30
                        progress={progress}
                        size={scale(120)}
                        strokeWidth={scale(12)}
                        segments={14}
                        gapAngle={3}
                        value={Math.round(progress * 100)}
                        label="%"
                    />
                </View>
            </View>

            {/* Macros */}
            <View style={styles.macrosContainer}>
                <MacroItem icon={Beef} label="Protein" value={protein} target={targetProtein} color="#8B5CF6" />
                <View style={styles.divider} />
                <MacroItem icon={Droplet} label="Fats" value={fat} target={targetFat} color="#F59E0B" />
                <View style={styles.divider} />
                <MacroItem icon={Wheat} label="Carbs" value={carbs} target={targetCarbs} color="#10B981" />
            </View>
        </View>
    );
};

const CaloriesBurnedView = ({ burned }: { burned: number }) => {
    return (
        <View style={styles.cardContent}>
            {/* Header */}
            <View style={styles.headerRow}>
                <Text style={styles.title}>Calories Burned</Text>
                <Flame size={scale(16)} color="#FF9800" fill="#FF9800" />
            </View>

            {/* Main Content */}
            <View style={[styles.contentRow, { marginTop: scale(20) }]}>
                <View style={styles.leftInfo}>
                    <Text style={styles.currentVal}>{burned}</Text>
                    <Text style={styles.targetVal}>kcal burned today</Text>

                    <Text style={[styles.remainingText, { backgroundColor: '#FFF3E0', color: '#FF9800' }]}>
                        Awesome work! 🔥
                    </Text>
                </View>

                {/* Optional: Add a visual element related to burning, or keep clean */}
                <View style={[styles.chartContainer, { opacity: 0.1 }]}>
                    <Flame size={scale(100)} color="#FF9800" />
                </View>
            </View>

            <View style={[styles.macrosContainer, { borderColor: 'transparent', backgroundColor: 'transparent' }]}>
                <Text style={{ color: Colors.gray, fontSize: scale(12) }}>
                    From Cardio, Weight Lifting, Manual Entry
                </Text>
            </View>
        </View>
    );
};


const MacroItem = ({ icon: Icon, label, value, target, color }: any) => {
    const remaining = Math.max(target - value, 0);
    const progress = Math.min(value / target, 1);

    return (
        <View style={styles.macroItem}>
            <View style={[styles.iconWrapper, { backgroundColor: `${color}10` }]}>
                <Icon size={scale(18)} color={color} strokeWidth={2.5} />
            </View>
            <Text style={styles.macroValue}>{remaining}g left</Text>
            <Text style={styles.macroLabel}>{label}</Text>
            <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${progress * 100}%`, backgroundColor: color }]} />
            </View>
            <Text style={styles.macroDetail}>{value} / {target}g</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: scale(16),
        borderRadius: scale(20),
        backgroundColor: Colors.surface,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
        overflow: 'hidden', // Ensure swipe content stays inside
    },
    scrollView: {
        width: '100%',
    },
    scrollContent: {
        // No padding here, padding is inside pages
    },
    cardPage: {
        width: CARD_WIDTH, // Explicit width for paging
        padding: scale(16),
        paddingBottom: scale(24), // Space for dots
    },
    cardContent: {
        flex: 1,
    },
    pagination: {
        position: 'absolute',
        bottom: scale(10),
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#E0E0E0',
        marginHorizontal: 4,
    },
    activeDot: {
        backgroundColor: Colors.primary,
        width: 16, // Elongated active dot
    },

    // ... Existing Styles ...
    headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: scale(8) },
    title: { fontSize: scale(14), fontWeight: "700", color: Colors.text },
    contentRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: scale(20) },
    leftInfo: { flex: 1 },
    currentVal: { fontSize: scale(24), fontWeight: "800", color: Colors.text, letterSpacing: -0.5 },
    targetVal: { fontSize: scale(13), fontWeight: "500", color: Colors.gray, marginBottom: scale(6) },
    remainingText: { fontSize: scale(11), fontWeight: "600", color: Colors.primary, backgroundColor: "rgba(0, 150, 136, 0.1)", alignSelf: "flex-start", paddingHorizontal: scale(8), paddingVertical: scale(4), borderRadius: 6, overflow: "hidden" },
    chartContainer: { alignItems: "center", justifyContent: "center", paddingRight: scale(8) },
    macrosContainer: { flexDirection: "row", justifyContent: "space-between", backgroundColor: "#F8FBF9", paddingHorizontal: 0, paddingVertical: scale(16), borderRadius: scale(16), borderWidth: 1, borderColor: "rgba(0,0,0,0.03)", alignItems: 'center' },
    macroItem: { flex: 1, alignItems: "center", paddingHorizontal: 2 },
    iconWrapper: { width: scale(36), height: scale(36), borderRadius: scale(18), alignItems: "center", justifyContent: "center", marginBottom: scale(10) },
    macroValue: { fontSize: scale(12), fontWeight: "600", color: Colors.text, marginBottom: scale(3), fontVariant: ['tabular-nums'] },
    macroLabel: { fontSize: scale(10), fontWeight: "500", color: Colors.gray, marginBottom: scale(6), textTransform: 'capitalize' },
    progressBarBg: { width: '70%', height: scale(3), backgroundColor: "rgba(0,0,0,0.05)", borderRadius: 2, overflow: 'hidden' },
    progressBarFill: { height: '100%', borderRadius: 2 },
    macroDetail: { marginTop: scale(5), fontSize: scale(9), color: Colors.gray, opacity: 0.8, fontVariant: ['tabular-nums'] },
    divider: { width: 1, height: '60%', backgroundColor: "rgba(0,0,0,0.08)", alignSelf: 'center' }
});
