/**
 * VisitorBadgeDisplay — shown on kiosk after successful check-in
 * Also used at /kiosk/success to display the badge and QR
 *
 * Props:
 *   visitorName, badgeNumber, visitId, visitorType, hostName,
 *   checkInTime, workspaceName, onDone (callback to reset kiosk)
 *
 * The badge auto-advances to the done screen after 30 seconds so
 * the kiosk resets for the next visitor.
 */

import React, { useEffect, useState, useCallback } from 'react';

interface CoworkingOrder {
  order_id: string;
  pass_type_name: string;
  pass_type_code: string;
  location_name: string;
  start_at: string;
  end_at: string;
  status: string;
  quantity: number;
}

interface VisitorBadgeProps {
  visitorName: string;
  badgeNumber?: string | null;
  visitId?: string | null;
  visitorType?: string;
  hostName?: string | null;
  checkInTime?: string;
  workspaceName?: string;
  workspaceLogo?: string | null;
  onDone?: () => void;
  autoResetSeconds?: number;
  coworkingOrder?: CoworkingOrder | null;
}

const TYPE_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  business:         { bg: '#2563eb', text: '#fff', label: 'Business' },
  vip:              { bg: '#7c3aed', text: '#fff', label: 'VIP' },
  interview:        { bg: '#0891b2', text: '#fff', label: 'Interview' },
  delivery:         { bg: '#d97706', text: '#fff', label: 'Delivery' },
  service_provider: { bg: '#16a34a', text: '#fff', label: 'Contractor' },
};

function formatTime(iso?: string) {
  if (!iso) return new Date().toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' });
  return new Date(iso).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' });
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

function QRCode({ value }: { value: string }) {
  const url = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(value)}&bgcolor=ffffff&color=0f172a&qzone=1`;
  return <img src={url} alt="Badge QR" width={160} height={160} style={{ borderRadius: 10 }} />;
}

export function VisitorBadgeDisplay({
  visitorName,
  badgeNumber,
  visitId,
  visitorType = 'business',
  hostName,
  checkInTime,
  workspaceName = 'Workcentral',
  workspaceLogo,
  onDone,
  autoResetSeconds = 30,
  coworkingOrder,
}: VisitorBadgeProps) {
  const [countdown, setCountdown] = useState(autoResetSeconds);
  const typeConfig = TYPE_COLORS[visitorType] || TYPE_COLORS.business;
  const qrValue = visitId ? `WCV-VISIT-${visitId}` : (badgeNumber || 'WCV-CHECKIN');

  useEffect(() => {
    if (!onDone) return;
    const interval = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { clearInterval(interval); onDone(); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [onDone]);

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap');
    .badge-root {
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; min-height: 100svh;
      background: linear-gradient(160deg, #0f172a 0%, #1e293b 100%);
      padding: 32px 16px; font-family: 'Sora', system-ui, sans-serif;
      gap: 24px;
    }
    .badge-card {
      width: 340px; max-width: 100%;
      background: #fff; border-radius: 24px;
      box-shadow: 0 32px 80px rgba(0,0,0,0.6);
      overflow: hidden;
      position: relative;
    }
    .badge-top-bar {
      height: 10px;
      background: ${typeConfig.bg};
    }
    .badge-header {
      padding: 20px 24px 0;
      display: flex; align-items: center; justify-content: space-between;
    }
    .badge-ws-name {
      font-size: 11px; font-weight: 600; letter-spacing: 0.1em;
      text-transform: uppercase; color: #94a3b8;
    }
    .badge-type-chip {
      padding: 3px 10px; border-radius: 100px;
      background: ${typeConfig.bg}18;
      color: ${typeConfig.bg};
      font-size: 11px; font-weight: 700; letter-spacing: 0.06em;
      text-transform: uppercase;
    }
    .badge-body { padding: 20px 24px 24px; }
    .badge-avatar {
      width: 64px; height: 64px; border-radius: 50%;
      background: ${typeConfig.bg}; display: flex; align-items: center; justify-content: center;
      font-size: 22px; font-weight: 800; color: ${typeConfig.text};
      margin-bottom: 14px; letter-spacing: -0.02em;
    }
    .badge-name {
      font-size: 24px; font-weight: 800; color: #0f172a; line-height: 1.1;
      margin-bottom: 6px; word-break: break-word;
    }
    .badge-host {
      font-size: 13px; color: #64748b; margin-bottom: 18px;
    }
    .badge-host strong { color: #334155; }
    .badge-divider { border: none; border-top: 1px dashed #e2e8f0; margin: 16px 0; }
    .badge-meta-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
    .badge-meta-item { }
    .badge-meta-label { font-size: 10px; font-weight: 600; letter-spacing: 0.08em;
      text-transform: uppercase; color: #94a3b8; margin-bottom: 2px; }
    .badge-meta-value { font-size: 15px; font-weight: 700; color: #0f172a; }
    .badge-number {
      font-family: 'DM Mono', monospace; font-size: 13px; font-weight: 500;
      color: #64748b; background: #f8fafc; border-radius: 6px;
      padding: 3px 8px; display: inline-block;
    }
    .badge-qr-section {
      display: flex; flex-direction: column; align-items: center; gap: 8px;
      padding: 16px; background: #f8fafc; border-top: 1px solid #f1f5f9;
    }
    .badge-qr-label { font-size: 11px; color: #94a3b8; font-weight: 500; }
    .badge-footer {
      padding: 12px 24px;
      background: ${typeConfig.bg};
      display: flex; align-items: center; justify-content: center; gap: 8px;
    }
    .badge-footer-text { font-size: 12px; font-weight: 700; color: ${typeConfig.text}88;
      letter-spacing: 0.06em; text-transform: uppercase; }
    .success-message {
      text-align: center; color: #94a3b8;
    }
    .success-title {
      font-size: 32px; font-weight: 800; color: #22c55e;
      margin-bottom: 8px; letter-spacing: -0.02em;
    }
    .success-sub { font-size: 15px; line-height: 1.6; max-width: 300px; margin: 0 auto; }
    .host-label { font-size: 13px; color: #64748b; margin-top: 8px; }
    .host-name { font-size: 15px; font-weight: 600; color: #e2e8f0; }
    .reset-bar-bg {
      width: 260px; height: 4px; background: #1e3a5f; border-radius: 2px; margin-top: 20px;
    }
    .reset-bar {
      height: 4px; background: #3b82f6; border-radius: 2px;
      transition: width 1s linear;
      width: ${((countdown / autoResetSeconds) * 100).toFixed(0)}%;
    }
    .reset-label { font-size: 12px; color: #475569; margin-top: 6px; }
    .done-btn {
      margin-top: 16px; padding: 12px 32px;
      background: #1e293b; border: 1px solid #334155;
      color: #94a3b8; border-radius: 100px;
      font-size: 13px; font-weight: 600; cursor: pointer;
      font-family: 'Sora', sans-serif; transition: all 0.15s;
    }
    .done-btn:hover { border-color: #475569; color: #e2e8f0; }
    .cw-banner {
      width: 340px; max-width: 100%;
      background: linear-gradient(135deg, #065f46 0%, #047857 100%);
      border-radius: 16px; padding: 20px 24px;
      text-align: center; color: #fff;
    }
    .cw-banner-icon { font-size: 28px; margin-bottom: 6px; }
    .cw-banner-title {
      font-size: 17px; font-weight: 700; margin-bottom: 4px;
    }
    .cw-banner-location {
      font-size: 13px; font-weight: 500; color: #a7f3d0; margin-bottom: 2px;
    }
    .cw-banner-sub {
      font-size: 12px; color: #6ee7b7; font-weight: 400;
    }
    @media print {
      .badge-root { background: #fff; padding: 0; }
      .success-message, .reset-bar-bg, .reset-label, .done-btn, .cw-banner { display: none; }
      .badge-card { box-shadow: none; }
    }
  `;

  return (
    <div className="badge-root">
      <style>{css}</style>

      {/* Success message above badge */}
      <div className="success-message">
        <div className="success-title">Welcome!</div>
        <p className="success-sub">You've been checked in successfully.</p>
        {hostName && (
          <>
            <div className="host-label">Your host has been notified</div>
            <div className="host-name">{hostName}</div>
          </>
        )}
      </div>

      {/* Coworking order banner */}
      {coworkingOrder && (
        <div className="cw-banner">
          <div className="cw-banner-icon">🎫</div>
          <div className="cw-banner-title">{coworkingOrder.pass_type_name} Confirmed</div>
          <div className="cw-banner-location">{coworkingOrder.location_name} · Today</div>
          <div className="cw-banner-sub">Your coworking access is ready</div>
        </div>
      )}

      {/* The Badge */}
      <div className="badge-card">
        <div className="badge-top-bar" />

        <div className="badge-header">
          <span className="badge-ws-name">{workspaceName}</span>
          <span className="badge-type-chip">{typeConfig.label}</span>
        </div>

        <div className="badge-body">
          <div className="badge-avatar">{initials(visitorName)}</div>
          <div className="badge-name">{visitorName}</div>
          {hostName && (
            <div className="badge-host">
              Visiting <strong>{hostName}</strong>
            </div>
          )}

          <hr className="badge-divider" />

          <div className="badge-meta-row">
            <div className="badge-meta-item">
              <div className="badge-meta-label">Check-in</div>
              <div className="badge-meta-value">{formatTime(checkInTime)}</div>
            </div>
            {badgeNumber && (
              <div className="badge-meta-item" style={{ textAlign: 'right' }}>
                <div className="badge-meta-label">Badge</div>
                <div className="badge-number">{badgeNumber}</div>
              </div>
            )}
          </div>
        </div>

        <div className="badge-qr-section">
          <QRCode value={qrValue} />
          <span className="badge-qr-label">Scan to check out</span>
        </div>

        <div className="badge-footer">
          <span className="badge-footer-text">VISITOR PASS · {new Date().toLocaleDateString('en-NG')}</span>
        </div>
      </div>

      {/* Countdown + reset */}
      {onDone && (
        <>
          <div className="reset-bar-bg">
            <div className="reset-bar" />
          </div>
          <span className="reset-label">Resetting in {countdown}s</span>
          <button className="done-btn" onClick={onDone}>
            Done — Next Visitor
          </button>
        </>
      )}
    </div>
  );
}

// ── Standalone page wrapper (used at /kiosk/success) ─────────────
export default function VisitorBadgePage() {
  // Read state from sessionStorage (set by kiosk check-in flow)
  const stored = sessionStorage.getItem('kiosk_last_checkin');
  const data = stored ? JSON.parse(stored) : null;

  const handleDone = useCallback(() => {
    sessionStorage.removeItem('kiosk_last_checkin');
    window.location.href = window.location.origin + '/kiosk' +
      (window.location.search || '');
  }, []);

  if (!data) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100svh', background: '#0f172a',
        fontFamily: 'Sora, system-ui, sans-serif', color: '#94a3b8',
        flexDirection: 'column', gap: 16, textAlign: 'center', padding: 32,
      }}>
        <div style={{ fontSize: 48 }}>✅</div>
        <h2 style={{ color: '#f1f5f9', fontSize: 20 }}>Check-in Successful</h2>
        <p>Your visit has been recorded.</p>
        <button onClick={() => window.location.href = '/kiosk'} style={{
          marginTop: 8, padding: '10px 24px', background: '#2563eb', color: '#fff',
          border: 'none', borderRadius: 100, fontFamily: 'inherit',
          fontSize: 14, fontWeight: 600, cursor: 'pointer',
        }}>
          Back to Kiosk
        </button>
      </div>
    );
  }

  return (
    <VisitorBadgeDisplay
      visitorName={data.visitor_name || 'Visitor'}
      badgeNumber={data.badge_number}
      visitId={data.visit_id}
      visitorType={data.visitor_type}
      hostName={data.host_name}
      checkInTime={data.check_in_time}
      workspaceName={data.workspace_name}
      coworkingOrder={data.coworking_order}
      onDone={handleDone}
      autoResetSeconds={30}
    />
  );
}
