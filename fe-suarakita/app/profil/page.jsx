"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import UserSidebar from "@/app/components/UserSideBar";
import AdminSidebar from "@/app/components/AdminSideBar";
import ModalLogout from "@/app/components/ModalLogout";
import { ambilProfil, perbaruiProfil } from "@/lib/api";
import { Eye, EyeOff } from "lucide-react";

export default function ProfilPage() {
    const router = useRouter();
    const [role, setRole] = useState("");  // ← tambah ini
    const [user, setUser] = useState({ username: "", email: "", foto: "" });
    const [loading, setLoading] = useState(true);
    const [modalLogout, setModalLogout] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [form, setForm] = useState({ username: "", email: "", password: "" });
    const [showPass, setShowPass] = useState(false);
    const [saving, setSaving] = useState(false);
    const [notif, setNotif] = useState(null);
    const [fotoFile, setFotoFile] = useState(null);
    const [fotoPreview, setFotoPreview] = useState("");

    useEffect(() => {
        // ambil role dari token
        const token = localStorage.getItem("token");
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split(".")[1]));
                setRole(payload.role);
            } catch (_) { }
        }

        ambilProfil()
            .then((res) => {
                const data = res.data ?? res;
                setUser(data);
                setForm({ username: data.username ?? "", email: data.email ?? "", password: "" });
                if (data.foto_profile) {
                    setFotoPreview(
                        data.foto_profile.startsWith("http")
                            ? data.foto_profile
                            : `http://localhost:5000/uploads/${data.foto_profile}`
                    );
                }
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const showNotif = (pesan, tipe = "sukses") => {
        setNotif({ pesan, tipe });
        setTimeout(() => setNotif(null), 3000);
    };

    const handleGantiFoto = (e) => {
        const f = e.target.files[0];
        if (!f) return;
        setFotoFile(f);
        setFotoPreview(URL.createObjectURL(f));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await perbaruiProfil({
                username: form.username,
                email: form.email,
                ...(form.password ? { password: form.password } : {}),
                ...(fotoFile ? { foto: fotoFile } : {}),
            });
            setUser(prev => ({ ...prev, username: form.username, email: form.email }));
            showNotif("Profil berhasil diperbarui!");
            setEditMode(false);
            setFotoFile(null);
        } catch (e) {
            showNotif(e.message, "error");
        } finally {
            setSaving(false);
        }
    };

    const MENU_ITEMS = [
        { title: "Preferensi Notifikasi", desc: "Kelola keamanan dan preferensi akun Anda.", icon: "/images/notification-icon.png" },
        { title: "Keamanan Akun", desc: "Kelola verifikasi dua langkah dan sesi aktif.", icon: "/images/safety-icon.png" },
        { title: "Pusat Bantuan", desc: "Dapatkan bantuan dan jawaban atas pertanyaan seputar aplikasi.", icon: "/images/question-icon.png" },
        { title: "Tentang Aplikasi", desc: "Informasi tentang aplikasi Suara Kita", icon: "/images/information-icon.png" },
    ];

    return (
        <main className="flex min-h-screen bg-[#F5F5F5]">
            {role === "admin" || role === "super admin" ? <AdminSidebar /> : <UserSidebar />}

            {modalLogout && <ModalLogout onCancel={() => setModalLogout(false)} />}

            {/* NOTIF */}
            {notif && (
                <div style={{
                    position: "fixed", top: "24px", right: "24px", zIndex: 9999,
                    display: "flex", alignItems: "center", gap: "10px",
                    padding: "14px 20px", borderRadius: "14px",
                    backgroundColor: notif.tipe === "sukses" ? "#4CAF50" : "#FF3B30",
                    color: "white", fontWeight: "600", fontSize: "14px",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
                    transition: "all 0.3s ease",
                }}>
                    <span>{notif.tipe === "sukses" ? "✓" : "✕"}</span>
                    {notif.pesan}
                </div>
            )}

            <section className="flex-1 lg:ml-[260px] p-4 md:p-6">

                {/* TITLE */}
                <h1 className="text-[32px] md:text-[46px] font-bold text-black">Profil</h1>
                <p className="mt-1 text-[#707070] text-sm md:text-base">Kelola informasi pribadi dan pengaturan akun Anda.</p>

                {/* CONTENT */}
                <div className="mt-6 grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-5">

                    {/* LEFT CARD */}
                    <div className="bg-[#FBFBFB] border border-[#D9D9D9] rounded-[28px] p-5 md:p-7 shadow-sm">

                        {/* HEADER */}
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-[14px] bg-[#D7EDC8] flex items-center justify-center">
                                <img src="/images/user-icon.png" alt="" className="w-6 h-6 object-contain"
                                    onError={(e) => e.target.style.display = "none"} />
                            </div>
                            <h2 className="text-[24px] font-bold text-black">Informasi Akun</h2>
                        </div>

                        <div className="mt-5 border-t border-[#E5E5E5]" />

                        {/* PROFILE PHOTO */}
                        {/* PROFILE PHOTO */}
                        <div className="mt-7 flex flex-col items-center">
                            <div className="relative">
                                {fotoPreview ? (
                                    <img src={fotoPreview} alt={user.username}
                                        className="w-[120px] h-[120px] rounded-full object-cover border-4 border-white shadow-md" />
                                ) : (
                                    <div className="w-[120px] h-[120px] rounded-full bg-[#E8F5E9] border-4 border-white shadow-md flex items-center justify-center">
                                        <span className="text-3xl font-bold text-[#4B8B3B]">
                                            {user.username?.[0]?.toUpperCase() ?? "?"}
                                        </span>
                                    </div>
                                )}

                                {/* CAMERA */}
                                <label className={`absolute bottom-0 right-0 w-10 h-10 rounded-full bg-white shadow-md border border-[#E5E5E5] flex items-center justify-center transition-all duration-200
            ${editMode ? "hover:bg-[#F5F5F5] hover:scale-110 active:scale-95 cursor-pointer" : "opacity-50 cursor-not-allowed"}`}>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        disabled={!editMode}
                                        onChange={handleGantiFoto}
                                    />
                                    <img src="/images/cameraIcon.png" alt="" className="w-5 h-5 object-contain"
                                        onError={(e) => e.target.style.display = "none"} />
                                </label>
                            </div>

                            {loading ? (
                                <div className="mt-4 h-6 w-32 bg-gray-100 rounded animate-pulse" />
                            ) : (
                                <h3 className="mt-4 text-[20px] md:text-[24px] font-bold text-black">{user.username}</h3>
                            )}
                        </div>

                        {/* INFO / EDIT FORM */}
                        <div className="mt-7 space-y-6">
                            {editMode ? (
                                <>
                                    {/* USERNAME */}
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-[14px] bg-[#D7EDC8] flex items-center justify-center shrink-0">
                                            <img src="/images/user-icon.png" alt="" className="w-5 h-5 object-contain" onError={(e) => e.target.style.display = "none"} />
                                        </div>
                                        <div className="flex-1 border-b border-[#E5E5E5] pb-5">
                                            <p className="text-sm font-bold text-black mb-1">Nama</p>
                                            <input type="text" value={form.username}
                                                onChange={(e) => setForm({ ...form, username: e.target.value })}
                                                className="w-full h-[44px] rounded-[12px] border border-[#D9D9D9] bg-white px-3 text-sm outline-none focus:border-[#4B8B3B] transition-all" />
                                        </div>
                                    </div>

                                    {/* EMAIL */}
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-[14px] bg-[#D7EDC8] flex items-center justify-center shrink-0">
                                            <img src="/images/email-icon.png" alt="" className="w-5 h-5 object-contain" onError={(e) => e.target.style.display = "none"} />
                                        </div>
                                        <div className="flex-1 border-b border-[#E5E5E5] pb-5">
                                            <p className="text-sm font-bold text-black mb-1">Email</p>
                                            <input type="email" value={form.email}
                                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                                className="w-full h-[44px] rounded-[12px] border border-[#D9D9D9] bg-white px-3 text-sm outline-none focus:border-[#4B8B3B] transition-all" />
                                        </div>
                                    </div>

                                    {/* PASSWORD */}
                                    <div className="flex items-start gap-4">
                                        <div className="w-12 h-12 rounded-[14px] bg-[#D7EDC8] flex items-center justify-center shrink-0">
                                            <img src="/images/password-icon.png" alt="" className="w-5 h-5 object-contain" onError={(e) => e.target.style.display = "none"} />
                                        </div>
                                        <div className="flex-1 border-b border-[#E5E5E5] pb-5">
                                            <p className="text-sm font-bold text-black mb-1">Password <span className="text-[#AAAAAA] font-normal">(kosongkan jika tidak diubah)</span></p>
                                            <div className="relative">
                                                <input type={showPass ? "text" : "password"} value={form.password}
                                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                                    placeholder="••••••"
                                                    className="w-full h-[44px] rounded-[12px] border border-[#D9D9D9] bg-white px-3 pr-10 text-sm outline-none focus:border-[#4B8B3B] transition-all" />
                                                <button type="button" onClick={() => setShowPass(!showPass)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#909090] hover:text-[#555] transition-colors">
                                                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    {[
                                        { label: "Name", value: user.username, icon: "/images/user-icon.png" },
                                        { label: "Email", value: user.email, icon: "/images/email-icon.png" },
                                        { label: "Password", value: "••••••", icon: "/images/password-icon.png", mono: true },
                                    ].map((row, i) => (
                                        <div key={i} className="flex items-start gap-4">
                                            <div className="w-12 h-12 rounded-[14px] bg-[#D7EDC8] flex items-center justify-center shrink-0">
                                                <img src={row.icon} alt="" className="w-5 h-5 object-contain" onError={(e) => e.target.style.display = "none"} />
                                            </div>
                                            <div className="flex-1 border-b border-[#E5E5E5] pb-5">
                                                <p className="text-sm font-bold text-black">{row.label}</p>
                                                <span className={`mt-1 block text-[#707070] text-sm ${row.mono ? "tracking-[2px]" : ""}`}>
                                                    {loading ? <span className="inline-block h-4 w-24 bg-gray-100 rounded animate-pulse" /> : row.value}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </>
                            )}
                        </div>

                        {/* BUTTONS */}
                        {editMode ? (
                            <div className="mt-8 flex gap-3">
                                <button onClick={() => setEditMode(false)}
                                    className="flex-1 h-[54px] rounded-[18px] border-2 border-[#D9D9D9] text-[#707070] font-bold text-base hover:bg-[#F5F5F5] active:scale-95 transition-all duration-200">
                                    Batal
                                </button>
                                <button onClick={handleSave} disabled={saving}
                                    className="flex-1 h-[54px] rounded-[18px] bg-[#4B8B3B] text-white font-bold text-base hover:bg-[#3D742F] active:scale-95 disabled:opacity-60 transition-all duration-200">
                                    {saving ? "Menyimpan..." : "Simpan"}
                                </button>
                            </div>
                        ) : (
                            <button onClick={() => setEditMode(true)}
                                className="mt-8 w-full h-[58px] rounded-[18px] border-2 border-[#4B8B3B] text-[#4B8B3B] font-bold text-lg hover:bg-[#4B8B3B] hover:text-white active:scale-95 transition-all duration-300">
                                Edit Profil
                            </button>
                        )}
                    </div>

                    {/* RIGHT CARD */}
                    <div className="bg-[#FBFBFB] border border-[#D9D9D9] rounded-[28px] p-5 md:p-7 shadow-sm flex flex-col">

                        {/* HEADER */}
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-[14px] bg-[#FFF0C8] flex items-center justify-center">
                                <img src="/images/setting-icon.png" alt="" className="w-6 h-6 object-contain"
                                    onError={(e) => e.target.style.display = "none"} />
                            </div>
                            <h2 className="text-[24px] font-bold text-black">Pengaturan Akun</h2>
                        </div>

                        {/* MENU */}
                        <div className="mt-6 space-y-3">
                            {MENU_ITEMS.map((item, index) => (
                                <button key={index}
                                    className="w-full rounded-[20px] border border-[#E5E5E5] bg-white px-4 py-4 flex items-start gap-4 hover:border-[#FFD898] hover:bg-[#FFFDF8] hover:shadow-sm active:scale-[0.98] transition-all duration-200 text-left">
                                    <div className="w-12 h-12 rounded-[14px] bg-[#FFF6DB] flex items-center justify-center shrink-0">
                                        <img src={item.icon} alt="" className="w-5 h-5 object-contain"
                                            onError={(e) => e.target.style.display = "none"} />
                                    </div>
                                    <div>
                                        <h3 className="text-[16px] font-bold text-black">{item.title}</h3>
                                        <p className="mt-1 text-sm text-[#909090] leading-relaxed">{item.desc}</p>
                                    </div>
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor"
                                        className="w-4 h-4 text-[#CCCCCC] ml-auto shrink-0 mt-1">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                                    </svg>
                                </button>
                            ))}
                        </div>

                        {/* LOGOUT */}
                        <button onClick={() => setModalLogout(true)}
                            className="mt-auto  w-full h-[58px] rounded-[18px] bg-[#FFD79E] hover:bg-[#FFC870] active:scale-95 active:bg-[#FFB84D] transition-all duration-200 text-[#FF9800] font-bold text-lg">
                            Keluar Akun
                        </button>
                    </div>
                </div>
            </section>
        </main>
    );
}