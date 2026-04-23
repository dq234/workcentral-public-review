import React, { useState, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Upload,
  FileSpreadsheet,
  Users,
  Briefcase,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useDropzone } from "react-dropzone";
import { useAuth } from "@/hooks/useAuth";
import { useWorkspace } from "@/hooks/useWorkspace";
import { toast } from "sonner";
import {
  importZohoCandidates,
  importZohoJobs,
  validateCandidatesCSV,
  validateJobsCSV,
  type ImportResult,
} from "@/services/zohoImportService";

interface FileState {
  file: File | null;
  content: string | null;
  validated: boolean;
  validationMessage: string;
}

export const ZohoImportWizard: React.FC = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const [activeTab, setActiveTab] = useState("candidates");
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);

  const [candidatesFile, setCandidatesFile] = useState<FileState>({
    file: null,
    content: null,
    validated: false,
    validationMessage: "",
  });

  const [jobsFile, setJobsFile] = useState<FileState>({
    file: null,
    content: null,
    validated: false,
    validationMessage: "",
  });

  const [candidatesResult, setCandidatesResult] = useState<ImportResult | null>(null);
  const [jobsResult, setJobsResult] = useState<ImportResult | null>(null);

  const handleFileRead = (
    file: File,
    type: "candidates" | "jobs"
  ): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        resolve(content);
      };
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsText(file);
    });
  };

  const onCandidatesDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    try {
      const content = await handleFileRead(file, "candidates");
      const validation = validateCandidatesCSV(content);

      setCandidatesFile({
        file,
        content,
        validated: validation.valid,
        validationMessage: validation.message,
      });

      if (validation.valid) {
        toast.success("Candidates CSV validated successfully");
      } else {
        toast.error(validation.message);
      }
    } catch (error) {
      toast.error("Failed to read CSV file");
    }
  }, []);

  const onJobsDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    try {
      const content = await handleFileRead(file, "jobs");
      const validation = validateJobsCSV(content);

      setJobsFile({
        file,
        content,
        validated: validation.valid,
        validationMessage: validation.message,
      });

      if (validation.valid) {
        toast.success("Jobs CSV validated successfully");
      } else {
        toast.error(validation.message);
      }
    } catch (error) {
      toast.error("Failed to read CSV file");
    }
  }, []);

  const candidatesDropzone = useDropzone({
    onDrop: onCandidatesDrop,
    accept: { "text/csv": [".csv"] },
    multiple: false,
  });

  const jobsDropzone = useDropzone({
    onDrop: onJobsDrop,
    accept: { "text/csv": [".csv"] },
    multiple: false,
  });

  const handleImportCandidates = async () => {
    if (!candidatesFile.content || !user?.id || !activeWorkspace?.id) {
      toast.error("Missing required data for import");
      return;
    }

    setIsImporting(true);
    setImportProgress(10);

    try {
      setImportProgress(30);
      const result = await importZohoCandidates(
        candidatesFile.content,
        activeWorkspace.id,
        user.id
      );
      setImportProgress(100);
      setCandidatesResult(result);

      if (result.success) {
        toast.success(`Successfully imported ${result.imported} candidates`);
      } else {
        toast.error(`Import completed with ${result.failed} failures`);
      }
    } catch (error) {
      toast.error("Import failed");
      console.error(error);
    } finally {
      setIsImporting(false);
    }
  };

  const handleImportJobs = async () => {
    if (!jobsFile.content || !user?.id || !activeWorkspace?.id) {
      toast.error("Missing required data for import");
      return;
    }

    setIsImporting(true);
    setImportProgress(10);

    try {
      setImportProgress(30);
      const result = await importZohoJobs(
        jobsFile.content,
        activeWorkspace.id,
        user.id
      );
      setImportProgress(100);
      setJobsResult(result);

      if (result.success) {
        toast.success(`Successfully imported ${result.imported} job openings`);
      } else {
        toast.error(`Import completed with ${result.failed} failures`);
      }
    } catch (error) {
      toast.error("Import failed");
      console.error(error);
    } finally {
      setIsImporting(false);
    }
  };

  const renderDropzone = (
    dropzone: ReturnType<typeof useDropzone>,
    fileState: FileState,
    type: "candidates" | "jobs"
  ) => (
    <div
      {...dropzone.getRootProps()}
      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
        dropzone.isDragActive
          ? "border-primary bg-primary/5"
          : fileState.file
          ? fileState.validated
            ? "border-green-500 bg-green-500/5"
            : "border-destructive bg-destructive/5"
          : "border-muted-foreground/25 hover:border-primary/50"
      }`}
    >
      <input {...dropzone.getInputProps()} />
      {fileState.file ? (
        <div className="space-y-2">
          <FileSpreadsheet className="w-12 h-12 mx-auto text-muted-foreground" />
          <p className="font-medium">{fileState.file.name}</p>
          <p className="text-sm text-muted-foreground">
            {(fileState.file.size / 1024).toFixed(2)} KB
          </p>
          {fileState.validated ? (
            <Badge variant="default" className="bg-green-500">
              <CheckCircle2 className="w-3 h-3 mr-1" /> Valid
            </Badge>
          ) : (
            <Badge variant="destructive">
              <XCircle className="w-3 h-3 mr-1" /> Invalid
            </Badge>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
          <p className="font-medium">
            Drop your {type === "candidates" ? "Candidates" : "Job Openings"} CSV here
          </p>
          <p className="text-sm text-muted-foreground">or click to browse</p>
        </div>
      )}
    </div>
  );

  const renderResult = (result: ImportResult | null) => {
    if (!result) return null;

    return (
      <Alert variant={result.success ? "default" : "destructive"} className="mt-4">
        {result.success ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <AlertCircle className="h-4 w-4" />
        )}
        <AlertTitle>{result.success ? "Import Complete" : "Import Issues"}</AlertTitle>
        <AlertDescription>
          <div className="mt-2 space-y-1">
            <p>Successfully imported: {result.imported}</p>
            {result.failed > 0 && <p>Failed: {result.failed}</p>}
            {result.errors.length > 0 && (
              <div className="mt-2">
                <p className="font-medium">Errors:</p>
                <ul className="list-disc list-inside text-sm">
                  {result.errors.slice(0, 5).map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                  {result.errors.length > 5 && (
                    <li>...and {result.errors.length - 5} more</li>
                  )}
                </ul>
              </div>
            )}
          </div>
        </AlertDescription>
      </Alert>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5" />
          Zoho Recruit Import
        </CardTitle>
        <CardDescription>
          Import your candidates and job openings from Zoho Recruit CSV exports
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="candidates" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Candidates
            </TabsTrigger>
            <TabsTrigger value="jobs" className="flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              Job Openings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="candidates" className="space-y-4 mt-4">
            {renderDropzone(candidatesDropzone, candidatesFile, "candidates")}

            {candidatesFile.validated && (
              <Button
                onClick={handleImportCandidates}
                disabled={isImporting}
                className="w-full"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Import Candidates
                  </>
                )}
              </Button>
            )}

            {isImporting && (
              <div className="space-y-2">
                <Progress value={importProgress} />
                <p className="text-sm text-center text-muted-foreground">
                  Processing... {importProgress}%
                </p>
              </div>
            )}

            {renderResult(candidatesResult)}
          </TabsContent>

          <TabsContent value="jobs" className="space-y-4 mt-4">
            {renderDropzone(jobsDropzone, jobsFile, "jobs")}

            {jobsFile.validated && (
              <Button
                onClick={handleImportJobs}
                disabled={isImporting}
                className="w-full"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Import Job Openings
                  </>
                )}
              </Button>
            )}

            {isImporting && (
              <div className="space-y-2">
                <Progress value={importProgress} />
                <p className="text-sm text-center text-muted-foreground">
                  Processing... {importProgress}%
                </p>
              </div>
            )}

            {renderResult(jobsResult)}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ZohoImportWizard;
