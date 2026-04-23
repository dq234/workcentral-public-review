/**
 * Slack Block Kit formatter for Hub Ops Executive Brief.
 * 
 * Produces Slack-compatible blocks strictly from brief_json.
 * No hallucination — every field maps to stored metrics.
 */

import type { BriefJSON, BriefSLARisk } from './generateExecutiveBrief';

export interface SlackPayload {
  text: string;
  blocks: any[];
}

export function formatBriefForSlack(json: BriefJSON, briefPageUrl?: string): SlackPayload {
  const blocks: any[] = [];

  // Header
  blocks.push({
    type: 'header',
    text: { type: 'plain_text', text: `📊 Hub Ops Brief — ${json.hub_name} (${json.day})`, emoji: true },
  });

  // At a Glance
  blocks.push({
    type: 'section',
    fields: [
      { type: 'mrkdwn', text: `*⚡ Power Down*\n${json.at_a_glance.power_downtime_min} min` },
      { type: 'mrkdwn', text: `*🌐 Internet Down*\n${json.at_a_glance.internet_downtime_min} min` },
      { type: 'mrkdwn', text: `*💧 Water Down*\n${json.at_a_glance.water_downtime_min} min` },
      { type: 'mrkdwn', text: `*📝 Events*\n${json.at_a_glance.event_count}` },
    ],
  });

  blocks.push({ type: 'divider' });

  // SLA Risk
  if ('status' in json.sla_risk && json.sla_risk.status === 'missing_policy') {
    blocks.push({
      type: 'section',
      text: { type: 'mrkdwn', text: '📋 *SLA:* _No policy configured_' },
    });
  } else {
    const sla = json.sla_risk as BriefSLARisk;
    const emoji = sla.predicted_breach ? '🔴' : sla.risk_pct >= 50 ? '🟡' : '🟢';
    let slaText = `${emoji} *SLA Risk: ${sla.risk_pct}%*`;
    if (sla.predicted_breach) {
      slaText += `\n⚠️ Breach predicted: ${sla.reason || 'N/A'}`;
    }
    blocks.push({ type: 'section', text: { type: 'mrkdwn', text: slaText } });
  }

  // Confidence
  blocks.push({
    type: 'context',
    elements: [
      { type: 'mrkdwn', text: `🎯 Confidence: *${json.data_confidence.score}/100* | Missed events: *${json.missed_events.count}*` },
    ],
  });

  // Link to brief
  if (briefPageUrl) {
    blocks.push({
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: { type: 'plain_text', text: '📄 View Full Brief', emoji: true },
          url: briefPageUrl,
        },
      ],
    });
  }

  return {
    text: `Hub Ops Brief — ${json.hub_name} (${json.day}) — SLA Risk: ${
      'risk_pct' in json.sla_risk ? (json.sla_risk as BriefSLARisk).risk_pct + '%' : 'N/A'
    }`,
    blocks,
  };
}
