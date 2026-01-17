import React, { useEffect, useState } from 'react';
import { fetchPages, createPage } from '../../api';

const WebsiteDashboard = ({ token, onEditPage }) => {
    const [pages, setPages] = useState([]);
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [newPage, setNewPage] = useState({ title: '', slug: '' });

    useEffect(() => {
        loadPages();
    }, [token]);

    const loadPages = async () => {
        try {
            const data = await fetchPages(token);
            setPages(data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await createPage(token, newPage);
            setIsCreateOpen(false);
            setNewPage({ title: '', slug: '' });
            loadPages();
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-800">Pages</h3>
                <button
                    onClick={() => setIsCreateOpen(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-md shadow-blue-200"
                >
                    + New Page
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pages.map(page => (
                    <div key={page.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
                        <div className="flex justify-between items-start mb-4">
                            <h4 className="font-bold text-lg text-slate-900">{page.title}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${page.is_published ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                                {page.is_published ? 'Published' : 'Draft'}
                            </span>
                        </div>
                        <p className="text-slate-500 text-sm mb-6">/{page.slug}</p>

                        <div className="flex gap-2">
                            <button
                                onClick={() => onEditPage(page)}
                                className="flex-1 bg-slate-900 text-white py-2 rounded-xl font-bold text-sm hover:bg-slate-800 transition-colors"
                            >
                                Edit Design
                            </button>
                            <button className="px-3 py-2 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200">
                                ⚙️
                            </button>
                        </div>
                    </div>
                ))}

                {pages.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-400 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                        No pages found. Create your homepage!
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {isCreateOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">New Page</h2>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Page Title (e.g. Home)"
                                value={newPage.title}
                                onChange={e => setNewPage({ ...newPage, title: e.target.value })}
                                required
                            />
                            <input
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                placeholder="Slug (e.g. home)"
                                value={newPage.slug}
                                onChange={e => setNewPage({ ...newPage, slug: e.target.value })}
                                required
                            />
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setIsCreateOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200">Cancel</button>
                                <button type="submit" className="flex-1 px-4 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WebsiteDashboard;
