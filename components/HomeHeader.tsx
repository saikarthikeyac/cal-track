import { Colors } from "@/constants/Colors";
import { useUser } from "@clerk/clerk-expo";
import { Bell } from "lucide-react-native";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export const HomeHeader = () => {
    const { user } = useUser();

    return (
        <View style={styles.container}>
            <View style={styles.leftSection}>
                <Image
                    source={{ uri: user?.imageUrl }}
                    style={styles.avatar}
                />
                <View style={styles.textContainer}>
                    <Text style={styles.welcomeText}>Welcome,</Text>
                    <Text style={styles.nameText}>{user?.firstName || "User"}</Text>
                </View>
            </View>

            <TouchableOpacity style={styles.notificationButton}>
                <Bell size={24} color={Colors.text} />
                {/* Optional Badge */}
                <View style={styles.badge} />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: Colors.background,
    },
    leftSection: {
        flexDirection: "row",
        alignItems: "center",
    },
    avatar: {
        width: 45,
        height: 45,
        borderRadius: 22.5,
        borderWidth: 2,
        borderColor: Colors.primary,
    },
    textContainer: {
        marginLeft: 12,
    },
    welcomeText: {
        fontSize: 14,
        color: Colors.gray,
    },
    nameText: {
        fontSize: 18,
        fontWeight: "bold",
        color: Colors.text,
    },
    notificationButton: {
        padding: 8,
        backgroundColor: Colors.surface,
        borderRadius: 12,
        position: 'relative',
    },
    badge: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.error,
        borderWidth: 1.5,
        borderColor: Colors.surface,
    }
});
