import React, { useMemo, useState } from 'react';
import { Box, CheckCircle2, Hash, Lock, Search } from 'lucide-react';
import { useVotexWeb } from '../../services/VotexWebContext';
import { BlockchainTransaction } from '../../types';
import { Card, CardHeader, StatusBadge } from '../../components/ui';

export const ObserverExplorerPage: React.FC = () => {
  const { transactions } = useVotexWeb();
  const [query, setQuery] = useState('');
  const [selectedTx, setSelectedTx] = useState<BlockchainTransaction | null>(
    transactions[0] ?? null
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter(
      (t) =>
        t.txRef.toLowerCase().includes(q) ||
        t.nullifierHash.toLowerCase().includes(q) ||
        String(t.blockNumber).includes(q) ||
        t.eventType.toLowerCase().includes(q)
    );
  }, [transactions, query]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#172B4D]">
          Blockchain Explorer (DEMO DATA)
        </h2>
        <p className="text-sm text-[#64748B]">
          Read-only inspection of transaction references, contract events, and anonymized nullifier status.
        </p>
      </div>

      {/* Search Bar */}
      <Card className="p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by transaction reference (DEMO-TX-...), block number, nullifier hash, or event type..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#2563EB]"
          />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Transaction List */}
        <Card className="overflow-hidden lg:col-span-7">
          <CardHeader
            title={`Ledger Transactions (${filtered.length})`}
            subtitle="Click a transaction to inspect block and nullifier metadata"
          />
          <div className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#64748B]">
                No demo transactions matched your search query.
              </div>
            ) : (
              filtered.map((tx) => (
                <button
                  key={tx.txRef}
                  type="button"
                  onClick={() => setSelectedTx(tx)}
                  className={`flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left text-xs transition hover:bg-slate-50 ${
                    selectedTx?.txRef === tx.txRef ? 'bg-blue-50/50' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-[#102A43]">
                        {tx.txRef}
                      </span>
                      <span className="rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        DEMO
                      </span>
                    </div>
                    <p className="mt-1 text-[#64748B]">
                      {tx.eventType} • Block #{tx.blockNumber}
                    </p>
                  </div>
                  <StatusBadge status={tx.status} />
                </button>
              ))
            )}
          </div>
        </Card>

        {/* Transaction Inspector */}
        <Card className="lg:col-span-5">
          <CardHeader
            title="Transaction Details"
            subtitle="Read-only simulated ledger record"
          />
          {!selectedTx ? (
            <div className="p-8 text-center text-xs text-[#64748B]">
              Select a transaction reference to inspect details.
            </div>
          ) : (
            <div className="space-y-4 p-5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#102A43]">
                  {selectedTx.txRef}
                </span>
                <StatusBadge status={selectedTx.status} />
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[#64748B]">
                    <Box className="h-3.5 w-3.5" />
                    Block Number
                  </span>
                  <span className="font-mono font-semibold text-[#172B4D]">
                    #{selectedTx.blockNumber}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Timestamp</span>
                  <span className="font-mono text-[#172B4D]">
                    {new Date(selectedTx.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Contract Method</span>
                  <span className="font-mono text-[#2563EB]">
                    {selectedTx.contractMethod}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[#64748B]">
                    <Hash className="h-3.5 w-3.5" />
                    Nullifier Status
                  </span>
                  <span className="font-mono font-semibold text-[#172B4D]">
                    {selectedTx.nullifierHash}
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 p-3.5">
                <div className="flex items-center gap-1.5 font-semibold text-[#172B4D]">
                  <Lock className="h-3.5 w-3.5 text-[#102A43]" />
                  Voter Identity &amp; Ballot Choice Protection
                </div>
                <p className="mt-1 text-[#64748B]">
                  Nullifier records prevent duplicate submissions without linking to any
                  voter identity. Reference payload:{' '}
                  <span className="font-mono text-[#172B4D]">
                    {selectedTx.encryptedBallotRef}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-[#16A34A]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified against simulated DEMO ledger state.
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
