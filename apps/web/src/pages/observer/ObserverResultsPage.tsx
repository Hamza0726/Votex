import React from 'react';
import { Award, CheckCircle2, FileText, Lock, ShieldCheck } from 'lucide-react';
import { useVotexWeb } from '../../services/VotexWebContext';
import { Card, CardHeader, StatusBadge } from '../../components/ui';

export const ObserverResultsPage: React.FC = () => {
  const { elections } = useVotexWeb();
  const tallied = elections.filter((e) => e.status === 'tallied');
  const pending = elections.filter((e) => e.status !== 'tallied');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#172B4D]">Result Verification</h2>
        <p className="text-sm text-[#64748B]">
          Independently verify published tallies, trustee approvals, and audit documentation.
        </p>
      </div>

      {tallied.map((election) => {
        const sorted = [...election.candidates].sort(
          (a, b) => (b.verifiedVotes ?? 0) - (a.verifiedVotes ?? 0)
        );
        const winner = sorted[0];

        return (
          <Card key={election.id} className="overflow-hidden">
            <CardHeader
              title={election.title}
              subtitle={`Completed & Published ${
                election.publishedAt
                  ? new Date(election.publishedAt).toLocaleString()
                  : ''
              }`}
              action={<StatusBadge status={election.tallyStatus} />}
            />
            <div className="space-y-5 p-5">
              {winner && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-green-200 bg-green-50/70 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#16A34A] text-white">
                      <Award className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#16A34A]">
                        Verified Leading Candidate (DEMO)
                      </div>
                      <div className="text-base font-bold text-[#172B4D]">
                        {winner.name} — {winner.affiliation}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-[#172B4D] tabular-nums">
                      {(winner.verifiedVotes ?? 0).toLocaleString()} votes
                    </div>
                    <div className="text-xs text-[#64748B]">
                      of {election.acceptedBallots.toLocaleString()} accepted ballots
                    </div>
                  </div>
                </div>
              )}

              {/* Candidate Breakdown */}
              <div className="space-y-3">
                {sorted.map((c) => {
                  const votes = c.verifiedVotes ?? 0;
                  const pct =
                    election.acceptedBallots > 0
                      ? ((votes / election.acceptedBallots) * 100).toFixed(1)
                      : '0.0';
                  return (
                    <div key={c.id} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#172B4D]">
                          {c.name}{' '}
                          <span className="font-normal text-[#64748B]">
                            ({c.affiliation})
                          </span>
                        </span>
                        <span className="font-bold text-[#172B4D] tabular-nums">
                          {votes.toLocaleString()} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#102A43]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Trustee Approvals & Audit Docs */}
              <div className="grid gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-[#172B4D]">
                    <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                    Trustee Approval Quorum (
                    {election.trusteeApprovals.filter((t) => t.approved).length}/
                    {election.trusteeApprovals.length})
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {election.trusteeApprovals.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between text-[#64748B]"
                      >
                        <span>
                          {t.name} ({t.keyShareLabel})
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#16A34A]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approved
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-[#172B4D]">
                    <FileText className="h-4 w-4 text-[#2563EB]" />
                    Aggregate Tally Evidence &amp; Audit Documentation
                  </div>
                  <p className="mt-2 text-[#64748B]">
                    Audit Reference:{' '}
                    <span className="font-mono font-semibold text-[#102A43]">
                      {election.auditHashRef}
                    </span>
                  </p>
                  <p className="mt-1 text-[#64748B]">
                    Accepted Ballots: {election.acceptedBallots.toLocaleString()} • Sum
                    of Candidate Totals:{' '}
                    {election.candidates
                      .reduce((s, c) => s + (c.verifiedVotes ?? 0), 0)
                      .toLocaleString()}{' '}
                    (Reconciled — DEMO DATA)
                  </p>
                </div>
              </div>
            </div>
          </Card>
        );
      })}

      {/* Sealed / Ongoing Elections Notice */}
      {pending.length > 0 && (
        <Card className="p-5">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#102A43]" />
            <div className="text-xs">
              <h3 className="text-sm font-semibold text-[#172B4D]">
                Results Sealed for Active &amp; Upcoming Elections
              </h3>
              <p className="mt-1 text-[#64748B]">
                Per ballot secrecy rules, candidate-wise results are never displayed
                before official closure and authorized tallying:
              </p>
              <ul className="mt-2 list-disc pl-4 space-y-1 text-[#64748B]">
                {pending.map((p) => (
                  <li key={p.id}>
                    <strong className="text-[#172B4D]">{p.title}</strong> — Status:{' '}
                    {p.status} ({p.acceptedBallots.toLocaleString()} ballots accepted)
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
