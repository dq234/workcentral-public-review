import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { complianceManager, ComplianceFramework, ComplianceAssessment, ComplianceEvidence } from '@/utils/security/complianceManager';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const ComplianceMonitoring: React.FC = () => {
  const [frameworks, setFrameworks] = useState<ComplianceFramework[]>([]);
  const [assessments, setAssessments] = useState<ComplianceAssessment[]>([]);
  const [evidence, setEvidence] = useState<ComplianceEvidence[]>([]);
  const [selectedFrameworks, setSelectedFrameworks] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadComplianceData();
  }, []);

  const loadComplianceData = async () => {
    setLoading(true);
    try {
      const frameworksData = await complianceManager.getFrameworks();
      setFrameworks(frameworksData);

      const assessmentsData = await complianceManager.getAssessments();
      setAssessments(assessmentsData);

      const evidenceData = await complianceManager.getEvidence();
      setEvidence(evidenceData);
    } catch (error) {
      console.error('Failed to load compliance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFrameworkSelect = (frameworkId: string) => {
    setSelectedFrameworks(prev => {
      if (prev.includes(frameworkId)) {
        return prev.filter(id => id !== frameworkId);
      } else {
        return [...prev, frameworkId];
      }
    });
  };

  const runAssessment = async () => {
    if (selectedFrameworks.length === 0) {
      alert('Please select at least one framework');
      return;
    }

    setLoading(true);
    try {
      const newAssessments = await complianceManager.runAssessment(selectedFrameworks);
      setAssessments(prev => [...prev, ...newAssessments]);
      toast.success('Assessment completed successfully');
    } catch (error) {
      console.error('Assessment failed:', error);
      toast.error('Assessment failed');
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async (frameworkId: string) => {
    try {
      const report = await complianceManager.generateReport(frameworkId);
      console.log('Generated report:', report);
      toast.success('Report generated successfully');
    } catch (error) {
      console.error('Report generation failed:', error);
      toast.error('Report generation failed');
    }
  };

  if (loading) {
    return <div className="p-6">Loading compliance data...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Compliance Frameworks</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          {frameworks.map((framework) => (
            <div key={framework.id} className="flex items-center space-x-2">
              <Checkbox
                id={framework.id}
                checked={selectedFrameworks.includes(framework.id)}
                onCheckedChange={() => handleFrameworkSelect(framework.id)}
              />
              <Label htmlFor={framework.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                {framework.name}
              </Label>
            </div>
          ))}
          <Button onClick={runAssessment}>Run Assessment</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Assessments</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Framework</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assessments.map((assessment) => (
                <TableRow key={assessment.id}>
                  <TableCell>{assessment.framework_id}</TableCell>
                  <TableCell>{new Date(assessment.assessment_date).toLocaleDateString()}</TableCell>
                  <TableCell>{assessment.score}</TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" onClick={() => generateReport(assessment.framework_id)}>
                      Generate Report
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Evidence Collection</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="evidence-type">Evidence Type</Label>
              <Input id="evidence-type" defaultValue="Document" disabled />
            </div>
            <div>
              <Label htmlFor="framework-name">Framework</Label>
              <Input id="framework-name" defaultValue="GDPR" disabled />
            </div>
          </div>
          <div>
            <Label htmlFor="evidence-title">Title</Label>
            <Input id="evidence-title" placeholder="e.g., Privacy Policy" />
          </div>
          <div>
            <Label htmlFor="evidence-description">Description</Label>
            <Input id="evidence-description" placeholder="e.g., Current privacy policy document" />
          </div>
          <Button>Collect Evidence</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default ComplianceMonitoring;
