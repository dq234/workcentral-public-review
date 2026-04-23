/**
 * VisitorInvitePage — /invite/:token
 *
 * Public page — no auth required.
 * Visitor opens a link sent by their host, reviews visit details,
 * fills in their info, and receives a QR code for express kiosk check-in.
 *
 * RPCs used:
 *   get_invite_details(token)          → load invite
 *   confirm_visitor_invite(token, ...) → confirm + get QR
 */

import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

// ── Types ─────────────────────────────────────────────────────────

interface InviteDetails {
  invite_id: string;
  visitor_email: string;
  visitor_name: string;
  visit_date: string;
  purpose: string;
  host_name: string;
  workspace_name: string;
  invite_status: string;
  company?: string;
  visitor_type: string;
}

type Step = 'loading' | 'review' | 'confirm' | 'qr' | 'error' | 'already_used';

// ── Helpers ───────────────────────────────────────────────────────

function formatDate(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-NG', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

function QRCodeDisplay({ value }: { value: string }) {
  // Encode the QR value as a URL for Google Charts QR API (no external lib needed)
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(value)}&bgcolor=ffffff&color=1e293b&qzone=2`;
  return (
    <div className="qr-wrapper">
      <img src={qrUrl} alt="Your check-in QR code" width={200} height={200} />
      <p className="qr-code-text">{value}</p>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────

export default function VisitorInvitePage() {
  const { token } = useParams<{ token: string }>();
  const [step, setStep] = useState<Step>('loading');
  const [invite, setInvite] = useState<InviteDetails | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [error, setError] = useState<string>('');

  // Form fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName]   = useState('');
  const [phone, setPhone]         = useState('');
  const [company, setCompany]     = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Load invite details on mount
  useEffect(() => {
    if (!token) { setError('Invalid invite link.'); setStep('error'); return; }

    (async () => {
      const { data, error: rpcErr } = await supabase.rpc('get_invite_details', { p_token: token });
      const d = data as any;
      if (rpcErr || !d || d.status === 'error') {
        const reason = d?.reason || rpcErr?.message || 'unknown';
        if (reason === 'invite_cancelled') { setError('This invitation has been cancelled.'); }
        else { setError('This invite link is invalid or has expired.'); }
        setStep('error');
        return;
      }
      const invite = d as InviteDetails;
      setInvite(invite);
      // Pre-fill name from invite
      const parts = (invite.visitor_name || '').trim().split(' ');
      setFirstName(parts[0] || '');
      setLastName(parts.slice(1).join(' ') || '');
      setCompany(invite.company || '');

      if (invite.invite_status === 'confirmed') { setStep('already_used'); return; }
      setStep('review');
    })();
  }, [token]);

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!firstName.trim()) return;
    setSubmitting(true);
    const { data, error: rpcErr } = await supabase.rpc('confirm_visitor_invite', {
      p_token: token,
      p_first_name: firstName.trim(),
      p_last_name: lastName.trim() || null,
      p_phone: phone.trim() || null,
      p_company: company.trim() || null,
    });
    setSubmitting(false);
    const result = data as any;
    if (rpcErr || !result || result.status === 'error') {
      setError(result?.reason === 'invite_already_used'
        ? 'This invite was already confirmed.'
        : 'Could not confirm your visit. Please try again or contact the host.');
      if (result?.reason === 'invite_already_used') setStep('already_used');
      return;
    }
    setQrCode(result.qr_code);
    setStep('qr');
  }

  // ── Render ──────────────────────────────────────────────────────

  return (
    <div className="invite-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700&family=DM+Sans:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        .invite-root {
          min-height: 100svh;
          background: #0f172a;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px 16px;
          font-family: 'DM Sans', system-ui, sans-serif;
          color: #f1f5f9;
        }
        .card {
          background: #1e293b;
          border: 1px solid #334155;
          border-radius: 20px;
          width: 100%;
          max-width: 480px;
          overflow: hidden;
          box-shadow: 0 24px 64px rgba(0,0,0,0.5);
        }
        .card-header {
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
          padding: 28px 28px 24px;
        }
        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
        }
        .brand-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: rgba(255,255,255,0.6);
        }
        .brand-name {
          font-family: 'Sora', sans-serif;
          font-size: 13px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.8);
        }
        .header-title {
          font-family: 'Sora', sans-serif;
          font-size: 22px;
          font-weight: 700;
          color: #fff;
          line-height: 1.3;
        }
        .card-body { padding: 28px; }
        .visit-detail {
          display: flex;
          gap: 12px;
          align-items: flex-start;
          padding: 12px 0;
          border-bottom: 1px solid #334155;
        }
        .visit-detail:last-child { border-bottom: none; }
        .detail-icon {
          width: 32px; height: 32px; border-radius: 8px;
          background: #2563eb22;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0; font-size: 15px;
        }
        .detail-label {
          font-size: 11px; font-weight: 500;
          color: #64748b; text-transform: uppercase; letter-spacing: 0.06em;
          margin-bottom: 2px;
        }
        .detail-value { font-size: 15px; color: #f1f5f9; font-weight: 500; }
        .form-group { margin-bottom: 16px; }
        .form-label {
          display: block; font-size: 13px; font-weight: 500;
          color: #94a3b8; margin-bottom: 6px;
        }
        .form-input {
          width: 100%; padding: 11px 14px;
          background: #0f172a; border: 1px solid #334155;
          border-radius: 10px; color: #f1f5f9; font-size: 15px;
          font-family: inherit; transition: border-color 0.15s;
          outline: none;
        }
        .form-input:focus { border-color: #2563eb; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .btn {
          width: 100%; padding: 14px;
          background: #2563eb; color: #fff;
          border: none; border-radius: 12px;
          font-size: 15px; font-weight: 600;
          font-family: 'Sora', inherit; cursor: pointer;
          transition: background 0.15s, transform 0.1s;
          margin-top: 8px;
        }
        .btn:hover:not(:disabled) { background: #1d4ed8; }
        .btn:active:not(:disabled) { transform: scale(0.98); }
        .btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .section-label {
          font-size: 11px; font-weight: 600; letter-spacing: 0.08em;
          text-transform: uppercase; color: #64748b; margin-bottom: 16px;
        }
        .qr-wrapper {
          display: flex; flex-direction: column;
          align-items: center; gap: 16px; padding: 8px 0 4px;
        }
        .qr-wrapper img {
          border-radius: 12px;
          border: 4px solid #fff;
        }
        .qr-code-text {
          font-size: 13px; color: #64748b;
          font-family: 'Courier New', monospace;
          letter-spacing: 0.05em;
        }
        .success-badge {
          display: inline-flex; align-items: center; gap: 6px;
          background: #16a34a22; color: #4ade80;
          border: 1px solid #16a34a44;
          border-radius: 100px; padding: 4px 12px;
          font-size: 12px; font-weight: 600;
          margin-bottom: 20px;
        }
        .info-box {
          background: #2563eb11; border: 1px solid #2563eb33;
          border-radius: 12px; padding: 14px 16px;
          font-size: 13px; color: #93c5fd; line-height: 1.6;
          margin-top: 16px;
        }
        .error-box {
          background: #dc262611; border: 1px solid #dc262633;
          border-radius: 12px; padding: 20px;
          text-align: center; color: #fca5a5;
        }
        .error-box h2 { font-family: 'Sora', sans-serif; font-size: 18px; margin-bottom: 8px; color: #f87171; }
        .divider { border: none; border-top: 1px solid #334155; margin: 20px 0; }
        .step-back {
          background: none; border: none; color: #64748b;
          font-size: 13px; cursor: pointer; padding: 0;
          margin-bottom: 16px; display: flex; align-items: center; gap: 4px;
        }
        .step-back:hover { color: #94a3b8; }
        @media (max-width: 400px) { .form-row { grid-template-columns: 1fr; } }
      `}</style>

      <div className="card">
        {/* Header — always shown (except error) */}
        {step !== 'error' && (
          <div className="card-header">
            <div className="brand">
              <div className="brand-dot" />
              <span className="brand-name">
                {invite?.workspace_name || 'Workcentral'}
              </span>
            </div>
            <h1 className="header-title">
              {step === 'loading' && 'Loading your invitation…'}
              {step === 'review' && `You're invited to visit`}
              {step === 'confirm' && 'Confirm your details'}
              {step === 'qr' && 'You\'re registered! 🎉'}
              {step === 'already_used' && 'Already registered'}
            </h1>
          </div>
        )}

        <div className="card-body">
          {/* LOADING */}
          {step === 'loading' && (
            <p style={{ color: '#64748b', textAlign: 'center', padding: '16px 0' }}>
              Just a moment…
            </p>
          )}

          {/* ERROR */}
          {step === 'error' && (
            <div className="error-box">
              <h2>Invalid Invitation</h2>
              <p>{error}</p>
            </div>
          )}

          {/* ALREADY USED */}
          {step === 'already_used' && invite && (
            <>
              <div className="success-badge">✓ Registration confirmed</div>
              <p style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.6 }}>
                You've already confirmed your visit to{' '}
                <strong style={{ color: '#f1f5f9' }}>{invite.workspace_name}</strong> on{' '}
                <strong style={{ color: '#f1f5f9' }}>{formatDate(invite.visit_date)}</strong>.
                Your QR code was sent when you first confirmed.
              </p>
              <div className="info-box">
                If you need a new QR code, please contact your host{' '}
                {invite.host_name && <strong>{invite.host_name}</strong>}.
              </div>
            </>
          )}

          {/* REVIEW — show visit details */}
          {step === 'review' && invite && (
            <>
              <div className="visit-detail">
                <div className="detail-icon">🏢</div>
                <div>
                  <div className="detail-label">Visiting</div>
                  <div className="detail-value">{invite.workspace_name}</div>
                </div>
              </div>
              <div className="visit-detail">
                <div className="detail-icon">👤</div>
                <div>
                  <div className="detail-label">Your Host</div>
                  <div className="detail-value">{invite.host_name}</div>
                </div>
              </div>
              <div className="visit-detail">
                <div className="detail-icon">📅</div>
                <div>
                  <div className="detail-label">Date</div>
                  <div className="detail-value">{formatDate(invite.visit_date)}</div>
                </div>
              </div>
              <div className="visit-detail">
                <div className="detail-icon">💼</div>
                <div>
                  <div className="detail-label">Purpose</div>
                  <div className="detail-value">{invite.purpose}</div>
                </div>
              </div>
              <button className="btn" style={{ marginTop: 24 }} onClick={() => setStep('confirm')}>
                Confirm My Visit →
              </button>
            </>
          )}

          {/* CONFIRM — fill in details */}
          {step === 'confirm' && invite && (
            <form onSubmit={handleConfirm}>
              <button type="button" className="step-back" onClick={() => setStep('review')}>
                ← Back
              </button>
              <p className="section-label">Your Information</p>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">First name *</label>
                  <input className="form-input" required value={firstName}
                    onChange={e => setFirstName(e.target.value)} placeholder="Ada" />
                </div>
                <div className="form-group">
                  <label className="form-label">Last name</label>
                  <input className="form-input" value={lastName}
                    onChange={e => setLastName(e.target.value)} placeholder="Okonkwo" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Phone number</label>
                <input className="form-input" type="tel" value={phone}
                  onChange={e => setPhone(e.target.value)} placeholder="+234 800 000 0000" />
              </div>
              <div className="form-group">
                <label className="form-label">Company</label>
                <input className="form-input" value={company}
                  onChange={e => setCompany(e.target.value)} placeholder="Your company" />
              </div>
              {error && <p style={{ color: '#f87171', fontSize: 13, marginBottom: 8 }}>{error}</p>}
              <button type="submit" className="btn" disabled={submitting}>
                {submitting ? 'Confirming…' : 'Get My QR Code'}
              </button>
            </form>
          )}

          {/* QR — success screen */}
          {step === 'qr' && qrCode && (
            <>
              <div className="success-badge">✓ You're registered</div>
              <p style={{ color: '#94a3b8', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
                Show this QR code at the kiosk when you arrive on{' '}
                <strong style={{ color: '#f1f5f9' }}>{invite && formatDate(invite.visit_date)}</strong>.
                You'll be checked in instantly.
              </p>
              <QRCodeDisplay value={qrCode} />
              <div className="info-box">
                📸 Screenshot this QR code or keep this page open on your phone.
                Your host <strong>{invite?.host_name}</strong> will be notified when you arrive.
              </div>
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <p style={{ marginTop: 20, fontSize: 12, color: '#475569', textAlign: 'center' }}>
        Powered by Workcentral · Visitor Management
      </p>
    </div>
  );
}
