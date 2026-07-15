export const CLAIM_TYPES = {
  CASHLESS: {
    id: 'cashless',
    label: 'Cashless Claim',
    category: 'Hospitalization',
    requiresPreAuth: true,
    agents: ['MedicalValidator', 'PolicyValidator', 'FraudDetector'],
    docs: ['Pre-auth Form', 'TPA Card', 'Hospital ID', 'Medical Reports'],
    steps: [
      { id: 'init', label: 'Initiation', icon: 'FilePlus' },
      { id: 'validation', label: 'AI Validation', icon: 'ShieldCheck' },
      { id: 'preauth', label: 'Pre-Auth Approval', icon: 'CheckCircle' },
      { id: 'settlement', label: 'Settlement', icon: 'CreditCard' },
    ]
  },
  REIMBURSEMENT: {
    id: 'reimbursement',
    label: 'Reimbursement Claim',
    category: 'Hospitalization',
    requiresPreAuth: false,
    agents: ['DataExtractor', 'MedicalValidator', 'TreatmentValidator'],
    docs: ['Discharge Summary', 'Final Bill', 'Prescriptions', 'Diagnostic Reports', 'Cancelled Cheque'],
    steps: [
      { id: 'init', label: 'Initiation', icon: 'FilePlus' },
      { id: 'ocr', label: 'AI Data Extraction', icon: 'Cpu' },
      { id: 'validation', label: 'Medical Audit', icon: 'ClipboardCheck' },
      { id: 'settlement', label: 'Payout', icon: 'Wallet' },
    ]
  },
  PRE_HOSPITALIZATION: {
    id: 'pre_hosp',
    label: 'Pre-Hospitalization',
    category: 'Hospitalization',
    requiresPreAuth: false,
    requiresParentClaim: true,
    agents: ['DataExtractor', 'LinkageAgent'],
    docs: ['Initial Consultation', 'Diagnostic Tests', 'Pharmacy Bills'],
    steps: [
      { id: 'init', label: 'Link Parent Claim', icon: 'Link' },
      { id: 'ocr', label: 'AI Data Extraction', icon: 'Cpu' },
      { id: 'settlement', label: 'Payout', icon: 'Wallet' },
    ]
  },
  POST_HOSPITALIZATION: {
    id: 'post_hosp',
    label: 'Post-Hospitalization',
    category: 'Hospitalization',
    requiresPreAuth: false,
    requiresParentClaim: true,
    agents: ['DataExtractor', 'LinkageAgent'],
    docs: ['Follow-up Bills', 'Pharmacy Receipts', 'Diagnostic Reports'],
    steps: [
      { id: 'init', label: 'Link Parent Claim', icon: 'Link' },
      { id: 'ocr', label: 'AI Data Extraction', icon: 'Cpu' },
      { id: 'settlement', label: 'Consolidated Payout', icon: 'Wallet' },
    ]
  },
  DAYCARE: {
    id: 'daycare',
    label: 'Daycare Procedure',
    category: 'Specialized Care',
    requiresPreAuth: true,
    agents: ['MedicalValidator', 'PolicyValidator'],
    docs: ['Daycare Summary', 'Bill', 'Prescriptions'],
    steps: [
      { id: 'init', label: 'Initiation', icon: 'Zap' },
      { id: 'validation', label: 'Clinical Audit', icon: 'Activity' },
      { id: 'settlement', label: 'Settlement', icon: 'CreditCard' },
    ]
  },
  DOMICILIARY: {
    id: 'domiciliary',
    label: 'Domiciliary Hospitalization',
    category: 'Specialized Care',
    requiresPreAuth: true,
    agents: ['HomeVisitValidator', 'MedicalValidator'],
    docs: ['Doctor Certificate', 'Daily Treatment Log', 'Medical Bills'],
    steps: [
      { id: 'init', label: 'Initiation', icon: 'Home' },
      { id: 'validation', label: 'Site Verification', icon: 'MapPin' },
      { id: 'settlement', label: 'Settlement', icon: 'CreditCard' },
    ]
  },
  OPD: {
    id: 'opd',
    label: 'OPD (Outpatient)',
    category: 'Specialized Care',
    requiresPreAuth: false,
    agents: ['BillVerifier', 'LimitChecker'],
    docs: ['Prescription', 'Pharmacy Bills', 'Consultation Receipt'],
    steps: [
      { id: 'init', label: 'Prescription Upload', icon: 'Stethoscope' },
      { id: 'validation', label: 'Limit Verification', icon: 'Scale' },
      { id: 'settlement', label: 'Reimbursement', icon: 'Banknote' },
    ]
  },
  CRITICAL_ILLNESS: {
    id: 'critical_illness',
    label: 'Critical Illness',
    category: 'Benefit & Emergency',
    requiresPreAuth: false,
    agents: ['DiagnosisValidator', 'BenefitCalculator'],
    docs: ['Diagnosis Report', 'Specialist Consultation', 'Lump Sum Claim Form'],
    steps: [
      { id: 'init', label: 'Initiation', icon: 'FileText' },
      { id: 'validation', label: 'Diagnosis Verification', icon: 'ShieldAlert' },
      { id: 'approval', label: 'Lump Sum Approval', icon: 'CheckCircle' },
      { id: 'settlement', label: 'Payout', icon: 'Coins' },
    ]
  },
  ACCIDENTAL_MEDICAL: {
    id: 'accidental_medical',
    label: 'Accidental Medical',
    category: 'Benefit & Emergency',
    requiresPreAuth: false,
    agents: ['AccidentReportValidator', 'MedicalValidator'],
    docs: ['Accident Report', 'Medical Bills', 'Discharge Summary'],
    steps: [
      { id: 'init', label: 'Initiation', icon: 'AlertCircle' },
      { id: 'validation', label: 'Accident Audit', icon: 'Search' },
      { id: 'settlement', label: 'Settlement', icon: 'CreditCard' },
    ]
  },
  MATERNITY: {
    id: 'maternity',
    label: 'Maternity',
    category: 'Benefit & Emergency',
    requiresPreAuth: true,
    agents: ['MedicalValidator', 'PolicyValidator'],
    docs: ['Birth Certificate', 'Discharge Summary', 'Antenatal Records'],
    steps: [
      { id: 'init', label: 'Initiation', icon: 'Baby' },
      { id: 'validation', label: 'Wait-period Check', icon: 'Clock' },
      { id: 'settlement', label: 'Benefit Payout', icon: 'Heart' },
    ]
  },
  PERSONAL_ACCIDENT_DISABILITY: {
    id: 'pa_disability',
    label: 'Personal Accident + Disability',
    category: 'Benefit & Emergency',
    requiresPreAuth: false,
    agents: ['DisabilityManagementAgent', 'ReportValidator'],
    docs: ['FIR Copy', 'Disability Certificate', 'Accident Report'],
    steps: [
      { id: 'init', label: 'Incident Report', icon: 'AlertTriangle' },
      { id: 'validation', label: 'Disability Audit', icon: 'UserCheck' },
      { id: 'settlement', label: 'Compensation', icon: 'Gavel' },
    ]
  },
  NETWORK_CLASSIFICATION: {
    id: 'network_logic',
    label: 'Network vs. Non-Network',
    category: 'Network Logic',
    requiresPreAuth: false,
    agents: ['NetworkValidator', 'TariffChecker'],
    docs: ['Hospital Details', 'Treatment Costing'],
    steps: [
      { id: 'init', label: 'Hospital Lookup', icon: 'Navigation' },
      { id: 'validation', label: 'Network Verification', icon: 'Shield' },
      { id: 'settlement', label: 'Tariff Analysis', icon: 'BarChart' },
    ]
  }
};
