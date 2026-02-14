import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Colors } from '@/constants/Colors';
import { useSignIn } from '@clerk/clerk-expo';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

/**
 * Renders a "Reset Password" screen with an email input and a control to send a reset link.
 *
 * Pressing the "Send Reset Link" button invokes the internal `onResetPress` handler, which currently logs the target email and is a placeholder for the actual reset flow.
 *
 * @returns A React element containing the reset password UI (email input and submit button).
 */
export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const { signIn } = useSignIn();

    const onResetPress = async () => {
        // Implement reset password logic here
        console.log('Reset password for:', email);
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Reset Password</Text>
            <Input
                label="Email"
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
            />
            <Button title="Send Reset Link" onPress={onResetPress} isLoading={loading} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 24,
        backgroundColor: Colors.background,
        justifyContent: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
});