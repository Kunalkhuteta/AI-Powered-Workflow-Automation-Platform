"""
Built-in Demo Data & Webhook Sink Endpoints
Provides fast, deterministic local REST endpoints so HTTP and Webhook tools
execute real HTTP requests over localhost without external network flakiness.
"""

from fastapi import APIRouter, Request
from datetime import datetime
import uuid

router = APIRouter()

WEBHOOK_RECEIPTS = []


@router.get("/orders")
async def get_demo_orders():
    """Return a realistic live batch of e-commerce orders for automation workflows."""
    return {
        "batch_id": "BATCH-2026-1203",
        "generated_at": datetime.utcnow().isoformat() + "Z",
        "currency": "USD",
        "orders": [
            {
                "order_id": "ORD-9001",
                "customer": " Elena Rostova",
                "company": "Hyperion Cloud",
                "email": "elena@hyperion.io",
                "plan": "Enterprise Annual",
                "amount": 1850.00,
                "region": "US-East",
                "status": "paid",
            },
            {
                "order_id": "ORD-9002",
                "customer": "Marcus Vance",
                "company": "Northstar Robotics",
                "email": "mvance@northstar.ai",
                "plan": "Enterprise Annual",
                "amount": 1490.00,
                "region": "EU-West",
                "status": "paid",
            },
            {
                "order_id": "ORD-9003",
                "customer": "Priya Nair",
                "company": "FinPulse Labs",
                "email": "priya@finpulse.co",
                "plan": "Pro Team",
                "amount": 620.00,
                "region": "AP-South",
                "status": "paid",
            },
            {
                "order_id": "ORD-9004",
                "customer": "David Kim",
                "company": "Apex Logistics",
                "email": "dkim@apexlogistics.com",
                "plan": "Growth",
                "amount": 290.00,
                "region": "US-West",
                "status": "paid",
            },
            {
                "order_id": "ORD-9005",
                "customer": "Sofia Alvarez",
                "company": "Solara Bio",
                "email": "sofia@solarabio.org",
                "plan": "Enterprise Add-on",
                "amount": 1150.00,
                "region": "US-East",
                "status": "paid",
            },
        ],
    }


@router.get("/leads")
async def get_demo_leads():
    """Return realistic inbound B2B SaaS leads for enrichment & loop scoring workflows."""
    return {
        "source": "inbound-product-qualified",
        "captured_at": datetime.utcnow().isoformat() + "Z",
        "leads": [
            {"lead_id": "LD-101", "name": "Aria Chen", "company": "Vanguard AI", "employees": 420, "intent_signals": 9, "budget": 48000},
            {"lead_id": "LD-102", "name": "Liam O'Connor", "company": "Cedar Health", "employees": 180, "intent_signals": 7, "budget": 24000},
            {"lead_id": "LD-103", "name": "Noah Patel", "company": "PixelForge", "employees": 35, "intent_signals": 4, "budget": 6000},
            {"lead_id": "LD-104", "name": "Chloe Dubois", "company": "Meridian Bank", "employees": 1200, "intent_signals": 10, "budget": 95000},
        ],
    }


@router.get("/metrics")
async def get_demo_metrics():
    """Return live service telemetry for DevOps incident triage workflows."""
    return {
        "cluster": "prod-us-east-1",
        "service": "checkout-api",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "p95_latency_ms": 840,
        "error_rate_pct": 4.2,
        "cpu_utilization_pct": 88.5,
        "active_alerts": 2,
        "status": "degraded",
    }


@router.post("/webhook-sink")
async def receive_demo_webhook(request: Request):
    """Receive and acknowledge outgoing webhook notifications from workflows."""
    try:
        payload = await request.json()
    except Exception:
        body_bytes = await request.body()
        payload = {"raw": body_bytes.decode("utf-8", errors="replace")}

    receipt = {
        "receipt_id": f"WH-{uuid.uuid4().hex[:8].upper()}",
        "received_at": datetime.utcnow().isoformat() + "Z",
        "status": "delivered",
        "payload_received": payload,
    }
    WEBHOOK_RECEIPTS.append(receipt)
    if len(WEBHOOK_RECEIPTS) > 50:
        WEBHOOK_RECEIPTS.pop(0)
    return receipt
