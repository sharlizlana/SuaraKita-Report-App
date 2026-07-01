"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, CheckCircle, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { masukPengguna } from "@/lib/api";

export default function LoginPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [leaving, setLeaving] = useState(false);
    const router = useRouter();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };


    const handleBack = (e) => {
        e.preventDefault();
        setLeaving(true);
        setTimeout(() => router.push("/"), 400);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!formData.email || !formData.password) {
            setError("Email dan password wajib diisi");
            return;
        }

        try {
            setLoading(true);
            const data = await masukPengguna(formData);

            setSuccess("Login berhasil! Mengarahkan...");

            // redirect berdasarkan role
            setTimeout(() => {
                if (data.token) {
                    // decode token untuk ambil role
                    const payload = JSON.parse(atob(data.token.split(".")[1]))
                    if (payload.role === "user") {
                        router.push("/home")
                    } else if (payload.role === "admin" || payload.role === "super admin") {
                        router.push("/admin/dashboard")
                    }
                }
            }, 1500)

        } catch (err) {
            setError(err.message || "Terjadi kesalahan, coba lagi");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="w-full h-screen bg-white grid grid-cols-1 lg:grid-cols-2 overflow-hidden">

            {/* LEFT SIDE */}
            <div className="relative bg-[#FEFBE7] min-h-[320px] lg:min-h-full overflow-hidden">

                {/* Logo */}
                <div className="absolute top-8 left-8 z-10">
                    <img
                        src="/images/logoSuaraKita.png"
                        alt="Suara Kita"
                        className="w-[150px] object-contain"
                    />
                </div>

                {/* Text */}
                <div className="absolute top-28 left-8 z-10 max-w-[550px]">
                    <h1 className="text-[30px] md:text-[35px] leading-[1.1] text-[#3F7D2B] font-['MomoTrust']">
                        Mulai Perjalanan Anda Bersama Suara Kita!
                    </h1>
                </div>

                {/* Illustration */}
                <img
                    src="/images/bg-auth.png"
                    alt="Register Illustration"
                    className="absolute bottom-0 left-0 w-full h-auto object-cover"
                />
            </div>
            {/* RIGHT SIDE */}
            <div className="relative flex items-center justify-center px-6 md:px-12 lg:px-20 py-10">

                {/* BACK BUTTON — pojok kiri atas */}
                <button
                    onClick={handleBack}
                    className="absolute top-15 left-10 flex items-center gap-2 text-[#707070] hover:text-[#4B8B3B] transition-all duration-200 active:scale-90 group"
                >
                    <img
                        src="/images/previousIcon.png"
                        alt="Kembali"
                        className="w-7 h-7 object-contain group-hover:-translate-x-1 transition-transform duration-200"
                    />
                </button>

                <div className="w-full max-w-[430px]">

                    {/* Mobile Logo */}
                    <div className="flex justify-center lg:hidden mb-10">
                        <img src="/images/logoSuaraKita.png" alt="Suara Kita" className="w-[150px] object-contain" />
                    </div>

                    {/* Heading */}
                    <div className="text-center">
                        <h2 className="text-5xl font-bold text-[#1E1E1E] font-[Poppins]">
                            Masuk
                        </h2>
                        <p className="mt-4 text-[#7B7B7B] text-base leading-relaxed">
                            Masuk ke akun Anda dan pantau setiap
                            pengaduan yang telah disampaikan.
                        </p>
                    </div>

                    {/* Error Banner */}
                    {error && (
                        <div className="mt-6 px-4 py-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                            <XCircle size={18} className="text-red-500 shrink-0" />
                            <p className="text-sm text-red-600">{error}</p>
                        </div>
                    )}

                    {/* Success Banner */}
                    {success && (
                        <div className="mt-6 px-4 py-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
                            <CheckCircle size={18} className="text-green-500 shrink-0" />
                            <p className="text-sm text-green-600">{success}</p>
                        </div>
                    )}

                    {/* Form */}
                    <form className="mt-12 space-y-6" onSubmit={handleSubmit}>

                        {/* Email */}
                        <div>
                            <label className="block mb-3 text-sm font-semibold text-[#1E1E1E]">
                                E-mail
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full h-[58px] bg-[#F3F3F3] rounded-2xl px-5 outline-none border border-transparent focus:border-[#4B8B3B] transition"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block mb-3 text-sm font-semibold text-[#1E1E1E]">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    className="w-full h-[58px] bg-[#F3F3F3] rounded-2xl px-5 pr-14 outline-none border border-transparent focus:border-[#4B8B3B] transition"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-5 top-1/2 -translate-y-1/2 text-[#9A9A9A] hover:text-[#4B8B3B] transition"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        {/* Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-[58px] bg-[#FFA02E] text-white font-semibold rounded-2xl transition-all duration-300 hover:bg-[#468432] hover:shadow-lg transform active:scale-95 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? "Memproses..." : "Masuk"}
                        </button>

                    </form>

                    {/* Register */}
                    <p className="mt-6 text-center text-sm text-[#7B7B7B]">
                        Belum punya akun?{" "}
                        <Link href="/register" className="text-[#4B8B3B] font-medium hover:underline">
                            Daftar
                        </Link>
                    </p>

                </div>
            </div>
        </main>
    );
}