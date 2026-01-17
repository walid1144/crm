
import React from 'react';

export default function Placeholder({ title, description = "This feature is coming soon!" }) {
    return (
        <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100 flex flex-col items-center justify-center h-[600px]">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                <span className="text-4xl">🚧</span>
            </div>
            <h2 className="text-3xl font-bold text-slate-800 mb-2">{title}</h2>
            <p className="text-slate-500 max-w-md mx-auto">{description}</p>
            <button className="mt-8 px-6 py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-slate-800 transition-colors">
                Notify me when ready
            </button>
        </div>
    );
}
