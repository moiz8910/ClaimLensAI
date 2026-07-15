import { useState, useCallback, useEffect, useRef } from 'react';
import { CLAIM_TYPES } from '../config/claimTypes';

const API_BASE = 'http://localhost:8000';

const initialRegistry = {
  AADHAAR: { status: 'WAITING', fileName: null, extractedPayload: null, imageUrl: null },
  PAN: { status: 'WAITING', fileName: null, extractedPayload: null, imageUrl: null },
  PHOTO: { status: 'WAITING', fileName: null, extractedPayload: null, imageUrl: null },
  POLICY: { status: 'WAITING', fileName: null, extractedPayload: null, imageUrl: null },
  TPA: { status: 'WAITING', fileName: null, extractedPayload: null, imageUrl: null },
  ESTIMATE: { status: 'WAITING', fileName: null, extractedPayload: null, imageUrl: null },
  NOTE: { status: 'WAITING', fileName: null, extractedPayload: null, imageUrl: null },
  REPORTS: { status: 'WAITING', fileName: null, extractedPayload: null, imageUrl: null },
  PHARMACY: { status: 'WAITING', fileName: null, extractedPayload: null, imageUrl: null },
  INCOME: { status: 'WAITING', fileName: null, extractedPayload: null, imageUrl: null },
  FORM16: { status: 'WAITING', fileName: null, extractedPayload: null, imageUrl: null }
};

export const useClaimEngine = () => {
  const [claimType, setClaimType] = useState('CASHLESS');
  const [currentStep, setCurrentStep] = useState(0);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [stats, setStats] = useState(null);
  const [ingestionRegistry, setIngestionRegistry] = useState(initialRegistry);
  const [analysisReport, setAnalysisReport] = useState(null);
  const [activeClaimId, setActiveClaimId] = useState(null);

  const fetchHospitals = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/hospitals`);
      const data = await res.json();
      setHospitals(data);
    } catch (error) {
      console.error("Failed to fetch hospitals", error);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/dashboard/stats`);
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error("Failed to fetch stats", error);
    }
  }, []);

  const initializeNewClaim = useCallback(async (type = claimType) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/claims/init`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setActiveClaimId(data.claim_id);
        console.log("Initialized new claim on backend with ID:", data.claim_id);
        return data.claim_id;
      }
    } catch (error) {
      console.error("Failed to initialize new claim", error);
    }
  }, [claimType]);

  const commitClaimInitiation = useCallback(async (claimantName, policyKey, hospitalName, requestedAmount = 450000.0) => {
    if (!activeClaimId) return;
    try {
      const res = await fetch(`${API_BASE}/api/v1/claims/commit-init`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claimId: activeClaimId,
          claimantName,
          policyKey,
          hospitalName,
          claimType,
          requestedAmount
        })
      });
      const data = await res.json();
      console.log("Committed claim initiation on backend:", data);
      fetchStats();
      return data;
    } catch (error) {
      console.error("Failed to commit claim initiation", error);
    }
  }, [activeClaimId, claimType, fetchStats]);

  useEffect(() => {
    fetchHospitals();
    fetchStats();
    initializeNewClaim();
  }, [fetchHospitals, fetchStats, initializeNewClaim]);

  // NOTE: Auto-trigger is added after runMultiAgentAnalysis is defined below.

  const runAIValidation = useCallback(async (claimData) => {
    setIsValidating(true);
    try {
      const res = await fetch(`${API_BASE}/claims/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(claimData)
      });
      const data = await res.json();
      setValidationResult(data);
      setIsValidating(false);
      return data;
    } catch (error) {
      setIsValidating(false);
      console.error("AI Validation failed", error);
    }
  }, []);

  const handleFileUpload = useCallback(async (file, docType) => {
    if (!file) return;

    const imageUrl = file instanceof File ? URL.createObjectURL(file) : null;

    // Transition to PROCESSING with filename
    setIngestionRegistry(prev => ({
      ...prev,
      [docType]: {
        status: 'PROCESSING',
        fileName: file.name,
        extractedPayload: null,
        imageUrl: imageUrl
      }
    }));

    try {
      let res;
      if (file instanceof File) {
        // Genuine File Upload using multipart/form-data
        const formData = new FormData();
        formData.append('file', file);
        formData.append('docType', docType);

        res = await fetch(`${API_BASE}/api/v1/claims/extract`, {
          method: 'POST',
          body: formData
        });
      } else {
        // Simulated/Demo Mode
        res = await fetch(`${API_BASE}/api/v1/claims/extract`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ docType, fileName: file.name })
        });
      }

      const data = await res.json();

      // Transition to VERIFIED with extracted fields
      setIngestionRegistry(prev => ({
        ...prev,
        [docType]: {
          status: 'VERIFIED',
          fileName: file.name,
          extractedPayload: data.extractedPayload || data.extractedFields,
          imageUrl: imageUrl || (prev[docType]?.imageUrl || null)
        }
      }));

      return data;
    } catch (error) {
      console.error(`Extraction failed for ${docType}:`, error);
      setIngestionRegistry(prev => ({
        ...prev,
        [docType]: {
          status: 'ERROR',
          fileName: file.name,
          extractedPayload: null,
          errorMessage: error?.message || 'Upload failed. Check backend connection.',
          imageUrl: imageUrl || (prev[docType]?.imageUrl || null)
        }
      }));
    }
  }, []);

  const handleDeleteFile = useCallback((docType) => {
    setIngestionRegistry(prev => {
      const existing = prev[docType];
      if (existing && existing.imageUrl && existing.imageUrl.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(existing.imageUrl);
        } catch (e) {
          console.error("Failed to revoke object URL", e);
        }
      }
      return {
        ...prev,
        [docType]: {
          status: 'WAITING',
          fileName: null,
          extractedPayload: null,
          imageUrl: null
        }
      };
    });
  }, []);

  const handleReplaceFile = useCallback(async (file, docType) => {
    await handleFileUpload(file, docType);
  }, [handleFileUpload]);

  const handleUpdateExtractedPayload = useCallback((docType, updatedPayload) => {
    setIngestionRegistry(prev => ({
      ...prev,
      [docType]: {
        ...prev[docType],
        extractedPayload: updatedPayload
      }
    }));
  }, []);

  const autoIngestDemo = useCallback((simulateMismatch = false, simulateOverlimit = false) => {
    const demoRegistry = {
      AADHAAR: {
        status: 'VERIFIED',
        fileName: simulateMismatch ? 'Aadhaar_Card_Mismatch.txt' : 'Aadhaar_Card_Reference.txt',
        extractedPayload: {
          name: simulateMismatch ? "Manojj Tiwari" : "Manoj Tiwari",
          dob: "12/05/1988",
          id: "XXXX-XXXX-9821"
        }
      },
      PAN: {
        status: 'VERIFIED',
        fileName: simulateMismatch ? 'PAN_Card_Mismatch.txt' : 'PAN_Card_Reference.txt',
        extractedPayload: {
          name: simulateMismatch ? "JOHN DOE" : "JANE DOE",
          pan: "[PAN Redacted]",
          fatherName: "GEORGE RIVERA"
        }
      },
      PHOTO: {
        status: 'VERIFIED',
        fileName: 'Patient_Photo.jpg',
        extractedPayload: {
          presence: "VERIFIED",
          biometric: "PASS",
          timestamp: new Date().toISOString().split('T')[0]
        }
      },
      POLICY: {
        status: 'VERIFIED',
        fileName: 'Star_Policy_Document.pdf',
        extractedPayload: {
          name: "Jane Doe",
          policyId: "POL-001-22445566",
          balance: 500000,
          issuer: "Care Health Insurance",
          commencementDate: "2024-05-10",
          expiryDate: "2026-12-31",
          continuousRenewalCount: 2,
          cumulative_bonus: 50000.0
        }
      },
      TPA: {
        status: 'VERIFIED',
        fileName: 'TPA_ECard.pdf',
        extractedPayload: {
          tpaCode: "TPA-9921",
          corporateAccount: "Google Inc"
        }
      },
      ESTIMATE: {
        status: 'VERIFIED',
        fileName: simulateOverlimit ? 'Hospital_Estimate_Overlimit.txt' : 'Hospital_Estimate_Reference.txt',
        extractedPayload: {
          hospital: "City Hospital",
          amount: simulateOverlimit ? 650000 : 450000,
          icd: "K29.5",
          admissionType: "Emergency"
        }
      },
      NOTE: {
        status: 'VERIFIED',
        fileName: 'Doctor_Note.txt',
        extractedPayload: {
          icd: "K29.5",
          diagnosis: "Chronic Gastritis",
          doctor: "Dr. Sandeep Kumar"
        }
      },
      REPORTS: {
        status: 'VERIFIED',
        fileName: 'Diagnostic_Reports.pdf',
        extractedPayload: {
          pathology: "Normal range",
          radiography: "Mild mucosal inflammation"
        }
      },
      PHARMACY: {
        status: 'VERIFIED',
        fileName: 'Pharmacy_Bills.pdf',
        extractedPayload: {
          amount: 12000,
          batch: "BT-9921",
          items: "Pantocid 40mg, Mucaine Gel"
        }
      },
      INCOME: {
        status: 'VERIFIED',
        fileName: 'Salary_Slip.pdf',
        extractedPayload: {
          salary: 120000,
          employer: "Google Inc"
        }
      },
      FORM16: {
        status: 'VERIFIED',
        fileName: 'Form16.pdf',
        extractedPayload: {
          permanentAccount: "ABCDE1234F",
          status: "Verified"
        }
      }
    };
    setIngestionRegistry(demoRegistry);
    setAnalysisReport(null); // Clear old report if any
  }, []);

  const runMultiAgentAnalysis = useCallback(async () => {
    setIsValidating(true);
    try {
      // Extract flat registry containing only the extractedPayload fields
      const flatRegistry = {};
      Object.keys(ingestionRegistry).forEach(key => {
        if (ingestionRegistry[key].extractedPayload) {
          flatRegistry[key] = ingestionRegistry[key].extractedPayload;
        }
      });

      const res = await fetch(`${API_BASE}/api/v1/claims/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claimId: activeClaimId, registry: flatRegistry })
      });
      const data = await res.json();
      setAnalysisReport(data);
      setIsValidating(false);
      return data;
    } catch (error) {
      setIsValidating(false);
      console.error("Analysis failed", error);
    }
  }, [ingestionRegistry]);

  const runMultiAgentAnalysisRef = useRef(runMultiAgentAnalysis);
  useEffect(() => {
    runMultiAgentAnalysisRef.current = runMultiAgentAnalysis;
  });

  useEffect(() => {
    const verifiedCount = Object.values(ingestionRegistry).filter(item => item.status === 'VERIFIED').length;
    if (verifiedCount > 0) {
      const timer = setTimeout(() => {
        runMultiAgentAnalysisRef.current();
      }, 400);
      return () => clearTimeout(timer);
    } else {
      setAnalysisReport(null);
    }
  }, [ingestionRegistry]);

  const getRequirements = useCallback(async (type) => {
    try {
      const res = await fetch(`${API_BASE}/claims/requirements?type=${type}`);
      const data = await res.json();
      return data.requirements;
    } catch (error) {
      console.error("Failed to fetch requirements", error);
      return [];
    }
  }, []);

  const workflow = CLAIM_TYPES[claimType]?.steps || [];

  return {
    claimType,
    setClaimType: (type) => {
      setClaimType(type);
      setCurrentStep(0);
      setValidationResult(null);
      setIngestionRegistry(initialRegistry);
      setAnalysisReport(null);
      initializeNewClaim(type);
    },
    currentStep,
    setCurrentStep,
    workflow,
    config: CLAIM_TYPES[claimType],
    isValidating,
    validationResult,
    runAIValidation,
    getRequirements,
    stats,
    hospitals,
    ingestionRegistry,
    handleFileUpload,
    handleDeleteFile,
    handleReplaceFile,
    handleUpdateExtractedPayload,
    autoIngestDemo,
    runMultiAgentAnalysis,
    analysisReport,
    activeClaimId,
    commitClaimInitiation
  };
};
