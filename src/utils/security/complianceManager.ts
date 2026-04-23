
import { supabase } from '@/integrations/supabase/client';

export interface ComplianceFramework {
  id: string;
  name: string;
  description: string;
  version: string;
  is_active: boolean;
  compliance_score: number;
  requirements: ComplianceRequirement[];
}

export interface ComplianceRequirement {
  id: string;
  framework_id: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'compliant' | 'non_compliant' | 'partial' | 'not_assessed';
}

export interface ComplianceAssessment {
  id: string;
  framework_id: string;
  assessment_date: string;
  assessor: string;
  score: number;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  findings: ComplianceFinding[];
  recommendations: string[];
  next_assessment_date: string;
}

export interface ComplianceFinding {
  id: string;
  requirement_id: string;
  status: 'compliant' | 'non_compliant' | 'partial';
  evidence_id?: string;
  notes: string;
  remediation_plan?: string;
}

export interface ComplianceEvidence {
  id: string;
  framework_name: string;
  evidence_type: 'document' | 'screenshot' | 'log' | 'certificate' | 'other';
  title: string;
  description: string;
  file_path?: string;
  collected_at: string;
  collected_by: string;
  tags: string[];
}

export interface ComplianceReport {
  id: string;
  framework_id: string;
  report_type: 'assessment' | 'audit' | 'certification';
  generated_date: string;
  period_start: string;
  period_end: string;
  overall_score: number;
  sections: ComplianceReportSection[];
}

export interface ComplianceReportSection {
  title: string;
  score: number;
  findings: ComplianceFinding[];
  recommendations: string[];
}

class ComplianceManager {
  private static instance: ComplianceManager;
  private frameworks: Map<string, ComplianceFramework> = new Map();

  private constructor() {
    this.initializeFrameworks();
  }

  public static getInstance(): ComplianceManager {
    if (!ComplianceManager.instance) {
      ComplianceManager.instance = new ComplianceManager();
    }
    return ComplianceManager.instance;
  }

  private initializeFrameworks(): void {
    // Initialize with common compliance frameworks
    const frameworks: ComplianceFramework[] = [
      {
        id: 'gdpr',
        name: 'GDPR',
        description: 'General Data Protection Regulation',
        version: '2018',
        is_active: true,
        compliance_score: 85,
        requirements: []
      },
      {
        id: 'soc2',
        name: 'SOC 2',
        description: 'Service Organization Control 2',
        version: '2017',
        is_active: true,
        compliance_score: 78,
        requirements: []
      },
      {
        id: 'iso27001',
        name: 'ISO 27001',
        description: 'Information Security Management',
        version: '2022',
        is_active: true,
        compliance_score: 82,
        requirements: []
      }
    ];

    frameworks.forEach(framework => {
      this.frameworks.set(framework.id, framework);
    });
  }

  public async getFrameworks(): Promise<ComplianceFramework[]> {
    return Array.from(this.frameworks.values());
  }

  public async getAssessments(): Promise<ComplianceAssessment[]> {
    // Mock data for now - would integrate with database
    return [
      {
        id: 'assessment-1',
        framework_id: 'gdpr',
        assessment_date: new Date().toISOString(),
        assessor: 'Security Team',
        score: 85,
        risk_level: 'medium',
        findings: [],
        recommendations: ['Implement data retention policies'],
        next_assessment_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
  }

  public async getEvidence(): Promise<ComplianceEvidence[]> {
    // Mock data for now - would integrate with database
    return [
      {
        id: 'evidence-1',
        framework_name: 'GDPR',
        evidence_type: 'document',
        title: 'Privacy Policy',
        description: 'Current privacy policy document',
        collected_at: new Date().toISOString(),
        collected_by: 'Security Team',
        tags: ['privacy', 'policy']
      }
    ];
  }

  public async runAssessment(frameworkIds: string[]): Promise<ComplianceAssessment[]> {
    const assessments: ComplianceAssessment[] = [];
    
    for (const frameworkId of frameworkIds) {
      const framework = this.frameworks.get(frameworkId);
      if (framework) {
        const assessment: ComplianceAssessment = {
          id: `assessment-${Date.now()}-${frameworkId}`,
          framework_id: frameworkId,
          assessment_date: new Date().toISOString(),
          assessor: 'Automated Assessment',
          score: Math.floor(Math.random() * 40) + 60, // 60-100
          risk_level: 'medium',
          findings: [],
          recommendations: [`Review ${framework.name} compliance requirements`],
          next_assessment_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()
        };
        assessments.push(assessment);
      }
    }
    
    return assessments;
  }

  public async generateReport(frameworkId: string): Promise<ComplianceReport> {
    const framework = this.frameworks.get(frameworkId);
    if (!framework) {
      throw new Error(`Framework ${frameworkId} not found`);
    }

    return {
      id: `report-${Date.now()}-${frameworkId}`,
      framework_id: frameworkId,
      report_type: 'assessment',
      generated_date: new Date().toISOString(),
      period_start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      period_end: new Date().toISOString(),
      overall_score: framework.compliance_score,
      sections: [
        {
          title: 'Security Controls',
          score: framework.compliance_score,
          findings: [],
          recommendations: ['Maintain current security posture']
        }
      ]
    };
  }

  public async collectEvidence(evidence: Omit<ComplianceEvidence, 'id' | 'collected_at'>): Promise<string> {
    const id = `evidence-${Date.now()}`;
    // Would save to database in real implementation
    console.log('Evidence collected:', { id, ...evidence });
    return id;
  }

  public async trackCompliance(frameworkId: string): Promise<number> {
    const framework = this.frameworks.get(frameworkId);
    return framework?.compliance_score || 0;
  }
}

export const complianceManager = ComplianceManager.getInstance();
