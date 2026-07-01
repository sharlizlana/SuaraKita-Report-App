import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Image,
  Dimensions,
} from "react-native";
import { TextInput, Button } from "react-native-paper";
import { useRouter } from "expo-router";
import { masukPengguna, simpanToken } from "@/lib/api";
import { COLORS } from "@/constants/colors";

const { width } = Dimensions.get("window");

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Email dan password wajib diisi");
      return;
    }
    try {
      setLoading(true);
      const data = await masukPengguna({ email, password });
      await simpanToken(data.token);
      const payload = JSON.parse(atob(data.token.split(".")[1]));
      if (payload.role === "user") {
        router.replace("/(user)/home");
      } else {
        Alert.alert("Error", "Akses ditolak. Gunakan aplikasi web untuk admin.");
      }
    } catch (err: any) {
      Alert.alert("Login Gagal", err.message);
    } finally {
      setLoading(false);
    }
  };


  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* BG SECTION */}
        <View style={styles.bgSection}>

          {/* LOGO */}
          <View style={styles.logoRow}>
            <Image
              source={require("@/assets/images/logoSuaraKita.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          {/* TAGLINE */}
          <Text style={styles.tagline}>
            Mulai Perjalanan{"\n"}Anda Bersama{"\n"}Suara Kita!
          </Text>

          {/* ILUSTRASI */}
          <Image
            source={require("@/assets/images/bg-house.png")}
            style={styles.illustration}
            resizeMode="cover"
          />
        </View>

        {/* CARD PUTIH */}
        <View style={styles.card}>
          <Text style={styles.title}>Masuk</Text>
          <Text style={styles.subtitle}>
            Masuk ke akun Anda dan pantau setiap{"\n"}pengaduan yang telah disampaikan.
          </Text>

          <View style={styles.form}>
            {/* EMAIL */}
            <View>
              <Text style={styles.label}>E-mail</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                mode="outlined"
                keyboardType="email-address"
                autoCapitalize="none"
                outlineColor={COLORS.lightGray}
                activeOutlineColor={COLORS.secondary}
                outlineStyle={{ borderRadius: 14 }}
                style={styles.input}
              />
            </View>

            {/* PASSWORD */}
            <View>
              <Text style={styles.label}>Password</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                mode="outlined"
                secureTextEntry={!showPassword}
                outlineColor={COLORS.lightGray}
                activeOutlineColor={COLORS.secondary}
                outlineStyle={{ borderRadius: 14 }}
                style={styles.input}
                right={
                  <TextInput.Icon
                    icon={showPassword ? "eye-off" : "eye"}
                    onPress={() => setShowPassword(!showPassword)}
                    color={COLORS.gray}
                  />
                }
              />
            </View>

            {/* BUTTON */}
            <Button
              mode="contained"
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              style={styles.button}
              contentStyle={styles.buttonContent}
              buttonColor={COLORS.accent}
              labelStyle={styles.buttonLabel}
            >
              {loading ? "Memproses..." : "Masuk"}
            </Button>
          </View>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FEFBE7",
  },
  scroll: {
    flexGrow: 1,
  },

  // BG SECTION
  bgSection: {
    backgroundColor: "#FEFBE7",
    paddingTop: 50,
    paddingHorizontal: 24,
    paddingBottom: 0,
  },
  logoRow: {
    marginBottom: 20,
  },
  logo: {
    width: 130,
    height: 36,
  },

  illustration: {
    width: width,
    height: 300,
    marginLeft: -24,
    marginTop: -60,
  },
  tagline: {
    fontSize: 26,
    color: "#3F7D2B",
    lineHeight: 34,
    marginBottom: 20,
    fontFamily: "MomoTrustDisplay",
  },
  // CARD PUTIH
  card: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -95,
    paddingHorizontal: 24,
    paddingTop: 36,
    paddingBottom: 48,
    flex: 1,
    minHeight: 420,
  },
  title: {
    fontSize: 36,
    fontWeight: "800",
    color: COLORS.black,
    textAlign: "center",
    fontFamily: "Poppins_700Bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.gray,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 28,
  },
  form: {
    gap: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.black,
    marginBottom: 6,
    fontFamily: "Poppins_600SemiBold",
  },
  input: {
    backgroundColor: COLORS.white,
    height: 54,
  },
  button: {
    marginTop: 8,
    borderRadius: 14,
  },
  buttonContent: {
    height: 54,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.white,
    fontFamily: "Poppins_700Bold",
  },
});