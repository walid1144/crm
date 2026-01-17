import React, { useState } from 'react';
import { uploadFile } from '../../../api';

export default function ApplicantForm({ token, jobs, onClose, onSave }) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        job_id: '',
        resume_url: '',
        stage: 'initial'
    });
    const [uploading, setUploading] = useState(false);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        try {
            const result = await uploadFile(file);
            setFormData(prev => ({ ...prev, resume_url: result.url }));
        } catch (err) {
            alert('Upload failed');
        }
        setUploading(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await onSave({
                ...formData,
                job_id: formData.job_id || null
            });
            onClose();
        } catch (err) {
            alert('Failed: ' + err.message);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
                <div className="flex justify-between items-center mb-6 border-b pb-4">
                    <h2 className="text-xl font-bold text-gray-800">New Applicant</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                        <input
                            required
                            type="text"
                            className="w-full p-2 border rounded-lg outline-none focus:border-purple-500"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input
                            required
                            type="email"
                            className="w-full p-2 border rounded-lg outline-none focus:border-purple-500"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Applied Job</label>
                        <select
                            className="w-full p-2 border rounded-lg outline-none focus:border-purple-500"
                            value={formData.job_id}
                            onChange={e => setFormData({ ...formData, job_id: e.target.value })}
                        >
                            <option value="">- General Application -</option>
                            {jobs.map(j => (
                                <option key={j.id} value={j.id}>{j.title}</option>
                            ))}
                        </select>
                    </div>

                    {/* Resume Upload - Simplified */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Resume (Optional)</label>
                        <div className="flex gap-2">
                            <input
                                type="file"
                                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                                onChange={handleFileChange}
                            />
                        </div>
                        {uploading && <p className="text-xs text-blue-500 mt-1">Uploading...</p>}
                        {formData.resume_url && <p className="text-xs text-green-500 mt-1">✓ Resume uploaded</p>}
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                        <button disabled={uploading} type="submit" className="px-6 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 disabled:opacity-50">
                            Add Applicant
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
