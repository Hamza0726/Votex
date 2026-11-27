import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  KeyRound,
  Lock,
  Search,
  ShieldAlert,
  UserCheck,
  UserX,
} from 'lucide-react';
import { useVotexWeb } from '../../services/VotexWebContext';
import { VoterRecord } from '../../types';
import { Card, CardHeader, ConfirmModal, StatusBadge } from '../../components/ui';

export const AdminVotersPage: React.FC = () => {
  const {
    voters,
    elections,
    reviewVoter,
    issueCredential,
    revokeCredential,
  } = useVotexWeb();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [credFilter, setCredFilter] = useState<string>('ALL');
  const [selectedVoter, setSelectedVoter] = useState<VoterRecord | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [confirmRevoke, setConfirmRevoke] = useState<VoterRecord | null>(null);

  const filtered = useMemo(() => {
    return voters.filter((v) => {
      const q = query.trim().toLowerCase();
      const matchesQ =
        !q ||
        v.fullName.toLowerCase().includes(q) ||
        v.voterCode.toLowerCase().includes(q) ||
        v.district.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'ALL' || v.registrationStatus === statusFilter;
      const matchesCred = credFilter === 'ALL' || v.credentialStatus === credFilter;
      return matchesQ && matchesStatus && matchesCred;
    });
  }, [voters, query, statusFilter, credFilter]);

  const openReview = (v: VoterRecord) => {
    setSelectedVoter(v);
    setReviewNotes(v.reviewNotes ?? '');
  };

  const activeSelectedVoter =
    voters.find((v) => v.id === selectedVoter?.id) ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#172B4D]">Voter Management</h2>
          <p className="text-sm text-[#64748B]">
            Review voter eligibility, registration queues, and digital credential lifecycle.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#64748B]">
          <Lock className="h-3.5 w-3.5 text-[#102A43]" />
          <span>PII Masked by Role-Based Access Policy</span>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by voter code, name, or ward/district..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#2563EB]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#172B4D]"
          >
            <option value="ALL">All Registration Statuses</option>
            <option value="Pending verification">Pending verification</option>
            <option value="Approved">Approved</option>
            <option value="Additional verification required">
              Additional verification required
            </option>
            <option value="Rejected">Rejected</option>
          </select>
          <select
            value={credFilter}
            onChange={(e) => setCredFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#172B4D]"
          >
            <option value="ALL">All Credential Statuses</option>
            <option value="Issued">Issued</option>
            <option value="Pending">Pending</option>
            <option value="Not Issued">Not Issued</option>
            <option value="Revoked">Revoked</option>
          </select>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Directory Table */}
        <Card className="overflow-hidden lg:col-span-7">
          <CardHeader
            title={`Voter Directory (${filtered.length} shown of 1,500+ Cohort)`}
            subtitle="Click any voter row to review documents and credential status"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-4 py-3">Voter</th>
                  <th className="px-4 py-3">District</th>
                  <th className="px-4 py-3">Registration</th>
                  <th className="px-4 py-3">Credential</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((v) => (
                  <tr
                    key={v.id}
                    onClick={() => openReview(v)}
                    className={`cursor-pointer transition hover:bg-slate-50 ${
                      activeSelectedVoter?.id === v.id ? 'bg-blue-50/50' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#172B4D]">{v.fullName}</div>
                      <div className="font-mono text-[11px] text-[#64748B]">
                        {v.voterCode}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#64748B]">{v.district}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={v.registrationStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={v.credentialStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openReview(v);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#102A43] hover:bg-slate-100"
                      >
                        <Eye className="h-3 w-3" />
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Registration Review & Credential Panel */}
        <Card className="lg:col-span-5">
          <CardHeader
            title="Registration Review & Credential Control"
            subtitle="Role-restricted eligibility & credential workflow"
          />
          {!activeSelectedVoter ? (
            <div className="p-8 text-center text-xs text-[#64748B]">
              Select a voter from the directory to review registration evidence,
              approve/reject eligibility, or manage credential issuance.
            </div>
          ) : (
            <div className="space-y-4 p-5 text-xs">
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-[#172B4D]">
                    {activeSelectedVoter.fullName}
                  </h3>
                  <p className="font-mono text-[11px] text-[#64748B]">
                    {activeSelectedVoter.voterCode} • {activeSelectedVoter.district}
                  </p>
                </div>
                <StatusBadge status={activeSelectedVoter.registrationStatus} />
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-lg bg-[#F8FAFC] p-3 border border-slate-200">
                <div>
                  <span className="text-[10px] uppercase text-[#64748B]">
                    Masked Contact
                  </span>
                  <p className="font-medium text-[#172B4D]">
                    {activeSelectedVoter.emailMasked}
                  </p>
                  <p className="text-[#64748B]">{activeSelectedVoter.phoneMasked}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-[#64748B]">
                    Device Anchor
                  </span>
                  <p className="font-mono font-medium text-[#172B4D]">
                    {activeSelectedVoter.deviceIdMasked ?? 'Not Bound'}
                  </p>
                  <p className="text-[#64748B]">
                    Cred: {activeSelectedVoter.credentialStatus}
                  </p>
                </div>
              </div>

              <div>
                <span className="font-semibold text-[#172B4D]">
                  Eligible Elections ({activeSelectedVoter.eligibleElectionIds.length})
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {activeSelectedVoter.eligibleElectionIds.length === 0 ? (
                    <span className="text-[#64748B]">None assigned</span>
                  ) : (
                    activeSelectedVoter.eligibleElectionIds.map((eid) => {
                      const el = elections.find((x) => x.id === eid);
                      return (
                        <span
                          key={eid}
                          className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-[#172B4D]"
                        >
                          {el?.title ?? eid}
                        </span>
                      );
                    })
                  )}
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#172B4D]">
                  Officer Review Notes
                </label>
                <textarea
                  rows={2}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Add verification or rejection rationale..."
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2.5 text-xs"
                />
              </div>

              {/* Registration Review Actions */}
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Registration Decision
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      reviewVoter(activeSelectedVoter.id, 'Approved', reviewNotes)
                    }
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#16A34A] px-2.5 py-2 text-[11px] font-semibold text-white hover:bg-green-700"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      reviewVoter(
                        activeSelectedVoter.id,
                        'Additional verification required',
                        reviewNotes
                      )
                    }
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-2 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    More Info
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      reviewVoter(activeSelectedVoter.id, 'Rejected', reviewNotes)
                    }
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#DC2626] px-2.5 py-2 text-[11px] font-semibold text-white hover:bg-red-700"
                  >
                    <UserX className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </div>

              {/* Credential Lifecycle */}
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Credential Lifecycle (No Private Keys Exposed)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={
                      activeSelectedVoter.registrationStatus !== 'Approved' ||
                      activeSelectedVoter.credentialStatus === 'Issued'
                    }
                    onClick={() => issueCredential(activeSelectedVoter.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    Issue Credential
                  </button>
                  <button
                    type="button"
                    disabled={activeSelectedVoter.credentialStatus === 'Revoked'}
                    onClick={() => setConfirmRevoke(activeSelectedVoter)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-[#DC2626] hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Revoke Credential
                  </button>
                </div>
                {activeSelectedVoter.credentialStatus === 'Issued' && (
                  <div className="flex items-center gap-1.5 text-[11px] text-[#16A34A]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Credential active (status anchored in demo registry).
                  </div>
                )}
              </div>
            </div>
          )}
        </Card>
      </div>

      <ConfirmModal
        open={Boolean(confirmRevoke)}
        title="Revoke Voter Digital Credential"
        description={`Revoking the credential for ${confirmRevoke?.voterCode} (${confirmRevoke?.fullName}) immediately prevents future ballot submission with that device anchor until reissued.`}
        confirmLabel="Confirm Revocation"
        destructive
        onConfirm={() => {
          if (confirmRevoke) revokeCredential(confirmRevoke.id, reviewNotes);
          setConfirmRevoke(null);
        }}
        onCancel={() => setConfirmRevoke(null)}
      />
    </div>
  );
};
