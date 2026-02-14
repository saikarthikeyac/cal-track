import { Button } from "@/components/Button";
import { Colors } from "@/constants/Colors";
import { useClerk, useUser } from "@clerk/clerk-expo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StyleSheet, Text, View } from "react-native";

export default function Index() {
  const { user } = useUser();
  const { signOut } = useClerk();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome, {user?.firstName}!</Text>
      <Text style={styles.subtitle}>You are signed in.</Text>
      <Button title="Sign Out" onPress={() => signOut()} style={styles.button} />
      <Button
        title="Clear Onboarding (Debug)"
        onPress={async () => {
          await AsyncStorage.removeItem("onboarding_complete");
          alert("Onboarding status cleared! Restart app.");
        }}
        style={{ marginTop: 20, backgroundColor: 'red' }}
      />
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

