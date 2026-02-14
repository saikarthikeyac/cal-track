import { tokenCache } from "@/utils/cache";
import { ClerkLoaded, ClerkProvider, useAuth } from "@clerk/clerk-expo";
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

if (!publishableKey) {
  throw new Error(
    "Missing Publishable Key. Please set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in your .env",
  );
}

/**
 * Redirects users based on authentication state and renders the app navigation stack without headers.
 *
 * When Clerk has finished loading, signed-in users on auth routes are redirected to "/", and
 * signed-out users on non-auth routes are redirected to "/(auth)/sign-in".
 *
 * @returns The root navigation Stack element with headers hidden.
 */
function InitialLayout() {
  const { isLoaded, isSignedIn } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!isLoaded) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (isSignedIn && inAuthGroup) {
      router.replace("/");
    } else if (!isSignedIn && !inAuthGroup) {
      router.replace("/(auth)/sign-in");
    }
  }, [isLoaded, isSignedIn]);

  return <Stack screenOptions={{ headerShown: false }} />;
}

/**
 * Provides Clerk authentication context and renders the app's initial layout.
 *
 * Renders a ClerkProvider (with token cache and publishable key) and ensures Clerk is ready
 * before mounting the InitialLayout.
 *
 * @returns The root layout element wrapped with Clerk authentication providers.
 */
export default function RootLayout() {
  return (
    <ClerkProvider tokenCache={tokenCache} publishableKey={publishableKey}>
      <ClerkLoaded>
        <InitialLayout />
      </ClerkLoaded>
    </ClerkProvider>
  );
}