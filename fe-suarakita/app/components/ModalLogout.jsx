"use client";

import { useRouter } from "next/navigation";
import { keluarPengguna } from "@/lib/api";

export default function ModalLogout({ onCancel }) {
    const router = useRouter();

    const handleLogout = () => {
        keluarPengguna();
        router.push("/login");
    };

    return (
        <div style={{
            position: "fixed", inset: 0, zIndex: 9999,
            backgroundColor: "rgba(0,0,0,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: "0 16px",
        }}>
            <div style={{
                backgroundColor: "white", borderRadius: "24px",
                padding: "32px 28px", width: "100%", maxWidth: "400px",
                boxShadow: "0 8px 40px rgba(0,0,0,0.15)",
            }}>
                {/* ICON */}
                <div style={{
                    width: "64px", height: "64px", borderRadius: "50%",
                    backgroundColor: "#FFF0F0", display: "flex",
                    alignItems: "center", justifyContent: "center", margin: "0 auto 20px",
                }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="#FF3B30" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
                    </svg>
                </div>

                {/* TITLE */}
                <h2 style={{ textAlign: "center", fontSize: "20px", fontWeight: "700", color: "#111", marginBottom: "8px" }}>
                    Keluar Akun
                </h2>
                <p style={{ textAlign: "center", fontSize: "14px", color: "#707070", marginBottom: "20px" }}>
                    Apakah kamu yakin ingin keluar dari akun ini?
                </p>

                {/* INFO BOX */}
                <div style={{
                    backgroundColor: "#FFF5F5", border: "1px solid #FFCDD2",
                    borderRadius: "16px", padding: "12px 16px",
                    display: "flex", alignItems: "flex-start", gap: "10px", marginBottom: "24px",
                }}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#FF3B30" strokeWidth={2} style={{ flexShrink: 0, marginTop: "2px" }}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                    </svg>
                    <p style={{ fontSize: "12px", color: "#C62828", lineHeight: "1.6", margin: 0 }}>
                        Kamu perlu <strong>login kembali</strong> untuk mengakses aplikasi setelah keluar.
                    </p>
                </div>

                {/* BUTTONS */}
                <div style={{ display: "flex", gap: "12px" }}>
                    <button onClick={onCancel} style={{
                        flex: 1, height: "48px", borderRadius: "14px",
                        border: "1.5px solid #D9D9D9", backgroundColor: "white",
                        fontSize: "14px", fontWeight: "600", color: "#555", cursor: "pointer",
                    }}>
                        Batal
                    </button>
                    <button onClick={handleLogout} style={{
                        flex: 1, height: "48px", borderRadius: "14px",
                        border: "none", backgroundColor: "#FF3B30",
                        fontSize: "14px", fontWeight: "600", color: "white", cursor: "pointer",
                    }}>
                        Ya, Keluar
                    </button>
                </div>
            </div>
        </div>
    );
}