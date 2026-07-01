export const COLORS = {
    // Primary
    primary: "#2D6A4F",
    secondary: "#4B8B3B",
    primaryLight: "#D8EDC9",

    // Accent
    accent: "#FFA02E",
    accentLight: "#FFF0D8",

    // Status
    menunggu: "#1E88E5",
    menungguBg: "#D8ECFF",
    dikerjakan: "#FF9800",
    dikerjakanBg: "#FFF8E1",
    selesai: "#4CAF50",
    selesaiBg: "#E8F5E9",
    ditolak: "#F44336",
    ditolakBg: "#FFEBEE",

    // Kategori
    infrastruktur: "#E8722A",
    infrastrukturBg: "#FFE3BA",
    lingkungan: "#4B8B3B",
    lingkunganBg: "#D8EDC9",
    sosial: "#1E88E5",
    sosialBg: "#D6EBFF",
    keamanan: "#FF5A52",
    keamananBg: "#FFD8D8",
    utilitas: "#E5B800",
    utilitasBg: "#FFF0B3",
    lainnya: "#9B51E0",
    lainnyaBg: "#EAD8FF",

    // Neutral
    black: "#1E1E1E",
    white: "#FFFFFF",
    background: "#F5F5F5",
    gray: "#707070",
    lightGray: "#D9D9D9",
    extraLightGray: "#F3F3F3",

    // Text
    textPrimary: "#1E1E1E",
    textSecondary: "#707070",
    textMuted: "#AAAAAA",

    // Error
    error: "#FF3B30",
    errorBg: "#FFEBEE",

    // Success
    success: "#4CAF50",
    successBg: "#E8F5E9",
} as const;

export type ColorKey = keyof typeof COLORS;