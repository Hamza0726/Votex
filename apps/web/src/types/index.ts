export type WebRole = 'admin' | 'observer';

export type ElectionStatus = 'draft' | 'upcoming' | 'active' | 'closed' | 'tallied';

export type RegistrationStatus =
  | 'Pending verification'
  | 'Approved'
  | 'Rejected'
  | 'Additional verification required';

export type CredentialStatus = 'Issued' | 'Not Issued' | 'Pending' | 'Revoked';

export type TallyStatus = 'Not Started' | 'Closure Confirmed' | 'Tallying In Progress' | 'Trustees Approved' | 'Published';

export interface Candidate {
  id: string;
  name: string;
  affiliation: string;
  roleTitle: string;
  biography: string;
  manifestoSummary: string;
  avatarInitials: string;
  accentColor: string;
  /** Only populated once election status is 'tallied' and authorized */
  verifiedVotes?: number;
}

export interface TrusteeApproval {
  id: string;
  name: string;
  role: string;
  approved: boolean;
  approvedAt?: string;
  keyShareLabel: string;
}

export interface Election {
  id: string;
  title: string;
  category: string;
  description: string;
  jurisdiction: string;
  status: ElectionStatus;
  startTime: string;
  endTime: string;
  eligibleVoters: number;
  acceptedBallots: number;
  failedSubmissions: number;
  participationRate: number;
  eligibilityCriteria: string;
  votingRules: string[];
  candidates: Candidate[];
  tallyStatus: TallyStatus;
  trusteeApprovals: TrusteeApproval[];
  closureConfirmedAt?: string;
  publishedAt?: string;
  auditHashRef: string;
}

export interface VoterRecord {
  id: string;
  voterCode: string;
  fullName: string;
  emailMasked: string;
  phoneMasked: string;
  district: string;
  registrationStatus: RegistrationStatus;
  eligibleElectionIds: string[];
  credentialStatus: CredentialStatus;
  credentialIssuedAt?: string;
  deviceIdMasked?: string;
  submittedAt: string;
  reviewNotes?: string;
}

export interface BlockchainTransaction {
  txRef: string;
  blockNumber: number;
  timestamp: string;
  electionId: string;
  electionTitle: string;
  eventType:
    | 'BALLOT_COMMITTED'
    | 'DUPLICATE_NULLIFIER_REJECTED'
    | 'ELECTION_ACTIVATED'
    | 'ELECTION_CLOSED'
    | 'TALLY_VERIFIED'
    | 'CREDENTIAL_ANCHOR_UPDATED';
  status: 'Confirmed' | 'Rejected (Duplicate)' | 'Verified';
  nullifierHash: string;
  contractMethod: string;
  encryptedBallotRef: string;
  isDemo: true;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: 'Administrator' | 'System' | 'Trustee Quorum';
  action: string;
  target: string;
  details: string;
  txRef?: string;
}
