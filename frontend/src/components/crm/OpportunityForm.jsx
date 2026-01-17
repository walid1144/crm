import React, { useState, useEffect } from 'react';
import { createLead, updateLead } from '../../api';

export default function OpportunityForm({ token, lead = null, contacts, stages, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        name: '',
        partner_id: '',
        stage_id: '',
        expected_revenue: 0,
        probability: 0,
        type: 'opportunity',
        source: '',
        description: ''
    });

    const [lostReason, setLostReason] = useState('');
    const [showLostReason, setShowLostReason] = useState(false);

    useEffect(() => {
        if (lead) {
            setFormData({
                name: lead.name || '',
                partner_id: lead.partner_id || '',
                stage_id: lead.stage_id || '',
                expected_revenue: lead.expected_revenue || 0,
                probability: lead.probability || 0,
                type: lead.type || 'opportunity',
                source: lead.source || '',
                description: lead.description || ''
            });
            setLostReason(lead.lost_reason || '');
        } else if (stages.length > 0) {
            // Default to first stage for new opportunities
            setFormData(prev => ({ ...prev, stage_id: stages[0].id, probability: stages[0].probability }));
        }
    }, [lead, stages]);

    const handleStageChange = (stageId) => {
        const stage = stages.find(s => s.id === stageId);
        if (stage) {
            setFormData({
                ...formData,
                stage_id: stageId,
                probability: stage.probability
            });
            // Show lost reason modal if moving to "Lost" stage
            if (stage.name.toLowerCase() === 'lost') {
                setShowLostReason(true);
            } else {
                setShowLostReason(false);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // If marking as lost, require a reason
        const selectedStage = stages.find(s => s.id === formData.stage_id);
        if (selectedStage && selectedStage.name.toLowerCase() === 'lost' && !lostReason) {
            alert('Please provide a reason for marking this opportunity as lost');
            return;
        }

        try {
            const dataToSubmit = { ...formData };
            if (lostReason) {
                dataToSubmit.lost_reason = lostReason;
            }

            if (lead) {
                await updateLead(token, lead.id, dataToSubmit);
            } else {
                await createLead(token, dataToSubmit);
            }
            onSuccess();
            onClose();
        } catch (err) {
            console.error(err);
            alert(`Failed to ${lead ? 'update' : 'create'} opportunity`);
        }
    };

    const lostReasons = [
        'Too expensive',
        'Competitor won',
        'No budget',
        'Wrong timing',
        'No decision',
        'Other'
    ];

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl p-8 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">
                        {lead ? 'Edit Opportunity' : 'New Opportunity'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-100 rounded-lg transition"
                    >
                        <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Opportunity Name */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Opportunity Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="e.g., Website Redesign for Acme Corp"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>

                    {/* Customer and Stage */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Customer
                            </label>
                            <select
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                value={formData.partner_id}
                                onChange={(e) => setFormData({ ...formData, partner_id: e.target.value })}
                            >
                                <option value="">Select Customer</option>
                                {contacts.map(contact => (
                                    <option key={contact.id} value={contact.id}>{contact.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Stage <span className="text-red-500">*</span>
                            </label>
                            <select
                                required
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                value={formData.stage_id}
                                onChange={(e) => handleStageChange(e.target.value)}
                            >
                                <option value="">Select Stage</option>
                                {stages.map(stage => (
                                    <option key={stage.id} value={stage.id}>{stage.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Expected Revenue and Probability */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Expected Revenue ($)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="50000"
                                value={formData.expected_revenue}
                                onChange={(e) => setFormData({ ...formData, expected_revenue: parseFloat(e.target.value) || 0 })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Win Probability: {formData.probability}%
                            </label>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                step="5"
                                className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                value={formData.probability}
                                onChange={(e) => setFormData({ ...formData, probability: parseInt(e.target.value) })}
                            />
                            <div className="flex justify-between text-xs text-slate-500 mt-1">
                                <span>0%</span>
                                <span>50%</span>
                                <span>100%</span>
                            </div>
                        </div>
                    </div>

                    {/* Source */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Source
                        </label>
                        <select
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.source}
                            onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                        >
                            <option value="">Select Source</option>
                            <option value="email">Email</option>
                            <option value="web">Website Form</option>
                            <option value="referral">Referral</option>
                            <option value="cold_call">Cold Call</option>
                            <option value="manual">Manual Entry</option>
                        </select>
                    </div>

                    {/* Lost Reason (if applicable) */}
                    {showLostReason && (
                        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                            <label className="block text-sm font-medium text-red-700 mb-2">
                                Why was this opportunity lost? <span className="text-red-500">*</span>
                            </label>
                            <select
                                required
                                className="w-full p-3 bg-white border border-red-300 rounded-xl outline-none focus:ring-2 focus:ring-red-500 mb-2"
                                value={lostReason}
                                onChange={(e) => setLostReason(e.target.value)}
                            >
                                <option value="">Select Reason</option>
                                {lostReasons.map(reason => (
                                    <option key={reason} value={reason}>{reason}</option>
                                ))}
                            </select>
                            {lostReason === 'Other' && (
                                <input
                                    type="text"
                                    className="w-full p-3 bg-white border border-red-300 rounded-xl outline-none focus:ring-2 focus:ring-red-500"
                                    placeholder="Please specify..."
                                    onChange={(e) => setLostReason(e.target.value)}
                                />
                            )}
                        </div>
                    )}

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Description
                        </label>
                        <textarea
                            rows="4"
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Add notes about this opportunity..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl font-medium transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg"
                        >
                            {lead ? 'Update Opportunity' : 'Create Opportunity'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
