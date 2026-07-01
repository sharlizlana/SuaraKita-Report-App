"use client";

import { useEffect, useRef, useState } from "react";

function useInView(threshold = 0.2) {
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

export default function AboutSection() {
    const [sectionRef, inView] = useInView(0.15);

    return (
        <section
            id="tentang"
            ref={sectionRef}
            className="w-full bg-[#FEFBE7] py-8 md:py-12 lg:py-16 overflow-hidden"
        >
            <div className="max-w-[2280px] mx-auto px-6 md:px-10 lg:px-16">
                <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-25">

                    {/* Illustration — slide dari kiri */}
                    <div
                        className={`flex relative justify-center transition-all duration-1000 ease-out ${
                            inView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-20"
                        }`}
                    >
                        {/* Lingkaran dekoratif */}
                        <div className={`absolute w-[300px] h-[300px] md:w-[400px] md:h-[400px] rounded-full bg-[#D8EDC9] -z-0 transition-all duration-1000 delay-300 ${
                            inView ? "opacity-60 scale-100" : "opacity-0 scale-50"
                        }`} />

                        <img
                            src="/images/inbox.png"
                            alt="Tentang Suara Kita"
                            className="relative z-10 w-full max-w-[520px] sm:max-w-[620px] lg:max-w-[720px] object-contain drop-shadow-xl"
                        />
                    </div>

                    {/* Text — slide dari kanan */}
                    <div
                        className={`text-center lg:text-left transition-all duration-1000 ease-out delay-200 ${
                            inView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-20"
                        }`}
                    >
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-[Poppins] leading-tight text-[#4B8B3B]">
                            Tentang{" "}
                            <span className="text-[#FFA02E]">Suara Kita</span>
                        </h2>

                        {/* Paragraf muncul satu per satu */}
                        <div className="mt-10 md:mt-6 space-y-4 md:space-y-5 font-[Poppins]">
                            {[
                                "Setiap suara itu penting. Namun, seringkali keluhan masyarakat tidak tersampaikan atau tidak ditindaklanjuti dengan baik.",
                                "Suara Kita hadir sebagai solusi untuk menjembatani masyarakat dengan pihak berwenang. Kami menyediakan platform yang memudahkan Anda untuk melaporkan masalah, melampirkan bukti, serta memantau perkembangan laporan secara transparan.",
                                "Karena kami percaya, perubahan besar dimulai dari satu suara-suara Anda.",
                            ].map((text, i) => (
                                <p
                                    key={i}
                                    className={`text-black font-medium text-sm sm:text-base md:text-lg leading-relaxed transition-all duration-700 ease-out ${
                                        inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                                    }`}
                                    style={{ transitionDelay: inView ? `${400 + i * 150}ms` : "0ms" }}
                                >
                                    {text}
                                </p>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}