import React from 'react';
import {
  Activity,
  Eye,
  Lock,
  ShieldCheck,
  Users,
  Vote,
} from 'lucide-react';
import { useVotexWeb } from '../../services/VotexWebContext';
import { Card, CardHeader, StatCard, StatusBadge } from '../../components/ui';

export const ObserverDashboardPage: React.FC = () => {
  const { elections, transactions } = useVotexWeb();
  const activeElections = elections.filter((e) => e.status === 'active');
  const flagship = activeElections[0] ?? elections[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#172B4D]">
            Observer Overview
          </h2>
          <p className="text-sm text-[#64748B]">
            Read-only independent verification of active elections and anonymized ledger telemetry.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
          <Lock className="h-3.5 w-3.5" />
          Read-Only Observer Privileges Enforced
        </span>
      </div>

      {flagship && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Active Elections"
            value={activeElections.length}
            subtext={`Primary: ${flagship.status.toUpperCase()}`}
            icon={<Eye className="h-5 w-5" />}
            accent="navy"
          />
          <StatCard
            label="Eligible Voter Count"
            value={flagship.eligibleVoters.toLocaleString()}
            subtext={flagship.jurisdiction}
            icon={<Users className="h-5 w-5" />}
            accent="navy"
          />
          <StatCard
            label="Total Accepted Ballots"
            value={flagship.acceptedBallots.toLocaleString()}
            subtext="Verified unique nullifier proofs (DEMO)"
            icon={<Vote className="h-5 w-5" />}
            accent="success"
          />
          <StatCard
            label="Participation Rate"
            value={`${flagship.participationRate}%`}
            subtext="Aggregate turnout only"
            icon={<Activity className="h-5 w-5" />}
            accent="blue"
          />
        </div>
      )}

      {/* Active & Tracked Elections (Read-Only) */}
      <Card>
        <CardHeader
          title="Monitored Elections"
          subtitle="Candidate-wise vote counts remain sealed until closure & trustee authorization"
        />
        <div className="divide-y divide-slate-100">
          {elections.map((e) => (
            <div
              key={e.id}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-[#172B4D]">{e.title}</h3>
                  <StatusBadge status={e.status} />
                </div>
                <p className="mt-1 text-xs text-[#64748B]">
                  {e.category} • {e.jurisdiction} • {e.candidates.length} candidates
                </p>
              </div>
              <div className="text-right text-xs">
                <div className="font-bold text-[#172B4D] tabular-nums">
                  {e.acceptedBallots.toLocaleString()} /{' '}
                  {e.eligibleVoters.toLocaleString()} ballots ({e.participationRate}%)
                </div>
                <div className="font-mono text-[11px] text-[#64748B]">
                  Audit Ref: {e.auditHashRef}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Recent Blockchain Activity */}
      <Card>
        <CardHeader
          title="Recent Blockchain Activity (DEMO DATA)"
          subtitle="Publicly verifiable ledger events — zero voter identities or ballot choices exposed"
        />
        <div className="divide-y divide-slate-100">
          {transactions.slice(0, 6).map((tx) => (
            <div
              key={tx.txRef}
              className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span className="font-mono font-semibold text-[#102A43]">
                    {tx.txRef}
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-[#64748B]">
                    Block #{tx.blockNumber}
                  </span>
                </div>
                <p className="mt-0.5 text-[#64748B]">
                  {tx.eventType} • {tx.electionTitle}
                </p>
              </div>
              <div className="text-right">
                <StatusBadge status={tx.status} />
                <p className="mt-1 font-mono text-[11px] text-[#64748B]">
                  {new Date(tx.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
