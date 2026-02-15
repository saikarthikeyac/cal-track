import { Colors } from "@/constants/Colors";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface WeekCalendarProps {
    onDateSelect: (date: Date) => void;
    selectedDate: Date;
}

export const WeekCalendar = ({ onDateSelect, selectedDate }: WeekCalendarProps) => {
    // Helper to get normalized Monday 00:00:00 of the week for any date
    const getMondayOfWeek = (d: Date) => {
        const date = new Date(d);
        const day = date.getDay(); // 0-6 (Sun-Sat)
        const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
        date.setDate(diff);
        date.setHours(0, 0, 0, 0); // Normalize time
        date.setMinutes(0);
        date.setSeconds(0);
        date.setMilliseconds(0);
        return date;
    };

    const [currentWeekStart, setCurrentWeekStart] = useState(() => getMondayOfWeek(new Date()));
    const [weekDates, setWeekDates] = useState<Date[]>([]);
    const [maxWeekStart] = useState(() => getMondayOfWeek(new Date()));

    useEffect(() => {
        // Generate the 7 days based on currentWeekStart (which is already a Monday at 00:00)
        const days = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(currentWeekStart);
            d.setDate(currentWeekStart.getDate() + i);
            days.push(d);
        }
        setWeekDates(days);
    }, [currentWeekStart]);

    const changeWeek = (direction: -1 | 1) => {
        const newStart = new Date(currentWeekStart);
        newStart.setDate(newStart.getDate() + (direction * 7));

        // Strict check: if newStart is AFTER maxWeekStart, block.
        // Since both are 00:00:00, this works correctly.
        if (direction === 1 && newStart.getTime() > maxWeekStart.getTime()) {
            return;
        }

        setCurrentWeekStart(newStart);
    };

    const isSameDay = (d1: Date, d2: Date) => {
        return (
            d1.getDate() === d2.getDate() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getFullYear() === d2.getFullYear()
        );
    };

    const isToday = (date: Date) => isSameDay(date, new Date());

    // Navigation state
    const canGoNext = currentWeekStart.getTime() < maxWeekStart.getTime();

    // Header date range text
    const getWeekRangeText = () => {
        if (weekDates.length === 0) return "";
        const first = weekDates[0];
        const last = weekDates[6];
        if (first.getMonth() === last.getMonth()) {
            return `${first.toLocaleString('default', { month: 'long' })} ${first.getFullYear()}`;
        }
        return `${first.toLocaleString('default', { month: 'short' })} - ${last.toLocaleString('default', { month: 'short' })} ${last.getFullYear()}`;
    };

    return (
        <View style={styles.container}>
            {/* Header: Month Year + Navigation */}
            <View style={styles.header}>
                <Text style={styles.monthText}>
                    {getWeekRangeText()}
                </Text>
                <View style={styles.navRow}>
                    <TouchableOpacity onPress={() => changeWeek(-1)} style={styles.navBtn}>
                        <ChevronLeft size={22} color={Colors.text} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => changeWeek(1)}
                        style={[styles.navBtn, !canGoNext && styles.disabledNavBtn]}
                        disabled={!canGoNext}
                    >
                        <ChevronRight
                            size={22}
                            color={canGoNext ? Colors.text : Colors.gray}
                        />
                    </TouchableOpacity>
                </View>
            </View>

            {/* 7 Days Row */}
            <View style={styles.daysRow}>
                {weekDates.map((date, index) => {
                    const isSelected = isSameDay(date, selectedDate);
                    const isCurrentDay = isToday(date);

                    // Day Naming Logic: Sunday becomes "Su", others stay first char
                    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }); // "Sun", "Mon", etc.
                    const displayDay = dayName === 'Sun' ? 'Su' : dayName.charAt(0);

                    return (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.dayBtn,
                                isSelected && styles.selectedDayBtn
                            ]}
                            onPress={() => onDateSelect(date)}
                            activeOpacity={0.7}
                        >
                            <Text style={[
                                styles.dayName,
                                isSelected && styles.selectedDayText,
                                isCurrentDay && !isSelected && styles.todayText
                            ]}>
                                {displayDay}
                            </Text>
                            <Text style={[
                                styles.dayNum,
                                isSelected && styles.selectedDayText,
                                isCurrentDay && !isSelected && styles.todayText
                            ]}>
                                {date.getDate()}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingVertical: 15,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    monthText: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.text,
    },
    navRow: {
        flexDirection: 'row',
        gap: 12,
    },
    navBtn: {
        padding: 4,
    },
    disabledNavBtn: {
        opacity: 0.3,
    },
    daysRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        // Ensure buttons don't clip if screen is narrow
        flexWrap: 'nowrap',
    },
    dayBtn: {
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 60,
        borderRadius: 20, // Rounded pill shape
        borderWidth: 1.5,
        borderColor: 'transparent',
    },
    selectedDayBtn: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5,
    },
    dayName: {
        fontSize: 12,
        color: Colors.gray,
        marginBottom: 4,
        fontWeight: '500',
        textTransform: 'uppercase',
    },
    dayNum: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.text,
    },
    selectedDayText: {
        color: '#FFFFFF',
    },
    todayText: {
        color: Colors.primary,
        fontWeight: '700',
    }
});
