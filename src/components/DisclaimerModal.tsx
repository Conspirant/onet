import React, { useEffect } from 'react';
import { ShieldAlert } from 'lucide-react';

interface DisclaimerModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function DisclaimerModal({ isOpen, onClose }: DisclaimerModalProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/90 backdrop-blur-md animate-fade-in"
            />

            {/* Content */}
            <div className="relative w-full max-w-md bg-[#0f0f0f] border border-red-900/30 rounded-lg shadow-2xl overflow-hidden animate-scale-in">
                <div className="p-6 md:p-8 space-y-6">
                    <div className="flex items-center gap-3 text-red-500/80">
                        <ShieldAlert size={28} />
                        <h2 className="text-xl font-light tracking-[0.2em] uppercase text-white">Notice</h2>
                    </div>

                    <div className="space-y-4 text-sm text-white/70 font-light leading-relaxed">
                        <p className="text-white/90 font-medium">
                            This is a safe, collaborative space.
                        </p>
                        <ul className="list-disc pl-5 space-y-2 marker:text-red-900">
                            <li>
                                <strong className="text-white/80">No Hate Speech:</strong> Racism, sexism, or any form of harassment is strictly prohibited.
                            </li>
                            <li>
                                <strong className="text-white/80">No Real Names:</strong> Maintain anonymity. Do not doxx yourself or others.
                            </li>
                            <li>
                                <strong className="text-white/80">Respect the Void:</strong> Keep contributions meaningful.
                            </li>
                        </ul>
                        <p className="text-xs text-white/40 pt-2 border-t border-white/5 mt-4">
                            Violations are monitored and reported to relevant authorities if necessary. By continuing, you agree to these terms.
                        </p>
                    </div>

                    <div className="pt-2 flex justify-end">
                        <button
                            onClick={onClose}
                            className="px-8 py-3 bg-red-900/20 hover:bg-red-900/30 border border-red-900/50 text-xs tracking-widest uppercase transition-colors rounded text-red-200"
                        >
                            I Agree
                        </button>
                    </div>
                </div>

                {/* Warning strip */}
                <div className="h-1 w-full bg-gradient-to-r from-red-900/50 via-red-500/20 to-red-900/50" />
            </div>
        </div>
    );
}
