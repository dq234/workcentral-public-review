/**
 * Hub Operations Insights Engine v1 — Rule-Based
 * 
 * Generates deterministic insights from hub_daily_operations aggregates.
 * Clearly labeled as "Automated Insights" — no AI/ML, pure rule-based logic.
 */

import { HubDailyOperation, HubOperationAnomaly, HubOperationsAnalytics } from '@/types/hub-operations';

export interface GeneratedInsight {
  insight_type: 'daily_digest' | 'weekly_digest' | 'anomaly_root_cause' | 'recommendation' | 'trend_alert' | 'efficiency_insight';
  category: 'power' | 'diesel' | 'generator' | 'water' | 'internet' | 'security' | 'operations' | 'cost' | 'general';
  severity: 'info' | 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  impact_estimate: string | null;
  recommended_action: string | null;
  is_actionable: boolean;
  details: Record<string, any>;
  source: 'rule_engine';
}

// ── Thresholds ──
const THRESHOLDS = {
  diesel_high_daily_liters: 50,
  diesel_spike_percent: 30,
  generator_high_hours: 12,
  nepa_low_supply_hours: 8,
  internet_downtime_critical_minutes: 60,
  internet_downtime_warn_minutes: 20,
  security_incidents_warn: 2,
  water_high_daily_cost_ngn: 5000,
  cost_spike_percent: 25,
  missing_log_days_warn: 2,
};

// ── Daily Digest ──
export function generateDailyDigest(log: HubDailyOperation, hubName: string): GeneratedInsight {
  const nepaUsed = (log.nepa_end_units || 0) - (log.nepa_start_units || 0);
  const dieselUsed = (log.diesel_start_liters || 0) - (log.diesel_end_liters || 0);
  const totalCost = (log.nepa_purchase_amount_ngn || 0) + (log.diesel_purchase_amount_ngn || 0) + 
                    (log.petrol_purchase_amount_ngn || 0) + (log.water_purchase_amount_ngn || 0);

  const highlights: string[] = [];
  if (nepaUsed > 0) highlights.push(`PHCN: ${nepaUsed.toFixed(0)} units consumed`);
  if (dieselUsed > 0) highlights.push(`Diesel: ${dieselUsed.toFixed(1)}L used`);
  if (log.generator_run_hours) highlights.push(`Generator: ${log.generator_run_hours}h runtime`);
  if (log.internet_downtime_minutes) highlights.push(`Internet: ${log.internet_downtime_minutes}min downtime`);
  if (log.security_incidents_count) highlights.push(`Security: ${log.security_incidents_count} incident(s)`);

  return {
    insight_type: 'daily_digest',
    category: 'general',
    severity: 'info',
    title: `Daily Summary — ${hubName}`,
    description: highlights.length > 0 ? highlights.join(' • ') : 'No significant activity recorded.',
    impact_estimate: totalCost > 0 ? `₦${totalCost.toLocaleString()} total operational cost` : null,
    recommended_action: null,
    is_actionable: false,
    details: { nepa_used: nepaUsed, diesel_used: dieselUsed, total_cost: totalCost, log_date: log.log_date },
    source: 'rule_engine',
  };
}

// ── Weekly Digest ──
export function generateWeeklyDigest(
  logs: HubDailyOperation[],
  hubName: string,
  prevWeekLogs?: HubDailyOperation[]
): GeneratedInsight {
  const daysLogged = logs.length;
  const totalNepa = logs.reduce((s, l) => s + ((l.nepa_end_units || 0) - (l.nepa_start_units || 0)), 0);
  const totalDiesel = logs.reduce((s, l) => s + ((l.diesel_start_liters || 0) - (l.diesel_end_liters || 0)), 0);
  const totalGenHours = logs.reduce((s, l) => s + (l.generator_run_hours || 0), 0);
  const totalCost = logs.reduce((s, l) => 
    s + (l.nepa_purchase_amount_ngn || 0) + (l.diesel_purchase_amount_ngn || 0) + 
    (l.petrol_purchase_amount_ngn || 0) + (l.water_purchase_amount_ngn || 0), 0
  );
  const totalDowntime = logs.reduce((s, l) => s + (l.internet_downtime_minutes || 0), 0);
  const totalSecurityIncidents = logs.reduce((s, l) => s + (l.security_incidents_count || 0), 0);

  // Compare with previous week
  let costTrend = '';
  if (prevWeekLogs && prevWeekLogs.length > 0) {
    const prevCost = prevWeekLogs.reduce((s, l) => 
      s + (l.nepa_purchase_amount_ngn || 0) + (l.diesel_purchase_amount_ngn || 0) + 
      (l.petrol_purchase_amount_ngn || 0) + (l.water_purchase_amount_ngn || 0), 0
    );
    if (prevCost > 0) {
      const change = ((totalCost - prevCost) / prevCost) * 100;
      costTrend = change > 0 ? `+${change.toFixed(0)}% vs last week` : `${change.toFixed(0)}% vs last week`;
    }
  }

  return {
    insight_type: 'weekly_digest',
    category: 'general',
    severity: 'info',
    title: `Weekly Digest — ${hubName}`,
    description: `${daysLogged}/7 days logged. PHCN: ${totalNepa.toFixed(0)} units, Diesel: ${totalDiesel.toFixed(1)}L, Gen: ${totalGenHours.toFixed(1)}h. ${costTrend}`,
    impact_estimate: `₦${totalCost.toLocaleString()} weekly operational cost`,
    recommended_action: daysLogged < 5 ? `Missing ${7 - daysLogged} day(s) of logs — ensure daily logging compliance.` : null,
    is_actionable: daysLogged < 5,
    details: {
      days_logged: daysLogged,
      total_nepa: totalNepa,
      total_diesel: totalDiesel,
      total_gen_hours: totalGenHours,
      total_cost: totalCost,
      total_downtime: totalDowntime,
      total_security_incidents: totalSecurityIncidents,
      cost_trend: costTrend,
    },
    source: 'rule_engine',
  };
}

// ── Anomaly Root Cause Analysis ──
export function analyzeAnomalyRootCause(
  anomaly: HubOperationAnomaly,
  log: HubDailyOperation | null,
  recentLogs: HubDailyOperation[]
): GeneratedInsight {
  let rootCause = 'Unable to determine root cause — insufficient data.';
  let recommendation = 'Review the anomaly details and investigate manually.';
  let severity: GeneratedInsight['severity'] = 'medium';
  let category: GeneratedInsight['category'] = 'operations';

  const type = anomaly.anomaly_type.toLowerCase();

  if (type.includes('diesel') || type.includes('fuel')) {
    category = 'diesel';
    const avgDiesel = recentLogs.length > 0
      ? recentLogs.reduce((s, l) => s + ((l.diesel_start_liters || 0) - (l.diesel_end_liters || 0)), 0) / recentLogs.length
      : 0;
    const todayDiesel = log ? (log.diesel_start_liters || 0) - (log.diesel_end_liters || 0) : 0;

    if (todayDiesel > avgDiesel * 1.5) {
      rootCause = `Diesel consumption (${todayDiesel.toFixed(1)}L) is ${((todayDiesel / Math.max(avgDiesel, 1) - 1) * 100).toFixed(0)}% above the 7-day average (${avgDiesel.toFixed(1)}L).`;
      recommendation = 'Check for generator overuse, fuel leaks, or extended power outages requiring backup.';
      severity = 'high';
    } else {
      rootCause = `Diesel anomaly detected but consumption (${todayDiesel.toFixed(1)}L) is within normal range.`;
      recommendation = 'Verify meter readings are accurate. May be a data entry issue.';
    }
  } else if (type.includes('nepa') || type.includes('phcn') || type.includes('power')) {
    category = 'power';
    rootCause = 'Power supply anomaly — unusual PHCN consumption or supply hours detected.';
    recommendation = 'Check PHCN meter readings and compare with billing. Report sustained outages.';
  } else if (type.includes('generator') || type.includes('gen')) {
    category = 'generator';
    const genHours = log?.generator_run_hours || 0;
    if (genHours > THRESHOLDS.generator_high_hours) {
      rootCause = `Generator ran for ${genHours}h (threshold: ${THRESHOLDS.generator_high_hours}h). Likely due to extended PHCN outage.`;
      recommendation = 'Evaluate solar/inverter alternatives to reduce diesel dependency. Monitor PHCN reliability.';
      severity = 'high';
    }
  } else if (type.includes('internet') || type.includes('connectivity')) {
    category = 'internet';
    rootCause = `Internet downtime anomaly: ${log?.internet_downtime_minutes || '?'}min reported.`;
    recommendation = 'Contact ISP for SLA review. Consider backup connectivity.';
  } else if (type.includes('security')) {
    category = 'security';
    severity = 'high';
    rootCause = `${log?.security_incidents_count || 'Multiple'} security incident(s) reported.`;
    recommendation = 'Review incident details, update security protocols, and brief staff.';
  }

  return {
    insight_type: 'anomaly_root_cause',
    category,
    severity,
    title: `Root Cause: ${anomaly.message.substring(0, 60)}`,
    description: rootCause,
    impact_estimate: null,
    recommended_action: recommendation,
    is_actionable: true,
    details: { anomaly_id: anomaly.id, anomaly_type: anomaly.anomaly_type, log_date: log?.log_date },
    source: 'rule_engine',
  };
}

// ── Trend-Based Recommendations ──
export function generateRecommendations(
  logs: HubDailyOperation[],
  anomalies: HubOperationAnomaly[],
  hubName: string
): GeneratedInsight[] {
  const insights: GeneratedInsight[] = [];
  if (logs.length < 3) return insights;

  // 1. High diesel consumption pattern
  const avgDiesel = logs.reduce((s, l) => s + ((l.diesel_start_liters || 0) - (l.diesel_end_liters || 0)), 0) / logs.length;
  if (avgDiesel > THRESHOLDS.diesel_high_daily_liters) {
    insights.push({
      insight_type: 'recommendation',
      category: 'diesel',
      severity: 'high',
      title: 'High Diesel Consumption Pattern',
      description: `Average daily diesel usage is ${avgDiesel.toFixed(1)}L (threshold: ${THRESHOLDS.diesel_high_daily_liters}L). This indicates heavy reliance on generator power.`,
      impact_estimate: `Potential savings of ₦${((avgDiesel - THRESHOLDS.diesel_high_daily_liters) * 800 * 30).toLocaleString()}/month by reducing to threshold`,
      recommended_action: 'Evaluate solar panel installation or larger inverter capacity. Review PHCN supply patterns to optimize generator scheduling.',
      is_actionable: true,
      details: { avg_daily_diesel: avgDiesel, threshold: THRESHOLDS.diesel_high_daily_liters },
      source: 'rule_engine',
    });
  }

  // 2. Frequent internet downtime
  const avgDowntime = logs.reduce((s, l) => s + (l.internet_downtime_minutes || 0), 0) / logs.length;
  if (avgDowntime > THRESHOLDS.internet_downtime_warn_minutes) {
    insights.push({
      insight_type: 'recommendation',
      category: 'internet',
      severity: avgDowntime > THRESHOLDS.internet_downtime_critical_minutes ? 'high' : 'medium',
      title: 'Recurring Internet Downtime',
      description: `Average daily internet downtime is ${avgDowntime.toFixed(0)} minutes. This impacts member productivity and satisfaction.`,
      impact_estimate: `~${(avgDowntime * 30 / 60).toFixed(0)} hours/month of lost connectivity`,
      recommended_action: 'Negotiate SLA improvements with ISP. Consider adding a secondary backup provider.',
      is_actionable: true,
      details: { avg_downtime_minutes: avgDowntime },
      source: 'rule_engine',
    });
  }

  // 3. Generator overuse
  const avgGenHours = logs.reduce((s, l) => s + (l.generator_run_hours || 0), 0) / logs.length;
  if (avgGenHours > THRESHOLDS.generator_high_hours) {
    insights.push({
      insight_type: 'trend_alert',
      category: 'generator',
      severity: 'high',
      title: 'Generator Overuse Trend',
      description: `Generator averages ${avgGenHours.toFixed(1)}h/day runtime. This accelerates wear and increases fuel costs.`,
      impact_estimate: `Estimated ₦${(avgGenHours * 800 * 30).toLocaleString()}/month in fuel costs alone`,
      recommended_action: 'Schedule preventive maintenance. Explore load-shedding during off-peak hours.',
      is_actionable: true,
      details: { avg_gen_hours: avgGenHours },
      source: 'rule_engine',
    });
  }

  // 4. Security concern pattern
  const totalSecurityIncidents = logs.reduce((s, l) => s + (l.security_incidents_count || 0), 0);
  if (totalSecurityIncidents >= THRESHOLDS.security_incidents_warn * logs.length / 7) {
    insights.push({
      insight_type: 'recommendation',
      category: 'security',
      severity: 'high',
      title: 'Elevated Security Incidents',
      description: `${totalSecurityIncidents} security incidents in the past ${logs.length} days. Pattern suggests systemic vulnerability.`,
      impact_estimate: 'Potential member churn risk and insurance liability',
      recommended_action: 'Conduct security audit. Review access control protocols and CCTV coverage.',
      is_actionable: true,
      details: { total_incidents: totalSecurityIncidents, period_days: logs.length },
      source: 'rule_engine',
    });
  }

  // 5. Logging compliance
  const missingDays = 7 - logs.filter(l => {
    const d = new Date(l.log_date);
    const dayOfWeek = d.getDay();
    return dayOfWeek !== 0; // Exclude Sundays
  }).length;
  if (missingDays >= THRESHOLDS.missing_log_days_warn) {
    insights.push({
      insight_type: 'efficiency_insight',
      category: 'operations',
      severity: 'medium',
      title: 'Incomplete Daily Logging',
      description: `${missingDays} weekday(s) missing logs in the last 7 days. Consistent logging enables accurate analytics.`,
      impact_estimate: 'Gaps in data reduce anomaly detection accuracy by ~15% per missing day',
      recommended_action: 'Set up daily logging reminders. Consider delegating log entry to shift leads.',
      is_actionable: true,
      details: { missing_days: missingDays },
      source: 'rule_engine',
    });
  }

  // 6. Unresolved anomalies
  const unresolvedAnomalies = anomalies.filter(a => !a.resolved_at);
  if (unresolvedAnomalies.length >= 3) {
    insights.push({
      insight_type: 'recommendation',
      category: 'operations',
      severity: 'medium',
      title: `${unresolvedAnomalies.length} Unresolved Anomalies`,
      description: `There are ${unresolvedAnomalies.length} unresolved anomalies. Oldest: ${unresolvedAnomalies[unresolvedAnomalies.length - 1]?.created_at?.split('T')[0] || 'unknown'}.`,
      impact_estimate: 'Unresolved anomalies compound over time and may mask critical issues',
      recommended_action: 'Schedule an anomaly review session. Prioritize by severity.',
      is_actionable: true,
      details: { unresolved_count: unresolvedAnomalies.length },
      source: 'rule_engine',
    });
  }

  return insights;
}

// ── Master: Generate all insights for a hub ──
export function generateAllInsights(
  logs: HubDailyOperation[],
  anomalies: HubOperationAnomaly[],
  hubName: string,
  prevWeekLogs?: HubDailyOperation[]
): GeneratedInsight[] {
  const insights: GeneratedInsight[] = [];

  // Today's digest (most recent log)
  const sortedLogs = [...logs].sort((a, b) => b.log_date.localeCompare(a.log_date));
  if (sortedLogs.length > 0) {
    insights.push(generateDailyDigest(sortedLogs[0], hubName));
  }

  // Weekly digest
  const weekLogs = sortedLogs.slice(0, 7);
  if (weekLogs.length >= 2) {
    insights.push(generateWeeklyDigest(weekLogs, hubName, prevWeekLogs));
  }

  // Anomaly root causes (top 5 recent unresolved)
  const unresolvedAnomalies = anomalies
    .filter(a => !a.resolved_at)
    .slice(0, 5);
  
  for (const anomaly of unresolvedAnomalies) {
    const relatedLog = logs.find(l => l.id === anomaly.hub_daily_operations_id) || null;
    insights.push(analyzeAnomalyRootCause(anomaly, relatedLog, sortedLogs.slice(0, 7)));
  }

  // Recommendations
  insights.push(...generateRecommendations(sortedLogs.slice(0, 14), anomalies, hubName));

  return insights;
}
