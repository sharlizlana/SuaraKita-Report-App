"use client";

import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// fix icon leaflet di Next.js
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Klik di peta → reverse geocode → update alamat
function ClickHandler({ setPosition, setLokasi }) {
    useMapEvents({
        click: async (e) => {
            const { lat, lng } = e.latlng;
            setPosition([lat, lng]);
            try {
                const res = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
                );
                const data = await res.json();
                setLokasi(data.display_name ?? `${lat}, ${lng}`);
            } catch {
                setLokasi(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
            }
        },
    });
    return null;
}

// Fly ke koordinat baru saat position berubah dari luar (search)
function FlyToPosition({ position }) {
    const map = useMap();
    const prevPos = useRef(null);

    useEffect(() => {
        if (!position) return;
        const [lat, lng] = position;
        if (
            prevPos.current &&
            prevPos.current[0] === lat &&
            prevPos.current[1] === lng
        ) return;
        prevPos.current = position;
        map.flyTo([lat, lng], 16, { duration: 1.2 });
    }, [position]);

    return null;
}

export default function MapPicker({ position, setPosition, setLokasi }) {
    const [query, setQuery] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [loadingSuggest, setLoadingSuggest] = useState(false);
    const debounceRef = useRef(null);

    // Debounce search — tunggu 500ms setelah user berhenti ketik
    const handleSearchChange = (e) => {
        const val = e.target.value;
        setQuery(val);
        setSuggestions([]);

        if (debounceRef.current) clearTimeout(debounceRef.current);
        if (!val.trim()) return;

        debounceRef.current = setTimeout(async () => {
            setLoadingSuggest(true);
            try {
                const res = await fetch(
                    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=5&addressdetails=1`,
                    { headers: { "Accept-Language": "id" } }
                );
                const data = await res.json();
                setSuggestions(data);
            } catch {
                setSuggestions([]);
            } finally {
                setLoadingSuggest(false);
            }
        }, 500);
    };

    // User pilih salah satu suggestion
    const handleSelect = (item) => {
        const lat = parseFloat(item.lat);
        const lng = parseFloat(item.lon);
        setPosition([lat, lng]);
        setLokasi(item.display_name);
        setQuery(item.display_name);
        setSuggestions([]);
    };

    return (
        <div className="flex flex-col gap-3 h-full">

            {/* SEARCH BOX */}
            <div className="relative">
                <div className="flex items-center gap-2 h-[48px] rounded-[14px] border border-[#D9D9D9] bg-white px-4 focus-within:border-[#73B956] transition-all">
                    {/* Icon search */}
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-[#AAAAAA] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
                    </svg>

                    <input
                        type="text"
                        value={query}
                        onChange={handleSearchChange}
                        placeholder="Cari alamat atau nama tempat..."
                        className="flex-1 text-sm outline-none bg-transparent"
                    />

                    {/* Loading spinner */}
                    {loadingSuggest && (
                        <svg className="w-4 h-4 text-[#73B956] animate-spin shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                        </svg>
                    )}

                    {/* Clear button */}
                    {query && !loadingSuggest && (
                        <button onClick={() => { setQuery(""); setSuggestions([]); }} className="text-[#AAAAAA] hover:text-red-400 transition-colors shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>

                {/* DROPDOWN SUGGESTIONS */}
                {suggestions.length > 0 && (
                    <div className="absolute top-[52px] left-0 right-0 z-[9999] bg-white border border-[#D9D9D9] rounded-[14px] shadow-lg overflow-hidden">
                        {suggestions.map((item, i) => (
                            <button
                                key={i}
                                onClick={() => handleSelect(item)}
                                className="w-full text-left px-4 py-3 text-sm hover:bg-[#F7FFF2] transition-colors border-b border-[#F0F0F0] last:border-0 flex items-start gap-3"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-[#73B956] mt-[2px] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <span className="line-clamp-2 text-black leading-snug">{item.display_name}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* MAP */}
            <div className="flex-1 rounded-[18px] overflow-hidden min-h-[240px]">
                <MapContainer
                    center={position}
                    zoom={13}
                    style={{ height: "100%", width: "100%" }}
                >
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; OpenStreetMap contributors'
                    />
                    <Marker position={position} />
                    <ClickHandler setPosition={setPosition} setLokasi={setLokasi} />
                    <FlyToPosition position={position} />
                </MapContainer>
            </div>
        </div>
    );
}
