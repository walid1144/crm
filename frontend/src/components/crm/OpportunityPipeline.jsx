import React, { useState, useEffect } from 'react';
import { fetchStages, fetchLeads, fetchContacts, moveLeadToStage } from '../../api';
import OpportunityForm from './OpportunityForm';

export default function OpportunityPipeline({ token }) {
    const [stages, setStages] = useState([]);
    const [leads, setLeads] = useState([]);
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedLead, setSelectedLead] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [draggedLead, setDraggedLead] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [stagesData, leadsData, contactsData] = await Promise.all([
                fetchStages(token),
                fetchLeads(token),
                fetchContacts(token)
            ]);
            setStages(stagesData);
            setLeads(leadsData);
            setContacts(contactsData);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getContactName = (partnerId) => {
        const contact = contacts.find(c => c.id === partnerId);
        return contact ? contact.name : 'No Customer';
    };

    const getLeadsByStage = (stageId) => {
        return leads.filter(lead => lead.stage_id === stageId);
    };

    const getStageTotal = (stageId) => {
        const stageLeads = getLeadsByStage(stageId);
        return stageLeads.reduce((sum, lead) => sum + (lead.expected_revenue || 0), 0);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const handleDragStart = (e, lead) => {
        setDraggedLead(lead);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = async (e, stageId) => {
        e.preventDefault();
        if (draggedLead && draggedLead.stage_id !== stageId) {
            try {
                await moveLeadToStage(token, draggedLead.id, stageId);
                await loadData(); // Reload to get updated data
            } catch (err) {
                console.error(err);
                alert('Failed to move opportunity');
            }
        }
        setDraggedLead(null);
    };

    const KanbanColumn = ({ stage }) => {
        const stageLeads = getLeadsByStage(stage.id);
        const total = getStageTotal(stage.id);

        return (
            <div
                className="flex-1 min-w-[300px] bg-slate-50 rounded-xl p-4"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, stage.id)}
            >
                {/* Column Header */}
                <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="font-bold text-slate-700 uppercase text-sm tracking-wide">
                            {stage.name}
                        </h3>
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-700">
                            {stageLeads.length}
                        </span>
                    </div>
                    {/* Expected Revenue Total */}
                    <div className="text-2xl font-bold text-blue-600">
                        {formatCurrency(total)}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                        {stage.probability}% win probability
                    </div>
                </div>

                {/* Opportunity Cards */}
                <div className="space-y-3">
                    {stageLeads.length === 0 ? (
                        <div className="text-center py-8 text-slate-400 text-sm">
                            No opportunities
                        </div>
                    ) : (
                        stageLeads.map(lead => (
                            <div
                                key={lead.id}
                                draggable
                                onDragStart={(e) => handleDragStart(e, lead)}
                                onClick={() => {
                                    setSelectedLead(lead);
                                    setIsFormOpen(true);
                                }}
                                className="bg-white rounded-xl p-4 border border-slate-200 hover:shadow-lg transition cursor-move group"
                            >
                                {/* Lead Name */}
                                <h4 className="font-semibold text-slate-900 group-hover:text-blue-600 transition mb-2">
                                    {lead.name}
                                </h4>

                                {/* Customer */}
                                <div className="flex items-center gap-2 text-sm text-slate-600 mb-2">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    <span>{getContactName(lead.partner_id)}</span>
                                </div>

                                {/* Expected Revenue */}
                                <div className="flex items-center justify-between">
                                    <div className="text-lg font-bold text-green-600">
                                        {formatCurrency(lead.expected_revenue)}
                                    </div>
                                    <div className="text-xs text-slate-500">
                                        {lead.probability}%
                                    </div>
                                </div>

                                {/* Description Preview */}
                                {lead.description && (
                                    <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                                        {lead.description}
                                    </p>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Sales Pipeline</h2>
                    <p className="text-slate-500 mt-1">Manage opportunities from lead to close</p>
                </div>
                <button
                    onClick={() => {
                        setSelectedLead(null);
                        setIsFormOpen(true);
                    }}
                    className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition shadow-lg flex items-center gap-2"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    New Opportunity
                </button>
            </div>

            {/* Pipeline Stats */}
            <div className="grid grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-blue-500">
                    <p className="text-sm text-slate-500">Total Opportunities</p>
                    <p className="text-2xl font-bold text-blue-600">{leads.length}</p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-green-500">
                    <p className="text-sm text-slate-500">Total Pipeline Value</p>
                    <p className="text-2xl font-bold text-green-600">
                        {formatCurrency(leads.reduce((sum, l) => sum + (l.expected_revenue || 0), 0))}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-purple-500">
                    <p className="text-sm text-slate-500">Weighted Value</p>
                    <p className="text-2xl font-bold text-purple-600">
                        {formatCurrency(leads.reduce((sum, l) => sum + ((l.expected_revenue || 0) * (l.probability / 100)), 0))}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-yellow-500">
                    <p className="text-sm text-slate-500">Avg. Deal Size</p>
                    <p className="text-2xl font-bold text-yellow-600">
                        {formatCurrency(leads.length > 0 ? leads.reduce((sum, l) => sum + (l.expected_revenue || 0), 0) / leads.length : 0)}
                    </p>
                </div>
            </div>

            {/* Kanban Board */}
            {loading ? (
                <div className="text-center py-12 text-slate-400">Loading pipeline...</div>
            ) : (
                <div className="flex gap-6 overflow-x-auto pb-4">
                    {stages
                        .filter(stage => !stage.fold) // Don't show folded stages (like "Lost")
                        .map(stage => (
                            <KanbanColumn key={stage.id} stage={stage} />
                        ))}
                </div>
            )}

            {/* Opportunity Form Modal */}
            {isFormOpen && (
                <OpportunityForm
                    token={token}
                    lead={selectedLead}
                    contacts={contacts}
                    stages={stages}
                    onClose={() => {
                        setIsFormOpen(false);
                        setSelectedLead(null);
                    }}
                    onSuccess={loadData}
                />
            )}
        </div>
    );
}
