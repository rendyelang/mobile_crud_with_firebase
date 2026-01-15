import { auth } from "@/config/firebase";
import { useRouter } from "expo-router";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";

// Theme Colors
const COLORS = {
  primary: '#FF6B6B',    // Warm Coral
  secondary: '#FFD93D',  // Sunny Yellow
  background: '#FAFAFA', // Off-white
  surface: '#FFFFFF',    // White
  textMain: '#2D3436',   // Soft Black
  textSub: '#636E72',    // Gray
};

export default function RegisterScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [confirmPassword, setConfirmPassword] = useState<string>("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            router.replace("/");
        }
    }, [user]);

    const handleRegister = async () => {
        if (!email || !password || !confirmPassword) {
            Alert.alert("Error", "Please fill in all fields");
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert("Error", "Passwords do not match");
            return;
        }
        if (password.length < 6) {
            Alert.alert("Error", "Password must be at least 6 characters");
            return;
        }
        setLoading(true);
        try {
            await createUserWithEmailAndPassword(auth, email, password);
            // Navigation handled by useEffect
        } catch (error: any) {
            Alert.alert("Register Error", error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardView}
            >
                <View style={styles.content}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Join the Club</Text>
                        <Text style={styles.subtitle}>Start tracking your tasty journey</Text>
                    </View>

                    <View style={styles.form}>
                        <TextInput
                            style={styles.input}
                            placeholder="Email"
                            placeholderTextColor="#A0A0A0"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Password"
                            placeholderTextColor="#A0A0A0"
                            value={password}
                            secureTextEntry
                            onChangeText={setPassword}
                            autoCapitalize="none"
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Confirm Password"
                            placeholderTextColor="#A0A0A0"
                            value={confirmPassword}
                            secureTextEntry
                            onChangeText={setConfirmPassword}
                            autoCapitalize="none"
                        />

                        <TouchableOpacity
                            style={[styles.button, styles.primaryButton, loading && { opacity: 0.7 }]}
                            onPress={handleRegister}
                            disabled={loading}
                        >
                            <Text style={styles.buttonText}>{loading ? "Creating..." : "Sign Up"}</Text>
                        </TouchableOpacity>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Already a member?</Text>
                            <TouchableOpacity onPress={() => router.back()}>
                                <Text style={styles.linkText}>Log In</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    keyboardView: {
        flex: 1,
        justifyContent: "center",
    },
    content: {
        padding: 32,
    },
    header: {
        alignItems: 'center',
        marginBottom: 48,
    },
    title: {
        fontSize: 32,
        fontWeight: "800",
        color: COLORS.textMain,
        marginBottom: 8,
        letterSpacing: -1,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textSub,
        fontWeight: "500",
    },
    form: {
        width: '100%',
    },
    input: {
        backgroundColor: COLORS.surface,
        borderRadius: 16,
        padding: 18,
        marginBottom: 16,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        color: COLORS.textMain,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 4,
    },
    button: {
        borderRadius: 16,
        padding: 18,
        alignItems: "center",
        marginTop: 8,
        marginBottom: 32,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    primaryButton: {
        backgroundColor: COLORS.primary,
    },
    buttonText: {
        color: "#FFF",
        fontSize: 18,
        fontWeight: "700",
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    footerText: {
        fontSize: 15,
        color: COLORS.textSub,
    },
    linkText: {
        fontSize: 15,
        fontWeight: '700',
        color: COLORS.primary,
    },
});

