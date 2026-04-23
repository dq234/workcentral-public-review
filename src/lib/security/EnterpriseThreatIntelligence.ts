// @ts-nocheck
/**
 * Phase 2: Enterprise Security - Threat Intelligence & Watchlist System
 * 
 * Advanced threat detection and watchlist monitoring with:
 * - Real-time criminal database integration
 * - Terrorism watchlist monitoring
 * - Corporate blacklist management
 * - AI-powered behavioral analysis
 * - Instant threat alerts and lockdown triggers
 * 
 * Enterprise-grade security with law enforcement integration
 */
import { VisitorManagementAI } from './AIService';

// Threat Types and Risk Levels
export type ThreatType = 'criminal' | 'terrorism' | 'corporate' | 'behavioral' | 'unknown';
export type ThreatSeverity = 'low' | 'medium' | 'high' | 'critical' | 'extreme';
export type WatchlistSource = 'fbi' | 'interpol' | 'tsa' | 'local_police' | 'corporate' | 'custom';

// Threat Interfaces
export interface ThreatAlert {
  id: string;
  personId: string;
  threatType: ThreatType;
  severity: ThreatSeverity;
  confidence: number; // 0-100
  timestamp: string;
  source: WatchlistSource;
  details: {
    name: string;
    aliases?: string[];
    lastKnownLocation?: string;
    charges?: string[];
    warrants?: string[];
    riskFactors?: string[];
  };
  actionTaken: AlertAction[];
  status: 'active' | 'investigating' | 'cleared' | 'escalated';
}

export interface WatchlistEntry {
  id: string;
  source: WatchlistSource;
  personDetails: {
    name: string;
    aliases: string[];
    dateOfBirth?: string;
    physicalDescription?: string;
    knownAssociates?: string[];
  };
  biometricData: {
    facialTemplate?: string;
    fingerprints?: string[];
    identificationPhotos?: string[];
  };
  threatInfo: {
    type: ThreatType;
    severity: ThreatSeverity;
    charges: string[];
    warrants: string[];
    lastActivity: string;
    riskFactors: string[];
  };
  alertInstructions: {
    immediateNotification: boolean;
    lawEnforcementContact: boolean;
    facilityLockdown: boolean;
    customInstructions?: string;
  };
  createdAt: string;
  lastUpdated: string;
  isActive: boolean;
}

export interface BehavioralPattern {
  personId: string;
  visitHistory: VisitRecord[];
  behaviorMetrics: {
    frequencyScore: number;      // Visit frequency analysis
    timePatternScore: number;    // Unusual timing detection
    accessPatternScore: number;  // Area access patterns
    socialScore: number;         // Interaction patterns
    stressIndicators: number;    // Behavioral stress signs
  };
  anomalyScore: number; // 0-100 overall anomaly score
  riskAssessment: ThreatSeverity;
  alertTriggers: string[];
  lastAnalysis: string;
}

interface VisitRecord {
  timestamp: string;
  duration: number;
  areasAccessed: string[];
  companionsPresent: string[];
  behaviorNotes: string[];
}

export type AlertAction = 
  | 'notification_sent'
  | 'security_alerted'
  | 'law_enforcement_notified'
  | 'facility_lockdown_initiated'
  | 'visitor_detained'
  | 'investigation_started'
  | 'cleared_by_security';

/**
 * Enterprise Threat Intelligence System
 */
export class EnterpriseThreatIntelligence {
  private aiService: VisitorManagementAI;
  private activeWatchlists: Map<WatchlistSource, WatchlistEntry[]> = new Map();
  private behavioralProfiles: Map<string, BehavioralPattern> = new Map();
  private activeThreatAlerts: Map<string, ThreatAlert> = new Map();
  
  // External API connections
  private apiConnections: {
    fbi: boolean;
    interpol: boolean;
    tsa: boolean;
    localPolice: boolean;
  } = {
    fbi: false,
    interpol: false,
    tsa: false,
    localPolice: false
  };

  constructor(aiService: VisitorManagementAI) {
    this.aiService = aiService;
    this.initializeThreatIntelligence();
  }

  /**
   * Initialize threat intelligence system
   */
  private async initializeThreatIntelligence(): Promise<void> {
    try {
      console.log('🛡️ Initializing Enterprise Threat Intelligence System...');

      // Initialize watchlist sources
      await this.initializeWatchlistSources();
      
      // Load existing behavioral profiles
      await this.loadBehavioralProfiles();
      
      // Start real-time monitoring
      this.startRealTimeMonitoring();
      
      console.log('✅ Threat intelligence system initialized successfully');
    } catch (error) {
      console.error('❌ Error initializing threat intelligence:', error);
      throw new Error('Threat intelligence initialization failed');
    }
  }

  /**
   * Initialize connections to external watchlist sources
   */
  private async initializeWatchlistSources(): Promise<void> {
    console.log('🔗 Connecting to external threat databases...');

    try {
      // FBI Most Wanted / NCIC Database (Simulated)
      await this.connectToFBIDatabase();
      
      // Interpol Red Notices (Simulated)
      await this.connectToInterpolDatabase();
      
      // TSA No Fly List (Simulated)
      await this.connectToTSADatabase();
      
      // Local Police Database (Simulated)
      await this.connectToLocalPoliceDatabase();
      
      // Load sample watchlist data
      await this.loadSampleWatchlistData();

    } catch (error) {
      console.error('❌ Error connecting to watchlist sources:', error);
    }
  }

  /**
   * Connect to FBI/NCIC Database (Simulated for demo)
   */
  private async connectToFBIDatabase(): Promise<void> {
    try {
      // In production, this would connect to FBI's NCIC database
      // For demo, simulate connection
      console.log('🏛️ Connecting to FBI NCIC database...');
      
      // Simulate API connection delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      this.apiConnections.fbi = true;
      console.log('✅ FBI database connection established');
    } catch (error) {
      console.error('❌ FBI database connection failed:', error);
      this.apiConnections.fbi = false;
    }
  }

  /**
   * Connect to Interpol Database (Simulated)
   */
  private async connectToInterpolDatabase(): Promise<void> {
    try {
      console.log('🌍 Connecting to Interpol Red Notice database...');
      await new Promise(resolve => setTimeout(resolve, 800));
      
      this.apiConnections.interpol = true;
      console.log('✅ Interpol database connection established');
    } catch (error) {
      console.error('❌ Interpol database connection failed:', error);
      this.apiConnections.interpol = false;
    }
  }

  /**
   * Connect to TSA No Fly Database (Simulated)
   */
  private async connectToTSADatabase(): Promise<void> {
    try {
      console.log('✈️ Connecting to TSA No Fly List...');
      await new Promise(resolve => setTimeout(resolve, 600));
      
      this.apiConnections.tsa = true;
      console.log('✅ TSA database connection established');
    } catch (error) {
      console.error('❌ TSA database connection failed:', error);
      this.apiConnections.tsa = false;
    }
  }

  /**
   * Connect to Local Police Database (Simulated)
   */
  private async connectToLocalPoliceDatabase(): Promise<void> {
    try {
      console.log('👮 Connecting to local law enforcement database...');
      await new Promise(resolve => setTimeout(resolve, 500));
      
      this.apiConnections.localPolice = true;
      console.log('✅ Local police database connection established');
    } catch (error) {
      console.error('❌ Local police database connection failed:', error);
      this.apiConnections.localPolice = false;
    }
  }

  /**
   * Load sample watchlist data for demonstration
   */
  private async loadSampleWatchlistData(): Promise<void> {
    console.log('📋 Loading sample threat intelligence data...');

    // Sample FBI Most Wanted entries
    const fbiWatchlist: WatchlistEntry[] = [
      {
        id: 'fbi-001',
        source: 'fbi',
        personDetails: {
          name: 'John Smith',
          aliases: ['Johnny S', 'J. Smith'],
          dateOfBirth: '1985-03-15',
          physicalDescription: 'Male, 6\'0", Brown hair, Brown eyes',
          knownAssociates: ['Jane Doe', 'Mike Johnson']
        },
        biometricData: {
          facialTemplate: 'fbi-facial-template-001',
          fingerprints: ['fbi-fp-001-1', 'fbi-fp-001-2'],
          identificationPhotos: ['fbi-photo-001.jpg']
        },
        threatInfo: {
          type: 'criminal',
          severity: 'high',
          charges: ['Armed Robbery', 'Assault with Deadly Weapon'],
          warrants: ['Federal Warrant #2024-001'],
          lastActivity: '2024-11-15T10:30:00Z',
          riskFactors: ['Armed and Dangerous', 'History of Violence']
        },
        alertInstructions: {
          immediateNotification: true,
          lawEnforcementContact: true,
          facilityLockdown: false,
          customInstructions: 'Do not approach. Contact FBI immediately.'
        },
        createdAt: '2024-01-01T00:00:00Z',
        lastUpdated: '2024-12-01T00:00:00Z',
        isActive: true
      }
    ];

    // Sample Interpol Red Notice entries
    const interpolWatchlist: WatchlistEntry[] = [
      {
        id: 'interpol-001',
        source: 'interpol',
        personDetails: {
          name: 'Maria Rodriguez',
          aliases: ['M. Rodriguez', 'Maria R'],
          dateOfBirth: '1978-07-22',
          physicalDescription: 'Female, 5\'6", Black hair, Brown eyes',
          knownAssociates: []
        },
        biometricData: {
          facialTemplate: 'interpol-facial-template-001',
          identificationPhotos: ['interpol-photo-001.jpg']
        },
        threatInfo: {
          type: 'terrorism',
          severity: 'critical',
          charges: ['International Terrorism', 'Money Laundering'],
          warrants: ['Interpol Red Notice #2024-INT-001'],
          lastActivity: '2024-10-20T14:15:00Z',
          riskFactors: ['International Terrorist', 'Extremely Dangerous']
        },
        alertInstructions: {
          immediateNotification: true,
          lawEnforcementContact: true,
          facilityLockdown: true,
          customInstructions: 'IMMEDIATE FACILITY LOCKDOWN. Contact Interpol and local terrorism unit.'
        },
        createdAt: '2024-06-01T00:00:00Z',
        lastUpdated: '2024-12-01T00:00:00Z',
        isActive: true
      }
    ];

    // Store watchlist data
    this.activeWatchlists.set('fbi', fbiWatchlist);
    this.activeWatchlists.set('interpol', interpolWatchlist);
    
    console.log(`✅ Loaded ${fbiWatchlist.length} FBI entries, ${interpolWatchlist.length} Interpol entries`);
  }

  /**
   * Load existing behavioral profiles
   */
  private async loadBehavioralProfiles(): Promise<void> {
    console.log('🧠 Loading behavioral analysis profiles...');
    
    // In production, this would load from database
    // For demo, initialize empty profiles system
    console.log('✅ Behavioral profiles system ready');
  }

  /**
   * Start real-time threat monitoring
   */
  private startRealTimeMonitoring(): void {
    console.log('👁️ Starting real-time threat monitoring...');
    
    // Start monitoring loops (in production, these would be event-driven)
    setInterval(() => this.performWatchlistSync(), 300000); // Every 5 minutes
    setInterval(() => this.analyzeBehavioralPatterns(), 60000); // Every minute
    
    console.log('✅ Real-time monitoring activated');
  }

  /**
   * Perform visitor threat screening
   */
  public async screenVisitor(
    visitorId: string,
    biometricData: {
      facialTemplate?: string;
      fingerprints?: string[];
      personalInfo?: {
        name: string;
        dateOfBirth?: string;
        idNumber?: string;
      };
    }
  ): Promise<{
    threatDetected: boolean;
    threats: ThreatAlert[];
    riskLevel: ThreatSeverity;
    recommendedActions: AlertAction[];
    clearanceLevel: 'approved' | 'conditional' | 'denied';
  }> {
    console.log(`🔍 Screening visitor ${visitorId} against threat databases...`);

    const threats: ThreatAlert[] = [];
    let highestThreatLevel: ThreatSeverity = 'low';

    try {
      // Screen against all active watchlists
      for (const [source, watchlist] of this.activeWatchlists) {
        const matches = await this.screenAgainstWatchlist(visitorId, biometricData, source, watchlist);
        threats.push(...matches);
        
        // Update highest threat level
        for (const threat of matches) {
          if (this.getThreatSeverityLevel(threat.severity) > this.getThreatSeverityLevel(highestThreatLevel)) {
            highestThreatLevel = threat.severity;
          }
        }
      }

      // Perform behavioral analysis if visitor has history
      const behavioralThreat = await this.analyzeBehavioralThreats(visitorId);
      if (behavioralThreat) {
        threats.push(behavioralThreat);
        if (this.getThreatSeverityLevel(behavioralThreat.severity) > this.getThreatSeverityLevel(highestThreatLevel)) {
          highestThreatLevel = behavioralThreat.severity;
        }
      }

      // Determine clearance level and recommended actions
      const clearanceLevel = this.determineClearanceLevel(highestThreatLevel, threats.length);
      const recommendedActions = this.getRecommendedActions(highestThreatLevel, threats);

      // Execute immediate actions for high-severity threats
      if (highestThreatLevel === 'critical' || highestThreatLevel === 'extreme') {
        await this.executeEmergencyProtocols(threats);
      }

      const result = {
        threatDetected: threats.length > 0,
        threats,
        riskLevel: highestThreatLevel,
        recommendedActions,
        clearanceLevel
      };

      console.log(`📊 Threat screening complete for visitor ${visitorId}:`);
      console.log(`   - Threats detected: ${threats.length}`);
      console.log(`   - Risk level: ${highestThreatLevel}`);
      console.log(`   - Clearance: ${clearanceLevel}`);

      return result;

    } catch (error) {
      console.error('❌ Error during threat screening:', error);
      
      // Return safe default in case of error
      return {
        threatDetected: false,
        threats: [],
        riskLevel: 'medium', // Default to medium risk on error
        recommendedActions: ['security_alerted'],
        clearanceLevel: 'conditional'
      };
    }
  }

  /**
   * Screen visitor against specific watchlist
   */
  private async screenAgainstWatchlist(
    visitorId: string,
    biometricData: any,
    source: WatchlistSource,
    watchlist: WatchlistEntry[]
  ): Promise<ThreatAlert[]> {
    const matches: ThreatAlert[] = [];

    for (const entry of watchlist) {
      let matchConfidence = 0;
      const matchDetails: string[] = [];

      // Facial recognition matching
      if (biometricData.facialTemplate && entry.biometricData.facialTemplate) {
        const faceMatch = await this.compareFacialTemplates(
          biometricData.facialTemplate,
          entry.biometricData.facialTemplate
        );
        if (faceMatch.confidence > 80) {
          matchConfidence = Math.max(matchConfidence, faceMatch.confidence);
          matchDetails.push(`Facial match: ${faceMatch.confidence}%`);
        }
      }

      // Name matching (if personal info available)
      if (biometricData.personalInfo?.name && entry.personDetails.name) {
        const nameMatch = this.compareNames(
          biometricData.personalInfo.name,
          entry.personDetails.name,
          entry.personDetails.aliases
        );
        if (nameMatch.confidence > 70) {
          matchConfidence = Math.max(matchConfidence, nameMatch.confidence);
          matchDetails.push(`Name match: ${nameMatch.confidence}%`);
        }
      }

      // If confidence is high enough, create threat alert
      if (matchConfidence > 75) {
        const threat: ThreatAlert = {
          id: `threat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          personId: visitorId,
          threatType: entry.threatInfo.type,
          severity: entry.threatInfo.severity,
          confidence: matchConfidence,
          timestamp: new Date().toISOString(),
          source,
          details: {
            name: entry.personDetails.name,
            aliases: entry.personDetails.aliases,
            charges: entry.threatInfo.charges,
            warrants: entry.threatInfo.warrants,
            riskFactors: entry.threatInfo.riskFactors
          },
          actionTaken: [],
          status: 'active'
        };

        matches.push(threat);
        this.activeThreatAlerts.set(threat.id, threat);
        
        console.log(`🚨 THREAT DETECTED: ${entry.personDetails.name} (${matchConfidence}% confidence)`);
      }
    }

    return matches;
  }

  /**
   * Compare facial templates (simplified)
   */
  private async compareFacialTemplates(template1: string, template2: string): Promise<{ confidence: number }> {
    // In production, this would use advanced facial recognition algorithms
    // For demo, simulate facial comparison
    const similarity = Math.random() * 100;
    
    // Simulate high confidence for demo matches
    if (template1.includes('001') && template2.includes('001')) {
      return { confidence: 95 };
    }
    
    return { confidence: similarity };
  }

  /**
   * Compare names and aliases
   */
  private compareNames(inputName: string, targetName: string, aliases: string[]): { confidence: number } {
    const allNames = [targetName, ...aliases].map(name => name.toLowerCase());
    const input = inputName.toLowerCase();
    
    for (const name of allNames) {
      const similarity = this.calculateStringSimilarity(input, name);
      if (similarity > 0.8) {
        return { confidence: similarity * 100 };
      }
    }
    
    return { confidence: 0 };
  }

  /**
   * Calculate string similarity (Levenshtein distance)
   */
  private calculateStringSimilarity(str1: string, str2: string): number {
    const len1 = str1.length;
    const len2 = str2.length;
    
    if (len1 === 0) return len2 === 0 ? 1 : 0;
    if (len2 === 0) return 0;
    
    const matrix = Array(len2 + 1).fill(null).map(() => Array(len1 + 1).fill(null));
    
    for (let i = 0; i <= len1; i++) matrix[0][i] = i;
    for (let j = 0; j <= len2; j++) matrix[j][0] = j;
    
    for (let j = 1; j <= len2; j++) {
      for (let i = 1; i <= len1; i++) {
        const substitutionCost = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j - 1][i] + 1,
          matrix[j][i - 1] + 1,
          matrix[j - 1][i - 1] + substitutionCost
        );
      }
    }
    
    const maxLen = Math.max(len1, len2);
    const distance = matrix[len2][len1];
    return (maxLen - distance) / maxLen;
  }

  /**
   * Analyze behavioral patterns for threats
   */
  private async analyzeBehavioralThreats(visitorId: string): Promise<ThreatAlert | null> {
    console.log(`🧠 Analyzing behavioral patterns for visitor ${visitorId}...`);
    
    const profile = this.behavioralProfiles.get(visitorId);
    if (!profile) {
      // No behavioral history - not necessarily a threat
      return null;
    }

    // Analyze anomaly score
    if (profile.anomalyScore > 80) {
      return {
        id: `behavioral-${Date.now()}-${visitorId}`,
        personId: visitorId,
        threatType: 'behavioral',
        severity: profile.anomalyScore > 95 ? 'high' : 'medium',
        confidence: profile.anomalyScore,
        timestamp: new Date().toISOString(),
        source: 'custom',
        details: {
          name: 'Behavioral Analysis',
          riskFactors: profile.alertTriggers
        },
        actionTaken: [],
        status: 'active'
      };
    }

    return null;
  }

  /**
   * Perform periodic behavioral pattern analysis
   */
  private async analyzeBehavioralPatterns(): void {
    // In production, this would analyze all visitor behavioral patterns
    // For demo, simulate behavioral analysis
    console.log('🧠 Performing behavioral pattern analysis...');
  }

  /**
   * Sync with external watchlist sources
   */
  private async performWatchlistSync(): void {
    console.log('🔄 Syncing with external watchlist sources...');
    
    // In production, this would sync with real databases
    // For demo, simulate sync
    for (const [source, connected] of Object.entries(this.apiConnections)) {
      if (connected) {
        console.log(`✅ Synced with ${source} database`);
      }
    }
  }

  /**
   * Get numeric threat severity level for comparison
   */
  private getThreatSeverityLevel(severity: ThreatSeverity): number {
    const levels = { low: 1, medium: 2, high: 3, critical: 4, extreme: 5 };
    return levels[severity] || 0;
  }

  /**
   * Determine visitor clearance level
   */
  private determineClearanceLevel(
    highestThreat: ThreatSeverity,
    threatCount: number
  ): 'approved' | 'conditional' | 'denied' {
    if (highestThreat === 'extreme' || highestThreat === 'critical') {
      return 'denied';
    }
    if (highestThreat === 'high' || threatCount > 2) {
      return 'conditional';
    }
    return 'approved';
  }

  /**
   * Get recommended actions based on threat level
   */
  private getRecommendedActions(severity: ThreatSeverity, threats: ThreatAlert[]): AlertAction[] {
    const actions: AlertAction[] = [];

    if (threats.length > 0) {
      actions.push('notification_sent', 'security_alerted');
    }

    if (severity === 'high' || severity === 'critical' || severity === 'extreme') {
      actions.push('law_enforcement_notified');
    }

    if (severity === 'critical' || severity === 'extreme') {
      actions.push('facility_lockdown_initiated', 'visitor_detained');
    }

    return actions;
  }

  /**
   * Execute emergency protocols for high-severity threats
   */
  private async executeEmergencyProtocols(threats: ThreatAlert[]): Promise<void> {
    console.log('🚨 EXECUTING EMERGENCY PROTOCOLS');
    
    for (const threat of threats) {
      if (threat.severity === 'critical' || threat.severity === 'extreme') {
        // Log the threat
        console.log(`🚨 CRITICAL THREAT: ${threat.details.name}`);
        console.log(`📋 Charges: ${threat.details.charges?.join(', ')}`);
        console.log(`⚠️ Risk Factors: ${threat.details.riskFactors?.join(', ')}`);
        
        // In production, this would:
        // - Send immediate alerts to security personnel
        // - Contact law enforcement automatically
        // - Trigger facility lockdown if required
        // - Activate emergency response protocols
        
        // Update threat status
        threat.actionTaken.push('notification_sent', 'security_alerted', 'law_enforcement_notified');
        threat.status = 'escalated';
      }
    }
  }

  /**
   * Add custom watchlist entry
   */
  public async addWatchlistEntry(entry: Omit<WatchlistEntry, 'id' | 'createdAt' | 'lastUpdated'>): Promise<string> {
    const watchlistEntry: WatchlistEntry = {
      ...entry,
      id: `custom-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString()
    };

    // Add to appropriate watchlist
    const existingList = this.activeWatchlists.get(entry.source) || [];
    existingList.push(watchlistEntry);
    this.activeWatchlists.set(entry.source, existingList);

    console.log(`✅ Added new watchlist entry: ${entry.personDetails.name} (${entry.source})`);
    return watchlistEntry.id;
  }

  /**
   * Get current threat statistics
   */
  public getThreatStatistics(): {
    totalWatchlistEntries: number;
    activeThreats: number;
    connectionStatus: { [key: string]: boolean };
    threatsBySource: { [key: string]: number };
    recentAlerts: ThreatAlert[];
  } {
    const totalEntries = Array.from(this.activeWatchlists.values()).reduce(
      (sum, list) => sum + list.length, 0
    );

    const threatsBySource: { [key: string]: number } = {};
    for (const [source, list] of this.activeWatchlists) {
      threatsBySource[source] = list.length;
    }

    const recentAlerts = Array.from(this.activeThreatAlerts.values())
      .filter(alert => alert.status === 'active')
      .slice(-10);

    return {
      totalWatchlistEntries: totalEntries,
      activeThreats: this.activeThreatAlerts.size,
      connectionStatus: this.apiConnections,
      threatsBySource,
      recentAlerts
    };
  }

  /**
   * Clear threat alert
   */
  public async clearThreatAlert(alertId: string, reason: string): Promise<boolean> {
    const alert = this.activeThreatAlerts.get(alertId);
    if (alert) {
      alert.status = 'cleared';
      alert.actionTaken.push('cleared_by_security');
      console.log(`✅ Threat alert ${alertId} cleared: ${reason}`);
      return true;
    }
    return false;
  }
}

export default EnterpriseThreatIntelligence;