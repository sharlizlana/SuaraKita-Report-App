"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { createUser } from "@/lib/api";

export default function ModalTambah({ isOpen, onClose, onSuccess }) {
    const [form, setForm] = useState({ username: "", email: "", password: "", role: "user" });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    if (!isOpen) return null;

    const handleSubmit = async () => {
        setError("");
        if (!form.username || !form.email || !form.password) {
            setError("Semua field wajib diisi.");
            return;
        }
        setLoading(true);
        try {
            await createUser(form);
            setForm({ username: "", email: "", password: "", role: "user" });
            onSuccess?.("Akun berhasil dibuat!");
            onClose();
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[999] bg-black/25 backdrop-blur-[2px] flex items-center justify-center px-4">
            <div className="relative w-full max-w-[500px] rounded-[28px] bg-white border border-[#D9D9D9] shadow-[0_8px_30px_rgba(0,0,0,0.12)] px-8 py-8">

                {/* CLOSE */}
                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 w-9 h-9 rounded-full hover:bg-[#ECECEC] transition-all flex items-center justify-center"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-[#707070]">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                </button>

                {/* TITLE */}
                <h1 className="text-[28px] font-bold text-center text-black mb-6">Buat Akun</h1>

                {/* ERROR */}
                {error && (
                    <div className="mb-4 px-4 py-3 rounded-[12px] bg-[#FFF0F0] border border-[#FFCDD2] text-[#C62828] text-sm font-medium">
                        {error}
                    </div>
                )}

                <div className="space-y-4">

                    {/* NAMA */}
                    <div>
                        <label className="text-sm font-semibold text-black block mb-1.5">Nama</label>
                        <input
                            type="text"
                            value={form.username}
                            onChange={(e) => setForm({ ...form, username: e.target.value })}
                            placeholder="Masukkan nama"
                            className="w-full h-[52px] rounded-[14px] bg-[#F8F8F8] border border-[#E0E0E0] px-4 outline-none text-sm focus:border-[#4B8B3B] focus:bg-white transition-all"
                        />
                    </div>

                    {/* EMAIL */}
                    <div>
                        <label className="text-sm font-semibold text-black block mb-1.5">E-mail</label>
                        <input
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            placeholder="Masukkan email"
                            className="w-full h-[52px] rounded-[14px] bg-[#F8F8F8] border border-[#E0E0E0] px-4 outline-none text-sm focus:border-[#4B8B3B] focus:bg-white transition-all"
                        />
                    </div>

                    {/* PASSWORD */}
                    <div>
                        <label className="text-sm font-semibold text-black block mb-1.5">Kata Sandi</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                placeholder="Masukkan kata sandi"
                                className="w-full h-[52px] rounded-[14px] bg-[#F8F8F8] border border-[#E0E0E0] px-4 pr-12 outline-none text-sm focus:border-[#4B8B3B] focus:bg-white transition-all"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#909090]"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    {/* ROLE */}
                    <div>
                        <label className="text-sm font-semibold text-black block mb-1.5">Peran</label>
                        <div className="relative">
                            <select
                                value={form.role}
                                onChange={(e) => setForm({ ...form, role: e.target.value })}
                                className="w-full h-[52px] rounded-[14px] bg-[#F8F8F8] border border-[#E0E0E0] px-4 pr-10 outline-none text-sm focus:border-[#4B8B3B] focus:bg-white transition-all appearance-none cursor-pointer"
                            >
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                                <option value="super admin">Super Admin</option>
                            </select>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#707070] pointer-events-none">
                                <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                            </svg>
                        </div>
                    </div>

                    {/* BUTTON */}
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={loading}
                        className="w-full h-[54px] rounded-[16px] bg-[#FFA02E] hover:bg-[#F08E18] disabled:opacity-60 transition-all duration-300 text-white font-bold text-base shadow-sm mt-2"
                    >
                        {loading ? "Membuat akun..." : "Buat Akun"}
                    </button>
                </div>
            </div>
        </div>
    );
}