import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Edit3,
  FileCheck,
  Plus,
  Shield,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { useVotexWeb } from '../../services/VotexWebContext';
import { Candidate, Election } from '../../types';
import {
  Card,
  CardHeader,
  ConfirmModal,
  StatusBadge,
} from '../../components/ui';

export const AdminElectionsPage: React.FC = () => {
  const {
    elections,
    createElection,
    updateElection,
    addCandidate,
    publishElection,
    activateElection,
    closeElection,
  } = useVotexWeb();

  const [selectedId, setSelectedId] = useState<string>(elections[0]?.id ?? '');
  const selected = elections.find((e) => e.id === selectedId) ?? elections[0];

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCandidateModal, setShowCandidateModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'publish' | 'activate' | 'close';
    election: Election;
  } | null>(null);

  // Create Election form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Municipal Governance');
  const [newJurisdiction, setNewJurisdiction] = useState('Meridian District');
  const [newDescription, setNewDescription] = useState('');
  const [newEligibility, setNewEligibility] = useState(
    'Verified residents aged 18+ holding an active VOTEX digital credential.'
  );
  const [newEligibleCount, setNewEligibleCount] = useState('1500');
  const [newStart, setNewStart] = useState('2026-12-10T08:00');
  const [newEnd, setNewEnd] = useState('2026-12-12T20:00');

  // Edit Election form state
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editEligibility, setEditEligibility] = useState('');
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');

  // Add Candidate form state
  const [candName, setCandName] = useState('');
  const [candAffiliation, setCandAffiliation] = useState('');
  const [candRole, setCandRole] = useState('');
  const [candBio, setCandBio] = useState('');
  const [candManifesto, setCandManifesto] = useState('');
  const [candProfileFile, setCandProfileFile] = useState<string>('');

  const openEdit = (e: Election) => {
    setEditTitle(e.title);
    setEditDescription(e.description);
    setEditEligibility(e.eligibilityCriteria);
    setEditStart(e.startTime.slice(0, 16));
    setEditEnd(e.endTime.slice(0, 16));
    setShowEditModal(true);
  };

  const handleCreateSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const id = createElection({
      title: newTitle.trim(),
      category: newCategory,
      jurisdiction: newJurisdiction,
      description:
        newDescription.trim() ||
        'Newly configured election awaiting candidate profiles and publication.',
      status: 'draft',
      startTime: new Date(newStart).toISOString(),
      endTime: new Date(newEnd).toISOString(),
      eligibleVoters: Math.max(1, Number(newEligibleCount) || 1500),
      eligibilityCriteria: newEligibility,
      votingRules: [
        'One vote per verified voter credential.',
        'Ballot choices remain confidential until authorized tallying.',
      ],
      candidates: [],
    });
    setSelectedId(id);
    setNewTitle('');
    setNewDescription('');
    setShowCreateModal(false);
  };

  const handleEditSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!selected) return;
    updateElection(selected.id, {
      title: editTitle,
      description: editDescription,
      eligibilityCriteria: editEligibility,
      startTime: new Date(editStart).toISOString(),
      endTime: new Date(editEnd).toISOString(),
    });
    setShowEditModal(false);
  };

  const handleAddCandidateSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!selected) return;
    const initials = candName
      .trim()
      .split(/\s+/)
      .map((s) => s[0]?.toUpperCase() ?? '')
      .slice(0, 2)
      .join('');
    const candidatePayload: Omit<Candidate, 'id'> = {
      name: candName.trim(),
      affiliation: candAffiliation.trim() || 'Independent',
      roleTitle: candRole.trim() || 'Candidate',
      biography:
        candBio.trim() ||
        (candProfileFile
          ? `Uploaded profile dossier: ${candProfileFile}`
          : 'Candidate profile registered by election administrator.'),
      manifestoSummary: candManifesto.trim() || 'Public service platform summary.',
      avatarInitials: initials || 'VX',
      accentColor: '#2563EB',
    };
    addCandidate(selected.id, candidatePayload);
    setCandName('');
    setCandAffiliation('');
    setCandRole('');
    setCandBio('');
    setCandManifesto('');
    setCandProfileFile('');
    setShowCandidateModal(false);
  };

  const executeConfirmedAction = () => {
    if (!confirmAction) return;
    if (confirmAction.type === 'publish') publishElection(confirmAction.election.id);
    if (confirmAction.type === 'activate') activateElection(confirmAction.election.id);
    if (confirmAction.type === 'close') closeElection(confirmAction.election.id);
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#172B4D]">Election Management</h2>
          <p className="text-sm text-[#64748B]">
            Configure elections, candidate profiles, eligibility rules, and lifecycle transitions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#102A43] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1E3A5F]"
        >
          <Plus className="h-4 w-4" />
          Create Election
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Election List */}
        <div className="space-y-3 lg:col-span-4">
          {elections.map((election) => {
            const isSelected = selected?.id === election.id;
            return (
              <button
                key={election.id}
                type="button"
                onClick={() => setSelectedId(election.id)}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? 'border-[#2563EB] bg-blue-50/40 ring-1 ring-[#2563EB]'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-[#64748B]">
                    {election.category}
                  </span>
                  <StatusBadge status={election.status} />
                </div>
                <h3 className="mt-1.5 text-sm font-semibold text-[#172B4D]">
                  {election.title}
                </h3>
                <div className="mt-3 flex items-center justify-between text-xs text-[#64748B]">
                  <span>{election.candidates.length} candidates</span>
                  <span className="tabular-nums">
                    {election.acceptedBallots.toLocaleString()} /{' '}
                    {election.eligibleVoters.toLocaleString()} ballots
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Election Configuration & Lifecycle */}
        {selected && (
          <div className="space-y-6 lg:col-span-8">
            <Card>
              <CardHeader
                title={selected.title}
                subtitle={`${selected.jurisdiction} • ${selected.category}`}
                action={<StatusBadge status={selected.status} />}
              />
              <div className="space-y-5 p-5">
                <p className="text-sm leading-relaxed text-[#64748B]">
                  {selected.description}
                </p>

                <div className="grid gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#172B4D]">
                      <Calendar className="h-3.5 w-3.5 text-[#2563EB]" />
                      Voting Schedule
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Start: {new Date(selected.startTime).toLocaleString()}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      End: {new Date(selected.endTime).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#172B4D]">
                      <Shield className="h-3.5 w-3.5 text-[#2563EB]" />
                      Eligibility Criteria
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {selected.eligibilityCriteria}
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#172B4D]">
                      Eligible Cohort: {selected.eligibleVoters.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Configuration Review Checklist */}
                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    <FileCheck className="h-4 w-4 text-[#16A34A]" />
                    Configuration Review
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-3 text-xs">
                    <div className="flex items-center gap-1.5 text-[#172B4D]">
                      <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                      Schedule Validated
                    </div>
                    <div className="flex items-center gap-1.5 text-[#172B4D]">
                      <CheckCircle2
                        className={`h-4 w-4 ${
                          selected.candidates.length >= 2
                            ? 'text-[#16A34A]'
                            : 'text-[#F59E0B]'
                        }`}
                      />
                      {selected.candidates.length} Candidates Added
                    </div>
                    <div className="flex items-center gap-1.5 text-[#172B4D]">
                      <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                      Trustee Quorum Attached ({selected.trusteeApprovals.length})
                    </div>
                  </div>
                </div>

                {/* Lifecycle Actions */}
                <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(selected)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#172B4D] hover:bg-slate-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit Details
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCandidateModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#172B4D] hover:bg-slate-50"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Add Candidate
                  </button>

                  {selected.status === 'draft' && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmAction({ type: 'publish', election: selected })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                    >
                      Publish Election
                    </button>
                  )}
                  {(selected.status === 'draft' || selected.status === 'upcoming') && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmAction({ type: 'activate', election: selected })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-green-700"
                    >
                      Activate Election
                    </button>
                  )}
                  {selected.status === 'active' && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmAction({ type: 'close', election: selected })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Close Election
                    </button>
                  )}
                </div>
              </div>
            </Card>

            {/* Candidates List */}
            <Card>
              <CardHeader
                title={`Registered Candidates (${selected.candidates.length})`}
                subtitle="Profiles visible to eligible voters during the active election window"
                action={
                  <button
                    type="button"
                    onClick={() => setShowCandidateModal(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    <Users className="h-3.5 w-3.5" />
                    + Add Candidate
                  </button>
                }
              />
              <div className="divide-y divide-slate-100">
                {selected.candidates.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[#64748B]">
                    No candidates added yet. Click &ldquo;Add Candidate&rdquo; to upload a
                    candidate profile.
                  </div>
                ) : (
                  selected.candidates.map((cand) => (
                    <div key={cand.id} className="flex items-start gap-4 p-5">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: cand.accentColor }}
                      >
                        {cand.avatarInitials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-semibold text-[#172B4D]">
                            {cand.name}
                          </h4>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-[#64748B]">
                            {cand.affiliation}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-[#2563EB]">
                          {cand.roleTitle}
                        </p>
                        <p className="mt-1.5 text-xs text-[#64748B]">{cand.biography}</p>
                        <p className="mt-1 text-xs text-[#172B4D]">
                          <span className="font-semibold">Platform:</span>{' '}
                          {cand.manifestoSummary}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Create Election Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateSubmit}
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl"
          >
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="text-base font-semibold text-[#172B4D]">
                Create New Election
              </h3>
            </div>
            <div className="max-h-[70vh] space-y-4 overflow-y-auto p-5 text-xs">
              <div>
                <label className="font-semibold text-[#172B4D]">Election Title</label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Harborview Ward 3 Special Council Election"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#172B4D]">Category</label>
                  <input
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#172B4D]">Jurisdiction</label>
                  <input
                    value={newJurisdiction}
                    onChange={(e) => setNewJurisdiction(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-[#172B4D]">Description</label>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Election scope and mandate..."
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="font-semibold text-[#172B4D]">
                  Eligibility Criteria
                </label>
                <input
                  value={newEligibility}
                  onChange={(e) => setNewEligibility(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-[#172B4D]">Eligible Voters</label>
                  <input
                    type="number"
                    min={1}
                    value={newEligibleCount}
                    onChange={(e) => setNewEligibleCount(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#172B4D]">Start Date</label>
                  <input
                    type="datetime-local"
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#172B4D]">End Date</label>
                  <input
                    type="datetime-local"
                    value={newEnd}
                    onChange={(e) => setNewEnd(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-[#172B4D]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white"
              >
                Create Draft Election
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Election Modal */}
      {showEditModal && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleEditSubmit}
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl"
          >
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="text-base font-semibold text-[#172B4D]">
                Edit Election Details
              </h3>
            </div>
            <div className="space-y-4 p-5 text-xs">
              <div>
                <label className="font-semibold text-[#172B4D]">Title</label>
                <input
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="font-semibold text-[#172B4D]">Description</label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="font-semibold text-[#172B4D]">
                  Eligibility Criteria
                </label>
                <input
                  value={editEligibility}
                  onChange={(e) => setEditEligibility(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#172B4D]">Start Time</label>
                  <input
                    type="datetime-local"
                    value={editStart}
                    onChange={(e) => setEditStart(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#172B4D]">End Time</label>
                  <input
                    type="datetime-local"
                    value={editEnd}
                    onChange={(e) => setEditEnd(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-[#172B4D]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Candidate Modal */}
      {showCandidateModal && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAddCandidateSubmit}
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl"
          >
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="text-base font-semibold text-[#172B4D]">
                Add Candidate Profile
              </h3>
              <p className="text-xs text-[#64748B]">Target: {selected.title}</p>
            </div>
            <div className="space-y-3.5 p-5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#172B4D]">Full Name</label>
                  <input
                    required
                    value={candName}
                    onChange={(e) => setCandName(e.target.value)}
                    placeholder="e.g., Jordan Reyes"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#172B4D]">Affiliation</label>
                  <input
                    value={candAffiliation}
                    onChange={(e) => setCandAffiliation(e.target.value)}
                    placeholder="e.g., Civic Progress"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-[#172B4D]">Role / Title</label>
                <input
                  value={candRole}
                  onChange={(e) => setCandRole(e.target.value)}
                  placeholder="e.g., Municipal Policy Analyst"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="font-semibold text-[#172B4D]">Biography</label>
                <textarea
                  rows={2}
                  value={candBio}
                  onChange={(e) => setCandBio(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="font-semibold text-[#172B4D]">
                  Manifesto Summary
                </label>
                <input
                  value={candManifesto}
                  onChange={(e) => setCandManifesto(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="font-semibold text-[#172B4D]">
                  Upload Candidate Profile Dossier (PDF/JSON/Image Mock)
                </label>
                <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-[#64748B] hover:border-[#2563EB]">
                  <Upload className="h-4 w-4 text-[#2563EB]" />
                  <span>
                    {candProfileFile || 'Choose local candidate profile file...'}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) =>
                      setCandProfileFile(e.target.files?.[0]?.name ?? '')
                    }
                  />
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setShowCandidateModal(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-[#172B4D]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#102A43] px-4 py-2 text-xs font-semibold text-white"
              >
                Save Candidate
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sensitive Lifecycle Confirmation Modal */}
      <ConfirmModal
        open={Boolean(confirmAction)}
        title={
          confirmAction?.type === 'publish'
            ? 'Publish Election Notice'
            : confirmAction?.type === 'activate'
            ? 'Activate Voting Window'
            : 'Close Election Window'
        }
        description={
          confirmAction?.type === 'publish'
            ? `Publishing "${confirmAction.election.title}" makes the candidate roster and voting schedule visible to eligible voters.`
            : confirmAction?.type === 'activate'
            ? `Activating "${confirmAction?.election.title}" opens live ballot acceptance on the demo registry.`
            : `Closing "${confirmAction?.election.title}" immediately stops ballot acceptance and locks the final ballot count (${confirmAction?.election.acceptedBallots.toLocaleString()}).`
        }
        confirmLabel={
          confirmAction?.type === 'publish'
            ? 'Publish Election'
            : confirmAction?.type === 'activate'
            ? 'Activate Now'
            : 'Confirm Close Election'
        }
        destructive={confirmAction?.type === 'close'}
        onConfirm={executeConfirmedAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
