import { Button } from "@/components/Button";
import { Colors } from "@/constants/Colors";
import { useClerk, useUser } from "@clerk/clerk-expo";
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
    const { user } = useUser();
    const { signOut } = useClerk();

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Profile</Text>
            </View>
            <View style={styles.content}>
                <Text style={styles.label}>Name</Text>
                <Text style={styles.value}>{user?.fullName || "Guest"}</Text>

                <Text style={styles.label}>Email</Text>
                <Text style={styles.value}>{user?.primaryEmailAddress?.emailAddress}</Text>

                <Button title="Sign Out" onPress={() => signOut()} style={{ marginTop: 40, backgroundColor: Colors.error }} />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        padding: 20,
        backgroundColor: Colors.surface,
        marginBottom: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
    },
    content: {
        padding: 20,
    },
    label: {
        fontSize: 14,
        color: Colors.gray,
        marginBottom: 5,
    },
    value: {
        fontSize: 18,
        color: Colors.text,
        marginBottom: 20,
        fontWeight: "500",
    }
});
