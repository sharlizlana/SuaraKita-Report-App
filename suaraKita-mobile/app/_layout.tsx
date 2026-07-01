import { useEffect } from "react";
import { Stack, useRouter } from "expo-router";
import { PaperProvider } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const router = useRouter();

    const [fontsLoaded] = useFonts({
        
        MomoTrustDisplay: require("../assets/fonts/MomoTrustDisplay-Regular.ttf"),
        Poppins_400Regular: require("../assets/fonts/Poppins-Regular.ttf"),
        Poppins_600SemiBold: require("../assets/fonts/Poppins-SemiBold.ttf"),
        Poppins_700Bold: require("../assets/fonts/Poppins-Bold.ttf"),
    });

    useEffect(() => {
    if (!fontsLoaded) return;
    console.log("Fonts loaded:", fontsLoaded);
    console.log("Available fonts:", Object.keys({
        MomoTrustDisplay: true,
        Poppins_400Regular: true,
        Poppins_600SemiBold: true,
        Poppins_700Bold: true,
    }));
    SplashScreen.hideAsync();

        const cekToken = async () => {
            try {
                const token = await AsyncStorage.getItem("token");
                if (!token) {
                    router.replace("/(auth)/login");
                    return;
                }
                const payload = JSON.parse(atob(token.split(".")[1]));
                if (payload.role === "user") {
                    router.replace("/(user)/home");
                } else {
                    router.replace("/(auth)/login");
                }
            } catch (_) {
                router.replace("/(auth)/login");
            }
        };

        cekToken();
    }, [fontsLoaded]);

    if (!fontsLoaded) return null;

    return (
        <PaperProvider>
            <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(user)" />
                <Stack.Screen name="laporan/[id]" />
            </Stack>
        </PaperProvider>
    );
}