import { supabase } from "@/integrations/supabase/client";
import Papa from "papaparse";

export interface ZohoCandidate {
  "Candidate Id": string;
  "Candidate ID": string;
  "First Name": string;
  "Last Name": string;
  "Full Name": string;
  "Email": string;
  "Phone": string;
  "Mobile": string;
  "City": string;
  "State/Province": string;
  "Country": string;
  "Experience in Years": string;
  "Current Employer": string;
  "Current Job Title": string;
  "Skill Set": string;
  "Highest Qualification Held": string;
  "Source": string;
  "Candidate Status": string;
  "Created Time": string;
  "Modified Time": string;
  "LinkedIn": string;
  "Profile Summary": string;
  "Street": string;
  "Zip/Postal Code": string;
}

export interface ZohoJobOpening {
  "Job Opening Id": string;
  "Job Opening ID": string;
  "Title": string;
  "Posting Title": string;
  "Job Type": string;
  "Job Description": string;
  "City": string;
  "State/Province": string;
  "Country": string;
  "Industry": string;
  "Number of Positions": string;
  "Work Experience": string;
  "Salary": string;
  "Job Opening Status": string;
  "Date Opened": string;
  "Target Date": string;
  "Department ID": string;
  "Required Skills": string;
  "Remote Job": string;
  "Created Time": string;
  "Modified Time": string;
}

export interface ImportResult {
  success: boolean;
  imported: number;
  failed: number;
  errors: string[];
}

// Parse CSV file content
export const parseCSV = <T>(csvContent: string): Promise<T[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse<T>(csvContent, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        resolve(results.data);
      },
      error: (error) => {
        reject(error);
      },
    });
  });
};

// Resolve workspace for a Zoho account (idempotent)
const resolveWorkspaceForZohoAccount = async (
  zohoAccountId: string,
  accountName: string | null,
  userId: string
): Promise<string> => {
  const { data, error } = await supabase.rpc('resolve_workspace_for_zoho_account', {
    p_zoho_account_id: zohoAccountId,
    p_workspace_name: accountName,
    p_created_by: userId
  });

  if (error) throw new Error(`Workspace resolution failed for Zoho Account ${zohoAccountId}: ${error.message}`);
  if (!data || data.length === 0) throw new Error(`No workspace returned for Zoho Account ${zohoAccountId}`);
  
  console.log(`[zohoImport] Resolved workspace for account ${zohoAccountId}: ${data[0].workspace_id} (${data[0].status})`);
  return data[0].workspace_id;
};

// Map Zoho candidate to database format
const mapZohoCandidateToDb = (zohoCandidate: ZohoCandidate, workspaceId: string, userId: string) => {
  const skills = zohoCandidate["Skill Set"]
    ? zohoCandidate["Skill Set"].split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const location = [
    zohoCandidate["City"],
    zohoCandidate["State/Province"],
    zohoCandidate["Country"],
  ]
    .filter(Boolean)
    .join(", ");

  // Map Zoho status to our status
  const statusMap: Record<string, string> = {
    New: "new",
    "To-be-contacted": "screening",
    Contacted: "screening",
    Qualified: "interview",
    Unqualified: "rejected",
    Hired: "hired",
    Rejected: "rejected",
  };

  return {
    first_name: zohoCandidate["First Name"] || "",
    last_name: zohoCandidate["Last Name"] || "",
    email: zohoCandidate["Email"] || "",
    phone: zohoCandidate["Mobile"] || zohoCandidate["Phone"] || null,
    skills: skills,
    education: zohoCandidate["Highest Qualification Held"] || null,
    status: statusMap[zohoCandidate["Candidate Status"]] || "new",
    source: zohoCandidate["Source"] || "zoho_import",
    notes: zohoCandidate["Profile Summary"] || null,
    workspace_id: workspaceId,
    user_id: userId,
    source_channel: "zoho_recruit",
    parsed_profile: {
      zoho_id: zohoCandidate["Candidate Id"],
      zoho_candidate_id: zohoCandidate["Candidate ID"],
      current_employer: zohoCandidate["Current Employer"],
      current_job_title: zohoCandidate["Current Job Title"],
      location: location,
      linkedin: zohoCandidate["LinkedIn"],
      original_import_date: new Date().toISOString(),
    },
  };
};

// Map Zoho job to database format
const mapZohoJobToDb = (zohoJob: ZohoJobOpening, workspaceId: string, userId: string) => {
  const location = [zohoJob["City"], zohoJob["State/Province"], zohoJob["Country"]]
    .filter(Boolean)
    .join(", ");

  // Map Zoho status to our status
  const statusMap: Record<string, string> = {
    "In-progress": "published",
    "On-Hold": "draft",
    Filled: "closed",
    Closed: "closed",
    Open: "published",
  };

  // Map job type
  const jobTypeMap: Record<string, string> = {
    "Full time": "full-time",
    "Part time": "part-time",
    Contract: "contract",
    Temporary: "temporary",
    Internship: "internship",
  };

  // Map to canonical 'jobs' table schema
  return {
    title: zohoJob["Posting Title"] || zohoJob["Title"] || "",
    description_md: zohoJob["Job Description"] || "",
    location: location || null,
    employment_type: jobTypeMap[zohoJob["Job Type"]] || "full-time",
    department: zohoJob["Department ID"] || null,
    status: statusMap[zohoJob["Job Opening Status"]] === "published" ? "open" : (statusMap[zohoJob["Job Opening Status"]] || "draft"),
    requirements: zohoJob["Required Skills"] ? [zohoJob["Required Skills"]] : [],
    tenant_id: workspaceId,
    is_public: statusMap[zohoJob["Job Opening Status"]] === "published"
  };
};

// Import candidates from Zoho CSV
export const importZohoCandidates = async (
  csvContent: string,
  workspaceId: string,
  userId: string
): Promise<ImportResult> => {
  const result: ImportResult = {
    success: true,
    imported: 0,
    failed: 0,
    errors: [],
  };

  try {
    const candidates = await parseCSV<ZohoCandidate>(csvContent);
    console.log(`Parsed ${candidates.length} candidates from CSV`);

    // Process in batches of 100
    const batchSize = 100;
    for (let i = 0; i < candidates.length; i += batchSize) {
      const batch = candidates.slice(i, i + batchSize);
      const mappedBatch = batch
        .filter((c) => c["Email"]) // Only import candidates with email
        .map((c) => mapZohoCandidateToDb(c, workspaceId, userId));

      if (mappedBatch.length === 0) continue;

      const { data, error } = await supabase
        .from("candidates")
        .upsert(mappedBatch, {
          onConflict: "email,workspace_id",
          ignoreDuplicates: false,
        })
        .select();

      if (error) {
        console.error("Batch import error:", error);
        result.failed += batch.length;
        result.errors.push(`Batch ${i / batchSize + 1}: ${error.message}`);
      } else {
        result.imported += data?.length || 0;
      }
    }

    result.success = result.errors.length === 0;
  } catch (error) {
    console.error("Import error:", error);
    result.success = false;
    result.errors.push(error instanceof Error ? error.message : "Unknown error");
  }

  return result;
};

// Import job openings from Zoho CSV
export const importZohoJobs = async (
  csvContent: string,
  workspaceId: string,
  userId: string
): Promise<ImportResult> => {
  const result: ImportResult = {
    success: true,
    imported: 0,
    failed: 0,
    errors: [],
  };

  try {
    const jobs = await parseCSV<ZohoJobOpening>(csvContent);
    console.log(`Parsed ${jobs.length} jobs from CSV`);

    // Process in batches of 50
    const batchSize = 50;
    for (let i = 0; i < jobs.length; i += batchSize) {
      const batch = jobs.slice(i, i + batchSize);
      const mappedBatch = batch
        .filter((j) => j["Title"] || j["Posting Title"]) // Only import jobs with title
        .map((j) => mapZohoJobToDb(j, workspaceId, userId));

      if (mappedBatch.length === 0) continue;

      // Use canonical 'jobs' table
      const { data, error } = await supabase
        .from("jobs")
        .insert(mappedBatch)
        .select();

      if (error) {
        console.error("Batch import error:", error);
        result.failed += batch.length;
        result.errors.push(`Batch ${i / batchSize + 1}: ${error.message}`);
      } else {
        result.imported += data?.length || 0;
      }
    }

    result.success = result.errors.length === 0;
  } catch (error) {
    console.error("Import error:", error);
    result.success = false;
    result.errors.push(error instanceof Error ? error.message : "Unknown error");
  }

  return result;
};

// Validate CSV structure
export const validateCandidatesCSV = (csvContent: string): { valid: boolean; message: string } => {
  const requiredHeaders = ["Email", "First Name", "Last Name"];
  const lines = csvContent.split("\n");
  if (lines.length < 2) {
    return { valid: false, message: "CSV file is empty or has no data rows" };
  }

  const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""));
  const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h));

  if (missingHeaders.length > 0) {
    return {
      valid: false,
      message: `Missing required headers: ${missingHeaders.join(", ")}`,
    };
  }

  return { valid: true, message: "CSV structure is valid" };
};

export const validateJobsCSV = (csvContent: string): { valid: boolean; message: string } => {
  const requiredHeaders = ["Title", "Job Opening Id"];
  const lines = csvContent.split("\n");
  if (lines.length < 2) {
    return { valid: false, message: "CSV file is empty or has no data rows" };
  }

  const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""));
  const missingHeaders = requiredHeaders.filter(
    (h) => !headers.includes(h) && !headers.includes("Posting Title")
  );

  if (missingHeaders.length > 0) {
    return {
      valid: false,
      message: `Missing required headers: ${missingHeaders.join(", ")}`,
    };
  }

  return { valid: true, message: "CSV structure is valid" };
};
