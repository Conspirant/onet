import React from 'react';
import { X } from 'lucide-react';

interface TutorialModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function TutorialModal({ isOpen, onClose }: TutorialModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm animate-fade-in"
                onClick={onClose}
            />

            {/* Content */}
            <div className="relative w-full max-w-lg bg-[#0a0a0a] border border-white/10 rounded-lg shadow-2xl overflow-hidden animate-scale-in">
                <div className="p-6 md:p-8 space-y-6">
                    <div className="flex justify-between items-start">
                        <h2 className="text-xl md:text-2xl font-light tracking-[0.2em] uppercase text-white">The One Turn</h2>
                        <button
                            onClick={onClose}
                            className="text-white/40 hover:text-white transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="space-y-4 text-sm md:text-base text-white/70 font-light leading-relaxed">
                        <p>
                            This is a collaborative experiment in permanence.
                        </p>
                        <p>
                            There is only <span className="text-emerald-400">one sentence</span>. It is shared by everyone, everywhere, at the same time.
                        </p>
                        <p>
                            When the <span className="text-emerald-400">"Take the Pen"</span> option appears, it means the universe has chosen you. You have a brief moment to change the sentence.
                        </p>
                        <p>
                            Once you submit, your words become the new reality for everyone else. Your name will not be attached. Your contribution is anonymous, but your impact is real.
                        </p>
                    </div>

                    <div className="pt-4 flex justify-end">
                        <button
                            onClick={onClose}
                            className="px-6 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-xs tracking-widest uppercase transition-colors rounded text-white"
                        >
                            Understood
                        </button>
                    </div>
                </div>

                {/* Decorative bottom bar */}
                <div className="h-1 w-full bg-gradient-to-r from-emerald-900/50 via-emerald-500/50 to-emerald-900/50" />
            </div>
        </div>
    );
}
