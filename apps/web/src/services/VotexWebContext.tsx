import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AuditLogEntry,
  BlockchainTransaction,
  Candidate,
  Election,
  VoterRecord,
  WebRole,
} from '../types';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_ELECTIONS,
  INITIAL_TRANSACTIONS,
  INITIAL_VOTERS,
} from '../mock-data/votexData';

interface AuthSession {
  isAuthenticated: boolean;
  role: WebRole;
  email: string;
  displayName: string;
  sessionId: string;
  loggedInAt: string;
  twoFactorVerified: boolean;
}

interface VotexWebState {
  session: AuthSession;
  elections: Election[];
  voters: VoterRecord[];
  transactions: BlockchainTransaction[];
  auditLogs: AuditLogEntry[];
}

interface VotexWebContextValue extends VotexWebState {
  login: (email: string, role: WebRole) => void;
  logout: () => void;
  switchRoleDevOnly: (role: WebRole) => void;
  createElection: (
    payload: Omit<
      Election,
      | 'id'
      | 'acceptedBallots'
      | 'failedSubmissions'
      | 'participationRate'
      | 'tallyStatus'
      | 'trusteeApprovals'
      | 'auditHashRef'
    >
  ) => string;
  updateElection: (id: string, patch: Partial<Election>) => void;
  addCandidate: (electionId: string, candidate: Omit<Candidate, 'id'>) => void;
  publishElection: (id: string) => void;
  activateElection: (id: string) => void;
  closeElection: (id: string) => void;
  confirmClosure: (id: string) => void;
  initiateTally: (id: string) => void;
  toggleTrusteeApproval: (electionId: string, trusteeId: string) => void;
  publishVerifiedResults: (id: string) => void;
  reviewVoter: (
    voterId: string,
    decision: 'Approved' | 'Rejected' | 'Additional verification required',
    notes?: string
  ) => void;
  issueCredential: (voterId: string) => void;
  revokeCredential: (voterId: string, reason?: string) => void;
  simulateLiveBallot: (electionId: string) => void;
  resetDemoState: () => void;
}

const STORAGE_KEY = 'votex_web_demo_state_v1';

const DEFAULT_SESSION: AuthSession = {
  isAuthenticated: false,
  role: 'admin',
  email: 'e.mercer@votex.civic',
  displayName: 'Elena Mercer',
  sessionId: 'SESS-VTX-8841',
  loggedInAt: new Date().toISOString(),
  twoFactorVerified: false,
};

const INITIAL_STATE: VotexWebState = {
  session: DEFAULT_SESSION,
  elections: INITIAL_ELECTIONS,
  voters: INITIAL_VOTERS,
  transactions: INITIAL_TRANSACTIONS,
  auditLogs: INITIAL_AUDIT_LOGS,
};

const VotexWebContext = createContext<VotexWebContextValue | null>(null);

const randomHex = (len: number) => {
  const chars = '0123456789ABCDEF';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
};

export const VotexWebProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<VotexWebState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as VotexWebState;
      }
    } catch {
      // Ignore storage errors and use defaults
    }
    return INITIAL_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const appendAudit = (
    prev: VotexWebState,
    action: string,
    target: string,
    details: string,
    txRef?: string
  ): AuditLogEntry[] => [
    {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      actor: prev.session.displayName,
      actorRole: 'Administrator',
      action,
      target,
      details,
      txRef,
    },
    ...prev.auditLogs,
  ];

  const login = (email: string, role: WebRole) => {
    setState((prev) => ({
      ...prev,
      session: {
        isAuthenticated: true,
        role,
        email,
        displayName:
          role === 'admin'
            ? 'E. Mercer (Election Administrator)'
            : 'M. Lindholm (Independent Observer)',
        sessionId: `SESS-VTX-${Math.floor(1000 + Math.random() * 9000)}`,
        loggedInAt: new Date().toISOString(),
        twoFactorVerified: true,
      },
    }));
  };

  const logout = () => {
    setState((prev) => ({
      ...prev,
      session: { ...DEFAULT_SESSION, isAuthenticated: false },
    }));
  };

  const switchRoleDevOnly = (role: WebRole) => {
    setState((prev) => ({
      ...prev,
      session: {
        ...prev.session,
        isAuthenticated: true,
        role,
        email: role === 'admin' ? 'e.mercer@votex.civic' : 'observer@civicwatch.org',
        displayName:
          role === 'admin'
            ? 'E. Mercer (Election Administrator)'
            : 'M. Lindholm (Independent Observer)',
        twoFactorVerified: true,
      },
    }));
  };

  const createElection: VotexWebContextValue['createElection'] = (payload) => {
    const id = `elec-${Date.now()}`;
    setState((prev) => {
      const created: Election = {
        ...payload,
        id,
        acceptedBallots: 0,
        failedSubmissions: 0,
        participationRate: 0,
        tallyStatus: 'Not Started',
        auditHashRef: `DEMO-AUDIT-${randomHex(6)}`,
        trusteeApprovals: [
          {
            id: `tr-${Date.now()}-1`,
            name: 'Dr. Arthur Pendelton',
            role: 'Chief Electoral Commissioner',
            approved: false,
            keyShareLabel: 'DEMO-SHARE-01',
          },
          {
            id: `tr-${Date.now()}-2`,
            name: 'Hon. Clara Lin',
            role: 'Judicial Oversight Observer',
            approved: false,
            keyShareLabel: 'DEMO-SHARE-02',
          },
          {
            id: `tr-${Date.now()}-3`,
            name: 'Prof. Samuel Okafor',
            role: 'Independent Audit Representative',
            approved: false,
            keyShareLabel: 'DEMO-SHARE-03',
          },
        ],
      };
      return {
        ...prev,
        elections: [created, ...prev.elections],
        auditLogs: appendAudit(
          prev,
          'Created Election Draft',
          payload.title,
          `Configured election for ${payload.jurisdiction} with ${payload.candidates.length} candidates.`
        ),
      };
    });
    return id;
  };

  const updateElection = (id: string, patch: Partial<Election>) => {
    setState((prev) => ({
      ...prev,
      elections: prev.elections.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      auditLogs: appendAudit(
        prev,
        'Updated Election Configuration',
        prev.elections.find((e) => e.id === id)?.title ?? id,
        'Modified election metadata, schedule, or eligibility parameters.'
      ),
    }));
  };

  const addCandidate = (electionId: string, candidate: Omit<Candidate, 'id'>) => {
    setState((prev) => ({
      ...prev,
      elections: prev.elections.map((e) =>
        e.id === electionId
          ? {
              ...e,
              candidates: [
                ...e.candidates,
                { ...candidate, id: `cand-${Date.now()}` },
              ],
            }
          : e
      ),
      auditLogs: appendAudit(
        prev,
        'Added Candidate Profile',
        candidate.name,
        `Added to election ${prev.elections.find((e) => e.id === electionId)?.title ?? electionId}.`
      ),
    }));
  };

  const publishElection = (id: string) => {
    setState((prev) => ({
      ...prev,
      elections: prev.elections.map((e) =>
        e.id === id ? { ...e, status: 'upcoming' } : e
      ),
      auditLogs: appendAudit(
        prev,
        'Published Election Notice',
        prev.elections.find((e) => e.id === id)?.title ?? id,
        'Moved election from Draft to Upcoming public schedule.'
      ),
    }));
  };

  const activateElection = (id: string) => {
    const txRef = `DEMO-TX-0x${randomHex(12)}`;
    setState((prev) => {
      const target = prev.elections.find((e) => e.id === id);
      const newTx: BlockchainTransaction = {
        txRef,
        blockNumber: (prev.transactions[0]?.blockNumber ?? 482914) + 1,
        timestamp: new Date().toISOString(),
        electionId: id,
        electionTitle: target?.title ?? id,
        eventType: 'ELECTION_ACTIVATED',
        status: 'Verified',
        nullifierHash: 'N/A (Governance Event)',
        contractMethod: 'activateElectionWindowDemo()',
        encryptedBallotRef: `STATE-OPEN-${target?.eligibleVoters ?? 0}-ELIGIBLE`,
        isDemo: true,
      };
      return {
        ...prev,
        elections: prev.elections.map((e) =>
          e.id === id ? { ...e, status: 'active' } : e
        ),
        transactions: [newTx, ...prev.transactions],
        auditLogs: appendAudit(
          prev,
          'Activated Election',
          target?.title ?? id,
          'Opened voting window for credentialed voters (DEMO).',
          txRef
        ),
      };
    });
  };

  const closeElection = (id: string) => {
    const txRef = `DEMO-TX-0x${randomHex(12)}`;
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.elections.find((e) => e.id === id);
      const newTx: BlockchainTransaction = {
        txRef,
        blockNumber: (prev.transactions[0]?.blockNumber ?? 482914) + 1,
        timestamp: now,
        electionId: id,
        electionTitle: target?.title ?? id,
        eventType: 'ELECTION_CLOSED',
        status: 'Verified',
        nullifierHash: 'N/A (Governance Event)',
        contractMethod: 'closeElectionWindowDemo()',
        encryptedBallotRef: `FINAL-COUNT-${target?.acceptedBallots ?? 0}`,
        isDemo: true,
      };
      return {
        ...prev,
        elections: prev.elections.map((e) =>
          e.id === id
            ? {
                ...e,
                status: 'closed',
                tallyStatus: 'Not Started',
              }
            : e
        ),
        transactions: [newTx, ...prev.transactions],
        auditLogs: appendAudit(
          prev,
          'Closed Election Window',
          target?.title ?? id,
          `Stopped ballot acceptance at ${target?.acceptedBallots ?? 0} accepted ballots.`,
          txRef
        ),
      };
    });
  };

  const confirmClosure = (id: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      elections: prev.elections.map((e) =>
        e.id === id
          ? { ...e, tallyStatus: 'Closure Confirmed', closureConfirmedAt: now }
          : e
      ),
      auditLogs: appendAudit(
        prev,
        'Confirmed Election Closure',
        prev.elections.find((e) => e.id === id)?.title ?? id,
        'Verified ballot box seal integrity prior to tally initiation.'
      ),
    }));
  };

  const initiateTally = (id: string) => {
    setState((prev) => ({
      ...prev,
      elections: prev.elections.map((e) =>
        e.id === id ? { ...e, tallyStatus: 'Tallying In Progress' } : e
      ),
      auditLogs: appendAudit(
        prev,
        'Initiated Authorized Tally Process',
        prev.elections.find((e) => e.id === id)?.title ?? id,
        'Requested trustee quorum sign-off (simulated UI workflow).'
      ),
    }));
  };

  const toggleTrusteeApproval = (electionId: string, trusteeId: string) => {
    setState((prev) => ({
      ...prev,
      elections: prev.elections.map((e) => {
        if (e.id !== electionId) return e;
        const updatedTrustees = e.trusteeApprovals.map((t) =>
          t.id === trusteeId
            ? {
                ...t,
                approved: !t.approved,
                approvedAt: !t.approved ? new Date().toISOString() : undefined,
              }
            : t
        );
        const allApproved = updatedTrustees.every((t) => t.approved);
        return {
          ...e,
          trusteeApprovals: updatedTrustees,
          tallyStatus: allApproved ? 'Trustees Approved' : 'Tallying In Progress',
        };
      }),
    }));
  };

  const publishVerifiedResults = (id: string) => {
    const txRef = `DEMO-TX-0x${randomHex(12)}`;
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.elections.find((e) => e.id === id);
      const updatedElections = prev.elections.map((e) => {
        if (e.id !== id) return e;
        const total = e.acceptedBallots;
        // Distribute deterministic mock tally totaling `total`
        let remaining = total;
        const talliedCandidates = e.candidates.map((c, idx) => {
          if (idx === e.candidates.length - 1) {
            return { ...c, verifiedVotes: remaining };
          }
          const share = Math.round(
            remaining * (idx === 0 ? 0.36 : 0.32 / Math.max(1, e.candidates.length - idx))
          );
          const votes = Math.min(remaining, Math.max(0, share));
          remaining -= votes;
          return { ...c, verifiedVotes: votes };
        });
        return {
          ...e,
          status: 'tallied' as const,
          tallyStatus: 'Published' as const,
          publishedAt: now,
          candidates: talliedCandidates,
        };
      });

      const newTx: BlockchainTransaction = {
        txRef,
        blockNumber: (prev.transactions[0]?.blockNumber ?? 482914) + 1,
        timestamp: now,
        electionId: id,
        electionTitle: target?.title ?? id,
        eventType: 'TALLY_VERIFIED',
        status: 'Verified',
        nullifierHash: 'N/A (Quorum Tally)',
        contractMethod: 'publishAuthorizedTallyDemo()',
        encryptedBallotRef: `TALLY-PROOF-${randomHex(8)}`,
        isDemo: true,
      };

      return {
        ...prev,
        elections: updatedElections,
        transactions: [newTx, ...prev.transactions],
        auditLogs: appendAudit(
          prev,
          'Published Verified Results',
          target?.title ?? id,
          'Authorized aggregate results published after trustee quorum approval (DEMO).',
          txRef
        ),
      };
    });
  };

  const reviewVoter: VotexWebContextValue['reviewVoter'] = (
    voterId,
    decision,
    notes
  ) => {
    setState((prev) => {
      const voter = prev.voters.find((v) => v.id === voterId);
      return {
        ...prev,
        voters: prev.voters.map((v) =>
          v.id === voterId
            ? {
                ...v,
                registrationStatus: decision,
                reviewNotes: notes ?? v.reviewNotes,
                credentialStatus:
                  decision === 'Approved' && v.credentialStatus === 'Pending'
                    ? 'Not Issued'
                    : v.credentialStatus,
              }
            : v
        ),
        auditLogs: appendAudit(
          prev,
          `Voter Registration: ${decision}`,
          voter ? `${voter.voterCode} (${voter.fullName})` : voterId,
          notes ?? `Updated registration status to ${decision}.`
        ),
      };
    });
  };

  const issueCredential = (voterId: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const voter = prev.voters.find((v) => v.id === voterId);
      return {
        ...prev,
        voters: prev.voters.map((v) =>
          v.id === voterId
            ? {
                ...v,
                credentialStatus: 'Issued',
                credentialIssuedAt: now,
                deviceIdMasked: v.deviceIdMasked ?? `AND-DEV-***${randomHex(3)}`,
              }
            : v
        ),
        auditLogs: appendAudit(
          prev,
          'Issued Digital Voter Credential',
          voter ? `${voter.voterCode}` : voterId,
          'Authorized credential anchor issuance (DEMO DATA).'
        ),
      };
    });
  };

  const revokeCredential = (voterId: string, reason?: string) => {
    setState((prev) => {
      const voter = prev.voters.find((v) => v.id === voterId);
      return {
        ...prev,
        voters: prev.voters.map((v) =>
          v.id === voterId
            ? {
                ...v,
                credentialStatus: 'Revoked',
                reviewNotes: reason ?? 'Credential revoked by administrator.',
              }
            : v
        ),
        auditLogs: appendAudit(
          prev,
          'Revoked Digital Credential',
          voter ? `${voter.voterCode}` : voterId,
          reason ?? 'Revoked voter credential access.'
        ),
      };
    });
  };

  const simulateLiveBallot = (electionId: string) => {
    const txRef = `DEMO-TX-0x${randomHex(12)}`;
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.elections.find((e) => e.id === electionId);
      if (!target || target.status !== 'active') return prev;
      const nextBallots = Math.min(target.eligibleVoters, target.acceptedBallots + 1);
      const nextRate = Number(((nextBallots / target.eligibleVoters) * 100).toFixed(1));
      const newTx: BlockchainTransaction = {
        txRef,
        blockNumber: (prev.transactions[0]?.blockNumber ?? 482914) + 1,
        timestamp: now,
        electionId,
        electionTitle: target.title,
        eventType: 'BALLOT_COMMITTED',
        status: 'Confirmed',
        nullifierHash: `0x${randomHex(4).toLowerCase()}...${randomHex(4).toLowerCase()}`,
        contractMethod: 'submitSealedBallotDemo()',
        encryptedBallotRef: `DEMO-CIPHER-BLOB-0x${randomHex(4)}...${randomHex(4)}`,
        isDemo: true,
      };
      return {
        ...prev,
        elections: prev.elections.map((e) =>
          e.id === electionId
            ? { ...e, acceptedBallots: nextBallots, participationRate: nextRate }
            : e
        ),
        transactions: [newTx, ...prev.transactions],
      };
    });
  };

  const resetDemoState = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      ...INITIAL_STATE,
      session: { ...state.session },
    });
  };

  return (
    <VotexWebContext.Provider
      value={{
        ...state,
        login,
        logout,
        switchRoleDevOnly,
        createElection,
        updateElection,
        addCandidate,
        publishElection,
        activateElection,
        closeElection,
        confirmClosure,
        initiateTally,
        toggleTrusteeApproval,
        publishVerifiedResults,
        reviewVoter,
        issueCredential,
        revokeCredential,
        simulateLiveBallot,
        resetDemoState,
      }}
    >
      {children}
    </VotexWebContext.Provider>
  );
};

export const useVotexWeb = () => {
  const ctx = useContext(VotexWebContext);
  if (!ctx) throw new Error('useVotexWeb must be used within VotexWebProvider');
  return ctx;
};
