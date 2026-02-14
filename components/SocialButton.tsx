import { Colors } from '@/constants/Colors';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, TouchableOpacityProps, View } from 'react-native';

interface SocialButtonProps extends TouchableOpacityProps {
    strategy: 'google' | 'apple' | 'facebook';
    onPress: () => void;
}

export const SocialButton = ({ strategy, onPress, style, ...props }: SocialButtonProps) => {
    const getIconName = () => {
        switch (strategy) {
            case 'google': return 'logo-google';
            case 'apple': return 'logo-apple';
            case 'facebook': return 'logo-facebook';
            default: return 'logo-google';
        }
    };

    const getTitle = () => {
        switch (strategy) {
            case 'google': return 'Continue with Google';
            case 'apple': return 'Continue with Apple';
            case 'facebook': return 'Continue with Facebook';
            default: return '';
        }
    };

    const getColor = () => {
        switch (strategy) {
            case 'google': return Colors.google;
            case 'apple': return Colors.apple;
            case 'facebook': return Colors.facebook;
            default: return Colors.primary;
        }
    };

    return (
        <TouchableOpacity
            style={[styles.container, style]}
            onPress={onPress}
            activeOpacity={0.8}
            {...props}
        >
            <View style={styles.iconContainer}>
                <Ionicons name={getIconName()} size={24} color={Colors.text} />
            </View>
            <Text style={styles.text}>{getTitle()}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        height: 52,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        marginBottom: 12,
        position: 'relative',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    iconContainer: {
        position: 'absolute',
        left: 16,
    },
    text: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },
});
