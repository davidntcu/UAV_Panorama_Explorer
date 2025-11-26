import React from 'react';
import { X, Globe, Mail } from 'lucide-react';

const AboutModal = ({ isOpen, onClose, version }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="relative h-32 bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 rounded-full bg-black/20 text-white hover:bg-black/40 transition-colors"
                    >
                        <X size={20} />
                    </button>
                    <div className="text-center text-white">
                        <div className="w-16 h-16 mx-auto bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md mb-2">
                            <Globe size={32} />
                        </div>
                        <h2 className="text-2xl font-bold">UAV Explorer</h2>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 text-center">
                    <p className="text-[var(--text-secondary)] mb-6">
                        A modern, high-performance media explorer designed for UAV panorama content. Experience your 360° photos and videos like never before.
                    </p>

                    <div className="space-y-6">
                        <div className="flex flex-col items-center gap-2">
                            <p className="text-sm text-[var(--text-secondary)]">Developed by</p>
                            <div className="flex items-center gap-2">
                                <span className="font-medium text-[var(--text-primary)]">David Ho</span>
                                <span className="text-[var(--text-secondary)]">•</span>
                                <a
                                    href="mailto:ntcudavid@gmail.com"
                                    className="flex items-center gap-1 text-blue-500 hover:text-blue-600 transition-colors text-sm"
                                >
                                    <Mail size={14} />
                                    ntcudavid@gmail.com
                                </a>
                            </div>
                        </div>

                        <div className="flex justify-center gap-4">
                            <div className="text-center">
                                <span className="px-3 py-1 rounded-full bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-secondary)] text-xs font-medium">
                                    {version}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-[var(--border-color)] text-xs text-[var(--text-secondary)]">
                        &copy; {new Date().getFullYear()} UAV Panorama Explorer. All rights reserved.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AboutModal;
