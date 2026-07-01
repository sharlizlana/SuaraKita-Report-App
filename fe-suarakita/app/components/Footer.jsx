export default function Footer() {
    return (
        <footer id="kontak" className="w-full bg-[#2F741C] text-white mt-20">
            <div className="max-w-[1280px] mx-auto px-6 md:px-10 lg:px-16 py-12">

                {/* Footer Content */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-16">

                    {/* Logo + Desc */}
                    <div>
                        <img
                            src="/images/logowhite.png"
                            alt="Suara Kita"
                            className="w-[190px] object-contain"
                        />

                        <p className="mt-5 text-sm md:text-base leading-relaxed text-[#F3F3F3] max-w-[260px]">
                            Aplikasi pelaporan pengaduan masyarakat untuk lingkungan yang lebih baik
                        </p>
                    </div>

                    {/* Navigasi */}
                    <div>
                        <h3 className="text-2xl font-bold font-[Poppins]">
                            Navigasi
                        </h3>

                        <ul className="mt-5 space-y-3 text-sm md:text-base text-[#F3F3F3]">
                            <li>
                                <a href="#beranda" className="hover:text-[#FFD8A8] transition">
                                    Beranda
                                </a>
                            </li>

                            <li>
                                <a href="#tentang" className="hover:text-[#FFD8A8] transition">
                                    Tentang
                                </a>
                            </li>

                            <li>
                                <a href="#cara-kerja" className="hover:text-[#FFD8A8] transition">
                                    Cara Kerja
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Tautan */}
                    <div>
                        <h3 className="text-2xl font-bold font-[Poppins]">
                            Tautan
                        </h3>

                        <ul className="mt-5 space-y-3 text-sm md:text-base text-[#F3F3F3]">
                            <li>
                                <a href="#" className="hover:text-[#FFD8A8] transition">
                                    Pusat Bantuan
                                </a>
                            </li>

                            <li>
                                <a href="#" className="hover:text-[#FFD8A8] transition">
                                    Syarat & Ketentuan
                                </a>
                            </li>

                            <li>
                                <a href="#" className="hover:text-[#FFD8A8] transition">
                                    Kebijakan Privasi
                                </a>
                            </li>

                            <li>
                                <a href="#" className="hover:text-[#FFD8A8] transition">
                                    FAQ
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-2xl font-bold font-[Poppins]">
                            Hubungi Kami
                        </h3>

                        <div className="mt-5 space-y-4">

                            {/* Email */}
                            <div className="flex items-center gap-3">
                                <img
                                    src="/images/emailfooter.png"
                                    alt=""
                                    className="w-7 h-7 object-contain"
                                />

                                <p className="text-sm md:text-base text-[#F3F3F3]">
                                    suarakita@gmail.com
                                </p>
                            </div>

                            {/* Phone */}
                            <div className="flex items-center gap-3">
                                <img
                                    src="/images/callfooter.png"
                                    alt=""
                                    className="w-7 h-7 object-contain"
                                />

                                <p className="text-sm md:text-base text-[#F3F3F3]">
                                    021-1234-5678
                                </p>
                            </div>

                            {/* Location */}
                            <div className="flex items-center gap-3">
                                <img
                                    src="/images/gpsfooter.png"
                                    alt=""
                                    className="w-7 h-7 object-contain"
                                />

                                <p className="text-sm md:text-base text-[#F3F3F3]">
                                    Jl. Merdeka No.45, Depok
                                </p>
                            </div>

                        </div>
                    </div>

                </div>

                {/* Bottom */}
                <div className="mt-10 pt-6 text-center">
                    <p className="text-sm md:text-base text-[#F3F3F3]">
                        © 2026 Suara Kita | By Sharliz Lana | All rights reserved.
                    </p>
                </div>

            </div>
        </footer>
    );
}