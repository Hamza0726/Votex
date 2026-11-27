import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useVotexWeb } from '../../services/VotexWebContext';
import {
  Card,
  CardHeader,
  ConfirmModal,
  StatusBadge,
} from '../../components/ui';

export const AdminTallyPage: React.FC = () => {
  const {
    elections,
    closeElection,
    confirmClosure,
    initiateTally,
    toggleTrusteeApproval,
    publishVerifiedResults,
  } = useVotexWeb();

  const [selectedId, setSelectedId] = useState<string>(elections[0]?.id ?? '');
  const target = elections.find((e) => e.id === selectedId) ?? elections[0];

  const [modalAction, setModalAction] = useState<
    null | 'close' | 'confirmClosure' | 'initiateTally' | 'publish'
  >(null);

  if (!target) return null;

  const allTrusteesApproved =
    target.trusteeApprovals.length > 0 &&
    target.trusteeApprovals.every((t) => t.approved);

  const handleConfirm = () => {
    if (modalAction === 'close') closeElection(target.id);
    if (modalAction === 'confirmClosure') confirmClosure(target.id);
    if (modalAction === 'initiateTally') initiateTally(target.id);
    if (modalAction === 'publish') publishVerifiedResults(target.id);
    setModalAction(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#172B4D]">
            Election Closure &amp; Authorized Tallying
          </h2>
          <p className="text-sm text-[#64748B]">
            Step-by-step closure verification, trustee quorum sign-off, and official result publication.
          </p>
        </div>
        <select
          value={target.id}
          onChange={(e) => setSelectedId(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172B4D]"
        >
          {elections.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title} ({e.status})
            </option>
          ))}
        </select>
      </div>

      {/* Prototype Boundary Notice */}
      <div className="flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
        <Lock className="h-4 w-4 shrink-0 text-[#F59E0B]" />
        <span>
          <strong>UI Workflow Prototype Only:</strong> No actual threshold decryption
          or cryptographic key management is executed. Trustee approvals and tally
          publication below simulate the authorization workflow using DEMO DATA.
        </span>
      </div>

      {/* Stepper Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        {[
          {
            step: '1. Close Election',
            done: target.status === 'closed' || target.status === 'tallied',
            desc: 'Halt ballot intake',
          },
          {
            step: '2. Confirm Closure',
            done:
              target.tallyStatus === 'Closure Confirmed' ||
              target.tallyStatus === 'Tallying In Progress' ||
              target.tallyStatus === 'Trustees Approved' ||
              target.tallyStatus === 'Published',
            desc: 'Lock final count',
          },
          {
            step: '3. Initiate Tally',
            done:
              target.tallyStatus === 'Tallying In Progress' ||
              target.tallyStatus === 'Trustees Approved' ||
              target.tallyStatus === 'Published',
            desc: 'Open trustee sign-off',
          },
          {
            step: '4. Trustee Quorum',
            done: allTrusteesApproved || target.tallyStatus === 'Published',
            desc: `${target.trusteeApprovals.filter((t) => t.approved).length}/${target.trusteeApprovals.length} approved`,
          },
          {
            step: '5. Publish Results',
            done: target.tallyStatus === 'Published',
            desc: 'Official public tally',
          },
        ].map((item) => (
          <Card key={item.step} className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#172B4D]">
                {item.step}
              </span>
              {item.done ? (
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
              ) : (
                <Circle className="h-4 w-4 text-slate-300" />
              )}
            </div>
            <p className="mt-1 text-[11px] text-[#64748B]">{item.desc}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <Card className="lg:col-span-6">
          <CardHeader
            title="Workflow Controls"
            subtitle={`Current Tally Status: ${target.tallyStatus}`}
            action={<StatusBadge status={target.status} />}
          />
          <div className="space-y-4 p-5 text-xs">
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5">
              <div>
                <span className="text-[11px] text-[#64748B]">Accepted Ballots</span>
                <p className="text-lg font-bold text-[#172B4D] tabular-nums">
                  {target.acceptedBallots.toLocaleString()}
                </p>
              </div>
              <div>
                <span className="text-[11px] text-[#64748B]">Audit Reference</span>
                <p className="font-mono text-xs font-semibold text-[#102A43]">
                  {target.auditHashRef}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={target.status !== 'active'}
                onClick={() => setModalAction('close')}
                className="w-full rounded-lg bg-[#DC2626] px-4 py-2.5 font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Step 1: Close Active Election
              </button>

              <button
                type="button"
                disabled={
                  target.status !== 'closed' || target.tallyStatus !== 'Not Started'
                }
                onClick={() => setModalAction('confirmClosure')}
                className="w-full rounded-lg bg-[#102A43] px-4 py-2.5 font-semibold text-white hover:bg-[#1E3A5F] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Step 2: Confirm Election Closure Seal
              </button>

              <button
                type="button"
                disabled={target.tallyStatus !== 'Closure Confirmed'}
                onClick={() => setModalAction('initiateTally')}
                className="w-full rounded-lg bg-[#2563EB] px-4 py-2.5 font-semibold text-white hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Step 3: Initiate Authorized Tallying Process
              </button>

              <button
                type="button"
                disabled={
                  !allTrusteesApproved || target.tallyStatus === 'Published'
                }
                onClick={() => setModalAction('publish')}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-4 py-2.5 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Sparkles className="h-4 w-4" />
                Step 5: Publish Verified Results
              </button>
            </div>
          </div>
        </Card>

        {/* Trustee Approval Quorum */}
        <Card className="lg:col-span-6">
          <CardHeader
            title="Trustee Quorum Approval Status"
            subtitle="Simulated multi-trustee sign-off required before result publication"
          />
          <div className="divide-y divide-slate-100">
            {target.trusteeApprovals.map((tr) => (
              <div
                key={tr.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 font-semibold text-[#172B4D]">
                    <ShieldCheck
                      className={`h-4 w-4 ${
                        tr.approved ? 'text-[#16A34A]' : 'text-slate-400'
                      }`}
                    />
                    {tr.name}
                  </div>
                  <p className="text-[#64748B]">
                    {tr.role} •{' '}
                    <span className="font-mono text-[11px]">{tr.keyShareLabel}</span>
                  </p>
                  {tr.approvedAt && (
                    <p className="mt-0.5 font-mono text-[11px] text-[#16A34A]">
                      Approved {new Date(tr.approvedAt).toLocaleString()}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  disabled={
                    target.tallyStatus !== 'Tallying In Progress' &&
                    target.tallyStatus !== 'Trustees Approved'
                  }
                  onClick={() => toggleTrusteeApproval(target.id, tr.id)}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    tr.approved
                      ? 'border border-green-200 bg-green-50 text-[#16A34A]'
                      : 'bg-[#102A43] text-white hover:bg-[#1E3A5F]'
                  }`}
                >
                  {tr.approved ? 'Approved (Demo)' : 'Simulate Approval'}
                </button>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Published Verified Results Preview */}
      {target.status === 'tallied' && target.tallyStatus === 'Published' && (
        <Card>
          <CardHeader
            title="Published Verified Election Results (DEMO DATA)"
            subtitle={`Officially published ${
              target.publishedAt ? new Date(target.publishedAt).toLocaleString() : ''
            }`}
          />
          <div className="divide-y divide-slate-100">
            {[...target.candidates]
              .sort((a, b) => (b.verifiedVotes ?? 0) - (a.verifiedVotes ?? 0))
              .map((c, idx) => {
                const votes = c.verifiedVotes ?? 0;
                const pct =
                  target.acceptedBallots > 0
                    ? ((votes / target.acceptedBallots) * 100).toFixed(1)
                    : '0.0';
                return (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-[#102A43]">
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-[#172B4D]">
                          {c.name}
                        </div>
                        <div className="text-xs text-[#64748B]">{c.affiliation}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-[#172B4D] tabular-nums">
                        {votes.toLocaleString()} votes ({pct}%)
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </Card>
      )}

      <ConfirmModal
        open={Boolean(modalAction)}
        title={
          modalAction === 'close'
            ? 'Close Election Window'
            : modalAction === 'confirmClosure'
            ? 'Confirm Election Closure Seal'
            : modalAction === 'initiateTally'
            ? 'Initiate Authorized Tallying'
            : 'Publish Verified Results'
        }
        description={
          modalAction === 'close'
            ? `Close "${target.title}" immediately? No further ballots will be accepted.`
            : modalAction === 'confirmClosure'
            ? `Confirm final ballot count of ${target.acceptedBallots.toLocaleString()} ballots and seal the election state?`
            : modalAction === 'initiateTally'
            ? 'Initiate the simulated multi-trustee tally authorization workflow?'
            : 'Publish verified candidate totals publicly to voters and observers?'
        }
        confirmLabel="Confirm"
        destructive={modalAction === 'close'}
        onConfirm={handleConfirm}
        onCancel={() => setModalAction(null)}
      />
    </div>
  );
};
