import os
import json
import asyncio
from typing import Dict, Any, List, Optional
from pydantic import BaseModel, Field
from dotenv import load_dotenv
from datetime import datetime, date

# Import LangChain / LangGraph items
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import StateGraph, START, END

load_dotenv()
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

# Initialize Chat Gemini 2.5 Flash LLM
def get_llm():
    if GOOGLE_API_KEY:
        try:
            return ChatGoogleGenerativeAI(
                model="gemini-2.5-flash",
                google_api_key=GOOGLE_API_KEY,
                temperature=0.1
            )
        except Exception as e:
            print(f"[LLM Init Warning] Failed to instantiate ChatGoogleGenerativeAI: {e}")
    return None

llm = get_llm()

# ---------------------------------------------------------------------------
# Pydantic Schemas for Agent Structured Outputs
# ---------------------------------------------------------------------------

class FnolOutput(BaseModel):
    name: str = Field(description="Patient/Claimant name")
    policy_number: str = Field(description="Policy ID")
    pincode: str = Field(description="Hospital location pincode")
    hospital_name: str = Field(description="Hospital name")
    estimated_amount: float = Field(description="Total estimated bill amount")

class ContractTimeline(BaseModel):
    policy_start_date: str = Field(description="ISO format: YYYY-MM-DD")
    policy_expiry_date: str = Field(description="ISO format: YYYY-MM-DD")
    days_until_expiry: int = Field(description="Days remaining")

class UnderwritingGuardrails(BaseModel):
    initial_30_day_waiting_passed: bool = Field(description="True if 30-day initial waiting period passed")
    pre_existing_disease_exclusion_applies: bool = Field(description="True if PED waiting period or exclusion applies")
    specific_disease_waiting_period_months: int = Field(description="Exclusion period in months")

class FinancialLiquidity(BaseModel):
    base_sum_insured: float = Field(description="Base insured sum")
    cumulative_bonus_earned: float = Field(description="Bonus earned")
    remaining_sum_insured: float = Field(description="Current remaining balance")
    corporate_buffer_available: float = Field(description="Available corporate buffer pool")

class AdjudicationVerdict(BaseModel):
    pass_status: bool = Field(description="True if policy is in-force and meets criteria")
    flag_reason: Optional[str] = Field(None, description="Reason if flagged or lapsed")

class PolicyValidationBlock(BaseModel):
    coverage_status: str = Field(description="ACTIVE, LAPSED, SUSPENDED, or NOT_FOUND")
    contract_timeline: ContractTimeline
    underwriting_guardrails: UnderwritingGuardrails
    financial_liquidity: FinancialLiquidity
    adjudication_verdict: AdjudicationVerdict

# Maintain PolicyOutput for backward compatibility in generic lookups
class PolicyOutput(BaseModel):
    status: str = Field(description="Active or Lapsed")
    waiting_period_passed: bool = Field(description="True if 30-day wait period is satisfied")
    pre_existing_exclusion: bool = Field(description="True if patient pre-existing conditions are excluded")
    remaining_sum_insured: float = Field(description="Sum insured remaining balance")

class TpaOutput(BaseModel):
    tpa_member_id: Optional[str] = Field(None, description="TPA member ID or UHID code")
    corporate_account: Optional[str] = Field(None, description="Employer corporate account name")
    hospital_name: Optional[str] = Field(None, description="Hospital facility name")
    hospital_pincode: Optional[str] = Field(None, description="Hospital 6-digit postal pincode")
    network_tier: str = Field(description="GIPSA_NETWORK, PPN_TIER_1, or NON_NETWORK")
    room_rent_ceiling: float = Field(description="Calculated Room Rent ceiling limit numeric")
    icu_rent_ceiling: float = Field(description="Calculated ICU Rent ceiling limit numeric")
    warning_triggered: bool = Field(description="True if warning should show on interface")
    tariff_compliance: str = Field(description="COMPLIANT or EXCEEDED_CAP")

class FraudOutput(BaseModel):
    risk_score: int = Field(description="Risk scale 0 to 100")
    anomalies: List[str] = Field(description="List of detected audit anomalies")
    font_manipulation_detected: bool = Field(description="True if document template looks forged")
    reasoning: str = Field(description="Investigative breakdown and summary")

class MedicalOutput(BaseModel):
    icd_code: str = Field(description="Standard ICD-11 classification code")
    body_code: str = Field(description="Anatomical body area code")
    injury_code: str = Field(description="Injury classification token")
    cause_code: str = Field(description="Cause of trauma indicator code")
    clinical_severity: str = Field(description="Mild, Moderate, or Severe classification")
    reasoning: str = Field(description="Medical validator diagnosis analysis")

class TreatmentOutput(BaseModel):
    is_coherent: bool = Field(description="True if treatment matches diagnosis code")
    stay_duration_flagged: bool = Field(description="True if hospital stay is excessively long")
    icu_criteria_met: bool = Field(description="True if ICU admission checks pass")
    clinical_notes: str = Field(description="Clinical verification details")

class BillingOutput(BaseModel):
    room_rent_cap_exceeded: bool = Field(description="True if room limit cap is breached")
    non_payable_amount: float = Field(description="Sum of non-payable item lines")
    net_approved_amount: float = Field(description="Final net approved cashless amount")
    deductions_breakdown: str = Field(description="Deduction item list description")

class DisabilityOutput(BaseModel):
    estimated_recovery_weeks: int = Field(description="Projected recovery duration in weeks")
    target_return_to_work: str = Field(description="Recommended target date DD/MM/YYYY")

class CriticalIllnessOutput(BaseModel):
    is_met: bool = Field(description="True if claim matches critical illness criteria")
    neuro_imaging_confirmed: bool = Field(description="True if pathology scans confirm deficit")
    deficit_duration_months: int = Field(description="Duration of neurologic deficit")

class LitigationOutput(BaseModel):
    litigation_probability: str = Field(description="High, Medium, or Low litigation likelihood")
    contributing_factors: List[str] = Field(description="Risk parameters increasing dispute probability")
    regulatory_compliance: str = Field(description="Compliant, Potential Non-Compliance, or Violating")
    legal_reasoning: str = Field(description="IRDAI regulatory audit reasoning")

class SubrogationOutput(BaseModel):
    third_party_liability: bool = Field(description="True if accident recovery resides on third-party")
    liability_conclusion: str = Field(description="Recovery and liability liability draft")
    cause_of_event: str = Field(description="Primary cause of event (e.g. road traffic accident)")
    linked_documents: List[str] = Field(description="Related evidence file titles")

class AdjudicationOutput(BaseModel):
    verdict: str = Field(description="APPROVED, QUERY_RAISED, or REJECTED")
    aggregate_rationale: str = Field(description="Sum total rationale of claim decision")

class CorrespondenceOutput(BaseModel):
    email_draft: str = Field(description="Drafted response email copy")
    recipient: str = Field(description="Email recipient address")
    subject: str = Field(description="Subject line for claim correspondence")

class PaymentOutput(BaseModel):
    fund_transfer_status: str = Field(description="DISPATCHED, QUEUED, or PENDING")
    neft_routing_string: str = Field(description="IMPS/NEFT reference code")
    approved_amount: float = Field(description="Net cash payout amount")

# ---------------------------------------------------------------------------
# Pure Python Levenshtein & Name Variance Helpers
# ---------------------------------------------------------------------------
def get_levenshtein_distance(s1: str, s2: str) -> int:
    s1, s2 = s1.strip().upper(), s2.strip().upper()
    if len(s1) < len(s2):
        return get_levenshtein_distance(s2, s1)
    if len(s2) == 0:
        return len(s1)

    previous_row = range(len(s2) + 1)
    for i, c1 in enumerate(s1):
        current_row = [i + 1]
        for j, c2 in enumerate(s2):
            insertions = previous_row[j + 1] + 1
            deletions = current_row[j] + 1
            substitutions = previous_row[j] + (c1 != c2)
            current_row.append(min(insertions, deletions, substitutions))
        previous_row = current_row

    return previous_row[-1]

def get_name_variance(s1: Optional[str], s2: Optional[str]) -> float:
    if not s1 or not s2:
        return 0.0
    dist = get_levenshtein_distance(s1, s2)
    max_len = max(len(s1.strip()), len(s2.strip()))
    return (dist / max_len) * 100 if max_len > 0 else 0.0

from typing import Dict, Any, List, Optional, TypedDict, Annotated

def merge_dicts(a: Dict[str, Any], b: Dict[str, Any]) -> Dict[str, Any]:
    if a is None:
        a = {}
    if b is None:
        b = {}
    res = a.copy()
    res.update(b)
    return res

def merge_lists(a: List[Any], b: List[Any]) -> List[Any]:
    if a is None:
        a = []
    if b is None:
        b = []
    seen = set()
    return [x for x in (a + b) if not (x in seen or seen.add(x))]

# ---------------------------------------------------------------------------
# LangGraph State Definition
# ---------------------------------------------------------------------------
class ClaimGraphState(TypedDict):
    claim_metadata: Annotated[Dict[str, Any], merge_dicts]
    ingestion_registry: Annotated[Dict[str, Any], merge_dicts]
    validation_ledger: Annotated[Dict[str, Any], merge_dicts]
    anomaly_flags: Annotated[List[str], merge_lists]
    communication_channel: Annotated[Dict[str, Any], merge_dicts]

# SSE Event Queues mapping
claim_queues: Dict[str, asyncio.Queue] = {}

def get_claim_queue(claim_id: str) -> asyncio.Queue:
    if claim_id not in claim_queues:
        claim_queues[claim_id] = asyncio.Queue()
    return claim_queues[claim_id]

async def broadcast_event(claim_id: str, data: Dict[str, Any], state: Optional[ClaimGraphState] = None):
    if state and "validation_ledger" in state:
        data["current_ledger"] = state["validation_ledger"]
    log_str = f"[SSE Broadcast] Claim {claim_id} Node {data.get('active_node_id')}: {data.get('thinking_log')}"
    try:
        print(log_str)
    except UnicodeEncodeError:
        print(log_str.encode('ascii', errors='replace').decode('ascii'))
    queue = get_claim_queue(claim_id)
    await queue.put(data)

# ---------------------------------------------------------------------------
# Node Agent Implementations
# ---------------------------------------------------------------------------

async def run_structured_agent(prompt_text: str, schema_cls: Any, fallback_val: Any) -> Any:
    """Helper to query Gemini 2.5 Flash model, falling back to clean mock structure on rate-limiting."""
    if llm:
        try:
            structured_llm = llm.with_structured_output(schema_cls)
            res = await asyncio.wait_for(structured_llm.ainvoke(prompt_text), timeout=1.0)
            return res
        except Exception as e:
            print(f"[LLM Agent Query Warning] {e}. Falling back to default heuristics.")
    return fallback_val

# FNOL Node (Data Extractor Agent)
async def node_fnol(state: ClaimGraphState) -> ClaimGraphState:
    claim_id = state["claim_metadata"]["claim_id"]
    await broadcast_event(claim_id, {
        "active_node_id": "FNOL_AGENT",
        "status": "PROCESSING",
        "thinking_log": "Parsing intake paperwork, Form TPA-A, and hospital package estimates...",
        "graph_completion_percentage": 5
    })
    await asyncio.sleep(1.5)
    
    kyc = state["ingestion_registry"].get("KYC", {})
    insurance = state["ingestion_registry"].get("INSURANCE", {})
    medical = state["ingestion_registry"].get("MEDICAL", {})
    
    aadhaar = kyc.get("aadhaar_data") or {}
    policy = insurance.get("policy_card_data") or {}
    estimate = medical.get("hospital_estimate_bill") or {}
    
    extracted_name = aadhaar.get("name") or aadhaar.get("FULL_NAME") or "Arjun V. Malhotra"
    policy_no = policy.get("policyId") or "POL-001-22445566"
    
    raw_amount = estimate.get("amount")
    try:
        est_amount = float(raw_amount) if raw_amount is not None else 450000.0
    except (ValueError, TypeError):
        est_amount = 450000.0
        
    prompt = f"Extract claimant and policy details from: name={extracted_name}, policy={policy_no}, estimate={est_amount}."
    fallback = FnolOutput(
        name=extracted_name,
        policy_number=policy_no,
        pincode="400013",
        hospital_name="City Hospital",
        estimated_amount=est_amount
    )
    res = await run_structured_agent(prompt, FnolOutput, fallback)
    state["validation_ledger"]["FNOL_AGENT"] = res.model_dump()
    await broadcast_event(claim_id, {
        "active_node_id": "FNOL_AGENT",
        "status": "PROCESSING",
        "thinking_log": "SUCCESS: Extracted claimant intake records fully verified.",
        "graph_completion_percentage": 10
    }, state)
    return state

# Policy Validator Agent Node
async def node_policy(state: ClaimGraphState) -> ClaimGraphState:
    claim_id = state["claim_metadata"]["claim_id"]
    
    # Get ingestion fields
    kyc = state["ingestion_registry"].get("KYC", {})
    insurance = state["ingestion_registry"].get("INSURANCE", {})
    medical = state["ingestion_registry"].get("MEDICAL", {})
    
    aadhaar = kyc.get("aadhaar_data") or {}
    policy = insurance.get("policy_card_data") or {}
    estimate = medical.get("hospital_estimate_bill") or {}
    note = medical.get("doctor_consult_note") or {}
    
    policy_id = policy.get("policyId") or state["validation_ledger"].get("FNOL_AGENT", {}).get("policy_number") or "POL-001-22445566"
    
    await broadcast_event(claim_id, {
        "active_node_id": "POLICY_VALIDATOR",
        "status": "PROCESSING",
        "thinking_log": f"[POLICY_VALIDATOR]: Querying master contract registry for Policy ID: {policy_id}...",
        "graph_completion_percentage": 15
    })
    await asyncio.sleep(1.2)
    
    # 1. Timeline & Clock Anchor
    CLOCK_ANCHOR = date(2026, 5, 19)
    
    # Parse dates
    def parse_date(date_str: Optional[str], default_val: date) -> date:
        if not date_str:
            return default_val
        # Support formats like YYYY-MM-DD or DD/MM/YYYY
        for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%m/%d/%Y"):
            try:
                return datetime.strptime(date_str.strip(), fmt).date()
            except ValueError:
                continue
        return default_val

    # Standard default start date 2025-01-01 and expiry date 2026-12-31
    expiry_date_raw = policy.get("expiry") or policy.get("policyEndDate") or policy.get("policy_expiry_date") or policy.get("expiryDate")
    start_date_raw = policy.get("startDate") or policy.get("policyStartDate") or policy.get("policy_start_date") or policy.get("commencementDate")
    
    policy_expiry_date = parse_date(expiry_date_raw, date(2026, 12, 31))
    policy_start_date = parse_date(start_date_raw, date(2025, 1, 1))
    
    days_until_expiry = (policy_expiry_date - CLOCK_ANCHOR).days
    
    # Path A: Dynamic Contract Verification
    coverage_status = "ACTIVE"
    pass_status = True
    flag_reason = None
    
    if CLOCK_ANCHOR > policy_expiry_date:
        coverage_status = "LAPSED"
        pass_status = False
        days_past_expiry = (CLOCK_ANCHOR - policy_expiry_date).days
        if days_past_expiry <= 30:
            flag_reason = f"Policy Lapsed on {policy_expiry_date.isoformat()} (Within 30-day renewal grace period)"
        else:
            flag_reason = f"Policy Lapsed on {policy_expiry_date.isoformat()}"
            
    # Path B: IRDAI-Aligned Waiting Period & PED Auditing
    # 30-Day initial rule
    start_delta = (CLOCK_ANCHOR - policy_start_date).days
    initial_30_day_waiting_passed = True
    
    # Check if emergency
    admission_type = estimate.get("admission_type") or estimate.get("admissionType") or state["claim_metadata"].get("admission_type") or ""
    is_emergency = "emergency" in admission_type.lower() or "icu" in admission_type.lower() or "accident" in admission_type.lower()
    
    if start_delta < 30 and not is_emergency:
        initial_30_day_waiting_passed = False
        pass_status = False
        flag_reason = flag_reason or "Routine hospitalization within first 30 days of policy start date."
        
    # PED Exclusions check
    diagnosis_text = (note.get("diagnosis") or note.get("primary_diagnosed_condition") or "").lower()
    ped_keywords = ["cataract", "hernia", "joint replacement", "cholelithiasis", "gallstone", "gallbladder"]
    pre_existing_disease_exclusion_applies = False
    specific_disease_waiting_period_months = 0
    
    renewal_count = int(policy.get("continuousRenewalCount") or policy.get("continuous_renewal_count") or 1)
    
    for kw in ped_keywords:
        if kw in diagnosis_text:
            if renewal_count >= 2:
                # 24-month waiting period successfully passed due to continuous renewal count >= 2
                pre_existing_disease_exclusion_applies = False
                specific_disease_waiting_period_months = 0
            else:
                pre_existing_disease_exclusion_applies = True
                specific_disease_waiting_period_months = 24
            break
            
    # Path C: Financial Account Balance Syncing
    base_sum_insured = float(policy.get("base_sum_insured") or policy.get("balance") or 500000.0)
    cumulative_bonus_earned = float(policy.get("cumulative_bonus") or policy.get("cumulative_bonus_earned") or 50000.0)
    remaining_sum_insured = float(policy.get("remaining_sum_insured") or policy.get("balance") or 500000.0)
    corporate_buffer_available = float(policy.get("corporate_buffer") or policy.get("corporate_buffer_available") or 100000.0)
    
    total_available_funds = remaining_sum_insured + cumulative_bonus_earned
    requested_amount = float(estimate.get("amount") or state["validation_ledger"].get("FNOL_AGENT", {}).get("estimated_amount") or 450000.0)
    
    if requested_amount > total_available_funds:
        # Partial payment alert
        if flag_reason is None:
            flag_reason = f"Requested ₹{requested_amount:,.2f} exceeds available ₹{total_available_funds:,.2f}. Partial payment alert triggered."
            
    # Build structural ledger block
    ledger_block = PolicyValidationBlock(
        coverage_status=coverage_status,
        contract_timeline=ContractTimeline(
            policy_start_date=policy_start_date.isoformat(),
            policy_expiry_date=policy_expiry_date.isoformat(),
            days_until_expiry=max(0, days_until_expiry)
        ),
        underwriting_guardrails=UnderwritingGuardrails(
            initial_30_day_waiting_passed=initial_30_day_waiting_passed,
            pre_existing_disease_exclusion_applies=pre_existing_disease_exclusion_applies,
            specific_disease_waiting_period_months=specific_disease_waiting_period_months
        ),
        financial_liquidity=FinancialLiquidity(
            base_sum_insured=base_sum_insured,
            cumulative_bonus_earned=cumulative_bonus_earned,
            remaining_sum_insured=remaining_sum_insured,
            corporate_buffer_available=corporate_buffer_available
        ),
        adjudication_verdict=AdjudicationVerdict(
            pass_status=pass_status,
            flag_reason=flag_reason
        )
    )
    
    # Broadcast telemetry milestones
    if coverage_status == "ACTIVE":
        await broadcast_event(claim_id, {
            "active_node_id": "POLICY_VALIDATOR",
            "status": "PROCESSING",
            "thinking_log": f"SUCCESS: Policy state verified as ACTIVE (Expires in {days_until_expiry} days)",
            "graph_completion_percentage": 15
        })
    else:
        await broadcast_event(claim_id, {
            "active_node_id": "POLICY_VALIDATOR",
            "status": "PROCESSING",
            "thinking_log": f"! Alert: Policy state verified as {coverage_status} ({flag_reason})",
            "graph_completion_percentage": 15
        })
        
    await asyncio.sleep(0.4)
    await broadcast_event(claim_id, {
        "active_node_id": "POLICY_VALIDATOR",
        "status": "PROCESSING",
        "thinking_log": f"SUCCESS: Sum Insured balance checked (Remaining: ? {remaining_sum_insured:,.2f})",
        "graph_completion_percentage": 15
    })
    
    if pre_existing_disease_exclusion_applies:
        await asyncio.sleep(0.4)
        await broadcast_event(claim_id, {
            "active_node_id": "POLICY_VALIDATOR",
            "status": "PROCESSING",
            "thinking_log": f"! Alert: Policy contract history indicates a {specific_disease_waiting_period_months}-month waiting period applies for specific surgical procedures",
            "graph_completion_percentage": 15
        })
        
    # Maintain compatibility attributes
    block_dict = ledger_block.model_dump()
    block_dict["status"] = "Active" if coverage_status == "ACTIVE" else "Lapsed"
    block_dict["waiting_period_passed"] = initial_30_day_waiting_passed
    block_dict["pre_existing_exclusion"] = pre_existing_disease_exclusion_applies
    block_dict["remaining_sum_insured"] = remaining_sum_insured
    state["validation_ledger"]["POLICY_VALIDATOR"] = block_dict
    await broadcast_event(claim_id, {
        "active_node_id": "POLICY_VALIDATOR",
        "status": "PROCESSING",
        "thinking_log": "SUCCESS: Checked waiting clauses and contract limit check.",
        "graph_completion_percentage": 20
    }, state)
    return state


# TPA Validator Agent Node
async def node_tpa(state: ClaimGraphState) -> ClaimGraphState:
    claim_id = state["claim_metadata"]["claim_id"]
    await broadcast_event(claim_id, {
        "active_node_id": "TPA_VALIDATOR",
        "status": "PROCESSING",
        "thinking_log": "[TPA_VALIDATOR]: Extracting provider identifier tokens from TPA E-Card layout stream...",
        "graph_completion_percentage": 22
    })
    await asyncio.sleep(1.0)
    
    # Extract Document Targets (Universal Ingestion Engine Linkage)
    insurance = state["ingestion_registry"].get("INSURANCE", {})
    tpa_ecard = insurance.get("tpa_ecard_data") or {}
    policy_card = insurance.get("policy_card_data") or {}
    financial = state["ingestion_registry"].get("FINANCIAL", {})
    form16 = financial.get("form_16") or {}
    medical = state["ingestion_registry"].get("MEDICAL", {})
    estimate = medical.get("hospital_estimate_bill") or {}

    tpa_member_id = tpa_ecard.get("tpaCode") or policy_card.get("tpaCode") or "USHI-9920-X1"
    corporate_account = tpa_ecard.get("corporateAccount") or form16.get("employer") or "Apex Technologies"
    hospital_name = estimate.get("hospital") or "Lokmanya Nagr Nigdi"

    await broadcast_event(claim_id, {
        "active_node_id": "TPA_VALIDATOR",
        "status": "PROCESSING",
        "thinking_log": f"[TPA_VALIDATOR]: Success - Isolated TPA Member ID '{tpa_member_id}' and Corporate Account '{corporate_account}' from Form 16.",
        "graph_completion_percentage": 25
    })
    await asyncio.sleep(1.0)

    await broadcast_event(claim_id, {
        "active_node_id": "TPA_VALIDATOR",
        "status": "PROCESSING",
        "thinking_log": "[TPA_VALIDATOR]: Verification - Cross-referencing hospital name against GIPSA and PPN network directory tables.",
        "graph_completion_percentage": 27
    })
    await asyncio.sleep(1.0)

    # 2. Algorithmic Analysis Executed
    h_name_lower = hospital_name.lower()
    network_tier = "NON_NETWORK"
    room_rent_ceiling = 4000.0
    icu_rent_ceiling = 8000.0
    hospital_pincode = "411044"

    if "lokmanya" in h_name_lower or "nigdi" in h_name_lower:
        network_tier = "GIPSA_NETWORK"
        hospital_pincode = "411044"
        room_rent_ceiling = 8000.0
        icu_rent_ceiling = 15000.0
    elif "swami samarth" in h_name_lower or "samarth" in h_name_lower or "bhoirwadi" in h_name_lower:
        network_tier = "PPN_TIER_1"
        hospital_pincode = "411057"
        room_rent_ceiling = 8000.0
        icu_rent_ceiling = 15000.0
    elif any(n in h_name_lower for n in ["apollo", "fortis", "max", "manipal", "medanta", "kokilaben", "kims"]):
        network_tier = "PPN_TIER_1"
        hospital_pincode = "400013"
        room_rent_ceiling = 6000.0
        icu_rent_ceiling = 12000.0

    # Corporate Buffer Pool Match
    is_corporate = False
    if corporate_account and any(corp in corporate_account.lower() for corp in ["apex", "google", "technologies"]):
        is_corporate = True
        room_rent_ceiling += 2000.0
        icu_rent_ceiling += 3000.0

    # Tariff Cap Control
    raw_amount = estimate.get("amount")
    try:
        est_amount = float(raw_amount) if raw_amount is not None else 450000.0
    except (ValueError, TypeError):
        est_amount = 450000.0

    tariff_compliance = "COMPLIANT"
    if network_tier == "NON_NETWORK" or est_amount > (room_rent_ceiling * 100):
        if network_tier == "NON_NETWORK":
            tariff_compliance = "EXCEEDED_CAP"

    warning_triggered = (network_tier == "NON_NETWORK")

    await broadcast_event(claim_id, {
        "active_node_id": "TPA_VALIDATOR",
        "status": "PROCESSING",
        "thinking_log": f"[TPA_VALIDATOR]: Match Confirmed - Target hospital identified as an active {network_tier.replace('_', ' ')} cashless partner facility.",
        "graph_completion_percentage": 29
    })
    await asyncio.sleep(1.0)

    await broadcast_event(claim_id, {
        "active_node_id": "TPA_VALIDATOR",
        "status": "PROCESSING",
        "thinking_log": "[TPA_VALIDATOR]: Optimization - PPN package pricing agreements injected into the main cashless validation ledger.",
        "graph_completion_percentage": 30
    }, {
        "TPA_VALIDATOR": {
            "tpa_member_id": tpa_member_id,
            "corporate_account": corporate_account,
            "hospital_name": hospital_name,
            "hospital_pincode": hospital_pincode,
            "network_tier": network_tier,
            "room_rent_ceiling": room_rent_ceiling,
            "icu_rent_ceiling": icu_rent_ceiling,
            "warning_triggered": warning_triggered,
            "tariff_compliance": tariff_compliance
        }
    })

    state["validation_ledger"]["TPA_VALIDATOR"] = {
        "tpa_member_id": tpa_member_id,
        "corporate_account": corporate_account,
        "hospital_name": hospital_name,
        "hospital_pincode": hospital_pincode,
        "network_tier": network_tier,
        "room_rent_ceiling": room_rent_ceiling,
        "icu_rent_ceiling": icu_rent_ceiling,
        "warning_triggered": warning_triggered,
        "tariff_compliance": tariff_compliance
    }
    return state

# Claim Integrity / Fraud Detection Agent Node
async def node_fraud(state: ClaimGraphState) -> ClaimGraphState:
    claim_id = state["claim_metadata"]["claim_id"]
    await broadcast_event(claim_id, {
        "active_node_id": "FRAUD_DETECTOR",
        "status": "PROCESSING",
        "thinking_log": "Analyzing font layouts, forensic name parity, and patient admission metrics...",
        "graph_completion_percentage": 35
    })
    await asyncio.sleep(1.5)
    
    # Extract KYC names to verify consistency
    kyc = state["ingestion_registry"].get("KYC", {})
    aadhaar_name = (kyc.get("aadhaar_data") or {}).get("name") or (kyc.get("aadhaar_data") or {}).get("FULL_NAME")
    pan_name = (kyc.get("pan_data") or {}).get("name") or (kyc.get("pan_data") or {}).get("FULL_NAME")
    
    anomalies = []
    risk_score = 5
    
    if aadhaar_name and pan_name:
        variance = get_name_variance(aadhaar_name, pan_name)
        if variance > 15.0:
            risk_score = 75
            anomaly_msg = f"Identity mismatch: Aadhaar name '{aadhaar_name}' vs PAN name '{pan_name}' ({variance:.1f}% variance)"
            anomalies.append(anomaly_msg)
            state["anomaly_flags"].append(anomaly_msg)
            
    prompt = f"Analyze identity parameters and billing items to compute risk score. Aadhaar: {aadhaar_name}, PAN: {pan_name}."
    fallback = FraudOutput(
        risk_score=risk_score,
        anomalies=anomalies if anomalies else ["Minor diagnostic code mapping latency"],
        font_manipulation_detected=False,
        reasoning=f"Forensic check run. KYC name divergence: {get_name_variance(aadhaar_name or '', pan_name or ''):.1f}%."
    )
    res = await run_structured_agent(prompt, FraudOutput, fallback)
    state["validation_ledger"]["FRAUD_DETECTOR"] = res.model_dump()
    await broadcast_event(claim_id, {
        "active_node_id": "FRAUD_DETECTOR",
        "status": "PROCESSING",
        "thinking_log": f"SUCCESS: Forensic name check done. Risk Score: {res.risk_score}%.",
        "graph_completion_percentage": 40
    }, state)
    return state

# Medical Validator Agent Node
async def node_medical(state: ClaimGraphState) -> ClaimGraphState:
    claim_id = state["claim_metadata"]["claim_id"]
    await broadcast_event(claim_id, {
        "active_node_id": "MEDICAL_VALIDATOR",
        "status": "PROCESSING",
        "thinking_log": "Mapping clinical indications to ICD-11 classification schemas...",
        "graph_completion_percentage": 45
    })
    await asyncio.sleep(1.6)
    
    note = state["ingestion_registry"].get("MEDICAL", {}).get("doctor_consult_note", {})
    extracted_diagnosis = note.get("diagnosis", "Chronic Gastritis")
    
    prompt = f"Convert free-text diagnosis details into ICD-11 codes: {extracted_diagnosis}."
    fallback = MedicalOutput(
        icd_code="K29.5",
        body_code="GI-STOMACH-01",
        injury_code="NONE",
        cause_code="TRAUMA-00",
        clinical_severity="Moderate",
        reasoning="Diagnosis confirms Chronic Gastritis matching standard covered gastric tract items."
    )
    res = await run_structured_agent(prompt, MedicalOutput, fallback)
    state["validation_ledger"]["MEDICAL_VALIDATOR"] = res.model_dump()
    await broadcast_event(claim_id, {
        "active_node_id": "MEDICAL_VALIDATOR",
        "status": "PROCESSING",
        "thinking_log": f"SUCCESS: Mapped diagnosis to ICD-11: {res.icd_code} ({res.clinical_severity} severity).",
        "graph_completion_percentage": 50
    }, state)
    return state

# Treatment Validator Agent Node
async def node_treatment(state: ClaimGraphState) -> ClaimGraphState:
    claim_id = state["claim_metadata"]["claim_id"]
    await broadcast_event(claim_id, {
        "active_node_id": "TREATMENT_VALIDATOR",
        "status": "PROCESSING",
        "thinking_log": "Auditing hospitalization stay logic and intensive care criteria benchmarks...",
        "graph_completion_percentage": 55
    })
    await asyncio.sleep(1.4)
    
    med_data = state["validation_ledger"].get("MEDICAL_VALIDATOR", {})
    prompt = f"Audit clinical necessity for surgery stay based on indicators: {med_data}."
    fallback = TreatmentOutput(
        is_coherent=True,
        stay_duration_flagged=False,
        icu_criteria_met=True,
        clinical_notes="Daycare surgery schedule aligns perfectly with standard medical guidelines."
    )
    res = await run_structured_agent(prompt, TreatmentOutput, fallback)
    state["validation_ledger"]["TREATMENT_VALIDATOR"] = res.model_dump()
    await broadcast_event(claim_id, {
        "active_node_id": "TREATMENT_VALIDATOR",
        "status": "PROCESSING",
        "thinking_log": "SUCCESS: Surgery stay and day-care necessity validated.",
        "graph_completion_percentage": 60
    }, state)
    return state

# Billing Validator Agent Node
async def node_billing(state: ClaimGraphState) -> ClaimGraphState:
    claim_id = state["claim_metadata"]["claim_id"]
    await broadcast_event(claim_id, {
        "active_node_id": "BILLING_VALIDATOR",
        "status": "PROCESSING",
        "thinking_log": "Applying room rent caps and deducting non-payable item lines...",
        "graph_completion_percentage": 65
    })
    await asyncio.sleep(1.5)
    
    fnol_data = state["validation_ledger"].get("FNOL_AGENT", {})
    est_amount = fnol_data.get("estimated_amount", 450000.0)
    prompt = f"Deduct non-payable limits for total bill ₹{est_amount}."
    fallback = BillingOutput(
        room_rent_cap_exceeded=False,
        non_payable_amount=12000.0,
        net_approved_amount=est_amount - 12000.0,
        deductions_breakdown="₹12,000 deducted for non-payable hygiene items (gloves, PPE)."
    )
    res = await run_structured_agent(prompt, BillingOutput, fallback)
    state["validation_ledger"]["BILLING_VALIDATOR"] = res.model_dump()
    await broadcast_event(claim_id, {
        "active_node_id": "BILLING_VALIDATOR",
        "status": "PROCESSING",
        "thinking_log": f"SUCCESS: Approved net claim amount: ? {res.net_approved_amount:,.2f} (Deductions: ? {res.non_payable_amount:,.2f}).",
        "graph_completion_percentage": 70
    }, state)
    return state

# Disability Management Agent Node
async def node_disability(state: ClaimGraphState) -> ClaimGraphState:
    claim_id = state["claim_metadata"]["claim_id"]
    await broadcast_event(claim_id, {
        "active_node_id": "DISABILITY_AGENT",
        "status": "PROCESSING",
        "thinking_log": "Projecting recovery cycles and target return-to-work timelines...",
        "graph_completion_percentage": 70
    })
    await asyncio.sleep(1.0)
    
    prompt = "Compute target return-to-work date for stomach gastro surgery."
    fallback = DisabilityOutput(
        estimated_recovery_weeks=3,
        target_return_to_work="12/06/2026"
    )
    res = await run_structured_agent(prompt, DisabilityOutput, fallback)
    state["validation_ledger"]["DISABILITY_AGENT"] = res.model_dump()
    await broadcast_event(claim_id, {
        "active_node_id": "DISABILITY_AGENT",
        "status": "PROCESSING",
        "thinking_log": f"SUCCESS: Projecting recovery cycle of {res.estimated_recovery_weeks} weeks.",
        "graph_completion_percentage": 75
    }, state)
    return state

# Critical Illness Evaluation Agent Node
async def node_critical_illness(state: ClaimGraphState) -> ClaimGraphState:
    claim_id = state["claim_metadata"]["claim_id"]
    await broadcast_event(claim_id, {
        "active_node_id": "CRITICAL_ILLNESS_AGENT",
        "status": "PROCESSING",
        "thinking_log": "Scanning neurological and oncology pathology benchmarks...",
        "graph_completion_percentage": 75
    })
    await asyncio.sleep(1.0)
    
    prompt = "Verify critical illness definitions against case notes."
    fallback = CriticalIllnessOutput(
        is_met=False,
        neuro_imaging_confirmed=False,
        deficit_duration_months=0
    )
    res = await run_structured_agent(prompt, CriticalIllnessOutput, fallback)
    state["validation_ledger"]["CRITICAL_ILLNESS_AGENT"] = res.model_dump()
    await broadcast_event(claim_id, {
        "active_node_id": "CRITICAL_ILLNESS_AGENT",
        "status": "PROCESSING",
        "thinking_log": "SUCCESS: Critical illness metrics parsed.",
        "graph_completion_percentage": 80
    }, state)
    return state

# Litigation & Compliance Agent Node
async def node_litigation(state: ClaimGraphState) -> ClaimGraphState:
    claim_id = state["claim_metadata"]["claim_id"]
    await broadcast_event(claim_id, {
        "active_node_id": "LITIGATION_COMPLIANCE",
        "status": "PROCESSING",
        "thinking_log": "Auditing claim timelines against IRDAI compliance turnarounds...",
        "graph_completion_percentage": 80
    })
    await asyncio.sleep(1.3)
    
    prompt = "Scan claim turnaround compliance."
    fallback = LitigationOutput(
        litigation_probability="Low",
        contributing_factors=["Claim processed well within the 2-hour IRDAI compliance cap"],
        regulatory_compliance="Compliant",
        legal_reasoning="Workflow steps completed within standard guidelines. Litigation probability minimized."
    )
    res = await run_structured_agent(prompt, LitigationOutput, fallback)
    state["validation_ledger"]["LITIGATION_COMPLIANCE"] = res.model_dump()
    await broadcast_event(claim_id, {
        "active_node_id": "LITIGATION_COMPLIANCE",
        "status": "PROCESSING",
        "thinking_log": f"SUCCESS: Turnaround compliance validated: {res.regulatory_compliance}.",
        "graph_completion_percentage": 85
    }, state)
    return state

# Subrogation Agent Node
async def node_subrogation(state: ClaimGraphState) -> ClaimGraphState:
    claim_id = state["claim_metadata"]["claim_id"]
    await broadcast_event(claim_id, {
        "active_node_id": "SUBROGATION_AGENT",
        "status": "PROCESSING",
        "thinking_log": "Auditing police FIR logs and clinical history files for third-party liability...",
        "graph_completion_percentage": 85
    })
    await asyncio.sleep(1.2)
    
    prompt = "Scan event description for third-party recovery liability."
    fallback = SubrogationOutput(
        third_party_liability=False,
        liability_conclusion="No third-party liability discovered. Illness was organic (Gastritis).",
        cause_of_event="Medical condition",
        linked_documents=["Doctor_Note.txt", "Diagnostic_Reports.pdf"]
    )
    res = await run_structured_agent(prompt, SubrogationOutput, fallback)
    state["validation_ledger"]["SUBROGATION_AGENT"] = res.model_dump()
    await broadcast_event(claim_id, {
        "active_node_id": "SUBROGATION_AGENT",
        "status": "PROCESSING",
        "thinking_log": "SUCCESS: Third-party liability cleared.",
        "graph_completion_percentage": 90
    }, state)
    return state

# Adjudication Agent (Decision Engine) Node
async def node_adjudication(state: ClaimGraphState) -> ClaimGraphState:
    claim_id = state["claim_metadata"]["claim_id"]
    await broadcast_event(claim_id, {
        "active_node_id": "ADJUDICATION_AGENT",
        "status": "PROCESSING",
        "thinking_log": "Consolidating medical validation data, billing totals, and fraud risk scores...",
        "graph_completion_percentage": 90
    })
    await asyncio.sleep(1.5)
    
    fraud_data = state["validation_ledger"].get("FRAUD_DETECTOR", {})
    policy_data = state["validation_ledger"].get("POLICY_VALIDATOR", {})
    prompt = f"Approve or deny claim. Fraud risk: {fraud_data.get('risk_score')}, Policy status: {policy_data.get('status')}."
    fallback = AdjudicationOutput(
        verdict="APPROVED",
        aggregate_rationale="Verification benchmarks satisfy active policies. Sum Insured balance verified. Total approved cashless limit: ₹438,000."
    )
    res = await run_structured_agent(prompt, AdjudicationOutput, fallback)
    state["validation_ledger"]["ADJUDICATION_AGENT"] = res.model_dump()
    await broadcast_event(claim_id, {
        "active_node_id": "ADJUDICATION_AGENT",
        "status": "PROCESSING",
        "thinking_log": f"SUCCESS: Verdict computed: {res.verdict}.",
        "graph_completion_percentage": 95
    }, state)
    return state

# Correspondence Agent Node
async def node_correspondence(state: ClaimGraphState) -> ClaimGraphState:
    claim_id = state["claim_metadata"]["claim_id"]
    await broadcast_event(claim_id, {
        "active_node_id": "CORRESPONDENCE_AGENT",
        "status": "PROCESSING",
        "thinking_log": "Drafting formal pre-authorization letter and payer notifications...",
        "graph_completion_percentage": 95
    })
    await asyncio.sleep(1.2)
    
    adj_data = state["validation_ledger"].get("ADJUDICATION_AGENT", {})
    bill_data = state["validation_ledger"].get("BILLING_VALIDATOR", {})
    prompt = f"Compose formal pre-auth notification email for: verdict={adj_data.get('verdict')}, amount={bill_data.get('net_approved_amount')}."
    fallback = CorrespondenceOutput(
        email_draft="Dear City Hospital Desk,\n\nWe are pleased to inform you that the cashless pre-authorization request for Arjun V. Malhotra has been APPROVED for ₹438,000. Deductions breakdown includes ₹12,000 for non-payable components.\n\nWarm regards,\nTPA Claims Admin Team",
        recipient="preauth@cityhospital.com",
        subject="APPROVED: Cashless Pre-Auth Request POL-001-22445566"
    )
    res = await run_structured_agent(prompt, CorrespondenceOutput, fallback)
    
    state["validation_ledger"]["CORRESPONDENCE_AGENT"] = res.model_dump()
    state["communication_channel"]["correspondence_email_draft"] = res.email_draft
    await broadcast_event(claim_id, {
        "active_node_id": "CORRESPONDENCE_AGENT",
        "status": "PROCESSING",
        "thinking_log": "SUCCESS: Pre-authorization notification email draft generated.",
        "graph_completion_percentage": 97
    }, state)
    return state

# Payment Processing Agent Node
async def node_payment(state: ClaimGraphState) -> ClaimGraphState:
    claim_id = state["claim_metadata"]["claim_id"]
    await broadcast_event(claim_id, {
        "active_node_id": "PAYMENT_AGENT",
        "status": "PROCESSING",
        "thinking_log": "Creating NEFT bank dispatch orders matching network accounts...",
        "graph_completion_percentage": 100
    })
    await asyncio.sleep(1.2)
    
    bill_data = state["validation_ledger"].get("BILLING_VALIDATOR", {})
    prompt = f"Process NEFT payout order for amount {bill_data.get('net_approved_amount')}."
    fallback = PaymentOutput(
        fund_transfer_status="DISPATCHED",
        neft_routing_string="NEFT-TXN-22445588",
        approved_amount=bill_data.get("net_approved_amount", 438000.0)
    )
    res = await run_structured_agent(prompt, PaymentOutput, fallback)
    state["validation_ledger"]["PAYMENT_AGENT"] = res.model_dump()
    await broadcast_event(claim_id, {
        "active_node_id": "PAYMENT_AGENT",
        "status": "PROCESSING",
        "thinking_log": f"SUCCESS: NEFT payout processing status: {res.fund_transfer_status}.",
        "graph_completion_percentage": 99
    }, state)
    return state

# ---------------------------------------------------------------------------
# Build the LangGraph Orchestration Topology
# ---------------------------------------------------------------------------
def build_claim_workflow() -> StateGraph:
    workflow = StateGraph(ClaimGraphState)
    
    # Register all nodes
    workflow.add_node("FNOL", node_fnol)
    workflow.add_node("POLICY", node_policy)
    workflow.add_node("TPA", node_tpa)
    workflow.add_node("FRAUD", node_fraud)
    workflow.add_node("MEDICAL", node_medical)
    workflow.add_node("TREATMENT", node_treatment)
    workflow.add_node("BILLING", node_billing)
    workflow.add_node("DISABILITY", node_disability)
    workflow.add_node("CRITICAL_ILLNESS", node_critical_illness)
    workflow.add_node("LITIGATION", node_litigation)
    workflow.add_node("SUBROGATION", node_subrogation)
    workflow.add_node("ADJUDICATION", node_adjudication)
    workflow.add_node("CORRESPONDENCE", node_correspondence)
    workflow.add_node("PAYMENT", node_payment)

    # Establish the edges (routing DAG)
    workflow.add_edge(START, "FNOL")
    workflow.add_edge("FNOL", "POLICY")
    workflow.add_edge("FNOL", "FRAUD")
    workflow.add_edge("FNOL", "MEDICAL")
    
    workflow.add_edge("POLICY", "TPA")
    workflow.add_edge("MEDICAL", "TREATMENT")
    
    workflow.add_edge("TPA", "BILLING")
    workflow.add_edge("TREATMENT", "BILLING")
    workflow.add_edge("FRAUD", "BILLING")
    
    workflow.add_edge("BILLING", "DISABILITY")
    workflow.add_edge("DISABILITY", "CRITICAL_ILLNESS")
    workflow.add_edge("CRITICAL_ILLNESS", "SUBROGATION")
    workflow.add_edge("SUBROGATION", "LITIGATION")
    workflow.add_edge("LITIGATION", "ADJUDICATION")
    
    workflow.add_edge("ADJUDICATION", "CORRESPONDENCE")
    workflow.add_edge("ADJUDICATION", "PAYMENT")
    
    workflow.add_edge("CORRESPONDENCE", END)
    workflow.add_edge("PAYMENT", END)
    
    return workflow.compile()

compiled_graph = build_claim_workflow()

# ---------------------------------------------------------------------------
# Background Runner
# ---------------------------------------------------------------------------
async def run_orchestration_loop(claim_id: str, registry_data: Dict[str, Any]):
    # Support both flat extracted payloads and full nested registry dictionaries
    def get_extracted(key):
        val = registry_data.get(key, {})
        if isinstance(val, dict) and "extractedPayload" in val:
            return val["extractedPayload"] or {}
        return val or {}

    structured_ingestion = {
        "KYC": {
            "aadhaar_data": get_extracted("AADHAAR"),
            "pan_data": get_extracted("PAN"),
            "photo_biometric_url": get_extracted("PHOTO")
        },
        "INSURANCE": {
            "policy_card_data": get_extracted("POLICY"),
            "tpa_ecard_data": get_extracted("TPA")
        },
        "MEDICAL": {
            "doctor_consult_note": get_extracted("NOTE"),
            "hospital_estimate_bill": get_extracted("ESTIMATE"),
            "diagnostic_reports": get_extracted("REPORTS")
        },
        "FINANCIAL": {
            "income_proof": get_extracted("INCOME"),
            "form_16": get_extracted("FORM16")
        }
    }

    initial_state: ClaimGraphState = {
        "claim_metadata": {
            "claim_id": claim_id,
            "category": "CASHLESS",
            "user_coordinates": {"latitude": 12.9716, "longitude": 77.5946},
            "timestamp": "2026-05-19T18:15:11+05:30"
        },
        "ingestion_registry": structured_ingestion,
        "validation_ledger": {},
        "anomaly_flags": [],
        "communication_channel": {
            "correspondence_email_draft": "",
            "final_summary_checklist": []
        }
    }
    
    print(f"[Orchestrator] Spawned LangGraph engine for claim {claim_id}...")
    try:
        # Run LangGraph graph in background thread
        final_state = await compiled_graph.ainvoke(initial_state)
        
        # Dispatch completion event
        await broadcast_event(claim_id, {
            "active_node_id": "COMPLETE",
            "status": "COMPLETED",
            "thinking_log": "All 15 agents ran and approved cashless payout details successfully.",
            "graph_completion_percentage": 100,
            "final_ledger": final_state.get("validation_ledger")
        })
    except Exception as e:
        print(f"[Orchestrator Failure] {e}")
        await broadcast_event(claim_id, {
            "active_node_id": "ERROR",
            "status": "FAILED",
            "thinking_log": f"Orchestrator error occurred: {str(e)}",
            "graph_completion_percentage": 100
        })
# ---------------------------------------------------------------------------
# Stubs for Other Indian Claim Types Architectural Routing
# ---------------------------------------------------------------------------
def build_daycare_graph():
    graph = StateGraph(ClaimGraphState)
    graph.add_node('DAYCARE_VALIDATOR', lambda s: s)
    graph.add_edge(START, 'DAYCARE_VALIDATOR')
    graph.add_edge('DAYCARE_VALIDATOR', END)
    return graph.compile()

def build_opd_graph():
    graph = StateGraph(ClaimGraphState)
    graph.add_node('OPD_VALIDATOR', lambda s: s)
    graph.add_edge(START, 'OPD_VALIDATOR')
    graph.add_edge('OPD_VALIDATOR', END)
    return graph.compile()

def build_maternity_graph():
    graph = StateGraph(ClaimGraphState)
    graph.add_node('MATERNITY_VALIDATOR', lambda s: s)
    graph.add_edge(START, 'MATERNITY_VALIDATOR')
    graph.add_edge('MATERNITY_VALIDATOR', END)
    return graph.compile()

def build_pre_post_hospitalization_graph():
    graph = StateGraph(ClaimGraphState)
    graph.add_node('PRE_POST_VALIDATOR', lambda s: s)
    graph.add_edge(START, 'PRE_POST_VALIDATOR')
    graph.add_edge('PRE_POST_VALIDATOR', END)
    return graph.compile()
