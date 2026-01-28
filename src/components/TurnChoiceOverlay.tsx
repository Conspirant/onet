import React from 'react';

interface TurnChoiceOverlayProps {
    onWrite: () => void;
    onPass: () => void;
}

export function TurnChoiceOverlay({ onWrite, onPass }: TurnChoiceOverlayProps) {
    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in">
            <div className="flex flex-col items-center gap-8 max-w-md w-full px-6 animate-scale-in">
                <div className="text-center space-y-2">
                    <h2 className="text-3xl md:text-4xl font-light tracking-[0.2em] uppercase text-white">Your Turn</h2>
                    <p className="text-white/50 text-sm tracking-widest font-light">The moment is yours.</p>
                </div>

                <div className="flex flex-col w-full gap-4">
                    <button
                        onClick={onWrite}
                        className="group relative w-full h-20 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all duration-300 overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/5 to-emerald-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <div className="flex flex-col items-center justify-center h-full">
                            <span className="text-lg tracking-[0.3em] uppercase font-light text-white group-hover:text-emerald-200 transition-colors">Write</span>
                            <span className="text-[10px] tracking-widest text-emerald-500/50 uppercase mt-1 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">Leave a mark</span>
                        </div>
                    </button>

                    <div className="relative flex items-center justify-center py-2">
                        <div className="h-px bg-white/10 w-full" />
                        <span className="absolute px-4 bg-transparent text-white/20 text-xs tracking-widest uppercase">or</span>
                    </div>

                    <button
                        onClick={onPass}
                        className="group relative w-full h-16 bg-transparent hover:bg-white/5 border border-transparent hover:border-white/5 transition-all duration-300"
                    >
                        <div className="flex flex-col items-center justify-center h-full">
                            <span className="text-sm tracking-[0.3em] uppercase font-light text-white/60 group-hover:text-white/90 transition-colors">Pass</span>
                            <span className="text-[10px] tracking-widest text-white/30 uppercase mt-1 opacity-0 group-hover:opacity-100 transition-all">Relinquish the turn</span>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
}
