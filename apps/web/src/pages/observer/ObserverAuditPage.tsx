import React from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  FileCheck2,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { useVotexWeb } from '../../services/VotexWebContext';
import { Card, CardHeader, StatusBadge } from '../../components/ui';

export const ObserverAuditPage: React.FC = () => {
  const { elections, transactions } = useVotexWeb();

  const duplicateEvents = transactions.filter(
    (t) => t.eventType === 'DUPLICATE_NULLIFIER_REJECTED'
  );
  const ballotRecords = transactions.filter(
    (t) => t.eventType === 'BALLOT_COMMITTED'
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#172B4D]">Election Audit</h2>
        <p className="text-sm text-[#64748B]">
          Independent verification of accepted ballot counts, duplicate rejections, closure seals, and tally proofs.
        </p>
      </div>

      {/* Accepted Ballot Count & Closure Verification */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Accepted Ballot Count & Closure Verification"
          subtitle="Cross-check ledger commitments against reported election totals (DEMO DATA)"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Election</th>
                <th className="px-4 py-3">Accepted Ballots</th>
                <th className="px-4 py-3">Closure Verification</th>
                <th className="px-4 py-3">Tally Verification</th>
                <th className="px-4 py-3">Final Audit Ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {elections.map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3 font-semibold text-[#172B4D]">
                    {e.title}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    <span className="font-semibold text-[#16A34A]">
                      {e.acceptedBallots.toLocaleString()}
                    </span>{' '}
                    / {e.eligibleVoters.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    {e.closureConfirmedAt ? (
                      <span className="inline-flex items-center gap-1 text-[#16A34A] font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Sealed {new Date(e.closureConfirmedAt).toLocaleDateString()}
                      </span>
                    ) : (
                      <span className="text-[#64748B]">
                        {e.status === 'active' ? 'Window Open' : 'Pending Closure'}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={e.tallyStatus} />
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#102A43]">
                    {e.auditHashRef}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Duplicate Submission Rejection Viewer */}
        <Card>
          <CardHeader
            title="Duplicate Submission Rejection Events"
            subtitle="Nullifier uniqueness enforcement without exposing voter identity"
          />
          <div className="divide-y divide-slate-100">
            {duplicateEvents.map((ev) => (
              <div key={ev.txRef} className="p-5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-[#DC2626]">
                    <AlertOctagon className="h-4 w-4" />
                    Duplicate Nullifier Blocked
                  </div>
                  <StatusBadge status={ev.status} />
                </div>
                <p className="mt-1.5 text-[#64748B]">
                  Tx: <span className="font-mono text-[#172B4D]">{ev.txRef}</span> •
                  Nullifier: <span className="font-mono">{ev.nullifierHash}</span>
                </p>
                <p className="mt-1 text-[#64748B]">
                  Block #{ev.blockNumber} • {new Date(ev.timestamp).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </Card>

        {/* Encrypted Ballot Record Inspection (Opaque Refs Only) */}
        <Card>
          <CardHeader
            title="Sealed Ballot Record Inspection (DEMO)"
            subtitle="Observers inspect opaque commitment references; decryption is impossible here"
          />
          <div className="divide-y divide-slate-100">
            {ballotRecords.slice(0, 4).map((rec) => (
              <div key={rec.txRef} className="p-5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-[#102A43]">
                    {rec.encryptedBallotRef}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-[#64748B]">
                    <Lock className="h-3 w-3" />
                    OPAQUE (DEMO)
                  </span>
                </div>
                <p className="mt-1 text-[#64748B]">
                  Tx: <span className="font-mono">{rec.txRef}</span> • Block #
                  {rec.blockNumber}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Final Audit Report & Observer Restrictions Summary */}
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#172B4D]">
              <FileCheck2 className="h-4 w-4 text-[#16A34A]" />
              Final Audit Summary &amp; Observer Boundary Compliance
            </div>
            <p className="text-xs text-[#64748B]">
              In accordance with VOTEX observer policy, this portal strictly blocks
              election creation, candidate edits, voter approvals, credential issuance,
              voting, record modification, and individual ballot inspection.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#102A43]">
            <ShieldAlert className="h-4 w-4 text-[#2563EB]" />
            DEMO AUDIT REPORT VERIFIED
          </span>
        </div>
      </Card>
    </div>
  );
};
