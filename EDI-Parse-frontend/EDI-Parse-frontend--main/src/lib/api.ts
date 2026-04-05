const BASE_URL = "http://localhost:8000";

export interface EDIProcessResponse {
  filename: string;
  parsed_data: any;
  validation: {
    is_valid: boolean;
    total_errors: number;
    errors: any[];
  };
  summary: any;
}

export interface AIAnalysisResponse {
  ai_explanation: string;
  ai_suggestions: any[];
}

/**
 * Granular: Parse EDI to JSON structure
 */
export async function parseEDI(file: File): Promise<any> {
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch(`${BASE_URL}/parse`, { method: "POST", body: formData });
    if (!response.ok) throw new Error("Parse failed");
    return await response.json();
}

/**
 * Granular: Validate HIPAA structure and business rules
 */
export async function validateEDI(file: File): Promise<any> {
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch(`${BASE_URL}/validate`, { method: "POST", body: formData });
    if (!response.ok) throw new Error("Validation failed");
    return await response.json();
}

/**
 * Granular: Summarize parsed JSON data
 */
export async function summarizeEDI(parsedData: any): Promise<any> {
    const response = await fetch(`${BASE_URL}/summarize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsedData),
    });
    if (!response.ok) throw new Error("Summarization failed");
    return await response.json();
}

/**
 * Stage 1: Fast Processing (Parse + Validate + Summary) - LEGACY
 */
export async function uploadAndProcessEDI(file: File): Promise<EDIProcessResponse> {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await fetch(`${BASE_URL}/process-all`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "Failed to process EDI file");
    }

    return await response.json();
  } catch (error: any) {
    throw error;
  }
}

/**
 * Stage 2: AI Deep Analysis (Explanation + Auto-Fix Suggestions)
 */
export async function analyzeEDIWithAI(validationData: any): Promise<AIAnalysisResponse> {
  try {
    const response = await fetch(`${BASE_URL}/analyze-ai`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(validationData),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || "AI Analysis failed");
    }

    return await response.json();
  } catch (error: any) {
    throw error;
  }
}

/**
 * Fetch 834 Enrollment Data
 */
export async function fetch834Data(fileId: string): Promise<any> {
    // Calling assumed backend endpoint, fallback to returning an empty array if failure
    try {
        const response = await fetch(`${BASE_URL}/enrollment/${fileId}`, { method: "GET" });
        if (!response.ok) return []; 
        return await response.json();
    } catch {
        return [];
    }
}

/**
 * Fetch 835/837 Reconciliation Data
 */
export async function fetchReconciliation(fileId: string): Promise<any> {
    try {
        const response = await fetch(`${BASE_URL}/reconciliation/${fileId}`, { method: "GET" });
        if (!response.ok) return [];
        return await response.json();
    } catch {
        return [];
    }
}
