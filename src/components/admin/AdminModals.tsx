'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  History,
  Pencil,
  ShieldCheck,
  Trash2,
  UserPlus,
  XCircle,
} from 'lucide-react';
import {
  ModalShell,
  StatusBanner,
  UI_BTN_DANGER_CLS,
  UI_BTN_PRIMARY_CLS,
  UI_BTN_SECONDARY_CLS,
  UI_INPUT_CLS,
  UI_SELECT_CLS,
  UI_TEXTAREA_CLS,
} from '@/src/components/ui/WorkspacePrimitives';
import { isAdminEmail, isValidGmailAddress, normalizeEmail } from '@/src/lib/validation';
import type {
  AdminAuditLogRecord,
  ApprovedUserRecord,
  SignupRequestRecord,
} from '@/src/types/bcs';
import {
  BCS_BATCH_OPTIONS,
  formatAuditActionLabel,
  formatRelativeTime,
  formatTimestamp,
  getAuditActionTone,
  getInitials,
  parseBulkGmailInput,
} from './adminUtils';

export type InspectedSubject =
  | { kind: 'request'; request: SignupRequestRecord; approvedMatch?: ApprovedUserRecord }
  | { kind: 'user'; user: ApprovedUserRecord; requestMatch?: SignupRequestRecord };

interface UserDetailModalProps {
  subject: InspectedSubject | null;
  onClose: () => void;
  auditLogs: AdminAuditLogRecord[];
  busy: boolean;
  onApproveRequest: (req: SignupRequestRecord, note: string) => void;
  onDeclineRequest: (req: SignupRequestRecord, note: string) => void;
  onEditUser: (user: ApprovedUserRecord) => void;
  onRevokeUser: (user: ApprovedUserRecord) => void;
  onDeleteRequest: (req: SignupRequestRecord) => void;
}

export function UserDetailModal({
  subject,
  onClose,
  auditLogs,
  busy,
  onApproveRequest,
  onDeclineRequest,
  onEditUser,
  onRevokeUser,
  onDeleteRequest,
}: UserDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState('');

  const email = subject
    ? subject.kind === 'request'
      ? subject.request.email
      : subject.user.email
    : '';
  const displayName = subject
    ? subject.kind === 'request'
      ? subject.request.displayName
      : subject.user.displayName
    : '';
  const targetBcs = subject
    ? subject.kind === 'request'
      ? subject.request.targetBcs
      : subject.user.targetBcs
    : '';

  useEffect(() => {
    setCopied(false);
    setNote(
      subject?.kind === 'request'
        ? subject.request.reviewNote || ''
        : ''
    );
  }, [subject]);

  const relatedLogs = useMemo(() => {
    if (!email) return [];
    const targetLower = normalizeEmail(email);
    return auditLogs.filter(
      (log) => normalizeEmail(log.targetEmail || '') === targetLower
    );
  }, [auditLogs, email]);

  if (!subject) return null;

  const isAdmin = isAdminEmail(email);
  const requestRecord =
    subject.kind === 'request' ? subject.request : subject.requestMatch;
  const approvedRecord =
    subject.kind === 'user' ? subject.user : subject.approvedMatch;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <ModalShell
      open={Boolean(subject)}
      onClose={onClose}
      closeDisabled={busy}
      title={displayName || 'Candidate Profile'}
      subtitle={email}
      maxWidthClass="max-w-2xl"
      icon={
        <span className="text-xs font-bold font-mono-tabular">
          {getInitials(displayName, email)}
        </span>
      }
      footer={
        <>
          {subject.kind === 'request' && requestRecord && (
            <>
              {requestRecord.status !== 'approved' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onApproveRequest(requestRecord, note)}
                  className={`${UI_BTN_PRIMARY_CLS} text-xs`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Approve Access</span>
                </button>
              )}
              {requestRecord.status !== 'declined' && !isAdmin && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onDeclineRequest(requestRecord, note)}
                  className={`${UI_BTN_DANGER_CLS} text-xs`}
                >
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Decline</span>
                </button>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => onDeleteRequest(requestRecord)}
                className={`${UI_BTN_SECONDARY_CLS} text-xs`}
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Delete Log</span>
              </button>
            </>
          )}

          {subject.kind === 'user' && approvedRecord && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => onEditUser(approvedRecord)}
                className={`${UI_BTN_SECONDARY_CLS} text-xs`}
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Profile</span>
              </button>
              {!isAdmin && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onRevokeUser(approvedRecord)}
                  className={`${UI_BTN_DANGER_CLS} text-xs`}
                >
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Revoke Access</span>
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className={`${UI_BTN_SECONDARY_CLS} text-xs`}
          >
            Close
          </button>
        </>
      }
    >
      {/* Account Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
            <span className="font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1">
              {isAdmin && <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />}
              {isAdmin ? 'Administrator' : 'Candidate'}
            </span>
            <span className="text-[var(--ink-muted)]" aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[var(--ink-secondary)]">{targetBcs}</span>
            <span className="text-[var(--ink-muted)]" aria-hidden="true">·</span>
            <span
              className={`font-semibold capitalize ${
                approvedRecord
                  ? 'text-[var(--accent-ink)]'
                  : requestRecord?.status === 'declined'
                    ? 'text-[var(--danger-ink)]'
                    : 'text-[var(--warning-ink)]'
              }`}
            >
              {approvedRecord ? 'Allowlisted' : requestRecord?.status || 'Unknown'}
            </span>
          </div>
          <div className="text-xs font-mono-tabular text-[var(--accent-ink)] break-all">
            {email}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleCopyEmail()}
          className={`${UI_BTN_SECONDARY_CLS} min-h-[34px] text-xs px-3 py-1.5`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copy Email</span>
            </>
          )}
        </button>
      </div>

      {/* Metadata Grid */}
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs pb-4 border-b border-[var(--border-hairline)]">
        <div>
          <dt className="text-[var(--ink-muted)] font-medium">Allowlist Status</dt>
          <dd className="text-[var(--ink-primary)] font-semibold mt-0.5">
            {approvedRecord
              ? `Approved by ${approvedRecord.approvedBy}`
              : 'Not currently allowlisted'}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--ink-muted)] font-medium">Target BCS Cycle</dt>
          <dd className="font-mono-tabular text-[var(--ink-primary)] font-semibold mt-0.5">
            {targetBcs}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--ink-muted)] font-medium">
            {approvedRecord ? 'Joined Allowlist' : 'Request Submitted'}
          </dt>
          <dd className="font-mono-tabular text-[var(--ink-secondary)] mt-0.5">
            {formatTimestamp(approvedRecord ? approvedRecord.createdAt : requestRecord?.createdAt)}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--ink-muted)] font-medium">Last Updated</dt>
          <dd className="font-mono-tabular text-[var(--ink-secondary)] mt-0.5">
            {formatTimestamp(approvedRecord ? approvedRecord.updatedAt : requestRecord?.updatedAt)}
          </dd>
        </div>
      </dl>

      {/* Sign-up Request Notes */}
      {requestRecord && (
        <div className="space-y-3 pb-4 border-b border-[var(--border-hairline)]">
          <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
            Sign-Up Application Details
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[var(--ink-muted)]">
              <span>Status:</span>
              <span className="font-semibold capitalize text-[var(--ink-primary)]">
                {requestRecord.status}
              </span>
              {requestRecord.reviewedBy && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Reviewed by {requestRecord.reviewedBy}</span>
                </>
              )}
            </div>
            {requestRecord.note ? (
              <p className="text-[var(--ink-secondary)] bg-[var(--bg-surface-soft)] px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] leading-relaxed">
                {requestRecord.note}
              </p>
            ) : (
              <p className="text-[var(--ink-muted)]">No applicant note provided.</p>
            )}
          </div>

          {subject.kind === 'request' && (
            <div>
              <label
                htmlFor="detail-review-note"
                className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1"
              >
                Admin Review Note
              </label>
              <input
                id="detail-review-note"
                type="text"
                maxLength={400}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional note saved with approve / decline decision..."
                className={`${UI_INPUT_CLS} text-xs`}
              />
            </div>
          )}
        </div>
      )}

      {/* Scoped Audit Timeline */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-[var(--accent-ink)]" aria-hidden="true" />
            <span>Governance History ({relatedLogs.length})</span>
          </h3>
        </div>
        {relatedLogs.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)]">
            No audit events recorded for this account in the recent log window.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-xl overflow-hidden">
            {relatedLogs.slice(0, 12).map((log) => (
              <div key={log.id} className="px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-2">
                    <span className={`font-semibold ${getAuditActionTone(log.action)}`}>
                      {formatAuditActionLabel(log.action)}
                    </span>
                    <span className="text-[var(--ink-muted)]" aria-hidden="true">·</span>
                    <span className="text-[var(--ink-primary)] break-words">{log.summary}</span>
                  </div>
                  <div className="text-[11px] font-mono-tabular text-[var(--ink-muted)]">
                    By {log.actorEmail}
                  </div>
                </div>
                <span className="text-[11px] font-mono-tabular text-[var(--ink-muted)] shrink-0">
                  {formatRelativeTime(log.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ModalShell>
  );
}

interface EditUserModalProps {
  user: ApprovedUserRecord | null;
  saving: boolean;
  onClose: () => void;
  onSave: (user: ApprovedUserRecord, updates: { displayName: string; targetBcs: string }) => Promise<void>;
}

export function EditUserModal({ user, saving, onClose, onSave }: EditUserModalProps) {
  const [displayName, setDisplayName] = useState('');
  const [targetBcs, setTargetBcs] = useState('47th BCS');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
      setTargetBcs(user.targetBcs || '47th BCS');
      setError(null);
    }
  }, [user]);

  if (!user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = displayName.trim();
    if (!cleanName) {
      setError('Display name is required.');
      return;
    }
    setError(null);
    try {
      await onSave(user, { displayName: cleanName, targetBcs });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update user profile.');
    }
  };

  return (
    <ModalShell
      open={Boolean(user)}
      onClose={onClose}
      closeDisabled={saving}
      title="Edit User Profile"
      subtitle={user.email}
      maxWidthClass="max-w-md"
      icon={<Pencil className="w-4 h-4" aria-hidden="true" />}
      footer={
        <>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className={`${UI_BTN_SECONDARY_CLS} text-xs`}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="edit-approved-user-form"
            disabled={saving}
            className={`${UI_BTN_PRIMARY_CLS} text-xs`}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </>
      }
    >
      <form id="edit-approved-user-form" onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {error && <StatusBanner tone="danger" message={error} />}
        <div>
          <label
            htmlFor="edit-user-email"
            className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1"
          >
            Gmail Address (Immutable)
          </label>
          <input
            id="edit-user-email"
            type="email"
            readOnly
            value={user.email}
            className={`${UI_INPUT_CLS} font-mono-tabular opacity-70 cursor-not-allowed`}
          />
        </div>

        <div>
          <label
            htmlFor="edit-user-name"
            className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1"
          >
            Full Name
          </label>
          <input
            id="edit-user-name"
            type="text"
            required
            maxLength={120}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Candidate full name"
            className={UI_INPUT_CLS}
          />
        </div>

        <div>
          <label
            htmlFor="edit-user-batch"
            className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1"
          >
            Target BCS Batch
          </label>
          <select
            id="edit-user-batch"
            value={targetBcs}
            onChange={(e) => setTargetBcs(e.target.value)}
            className={`w-full ${UI_SELECT_CLS}`}
          >
            {BCS_BATCH_OPTIONS.map((batch) => (
              <option key={batch} value={batch}>
                {batch}
              </option>
            ))}
            {!(BCS_BATCH_OPTIONS as readonly string[]).includes(targetBcs) && targetBcs && (
              <option value={targetBcs}>{targetBcs}</option>
            )}
          </select>
        </div>
      </form>
    </ModalShell>
  );
}

interface AddUserModalProps {
  open: boolean;
  onClose: () => void;
  existingApprovedEmails: Set<string>;
  onAddSingle: (input: { email: string; displayName: string; targetBcs: string }) => Promise<void>;
  onAddBulk: (emails: string[], targetBcs: string) => Promise<{ added: number; failed: string[] }>;
}

export function AddUserModal({
  open,
  onClose,
  existingApprovedEmails,
  onAddSingle,
  onAddBulk,
}: AddUserModalProps) {
  const [mode, setMode] = useState<'single' | 'bulk'>('single');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [targetBcs, setTargetBcs] = useState('47th BCS');
  const [bulkText, setBulkText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setError(null);
      setResult(null);
    }
  }, [open]);

  const singleInvalid = email.includes('@') && !isValidGmailAddress(normalizeEmail(email));

  const bulkParsed = useMemo(
    () => parseBulkGmailInput(bulkText, existingApprovedEmails),
    [bulkText, existingApprovedEmails]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (mode === 'single') {
      const clean = normalizeEmail(email);
      if (!isValidGmailAddress(clean)) {
        setError('Please enter a valid @gmail.com address.');
        return;
      }
      setSubmitting(true);
      try {
        await onAddSingle({
          email: clean,
          displayName: name.trim() || clean.split('@')[0],
          targetBcs,
        });
        setEmail('');
        setName('');
        setResult(`Pre-approved ${clean} (${targetBcs}).`);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not add user.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (bulkParsed.valid.length === 0) {
      setError('No new valid @gmail.com addresses found to import.');
      return;
    }

    setSubmitting(true);
    try {
      const outcome = await onAddBulk(bulkParsed.valid, targetBcs);
      setBulkText('');
      if (outcome.failed.length > 0) {
        setResult(`Added ${outcome.added} user(s). Failed: ${outcome.failed.join(', ')}`);
      } else {
        setResult(`Successfully pre-approved ${outcome.added} Gmail account(s) for ${targetBcs}.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bulk import failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      closeDisabled={submitting}
      title="Pre-Approve Gmail Accounts"
      subtitle="Add a single aspirant or batch-import multiple @gmail.com addresses."
      maxWidthClass="max-w-lg"
      icon={<UserPlus className="w-4 h-4" aria-hidden="true" />}
      footer={
        <>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className={`${UI_BTN_SECONDARY_CLS} text-xs`}
          >
            Close
          </button>
          <button
            type="submit"
            form="admin-add-user-form"
            disabled={
              submitting ||
              (mode === 'single' ? singleInvalid || !email.trim() : bulkParsed.valid.length === 0)
            }
            className={`${UI_BTN_PRIMARY_CLS} text-xs`}
          >
            {submitting
              ? 'Processing...'
              : mode === 'single'
                ? 'Approve Gmail'
                : `Import ${bulkParsed.valid.length} Account${bulkParsed.valid.length === 1 ? '' : 's'}`}
          </button>
        </>
      }
    >
      <div
        role="tablist"
        aria-label="Import mode"
        className="inline-flex p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-soft)] gap-1"
      >
        {(
          [
            { id: 'single', label: 'Single User' },
            { id: 'bulk', label: 'Bulk Import' },
          ] as const
        ).map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setMode(tab.id);
                setError(null);
                setResult(null);
              }}
              className={`min-h-[34px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-on-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <form id="admin-add-user-form" onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {error && <StatusBanner tone="danger" message={error} />}
        {result && <StatusBanner tone="success" message={result} />}

        {mode === 'single' ? (
          <div className="space-y-3">
            <div>
              <label
                htmlFor="modal-add-email"
                className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1"
              >
                Gmail Address
              </label>
              <input
                id="modal-add-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aspirant@gmail.com"
                className={`${UI_INPUT_CLS} ${singleInvalid ? 'border-[var(--danger-border)]' : ''}`}
              />
              {singleInvalid && (
                <p className="text-[11px] text-[var(--danger-ink)] mt-1">
                  Only @gmail.com addresses are supported.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="modal-add-name"
                className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1"
              >
                Full Name
              </label>
              <input
                id="modal-add-name"
                type="text"
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Optional (defaults to email prefix)"
                className={UI_INPUT_CLS}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <label
              htmlFor="modal-bulk-emails"
              className="block text-xs font-semibold text-[var(--ink-secondary)]"
            >
              Paste Gmail Addresses (newline, comma, or space separated)
            </label>
            <textarea
              id="modal-bulk-emails"
              rows={5}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={'student1@gmail.com\nstudent2@gmail.com, student3@gmail.com'}
              className={`${UI_TEXTAREA_CLS} font-mono-tabular text-xs`}
            />
            {bulkText.trim().length > 0 && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono-tabular">
                <span className="text-[var(--accent-ink)] font-semibold">
                  {bulkParsed.valid.length} ready
                </span>
                <span className="text-[var(--ink-muted)]">
                  {bulkParsed.duplicates.length} duplicate/existing
                </span>
                {bulkParsed.invalid.length > 0 && (
                  <span className="text-[var(--danger-ink)]">
                    {bulkParsed.invalid.length} invalid
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        <div>
          <label
            htmlFor="modal-target-bcs"
            className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1"
          >
            Target BCS Batch
          </label>
          <select
            id="modal-target-bcs"
            value={targetBcs}
            onChange={(e) => setTargetBcs(e.target.value)}
            className={`w-full ${UI_SELECT_CLS}`}
          >
            {BCS_BATCH_OPTIONS.map((batch) => (
              <option key={batch} value={batch}>
                {batch}
              </option>
            ))}
          </select>
        </div>
      </form>
    </ModalShell>
  );
}

interface ConfirmActionModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmActionModal({
  open,
  title,
  description,
  confirmLabel,
  busy = false,
  onCancel,
  onConfirm,
}: ConfirmActionModalProps) {
  return (
    <ModalShell
      open={open}
      onClose={onCancel}
      closeDisabled={busy}
      title={title}
      maxWidthClass="max-w-md"
      footer={
        <>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className={`${UI_BTN_SECONDARY_CLS} text-xs`}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[var(--danger-solid)] hover:brightness-95 text-white text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-55"
          >
            {busy ? 'Working...' : confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">{description}</p>
    </ModalShell>
  );
}
