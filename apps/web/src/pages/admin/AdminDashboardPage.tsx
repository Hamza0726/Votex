import React from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  ShieldCheck,
  UserCheck,
  Users,
  Vote,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useVotexWeb } from '../../services/VotexWebContext';
import { Card, CardHeader, StatCard, StatusBadge } from '../../components/ui';
import {
  PARTICIPATION_TIMELINE,
  VOTER_REGISTRATION_STATS,
} from '../../mock-data/votexData';

export const AdminDashboardPage: React.FC = () => {
  const { elections, voters, auditLogs } = useVotexWeb();

  const activeElections = elections.filter((e) => e.status === 'active');
  const completedElections = elections.filter(
    (e) => e.status === 'closed' || e.status === 'tallied'
  );
  const flagshipElection = elections[0];

  // Baseline civic roll of 1,500 eligible voters + live roster adjustments
  const approvedSampleCount = voters.filter(
    (v) => v.registrationStatus === 'Approved'
  ).length;
  const pendingSampleCount = voters.filter(
    (v) =>
      v.registrationStatus === 'Pending verification' ||
      v.registrationStatus === 'Additional verification required'
  ).length;

  const totalRegisteredVoters = 1500 + pendingSampleCount + 19; // 1500 approved + pending + rejected baseline
  const totalApprovedVoters = 1496 + approvedSampleCount; // reflects live approvals around 1,500
  const totalPendingRegistrations = 12 + pendingSampleCount;
  const totalAcceptedBallots = elections.reduce(
    (sum, e) => sum + e.acceptedBallots,
    0
  );

  const electionActivityChartData = elections.map((e) => ({
    name: e.title.split(' ').slice(0, 2).join(' '),
    accepted: e.acceptedBallots,
    eligible: e.eligibleVoters,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#172B4D]">
            Administrator Overview
          </h2>
          <p className="text-sm text-[#64748B]">
            Real-time governance metrics across voter registries and active elections.
          </p>
        </div>
        {flagshipElection && (
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs">
            <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
            <span className="font-medium text-[#172B4D]">
              Flagship Election: {flagshipElection.acceptedBallots.toLocaleString()} /{' '}
              {flagshipElection.eligibleVoters.toLocaleString()} ballots (
              {flagshipElection.participationRate}%)
            </span>
          </div>
        )}
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Registered Voters"
          value={totalRegisteredVoters.toLocaleString()}
          subtext="District civic roll (Demo Cohort)"
          icon={<Users className="h-5 w-5" />}
          accent="navy"
        />
        <StatCard
          label="Approved Voters"
          value={totalApprovedVoters.toLocaleString()}
          subtext="Eligible for credentialed voting"
          icon={<UserCheck className="h-5 w-5" />}
          accent="success"
        />
        <StatCard
          label="Pending Registrations"
          value={totalPendingRegistrations}
          subtext={`${pendingSampleCount} awaiting action in review queue`}
          icon={<Clock className="h-5 w-5" />}
          accent="warning"
        />
        <StatCard
          label="Active Elections"
          value={activeElections.length}
          subtext="Open for encrypted ballot submission"
          icon={<Activity className="h-5 w-5" />}
          accent="blue"
        />
        <StatCard
          label="Completed Elections"
          value={completedElections.length}
          subtext="Closed or officially tallied"
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="navy"
        />
        <StatCard
          label="Total Accepted Ballots"
          value={totalAcceptedBallots.toLocaleString()}
          subtext={`Flagship: ${flagshipElection?.acceptedBallots.toLocaleString() ?? 0} (${flagshipElection?.participationRate ?? 0}%)`}
          icon={<Vote className="h-5 w-5" />}
          accent="blue"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Voter Registration Statistics"
            subtitle="Cumulative approved vs. pending & rejected registrations (7-day demo)"
          />
          <div className="h-72 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={VOTER_REGISTRATION_STATS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="approved" name="Approved" fill="#102A43" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="rejected" name="Rejected" fill="#DC2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Election Participation Trajectory"
            subtitle="Hourly ballot acceptance reaching 1,248 / 1,500 (83.2%)"
          />
          <div className="h-72 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PARTICIPATION_TIMELINE}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="hour" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="ballots"
                  name="Accepted Ballots"
                  stroke="#2563EB"
                  fill="#DBEAFE"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Election-wise activity + Recent Admin Activities */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Election-Wise Activity"
            subtitle="Accepted ballots vs. eligible cohort"
          />
          <div className="h-72 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={electionActivityChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={100}
                  tick={{ fontSize: 11, fill: '#172B4D' }}
                />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="eligible" name="Eligible" fill="#CBD5E1" radius={[0, 4, 4, 0]} />
                <Bar dataKey="accepted" name="Accepted" fill="#16A34A" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader
            title="Recent Administrative Activities"
            subtitle="Immutable audit trail of governance actions"
          />
          <div className="divide-y divide-slate-100">
            {auditLogs.slice(0, 6).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-start justify-between gap-2 px-5 py-3.5"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
                    <span className="text-sm font-semibold text-[#172B4D]">
                      {log.action}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B]">
                    <span className="font-medium text-[#172B4D]">{log.target}</span> —{' '}
                    {log.details}
                  </p>
                </div>
                <div className="text-right">
                  <StatusBadge status={log.actorRole} />
                  <p className="mt-1 font-mono text-[11px] text-[#64748B]">
                    {new Date(log.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
