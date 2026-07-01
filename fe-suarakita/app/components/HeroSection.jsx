"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

function useInView(threshold = 0.1) {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);
                    observer.disconnect();
                }
            },
            { threshold }
        );
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return [ref, inView];
}

const features = [
    {
        icon: "/images/laporland1.png",
        title: "Laporkan dengan Mudah",
        desc: "Sampaikan laporan atau pengaduan kapan saja dan di mana saja.",
        border: "lg:border-r",
        padding: "lg:pr-6",
    },
    {
        icon: "/images/imageland1.png",
        title: "Lampirkan Bukti",
        desc: "Unggah foto atau bukti pendukung agar laporan lebih akurat.",
        border: "lg:border-r",
        padding: "lg:px-6",
    },
    {
        icon: "/images/timeland1.png",
        title: "Pantau Proses",
        desc: "Pantau status laporan Anda secara real-time sampai selesai.",
        border: "lg:border-r",
        padding: "lg:px-6",
    },
    {
        icon: "/images/safeland1.png",
        title: "Data Aman",
        desc: "Keamanan data Anda terjamin dengan sistem terpercaya.",
        border: "",
        padding: "lg:pl-6",
    },
];

export default function HeroSection() {
    const [cardRef, cardInView] = useInView(0.1);
    const [heroVisible, setHeroVisible] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setHeroVisible(true), 100);
        return () => clearTimeout(timer);
    }, []);

    return (
        <section id="beranda" className="relative w-full overflow-hidden">

            {/* Hero Area */}
            <div className="relative bg-[#FEFCF5]">

                {/* Slogan — fade + slide dari atas */}
                <div className={`absolute top-6 md:top-10 left-1/2 -translate-x-1/2 z-10 w-full px-4 text-center transition-all duration-1000 ease-out ${
                    heroVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-8"
                }`}>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl leading-tight text-[#4B8B3B] font-[MomoTrust]">
                        Suara Anda,<br /> Perubahan untuk{" "}
                        <span className="text-[#FFA02E]">Kita.</span>
                    </h1>
                </div>

                {/* Hero Illustration — fade in */}
                <img
                    src="/images/bg-house.png"
                    alt="Hero Illustration"
                    className={`w-full h-auto object-contain pt-14 md:pt-16 lg:pt-20 transition-all duration-1200 ease-out delay-200 ${
                        heroVisible ? "opacity-100 scale-100" : "opacity-0 scale-105"
                    }`}
                />

                {/* CTA Button — fade + bounce */}
                <div className={`absolute left-1/2 bottom-[18%] md:bottom-[30%] -translate-x-1/2 z-10 transition-all duration-700 ease-out delay-500 ${
                    heroVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                }`}>
                    <Link
                        href="/login"
                        className="flex items-center gap-3 bg-[#F8E58C] text-[#1E1E1E] font-semibold px-5 md:px-6 py-3 rounded-2xl shadow-md transition-all duration-300 ease-in-out hover:scale-105 hover:bg-[#FFD95A] hover:-translate-y-1 hover:shadow-lg active:scale-95 active:translate-y-[2px]"
                    >
                        <img src="/images/sendland.png" alt="" className="w-5 h-5 object-contain" />
                        <span className="text-sm md:text-base">Laporkan Sekarang</span>
                    </Link>
                </div>
            </div>

            {/* Floating Feature Card */}
            <div
                ref={cardRef}
                className="relative z-20 max-w-[95%] xl:max-w-[1280px] mx-auto -mt-20 md:-mt-28 lg:-mt-40"
            >
                <div className={`bg-white rounded-[28px] shadow-[0_4px_12px_rgba(0,0,0,0.08)] px-8 md:px-10 lg:px-14 py-10 md:py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 transition-all duration-700 ease-out ${
                    cardInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
                }`}>
                    {features.map((item, i) => (
                        <div
                            key={i}
                            className={`flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 ${item.padding} ${item.border} border-[#D9D9D9] border-b sm:border-b-0 pb-6 sm:pb-0 transition-all duration-500 ease-out group hover:-translate-y-1 cursor-default ${
                                cardInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                            }`}
                            style={{ transitionDelay: cardInView ? `${i * 120}ms` : "0ms" }}
                        >
                            {/* Icon dengan efek hover */}
                            <div className="shrink-0 w-14 h-14 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                                <img src={item.icon} alt="" className="w-full h-full object-contain" />
                            </div>

                            <div>
                                <h3 className="font-semibold text-[#1E1E1E] group-hover:text-[#4B8B3B] transition-colors duration-300">
                                    {item.title}
                                </h3>
                                <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                                    {item.desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="relative bg-[#FFFFF] mt-15"></div>
        </section>
    );
}