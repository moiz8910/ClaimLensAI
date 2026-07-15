import os
from langgraph.graph import StateGraph, START, END
from orchestrator import (
    ClaimGraphState,
    node_fnol,
    node_policy,
    node_tpa,
    node_fraud,
    node_medical,
    node_treatment,
    node_billing,
    node_disability,
    node_critical_illness,
    node_litigation
)

# ---------------------------------------------------------------------------
# Specific Nodes (Mocks for the ones not fully fleshed out in orchestrator)
# ---------------------------------------------------------------------------

async def node_pre_auth(state: ClaimGraphState) -> ClaimGraphState:
    # Logic for Pre-Auth Validation
    return state

async def node_settlement(state: ClaimGraphState) -> ClaimGraphState:
    # Logic for Final Settlement
    return state

async def node_routing(state: ClaimGraphState) -> ClaimGraphState:
    # Network vs Non-Network routing
    return state

# ---------------------------------------------------------------------------
# Graph Builders
# ---------------------------------------------------------------------------

def build_cashless_graph():
    builder = StateGraph(ClaimGraphState)
    builder.add_node("FNOL_AGENT", node_fnol)
    builder.add_node("POLICY_VALIDATOR", node_policy)
    builder.add_node("ROUTING_AGENT", node_routing)
    builder.add_node("PRE_AUTH_AGENT", node_pre_auth)
    builder.add_node("MEDICAL_VALIDATOR", node_medical)
    builder.add_node("FRAUD_DETECTOR", node_fraud)
    builder.add_node("TPA_VALIDATOR", node_tpa)
    builder.add_node("BILLING_VALIDATOR", node_billing)
    builder.add_node("SETTLEMENT_AGENT", node_settlement)

    builder.add_edge(START, "FNOL_AGENT")
    builder.add_edge("FNOL_AGENT", "POLICY_VALIDATOR")
    builder.add_edge("POLICY_VALIDATOR", "ROUTING_AGENT")
    builder.add_edge("ROUTING_AGENT", "PRE_AUTH_AGENT")
    builder.add_edge("PRE_AUTH_AGENT", "MEDICAL_VALIDATOR")
    builder.add_edge("MEDICAL_VALIDATOR", "FRAUD_DETECTOR")
    builder.add_edge("FRAUD_DETECTOR", "TPA_VALIDATOR")
    builder.add_edge("TPA_VALIDATOR", "BILLING_VALIDATOR")
    builder.add_edge("BILLING_VALIDATOR", "SETTLEMENT_AGENT")
    builder.add_edge("SETTLEMENT_AGENT", END)
    
    return builder.compile()

def build_reimbursement_graph():
    builder = StateGraph(ClaimGraphState)
    builder.add_node("FNOL_AGENT", node_fnol)
    builder.add_node("POLICY_VALIDATOR", node_policy)
    builder.add_node("MEDICAL_VALIDATOR", node_medical)
    builder.add_node("FRAUD_DETECTOR", node_fraud)
    builder.add_node("BILLING_VALIDATOR", node_billing)
    builder.add_node("SETTLEMENT_AGENT", node_settlement)

    builder.add_edge(START, "FNOL_AGENT")
    builder.add_edge("FNOL_AGENT", "POLICY_VALIDATOR")
    builder.add_edge("POLICY_VALIDATOR", "MEDICAL_VALIDATOR")
    builder.add_edge("MEDICAL_VALIDATOR", "FRAUD_DETECTOR")
    builder.add_edge("FRAUD_DETECTOR", "BILLING_VALIDATOR")
    builder.add_edge("BILLING_VALIDATOR", "SETTLEMENT_AGENT")
    builder.add_edge("SETTLEMENT_AGENT", END)
    
    return builder.compile()

# Placeholder generic graph for other types
def build_generic_graph():
    builder = StateGraph(ClaimGraphState)
    builder.add_node("FNOL_AGENT", node_fnol)
    builder.add_node("POLICY_VALIDATOR", node_policy)
    builder.add_node("MEDICAL_VALIDATOR", node_medical)
    builder.add_node("FRAUD_DETECTOR", node_fraud)
    builder.add_node("BILLING_VALIDATOR", node_billing)

    builder.add_edge(START, "FNOL_AGENT")
    builder.add_edge("FNOL_AGENT", "POLICY_VALIDATOR")
    builder.add_edge("POLICY_VALIDATOR", "MEDICAL_VALIDATOR")
    builder.add_edge("MEDICAL_VALIDATOR", "FRAUD_DETECTOR")
    builder.add_edge("FRAUD_DETECTOR", "BILLING_VALIDATOR")
    builder.add_edge("BILLING_VALIDATOR", END)
    
    return builder.compile()

CLAIM_TYPE_GRAPHS = {
    "CASHLESS": build_cashless_graph(),
    "REIMBURSEMENT": build_reimbursement_graph(),
    "PRE_HOSP": build_generic_graph(),
    "POST_HOSP": build_generic_graph(),
    "DAYCARE": build_generic_graph(),
    "DOMICILIARY": build_generic_graph(),
    "OPD": build_generic_graph(),
    "CRITICAL_ILLNESS": build_generic_graph(),
    "ACCIDENTAL_MEDICAL": build_generic_graph(),
    "MATERNITY": build_generic_graph(),
    "PERSONAL_ACCIDENT": build_generic_graph()
}
