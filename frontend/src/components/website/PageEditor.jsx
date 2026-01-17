import React, { useState, useEffect } from 'react';
import { updatePage } from '../../api';

const PageEditor = ({ token, page, onBack }) => {
    const [blocks, setBlocks] = useState(page.content || []);
    const [isSaving, setIsSaving] = useState(false);

    const addBlock = (type) => {
        const newBlock = { id: Date.now(), type, content: '' };
        if (type === 'hero') newBlock.title = 'Welcome';
        if (type === 'image') newBlock.src = 'https://via.placeholder.com/800x400';
        setBlocks([...blocks, newBlock]);
    };

    const updateBlock = (id, updates) => {
        setBlocks(blocks.map(b => b.id === id ? { ...b, ...updates } : b));
    };

    const deleteBlock = (id) => {
        setBlocks(blocks.filter(b => b.id !== id));
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updatePage(token, page.id, { content: blocks });
            alert('Saved!');
        } catch (err) {
            alert('Failed to save');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)]">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 p-4 flex justify-between items-center rounded-t-3xl">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-lg">⬅️</button>
                    <div>
                        <h2 className="font-bold text-slate-800">Editing: {page.title}</h2>
                        <span className="text-xs text-slate-500">/{page.slug}</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button onClick={handleSave} className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-700 transition-colors">
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Sidebar */}
                <div className="w-64 bg-slate-50 border-r border-slate-200 p-4 overflow-y-auto">
                    <h3 className="font-bold text-slate-400 text-xs uppercase tracking-wider mb-4">Add Blocks</h3>
                    <div className="space-y-3">
                        <BlockButton icon="H" label="Heading" onClick={() => addBlock('heading')} />
                        <BlockButton icon="T" label="Text" onClick={() => addBlock('text')} />
                        <BlockButton icon="🖼️" label="Image" onClick={() => addBlock('image')} />
                        <BlockButton icon="⭐" label="Hero Section" onClick={() => addBlock('hero')} />
                    </div>
                </div>

                {/* Canvas */}
                <div className="flex-1 overflow-y-auto bg-slate-100 p-8">
                    <div className="max-w-4xl mx-auto bg-white min-h-full shadow-lg rounded-xl p-8 space-y-4">
                        {blocks.length === 0 && (
                            <div className="text-center py-20 text-slate-300 border-2 border-dashed border-slate-200 rounded-xl">
                                Canvas is empty. Add a block from the sidebar.
                            </div>
                        )}

                        {blocks.map(block => (
                            <div key={block.id} className="group relative border border-transparent hover:border-blue-300 rounded-lg p-2 transition-all">
                                {/* Delete Button */}
                                <button
                                    onClick={() => deleteBlock(block.id)}
                                    className="absolute -right-3 -top-3 bg-red-500 text-white w-6 h-6 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs"
                                >
                                    ✕
                                </button>

                                {/* Block Renderers */}
                                {block.type === 'heading' && (
                                    <input
                                        className="w-full text-3xl font-bold outline-none placeholder-slate-300 text-slate-800"
                                        placeholder="Heading..."
                                        value={block.content}
                                        onChange={e => updateBlock(block.id, { content: e.target.value })}
                                    />
                                )}

                                {block.type === 'text' && (
                                    <textarea
                                        className="w-full text-lg text-slate-600 outline-none placeholder-slate-300 resize-none bg-transparent"
                                        placeholder="Type your text here..."
                                        rows={3}
                                        value={block.content}
                                        onChange={e => updateBlock(block.id, { content: e.target.value })}
                                    />
                                )}

                                {block.type === 'hero' && (
                                    <div className="bg-slate-900 text-center py-16 px-8 rounded-2xl">
                                        <input
                                            className="w-full text-4xl font-extrabold text-white bg-transparent text-center outline-none mb-4 placeholder-slate-700"
                                            value={block.title}
                                            onChange={e => updateBlock(block.id, { title: e.target.value })}
                                            placeholder="Hero Title"
                                        />
                                        <textarea
                                            className="w-full text-xl text-slate-400 bg-transparent text-center outline-none resize-none"
                                            value={block.content}
                                            onChange={e => updateBlock(block.id, { content: e.target.value })}
                                            placeholder="Subtitle text..."
                                        />
                                    </div>
                                )}

                                {block.type === 'image' && (
                                    <div className="text-center">
                                        <img src={block.src} alt="Block" className="max-w-full h-auto rounded-lg mb-2 mx-auto" />
                                        <input
                                            className="w-full text-sm text-center bg-slate-50 p-2 rounded outline-none"
                                            value={block.src}
                                            onChange={e => updateBlock(block.id, { src: e.target.value })}
                                            placeholder="Image URL"
                                        />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const BlockButton = ({ icon, label, onClick }) => (
    <button
        onClick={onClick}
        className="w-full flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl hover:shadow-md hover:border-blue-300 transition-all text-left"
    >
        <span className="text-lg">{icon}</span>
        <span className="font-medium text-slate-600">{label}</span>
    </button>
);

export default PageEditor;
