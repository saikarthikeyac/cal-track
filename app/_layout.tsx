import { tokenCache } from "@/utils/cache";
import { ClerkLoaded, ClerkProvider, useAuth } from "@clerk/clerk-expo";
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect, useState } from "react";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

if (!publishableKey) {
  throw new Error(
    "Missing Publishable Key. Please set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in your .env",
  );
}

import { checkUserOnboardingStatus } from "@/services/userService";
import AsyncStorage from "@react-native-async-storage/async-storage";

function InitialLayout() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [isCheckComplete, setIsCheckComplete] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;

    const checkOnboardingString = async () => {
      let isOnboarded = false;

      if (isSignedIn && userId) {
        console.log("Checking onboarding status for:", userId);
        // 1. Check local storage first (fastest)
        const localStatus = await AsyncStorage.getItem("onboarding_complete");
        console.log("Local onboarding status:", localStatus);

        if (localStatus === "true") {
          isOnboarded = true;
        } else {
          // 2. Check Firestore (source of truth)
          console.log("Checking Firestore for onboarding status...");
          isOnboarded = await checkUserOnboardingStatus(userId);
          console.log("Firestore onboarding status:", isOnboarded);
          if (isOnboarded) {
            await AsyncStorage.setItem("onboarding_complete", "true");
          }
        }
      }

      const inAuthGroup = segments[0] === "(auth)";
      const inOnboardingGroup = segments[0] === "onboarding";

      console.log("Navigation State -> SignedIn:", isSignedIn, "Onboarded:", isOnboarded, "Segment:", segments[0]);

      if (isSignedIn) {
        if (!isOnboarded) {
          // Redirect to onboarding if not done
          // Prevent loop if already there
          if (!inOnboardingGroup) {
            console.log("Redirecting to /onboarding");
            router.replace("/onboarding");
          }
        } else {
          // User is signed in and onboarded
          if (inAuthGroup || inOnboardingGroup) {
            console.log("Redirecting to /(tabs)");
            router.replace("/(tabs)");
          }
        }
      } else if (!isSignedIn) {
        // Not signed in
        if (!inAuthGroup) {
          console.log("Redirecting to /sign-in");
          router.replace("/(auth)/sign-in");
        }
      }
      setIsCheckComplete(true);
    };

    checkOnboardingString();
  }, [isLoaded, isSignedIn, userId, segments]);

  if (!isLoaded) {
    return <Stack screenOptions={{ headerShown: false }} />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <ClerkProvider tokenCache={tokenCache} publishableKey={publishableKey}>
      <ClerkLoaded>
        <InitialLayout />
      </ClerkLoaded>
    </ClerkProvider>
  );
}
