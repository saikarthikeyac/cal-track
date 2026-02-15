import { Colors } from "@/constants/Colors";
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AnalyticsScreen() {
    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Analytics</Text>
            <Text style={styles.subtitle}>Coming Soon</Text>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
    },
    subtitle: {
        fontSize: 16,
        color: Colors.gray,
        marginTop: 10,
    }
});
