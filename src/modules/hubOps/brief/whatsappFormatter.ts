/**
 * WhatsApp-ready text formatter for Hub Ops Executive Brief.
 * 
 * Produces a compact text message (<= 1200 chars) strictly from brief_json.
 * No hallucination — every field maps to stored metrics.
 */

import type { BriefJSON } from './generateExecutiveBrief';

export function formatBriefForWhatsApp(json: BriefJSON): string {
  const lines: string[] = [];

  lines.push(`📊 *Hub Ops Brief — ${json.hub_name}*`);
  lines.push(`📅 ${json.day}`);
  lines.push('');

  // At a Glance
  lines.push('⚡ *Today at a Glance*');
  lines.push(`Power: ${json.at_a_glance.power_downtime_min}m down`);
  lines.push(`Internet: ${json.at_a_glance.internet_downtime_min}m down`);
  lines.push(`Water: ${json.at_a_glance.water_downtime_min}m down`);
  lines.push(`Events: ${json.at_a_glance.event_count} | Sessions: ${json.at_a_glance.session_count}`);
  lines.push('');

  // SLA Risk
  if ('status' in json.sla_risk && json.sla_risk.status === 'missing_policy') {
    lines.push('📋 SLA: _No policy configured_');
  } else {
    const sla = json.sla_risk as { risk_pct: number; predicted_breach: boolean; reason: string | null };
    const icon = sla.predicted_breach ? '🔴' : sla.risk_pct >= 50 ? '🟡' : '🟢';
    lines.push(`${icon} *SLA Risk: ${sla.risk_pct}%*`);
    if (sla.predicted_breach) {
      lines.push(`⚠️ Breach predicted: ${sla.reason || 'N/A'}`);
    }
  }
  lines.push('');

  // Missed Events
  if (json.missed_events.count > 0) {
    lines.push(`🚨 *${json.missed_events.count} missed event(s)*`);
    for (const flag of json.missed_events.flags.slice(0, 3)) {
      lines.push(`  • ${flag.type.replace(/_/g, ' ')}: ${flag.suggested_action}`);
    }
    lines.push('');
  }

  // Cost
  if (json.cost_signals.status === 'missing_policy') {
    lines.push('💰 Cost: _No policy_');
  } else {
    lines.push(`💰 Generator: ${json.cost_signals.generator_minutes ?? 0}m | Cost: ${json.cost_signals.currency ?? 'NGN'} ${(json.cost_signals.estimated_cost ?? 0).toLocaleString()}`);
  }
  lines.push('');

  // Confidence
  lines.push(`🎯 Confidence: ${json.data_confidence.score}/100`);

  lines.push('');
  lines.push('_WorkCentral Intelligence_');

  const result = lines.join('\n');
  // Truncate to 1200 chars max
  return result.length > 1200 ? result.substring(0, 1197) + '...' : result;
}
