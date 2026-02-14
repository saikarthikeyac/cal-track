import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { SocialButton } from '@/components/SocialButton';
import { Colors } from '@/constants/Colors';
import { saveUserToFirestore } from '@/services/userService';
import { useWarmUpBrowser } from '@/utils/useWarmUpBrowser';
import { useOAuth, useSignUp } from '@clerk/clerk-expo';
import { Link, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

/**
 * Renders the sign-up screen with email/password registration, email-code verification, and Google OAuth.
 *
 * Shows a form to collect first name, last name, email, and password, initiates email verification when needed,
 * handles verification code submission to complete sign-up and activate a session, and supports Google OAuth
 * sign-in/sign-up flow that also persists user records to Firestore.
 *
 * @returns A React element representing the sign-up user interface.
 */
export default function SignUpScreen() {
    const { isLoaded, signUp, setActive } = useSignUp();
    const router = useRouter();

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [pendingVerification, setPendingVerification] = useState(false);
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);

    useWarmUpBrowser();
    const { startOAuthFlow: startGoogleOAuthFlow } = useOAuth({ strategy: 'oauth_google' });

    const onSignUpPress = async () => {
        if (!isLoaded) return;
        setLoading(true);

        try {
            await signUp.create({
                emailAddress: email,
                password,
                firstName,
                lastName,
            });

            await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });

            setPendingVerification(true);
        } catch (err: any) {
            console.error(JSON.stringify(err, null, 2));
            Alert.alert('Error', err.errors?.[0]?.message || 'Sign up failed');
        } finally {
            setLoading(false);
        }
    };

    const onPressVerify = async () => {
        if (!isLoaded) return;
        setLoading(true);

        try {
            const completeSignUp = await signUp.attemptEmailAddressVerification({
                code,
            });

            if (completeSignUp.status === 'complete') {
                await setActive({ session: completeSignUp.createdSessionId });

                // Save user to Firestore
                if (completeSignUp.createdUserId) {
                    await saveUserToFirestore({
                        uid: completeSignUp.createdUserId,
                        email: email,
                        firstName: firstName,
                        lastName: lastName,
                    });
                }

                router.replace('/');
            } else {
                console.error(JSON.stringify(completeSignUp, null, 2));
                Alert.alert('Verification Failed', 'Invalid code.');
            }
        } catch (err: any) {
            console.error(JSON.stringify(err, null, 2));
            Alert.alert('Error', err.errors?.[0]?.message || 'Verification failed');
        } finally {
            setLoading(false);
        }
    };

    const onGoogleSignUpPress = async () => {
        try {
            const { createdSessionId, signUp: oauthSignUp, signIn: oauthSignIn, setActive: oauthSetActive } = await startGoogleOAuthFlow({
                redirectUrl: `caltrack://oauth-redirect`,
            });

            if (createdSessionId) {
                await oauthSetActive!({ session: createdSessionId });

                // Save user to Firestore — works for both new and returning Google users
                const userId = oauthSignUp?.createdUserId || oauthSignIn?.identifier;
                const userEmail = oauthSignUp?.emailAddress || oauthSignIn?.identifier || '';
                const userFirstName = oauthSignUp?.firstName || null;
                const userLastName = oauthSignUp?.lastName || null;

                if (userId) {
                    await saveUserToFirestore({
                        uid: userId,
                        email: userEmail,
                        firstName: userFirstName,
                        lastName: userLastName,
                    });
                }

                router.replace('/');
            }
        } catch (err) {
            console.error('OAuth error', err);
        }
    };

    if (pendingVerification) {
        return (
            <View style={styles.container}>
                <View style={styles.verificationContainer}>
                    <Text style={styles.title}>Verify your email</Text>
                    <Text style={styles.subtitle}>We sent a code to {email}</Text>
                    <Input
                        value={code}
                        placeholder="Enter verification code"
                        onChangeText={setCode}
                        keyboardType="numeric"
                        style={styles.codeInput}
                    />
                    <Button title="Verify Email" onPress={onPressVerify} isLoading={loading} />
                </View>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Start your healthy journey today</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.row}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                            <Input
                                label="First Name"
                                placeholder="First"
                                value={firstName}
                                onChangeText={setFirstName}
                            />
                        </View>
                        <View style={{ flex: 1, marginLeft: 8 }}>
                            <Input
                                label="Last Name"
                                placeholder="Last"
                                value={lastName}
                                onChangeText={setLastName}
                            />
                        </View>
                    </View>

                    <Input
                        label="Email"
                        placeholder="Enter your email"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={setEmail}
                        iconName="mail-outline"
                    />
                    <Input
                        label="Password"
                        placeholder="Create a password"
                        isPassword
                        value={password}
                        onChangeText={setPassword}
                        iconName="lock-closed-outline"
                    />

                    <Button title="Sign Up" onPress={onSignUpPress} isLoading={loading} />

                    <View style={styles.dividerContainer}>
                        <View style={styles.divider} />
                        <Text style={styles.dividerText}>Or register with</Text>
                        <View style={styles.divider} />
                    </View>

                    <SocialButton strategy="google" onPress={onGoogleSignUpPress} />

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Already have an account? </Text>
                        <Link href="/(auth)/sign-in" asChild>
                            <Text style={styles.linkText}>Sign In</Text>
                        </Link>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    header: {
        alignItems: 'center',
        marginBottom: 30,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: Colors.textSecondary,
        textAlign: 'center',
    },
    form: {
        marginBottom: 20,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 24,
    },
    divider: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.border,
    },
    dividerText: {
        marginHorizontal: 10,
        color: Colors.textSecondary,
        fontSize: 14,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 24,
    },
    footerText: {
        color: Colors.textSecondary,
        fontSize: 16,
    },
    linkText: {
        color: Colors.primary,
        fontWeight: '600',
        fontSize: 16,
    },
    verificationContainer: {
        padding: 24,
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1,
    },
    codeInput: {
        marginVertical: 20,
        width: '100%',
    }
});