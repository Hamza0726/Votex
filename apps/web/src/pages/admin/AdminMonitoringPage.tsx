import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Clock,
  Lock,
  Pause,
  Play,
  Radio,
  ShieldCheck,
  Users,
  Vote,
} from 'lucide-react';
import { useVotexWeb } from '../../services/VotexWebContext';
import { Card, CardHeader, StatCard, StatusBadge } from '../../components/ui';

export const AdminMonitoringPage: React.FC = () => {
  const { elections, transactions, simulateLiveBallot } = useVotexWeb();
  const activeElections = elections.filter((e) => e.status === 'active');
  const [selectedId, setSelectedId] = useState<string>(
    activeElections[0]?.id ?? elections[0]?.id ?? ''
  );
  const [autoStream, setAutoStream] = useState(false);

  const target =
    elections.find((e) => e.id === selectedId) ?? activeElections[0] ?? elections[0];

  useEffect(() => {
    if (!autoStream || !target || target.status !== 'active') return;
    const timer = setInterval(() => {
      simulateLiveBallot(target.id);
    }, 4500);
    return () => clearInterval(timer);
  }, [autoStream, target, simulateLiveBallot]);

  const electionTx = transactions.filter((t) => t.electionId === target?.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#172B4D]">
            Live Election Monitoring
          </h2>
          <p className="text-sm text-[#64748B]">
            Monitor active turnout, blockchain events, and submission health without exposing ballot choices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={target?.id ?? ''}
            onChange={(e) => setSelectedId(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172B4D]"
          >
            {elections.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title} ({e.status})
              </option>
            ))}
          </select>

          {target?.status === 'active' && (
            <>
              <button
                type="button"
                onClick={() => simulateLiveBallot(target.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                <Radio className="h-3.5 w-3.5" />
                Simulate Ballot Event (Demo)
              </button>
              <button
                type="button"
                onClick={() => setAutoStream((s) => !s)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold ${
                  autoStream
                    ? 'border-green-300 bg-green-50 text-[#16A34A]'
                    : 'border-slate-200 bg-white text-[#172B4D]'
                }`}
              >
                {autoStream ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Auto Stream ON
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    Auto Stream OFF
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {target && (
        <>
          {/* Privacy Assurance Notice */}
          <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-[#64748B]">
            <Lock className="h-4 w-4 shrink-0 text-[#102A43]" />
            <span>
              <strong>Ballot Secrecy Enforced:</strong> Candidate-wise vote counts are
              strictly hidden while the election is open. Only aggregate participation and
              anonymized transaction events are displayed.
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Eligible Voters"
              value={target.eligibleVoters.toLocaleString()}
              subtext={target.jurisdiction}
              icon={<Users className="h-5 w-5" />}
              accent="navy"
            />
            <StatCard
              label="Accepted Ballot Count"
              value={target.acceptedBallots.toLocaleString()}
              subtext="Verified unique nullifiers (DEMO)"
              icon={<Vote className="h-5 w-5" />}
              accent="success"
            />
            <StatCard
              label="Participation Rate"
              value={`${target.participationRate}%`}
              subtext="Of eligible voter roll"
              icon={<Activity className="h-5 w-5" />}
              accent="blue"
            />
            <StatCard
              label="Failed Submissions"
              value={target.failedSubmissions}
              subtext="Duplicate or malformed attempts blocked"
              icon={<AlertOctagon className="h-5 w-5" />}
              accent="warning"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Timeline */}
            <Card className="lg:col-span-5">
              <CardHeader
                title="Election Timeline & Status"
                action={<StatusBadge status={target.status} />}
              />
              <div className="space-y-4 p-5 text-xs">
                <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5">
                  <div className="flex items-center justify-between font-semibold text-[#172B4D]">
                    <span>Turnout Progress</span>
                    <span className="tabular-nums">{target.participationRate}%</span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-[#2563EB] transition-all"
                      style={{ width: `${Math.min(100, target.participationRate)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[#64748B]">
                    {target.acceptedBallots.toLocaleString()} of{' '}
                    {target.eligibleVoters.toLocaleString()} eligible voters have cast an
                    accepted ballot.
                  </p>
                </div>

                <div className="space-y-3 border-l-2 border-slate-200 pl-4">
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-[#172B4D]">
                      <Clock className="h-3.5 w-3.5 text-[#2563EB]" />
                      Window Opens
                    </div>
                    <p className="text-[#64748B]">
                      {new Date(target.startTime).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-[#172B4D]">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" />
                      Current Phase
                    </div>
                    <p className="capitalize text-[#64748B]">{target.status}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-[#172B4D]">
                      <Clock className="h-3.5 w-3.5 text-[#F59E0B]" />
                      Scheduled Deadline
                    </div>
                    <p className="text-[#64748B]">
                      {new Date(target.endTime).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Recent Blockchain Events */}
            <Card className="lg:col-span-7">
              <CardHeader
                title="Recent Blockchain Events (DEMO DATA)"
                subtitle="Anonymized ledger feed — no voter identity or candidate selection revealed"
              />
              <div className="divide-y divide-slate-100">
                {electionTx.slice(0, 8).map((tx) => (
                  <div
                    key={tx.txRef}
                    className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-[#102A43]">
                          {tx.txRef}
                        </span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-[#64748B]">
                          Block #{tx.blockNumber}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[#64748B]">
                        {tx.eventType} • Nullifier:{' '}
                        <span className="font-mono">{tx.nullifierHash}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={tx.status} />
                      <p className="mt-1 font-mono text-[11px] text-[#64748B]">
                        {new Date(tx.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};
