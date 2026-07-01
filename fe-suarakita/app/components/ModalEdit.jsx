"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function ModalEdit({ data, onChange, onConfirm, onCancel }) {
    const [showPass, setShowPass] = useState(false);

    return (
        <div style={{
            position: "fixed", inset: 0, zIndex: 9999,
            backgroundColor: "rgba(0,0,0,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center",
        }}>
            <div style={{
                backgroundColor: "white", borderRadius: "24px",
                padding: "32px 28px", width: "100%", maxWidth: "440px",
                margin: "0 16px", boxShadow: "0 8px 40px rgba(0,0,0,0.15)",
            }}>
                <h2 style={{ textAlign: "center", fontSize: "22px", fontWeight: "700", color: "#111", marginBottom: "24px" }}>
                    Edit Akun
                </h2>

                <label style={{ fontSize: "14px", fontWeight: "600", color: "#333", display: "block", marginBottom: "6px" }}>Nama</label>
                <input
                    type="text"
                    value={data.username ?? ""}
                    onChange={(e) => onChange({ ...data, username: e.target.value })}
                    style={{
                        width: "100%", height: "48px", borderRadius: "12px",
                        border: "1.5px solid #E0E0E0", padding: "0 14px",
                        fontSize: "14px", outline: "none", marginBottom: "16px",
                        boxSizing: "border-box",
                    }}
                />

                <label style={{ fontSize: "14px", fontWeight: "600", color: "#333", display: "block", marginBottom: "6px" }}>E-mail</label>
                <input
                    type="email"
                    value={data.email ?? ""}
                    onChange={(e) => onChange({ ...data, email: e.target.value })}
                    style={{
                        width: "100%", height: "48px", borderRadius: "12px",
                        border: "1.5px solid #E0E0E0", padding: "0 14px",
                        fontSize: "14px", outline: "none", marginBottom: "16px",
                        boxSizing: "border-box",
                    }}
                />

                <label style={{ fontSize: "14px", fontWeight: "600", color: "#333", display: "block", marginBottom: "6px" }}>
                    Kata Sandi <span style={{ fontWeight: "400", color: "#999" }}>(kosongkan jika tidak diubah)</span>
                </label>
                <div style={{ position: "relative", marginBottom: "16px" }}>
                    <input
                        type={showPass ? "text" : "password"}
                        placeholder="••••••••"
                        onChange={(e) => onChange({ ...data, password: e.target.value })}
                        style={{
                            width: "100%", height: "48px", borderRadius: "12px",
                            border: "1.5px solid #E0E0E0", padding: "0 44px 0 14px",
                            fontSize: "14px", outline: "none", boxSizing: "border-box",
                        }}
                    />
                    <button
                        type="button"
                        onClick={() => setShowPass(!showPass)}
                        style={{
                            position: "absolute", right: "14px", top: "50%", transform: "translateY(-50%)",
                            background: "none", border: "none", cursor: "pointer", color: "#999",
                        }}
                    >
                        {showPass ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                </div>

                <label style={{ fontSize: "14px", fontWeight: "600", color: "#333", display: "block", marginBottom: "6px" }}>Peran</label>
                <select
                    value={data.role ?? "user"}
                    onChange={(e) => onChange({ ...data, role: e.target.value })}
                    style={{
                        width: "100%", height: "48px", borderRadius: "12px",
                        border: "1.5px solid #E0E0E0", padding: "0 14px",
                        fontSize: "14px", outline: "none", marginBottom: "24px",
                        boxSizing: "border-box", backgroundColor: "white",
                    }}
                >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                    <option value="super admin">Super Admin</option>
                </select>

                <div style={{ display: "flex", gap: "12px" }}>
                    <button onClick={onCancel} style={{
                        flex: 1, height: "48px", borderRadius: "14px",
                        border: "1.5px solid #D9D9D9", backgroundColor: "white",
                        fontSize: "14px", fontWeight: "600", color: "#555", cursor: "pointer",
                    }}>
                        Batal
                    </button>
                    <button onClick={onConfirm} style={{
                        flex: 1, height: "48px", borderRadius: "14px",
                        border: "none", backgroundColor: "#4B8B3B",
                        fontSize: "14px", fontWeight: "600", color: "white", cursor: "pointer",
                    }}>
                        Simpan
                    </button>
                </div>
            </div>
        </div>
    );
}