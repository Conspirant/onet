import React from 'react';

export function Background() {
    return (
        <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden select-none bg-[#020202]">
            {/* Base gradient - Visible Emerald */}
            <div
                className="absolute inset-0 opacity-40 mix-blend-screen"
                style={{
                    background: 'radial-gradient(circle at 50% 0%, #10b981 0%, transparent 60%)'
                }}
            />

            {/* Secondary nebulae - High opacity */}
            <div
                className="absolute top-0 right-0 w-full h-full opacity-30 mix-blend-screen"
                style={{
                    background: 'radial-gradient(circle at 80% 80%, #059669 0%, transparent 50%)'
                }}
            />
            <div
                className="absolute bottom-0 left-0 w-full h-full opacity-30 mix-blend-screen"
                style={{
                    background: 'radial-gradient(circle at 20% 90%, #059669 0%, transparent 50%)'
                }}
            />

            {/* Starfield - CSS based to ensure visibility */}
            <div className="absolute inset-0 opacity-80"
                style={{
                    backgroundImage: 'radial-gradient(white 1px, transparent 1px), radial-gradient(white 1px, transparent 1px)',
                    backgroundSize: '50px 50px, 100px 100px',
                    backgroundPosition: '0 0, 25px 25px'
                }}
            />

            {/* Grainy Texture */}
            <div className="absolute inset-0 opacity-[0.15] mix-blend-overlay">
                <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full opacity-50">
                    <filter id="noiseFilter">
                        <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
                    </filter>
                    <rect width="100%" height="100%" filter="url(#noiseFilter)" />
                </svg>
            </div>
        </div>
    );
}
