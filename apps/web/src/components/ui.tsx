import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';

export const VotexLogo: React.FC<{ light?: boolean; compact?: boolean }> = ({
  light = false,
  compact = false,
}) => (
  <div className="flex items-center gap-2.5 select-none">
    <div
      className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
        light
          ? 'border-white/20 bg-white/10 text-white'
          : 'border-[#102A43]/15 bg-[#102A43] text-white'
      }`}
    >
      <ShieldCheck className="h-5 w-5" />
    </div>
    {!compact && (
      <div className="leading-tight">
        <div
          className={`text-base font-bold tracking-tight ${
            light ? 'text-white' : 'text-[#102A43]'
          }`}
        >
          VOTEX
        </div>
        <div
          className={`text-[10px] font-medium tracking-wide uppercase ${
            light ? 'text-slate-300' : 'text-[#64748B]'
          }`}
        >
          Civic Integrity Suite
        </div>
      </div>
    )}
  </div>
);

type BadgeVariant = 'navy' | 'blue' | 'success' | 'warning' | 'error' | 'neutral';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  navy: 'bg-[#102A43]/10 text-[#102A43] border-[#102A43]/20',
  blue: 'bg-blue-50 text-[#2563EB] border-blue-200',
  success: 'bg-green-50 text-[#16A34A] border-green-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  error: 'bg-red-50 text-[#DC2626] border-red-200',
  neutral: 'bg-slate-100 text-[#64748B] border-slate-200',
};

export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}> = ({ children, variant = 'neutral', className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${VARIANT_CLASSES[variant]} ${className}`}
  >
    {children}
  </span>
);

export const statusToBadgeVariant = (status: string): BadgeVariant => {
  const s = status.toLowerCase();
  if (
    s === 'active' ||
    s === 'approved' ||
    s === 'issued' ||
    s === 'confirmed' ||
    s === 'verified' ||
    s === 'published' ||
    s === 'tallied'
  ) {
    return 'success';
  }
  if (s === 'upcoming' || s === 'trustees approved' || s === 'tallying in progress') {
    return 'blue';
  }
  if (
    s.includes('pending') ||
    s.includes('additional') ||
    s === 'closed' ||
    s === 'closure confirmed' ||
    s === 'draft'
  ) {
    return 'warning';
  }
  if (s.includes('reject') || s === 'revoked' || s.includes('failed')) {
    return 'error';
  }
  return 'neutral';
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const variant = statusToBadgeVariant(status);
  const Icon =
    variant === 'success'
      ? CheckCircle2
      : variant === 'error'
      ? XCircle
      : variant === 'warning'
      ? Clock
      : Info;
  return (
    <Badge variant={variant}>
      <Icon className="h-3 w-3" />
      <span className="capitalize">{status}</span>
    </Badge>
  );
};

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div
    className={`rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(16,42,67,0.04)] ${className}`}
  >
    {children}
  </div>
);

export const CardHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}> = ({ title, subtitle, action }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
    <div>
      <h3 className="text-sm font-semibold text-[#172B4D]">{title}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-[#64748B]">{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
);

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  accent?: 'navy' | 'blue' | 'success' | 'warning';
}> = ({ label, value, subtext, icon, accent = 'navy' }) => {
  const iconWrap =
    accent === 'blue'
      ? 'bg-blue-50 text-[#2563EB]'
      : accent === 'success'
      ? 'bg-green-50 text-[#16A34A]'
      : accent === 'warning'
      ? 'bg-amber-50 text-[#F59E0B]'
      : 'bg-slate-100 text-[#102A43]';

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#172B4D] tabular-nums">
            {value}
          </p>
          {subtext && <p className="mt-1 text-xs text-[#64748B]">{subtext}</p>}
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconWrap}`}>
          {icon}
        </div>
      </div>
    </Card>
  );
};

export const DemoBanner: React.FC<{ roleLabel: string }> = ({ roleLabel }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/80 px-4 py-2.5 text-xs text-[#102A43]">
    <div className="flex items-center gap-2">
      <Info className="h-4 w-4 shrink-0 text-[#2563EB]" />
      <span>
        <strong>DEMO DATA &amp; FRONTEND PROTOTYPE:</strong> All blockchain transactions,
        nullifier proofs, and tally verifications shown in this {roleLabel} workspace are
        simulated locally for demonstration.
      </span>
    </div>
    <span className="rounded bg-[#102A43] px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
      UI-ONLY PHASE
    </span>
  </div>
);

export const ConfirmModal: React.FC<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm Action',
  destructive = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                destructive ? 'bg-red-50 text-[#DC2626]' : 'bg-amber-50 text-[#F59E0B]'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-[#172B4D]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1 text-[#64748B] hover:bg-slate-100"
            aria-label="Close confirmation dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-5 py-4 text-sm leading-relaxed text-[#64748B]">
          {description}
        </div>
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 px-5 py-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#172B4D] hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-xs font-semibold text-white ${
              destructive
                ? 'bg-[#DC2626] hover:bg-red-700'
                : 'bg-[#102A43] hover:bg-[#1E3A5F]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
