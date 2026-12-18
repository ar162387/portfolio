"""Structured lead qualification tool for the sales conversation."""

from __future__ import annotations

import asyncio

from pipecat.adapters.schemas.function_schema import FunctionSchema
from pipecat.services.llm_service import FunctionCallParams


def qualification_tool(conversation_id: str | None) -> FunctionSchema:
    async def record(call: FunctionCallParams):
        details = dict(call.arguments)
        if conversation_id:
            from dashboard_store import record_qualification
            await asyncio.to_thread(record_qualification, conversation_id, details)
        await call.result_callback({"status": "success", "recorded": bool(conversation_id)})

    return FunctionSchema(
        name="record_lead_qualification",
        description=(
            "Only for an actual project enquiry with credible intent. Skip jokes and casual browsing. "
            "Update only when material project details change."
        ),
        properties={
            "offer_interest": {
                "type": "string",
                "enum": ["voice_agent", "custom_crm", "websites", "apps", "automation", "both", "unclear"],
            },
            "company_type": {"type": "string", "description": "Their business type, or empty if unknown."},
            "need_summary": {"type": "string", "description": "A concise factual summary of the problem and desired outcome."},
            "inquiry_volume": {"type": "string", "description": "Approximate enquiry volume and period, or empty if unknown."},
            "qualified": {"type": "boolean", "description": "True when the need matches an offer and there is credible intent."},
            "qualification_reason": {"type": "string", "description": "A short factual reason for the qualification decision."},
        },
        required=[
            "offer_interest", "company_type", "need_summary", "inquiry_volume",
            "qualified", "qualification_reason",
        ],
        handler=record,
    )


def end_call_tool(on_end_call) -> FunctionSchema:
    async def request_end(call: FunctionCallParams):
        if on_end_call is None:
            await call.result_callback({"status": "unavailable"})
            return
        await on_end_call()
        await call.result_callback({"status": "pending", "next": "Say a brief goodbye now."})

    return FunctionSchema(
        name="request_end_call",
        description=(
            "Only when the caller clearly wants to leave. Call once before speaking the farewell. "
            "Never for thanks alone, hypothetical or quoted farewells, or if they still need help. "
            "Playback must finish before the client disconnects."
        ),
        properties={}, required=[], handler=request_end,
    )
