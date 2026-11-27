import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useVotexWeb } from '../../services/VotexWebContext';
import { Card, CardHeader, StatusBadge } from '../../components/ui';

export const AdminAuditPage: React.FC = () => {
  const { elections, transactions, auditLogs } = useVotexWeb();
  const [txQuery, setTxQuery] = useState('');
  const [exportStatus, setExportStatus] = useState('');

  const filteredTx = transactions.filter((t) => {
    const q = txQuery.trim().toLowerCase();
    return (
      !q ||
      t.txRef.toLowerCase().includes(q) ||
      t.eventType.toLowerCase().includes(q) ||
      t.electionTitle.toLowerCase().includes(q)
    );
  });

  const handleExportReport = (format: 'json' | 'csv') => {
    const summary = {
      generatedAt: new Date().toISOString(),
      mode: 'DEMO_DATA_FRONTEND_PROTOTYPE',
      elections: elections.map((e) => ({
        id: e.id,
        title: e.title,
        status: e.status,
        eligibleVoters: e.eligibleVoters,
        acceptedBallots: e.acceptedBallots,
        participationRate: e.participationRate,
        auditHashRef: e.auditHashRef,
      })),
      auditLogCount: auditLogs.length,
      transactionCount: transactions.length,
    };

    const content =
      format === 'json'
        ? JSON.stringify(summary, null, 2)
        : [
            'Election ID,Title,Status,Eligible,Accepted Ballots,Participation %,Audit Reference',
            ...summary.elections.map(
              (e) =>
                `"${e.id}","${e.title}","${e.status}",${e.eligibleVoters},${e.acceptedBallots},${e.participationRate},"${e.auditHashRef}"`
            ),
          ].join('\n');

    const blob = new Blob([content], {
      type: format === 'json' ? 'application/json' : 'text/csv',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `votex-demo-audit-report.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    setExportStatus(`Exported votex-demo-audit-report.${format}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#172B4D]">Audit &amp; Reports</h2>
          <p className="text-sm text-[#64748B]">
            Transaction reference inspection, administrative logs, and exportable compliance reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExportReport('csv')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#172B4D] hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV Report
          </button>
          <button
            type="button"
            onClick={() => handleExportReport('json')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#102A43] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E3A5F]"
          >
            <FileText className="h-3.5 w-3.5" />
            Export JSON Audit Bundle
          </button>
        </div>
      </div>

      {exportStatus && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-2.5 text-xs font-medium text-[#16A34A]">
          <CheckCircle2 className="h-4 w-4" />
          {exportStatus}
        </div>
      )}

      {/* Election Summary & Result Verification */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Election Summary & Result Verification"
          subtitle="Aggregate verification status across all configured elections"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-4 py-3">Election</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Ballots / Eligible</th>
                <th className="px-4 py-3">Tally Verification</th>
                <th className="px-4 py-3">Audit Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {elections.map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3 font-semibold text-[#172B4D]">
                    {e.title}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={e.status} />
                  </td>
                  <td className="px-4 py-3 tabular-nums text-[#64748B]">
                    {e.acceptedBallots.toLocaleString()} /{' '}
                    {e.eligibleVoters.toLocaleString()} ({e.participationRate}%)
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
        {/* Blockchain Transaction Reference Viewer */}
        <Card>
          <CardHeader
            title="Blockchain Transaction References (DEMO)"
            subtitle="Search transaction hashes, events, or election titles"
          />
          <div className="border-b border-slate-100 p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
              <input
                type="text"
                value={txQuery}
                onChange={(e) => setTxQuery(e.target.value)}
                placeholder="Filter by txRef or event..."
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>
          <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
            {filteredTx.map((tx) => (
              <div key={tx.txRef} className="px-5 py-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-[#102A43]">
                    {tx.txRef}
                  </span>
                  <StatusBadge status={tx.status} />
                </div>
                <p className="mt-1 text-[#64748B]">
                  {tx.eventType} • Block #{tx.blockNumber} •{' '}
                  {new Date(tx.timestamp).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </Card>

        {/* Administrative Audit Logs */}
        <Card>
          <CardHeader
            title="Administrative Audit Logs"
            subtitle="Chronological record of operator and quorum actions"
          />
          <div className="max-h-[440px] divide-y divide-slate-100 overflow-y-auto">
            {auditLogs.map((log) => (
              <div key={log.id} className="px-5 py-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-semibold text-[#172B4D]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#2563EB]" />
                    {log.action}
                  </div>
                  <span className="font-mono text-[11px] text-[#64748B]">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="mt-1 text-[#64748B]">
                  <strong>{log.actor}</strong> → {log.target}: {log.details}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
