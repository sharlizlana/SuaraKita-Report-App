"use client";

import Link from "next/link";

export default function Navbar() {
    return (
        <header className="sticky top-0 z-50 bg-white shadow-sm">
            <nav className="w-full h-24 flex items-center px-6 md:px-10 lg:px-16 xl:px-20">

                {/* Logo */}
                <div className="flex items-center gap-3 shrink-0">
                    <img src="/images/logoSuaraKita.png" alt="Suara Kita Logo" className="w-28 md:w-32 lg:w-40 h-auto object-contain" />
                </div>

                {/* Menu Tengah */}
                <div className="hidden md:flex items-center gap-8 lg:gap-12 ml-auto mr-10">
                    <Link href="#beranda" className="font-medium transition-all duration-300 hover:text-[#4B8B3B]">
                        Beranda
                    </Link>

                    <Link href="#tentang" className="font-medium transition-all duration-300 hover:text-[#4B8B3B]">
                        Tentang
                    </Link>

                    <Link href="#cara-kerja" className="font-medium transition-all duration-300 hover:text-[#4B8B3B]">
                        Cara Kerja
                    </Link>

                    <Link href="#kontak" className="font-medium transition-all duration-300 hover:text-[#4B8B3B]">
                        Kontak
                    </Link>
                </div>

                {/* Buttons */}
                <div className="hidden md:flex items-center gap-4">

                    <Link
                        href="/register"
                        className="px-6 py-2 rounded-xl border-2 border-[#4B8B3B] text-[#4B8B3B] font-semibold transition-all duration-300 hover:border-[#FFA02E] hover:text-[#FFA02E]"
                    >
                        Daftar
                    </Link>

                    <Link
                        href="/login"
                        className="px-6 py-2 rounded-xl bg-[#4B8B3B] text-white font-semibold transition-all duration-300 hover:bg-[#FFA02E]"
                    >
                        Masuk
                    </Link>

                </div>

            </nav>
        </header>
    );
}