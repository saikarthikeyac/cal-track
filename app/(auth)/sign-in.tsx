import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { SocialButton } from '@/components/SocialButton';
import { Colors } from '@/constants/Colors';
import { saveUserToFirestore } from '@/services/userService';
import { useWarmUpBrowser } from '@/utils/useWarmUpBrowser';
import { useOAuth, useSignIn } from '@clerk/clerk-expo';
import { Link, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

/**
 * Renders the sign-in screen with credential and Google OAuth authentication.
 *
 * Displays email and password inputs, a "Forgot Password?" link, a sign-in button, a Google social sign-in button, and a sign-up link. On successful credential sign-in or completed Google OAuth, activates the returned session, persists Google user details to Firestore when available, and navigates to the home route.
 *
 * @returns The rendered sign-in screen UI as a React element.
 */
export default function SignInScreen() {
    const { signIn, setActive, isLoaded } = useSignIn();
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    useWarmUpBrowser();

    const { startOAuthFlow: startGoogleOAuthFlow } = useOAuth({ strategy: 'oauth_google' });

    const onSignInPress = async () => {
        if (!isLoaded) return;
        setLoading(true);
        try {
            const completeSignIn = await signIn.create({
                identifier: email,
                password,
            });

            if (completeSignIn.status === 'complete') {
                await setActive({ session: completeSignIn.createdSessionId });
                router.replace('/');
            } else {
                console.error(JSON.stringify(completeSignIn, null, 2));
                Alert.alert('Sign In Failed', 'Please check your credentials and try again.');
            }
        } catch (err: any) {
            console.error(JSON.stringify(err, null, 2));
            Alert.alert('Error', err.errors?.[0]?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const onGoogleSignInPress = async () => {
        try {
            const { createdSessionId, signIn: oauthSignIn, signUp, setActive } = await startGoogleOAuthFlow({
                redirectUrl: `caltrack://oauth-redirect`,
            });

            if (createdSessionId) {
                await setActive!({ session: createdSessionId });

                // Save user to Firestore — works for both new and returning Google users
                // For new users, signUp has the data; for returning users, oauthSignIn has it
                const userId = signUp?.createdUserId || oauthSignIn?.identifier;
                const userEmail = signUp?.emailAddress || oauthSignIn?.identifier || '';
                const userFirstName = signUp?.firstName || null;
                const userLastName = signUp?.lastName || null;

                if (userId) {
                    await saveUserToFirestore({
                        uid: userId,
                        email: userEmail,
                        firstName: userFirstName,
                        lastName: userLastName,
                    });
                }

                router.replace('/');
            } else {
                // Use signIn or signUp for next steps such as MFA
            }
        } catch (err) {
            console.error('OAuth error', err);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    {/* Placeholder for Logo - Replace with Image component if available */}
                    {/* <Image source={require('@/assets/images/logo.png')} style={styles.logo} /> */}
                    <Text style={styles.title}>Welcome Back</Text>
                    <Text style={styles.subtitle}>Sign in to continue your healthy journey</Text>
                </View>

                <View style={styles.form}>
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
                        placeholder="Enter your password"
                        isPassword
                        value={password}
                        onChangeText={setPassword}
                        iconName="lock-closed-outline"
                    />

                    <View style={styles.forgotPasswordContainer}>
                        <Link href="/(auth)/forgot-password" asChild>
                            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                        </Link>
                    </View>

                    <Button title="Sign In" onPress={onSignInPress} isLoading={loading} />

                    <View style={styles.dividerContainer}>
                        <View style={styles.divider} />
                        <Text style={styles.dividerText}>Or continue with</Text>
                        <View style={styles.divider} />
                    </View>

                    <SocialButton strategy="google" onPress={onGoogleSignInPress} />

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Don't have an account? </Text>
                        <Link href="/(auth)/sign-up" asChild>
                            <Text style={styles.SignUpText}>Sign Up</Text>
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
        marginBottom: 40,
    },
    logo: {
        width: 80,
        height: 80,
        marginBottom: 20,
        // tintColor: Colors.primary, // Optional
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
    forgotPasswordContainer: {
        alignItems: 'flex-end',
        marginBottom: 20,
    },
    forgotPasswordText: {
        color: Colors.primary,
        fontWeight: '600',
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
    SignUpText: {
        color: Colors.primary,
        fontWeight: '600',
        fontSize: 16,
    },
});