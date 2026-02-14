import { Button } from "@/components/Button";
import { Colors } from "@/constants/Colors";
import { useClerk, useUser } from "@clerk/clerk-expo";
import { StyleSheet, Text, View } from "react-native";

/**
 * Shows a welcome screen with the current user's first name and a Sign Out button.
 *
 * Displays "Welcome, {firstName}!" when the user's first name is available and a subtitle indicating the user is signed in. Pressing the Sign Out button invokes Clerk's signOut action.
 *
 * @returns The rendered welcome screen view.
 */
export default function Index() {
  const { user } = useUser();
  const { signOut } = useClerk();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome, {user?.firstName}!</Text>
      <Text style={styles.subtitle}>You are signed in.</Text>
      <Button title="Sign Out" onPress={() => signOut()} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
    color: Colors.text,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  button: {
    width: '100%',
  }
});
