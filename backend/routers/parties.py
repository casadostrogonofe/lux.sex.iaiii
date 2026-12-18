"""Festas: free tickets claimed by the public, courtesy/VIP tickets issued at the
door panel (secret door code), QR codes and check-in. Parties live in Sanity."""

from __future__ import annotations

import hmac
import csv
import io
import json
import logging
import os
import re
import secrets
import time
import uuid
from datetime import datetime, timedelta, timezone
from html import escape
from typing import Literal, Optional
from zoneinfo import ZoneInfo

import httpx
import qrcode
from fastapi import APIRouter, Depends, Header, HTTPException, Request
from fastapi.responses import Response
from motor.motor_asyncio import AsyncIOMotorDatabase
from pydantic import BaseModel, Field, field_validator
from pymongo.errors import DuplicateKeyError

from emailer import EMAIL_FROM_NAME, send_email
from rate_limit import _client_ip, rate_limit

logger = logging.getLogger("parties")

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
BR_TZ = ZoneInfo("America/Sao_Paulo")
PARTY_FIELDS = (
    '{ title, "slug": slug.current, date, venue, address, city, capacity, ticketsOpen, '
    'description, dressCode, "image": mainImage.asset->url }'
)
PARTY_QUERY = '*[_type == "party" && slug.current == $slug][0]' + PARTY_FIELDS
PARTIES_QUERY = '*[_type == "party" && defined(slug.current) && date > $since] | order(date asc)' + PARTY_FIELDS
# Preview-only sample party (DEMO_PARTY_ENABLED=true) so the flow is testable before Sanity has parties.
DEMO_PARTY = {
    "title": "Noite Lux — Festa Demo",
    "slug": "festa-demo-lux",
    "venue": "Spicy Club",
    "address": "Rua Exemplo, 123",
    "city": "São Paulo",
    "capacity": 50,
    "ticketsOpen": True,
    "description": "Festa de exemplo do preview para testar ingressos e portaria.",
    "dressCode": "All black",
    "image": None,
}
_door_failures: dict[str, list[float]] = {}


class TicketRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(max_length=120)
    phone: str = Field(default="", max_length=30)

    @field_validator("name")
    @classmethod
    def _name(cls, v: str) -> str:
        return v.strip()

    @field_validator("email")
    @classmethod
    def _email(cls, v: str) -> str:
        v = v.strip().lower()
        if not EMAIL_RE.match(v):
            raise ValueError("E-mail inválido")
        return v

    @field_validator("phone")
    @classmethod
    def _phone(cls, v: str) -> str:
        digits = re.sub(r"\D", "", v)
        if v and not 10 <= len(digits) <= 15:
            raise ValueError("Telefone inválido")
        return digits


class PublicTicketRequest(TicketRequest):
    phone: str = Field(min_length=10, max_length=30)


class CourtesyRequest(TicketRequest):
    kind: Literal["cortesia", "vip"] = "cortesia"


class CheckinRequest(BaseModel):
    code: str = Field(min_length=6, max_length=40)
    party_slug: Optional[str] = None


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _fmt_date(iso: str | None) -> str:
    if not iso:
        return ""
    try:
        d = datetime.fromisoformat(iso.replace("Z", "+00:00")).astimezone(BR_TZ)
        return d.strftime("%d/%m/%Y às %Hh%M")
    except ValueError:
        return ""


def _public(t: dict) -> dict:
    return {
        "code": t["code"],
        "name": t["name"],
        "kind": t["kind"],
        "status": t["status"],
        "party_slug": t["party_slug"],
        "party_title": t["party_title"],
        "party_date": t.get("party_date"),
        "venue": t.get("venue"),
        "address": t.get("address"),
        "checked_in_at": t.get("checked_in_at"),
    }


async def require_door(request: Request, x_door_code: Optional[str] = Header(None)) -> None:
    ip = _client_ip(request)
    now = time.monotonic()
    fails = [t for t in _door_failures.get(ip, []) if now - t < 600]
    if len(fails) >= 10:
        raise HTTPException(429, "Muitas tentativas. Aguarde alguns minutos.")
    expected = os.environ.get("DOOR_ACCESS_CODE", "")
    if not expected or not x_door_code or not hmac.compare_digest(x_door_code.strip(), expected):
        _door_failures[ip] = fails + [now]
        raise HTTPException(401, "Código de acesso inválido")


def _ticket_email(t: dict, site: str) -> str:
    kind = {"free": "Ingresso gratuito", "cortesia": "Cortesia", "vip": "VIP"}[t["kind"]]
    qr = f"{site}/api/tickets/{t['code']}/qr.png"
    link = f"{site}/ingresso/{t['code']}"
    where = " · ".join(x for x in [t.get("venue"), t.get("address")] if x)
    return (
        '<table role="presentation" width="100%" style="background:#050208"><tr>'
        '<td align="center" style="padding:32px 16px;font-family:Arial,sans-serif;color:#f5f0ff">'
        '<table role="presentation" width="480" style="max-width:480px;background:#0d0816;'
        'border:1px solid #2a1f3d;border-radius:16px"><tr><td style="padding:32px">'
        f'<p style="margin:0 0 8px;font-size:11px;letter-spacing:4px;color:#d4af37">{escape(kind.upper())}</p>'
        f'<h1 style="margin:0 0 12px;font-size:26px;color:#f5f0ff">{escape(t["party_title"])}</h1>'
        f'<p style="margin:0 0 4px;color:#a89fc4">{escape(_fmt_date(t.get("party_date")))}</p>'
        f'<p style="margin:0 0 24px;color:#a89fc4">{escape(where)}</p>'
        f'<p style="margin:0 0 16px">Olá, {escape(t["name"])}! Apresente este QR code na portaria.</p>'
        f'<p style="text-align:center;margin:0 0 16px"><img src="{escape(qr)}" width="220" height="220" '
        'alt="QR code do ingresso" style="background:#fff;padding:12px;border-radius:12px"></p>'
        f'<p style="text-align:center;font-family:monospace;font-size:16px;letter-spacing:2px;color:#b48cff">'
        f'{escape(t["code"])}</p>'
        f'<p style="text-align:center;margin:24px 0 0"><a href="{escape(link)}" '
        'style="background:#9b30ff;color:#fff;text-decoration:none;padding:12px 24px;border-radius:999px;'
        'font-size:13px;letter-spacing:2px">VER MEU INGRESSO</a></p>'
        '<p style="margin:28px 0 0;font-size:11px;color:#7c7893">Ingresso pessoal e intransferível, válido '
        f'para uma entrada. Enviado por {escape(EMAIL_FROM_NAME)}. Nunca pedimos senhas ou dados de cartão '
        'por e-mail.</p></td></tr></table></td></tr></table>'
    )


def make_router(db: AsyncIOMotorDatabase) -> APIRouter:
    router = APIRouter(prefix="/api", tags=["parties"])
    state = {"indexes": False}

    async def ensure_indexes() -> None:
        if state["indexes"]:
            return
        await db.tickets.create_index("code", unique=True)
        await db.tickets.create_index([("party_slug", 1), ("email", 1)], unique=True)
        state["indexes"] = True

    def demo_party() -> Optional[dict]:
        if os.environ.get("DEMO_PARTY_ENABLED") != "true":
            return None
        return {**DEMO_PARTY, "date": (_now() + timedelta(days=7)).replace(hour=23, minute=0, second=0, microsecond=0).isoformat()}

    async def sanity_query(query: str, params: dict):
        project = os.environ["SANITY_PROJECT_ID"]
        dataset = os.environ.get("SANITY_DATASET", "production")
        version = os.environ.get("SANITY_API_VERSION", "2024-01-01")
        token = os.environ.get("SANITY_READ_TOKEN")
        url = f"https://{project}.api.sanity.io/v{version}/data/query/{dataset}"
        headers = {"Authorization": f"Bearer {token}"} if token else {}
        async with httpx.AsyncClient(timeout=15) as client:
            r = await client.get(url, params={"query": query, **{f"${k}": json.dumps(v) for k, v in params.items()}},
                                 headers=headers)
        if r.status_code != 200:
            logger.error("sanity party query failed: %s", r.status_code)
            raise HTTPException(502, "Não foi possível carregar as festas")
        return r.json().get("result")

    async def fetch_party(slug: str) -> dict:
        demo = demo_party()
        if demo and slug == demo["slug"]:
            return demo
        party = await sanity_query(PARTY_QUERY, {"slug": slug})
        if not party:
            raise HTTPException(404, "Festa não encontrada")
        return party

    def party_open(party: dict) -> bool:
        try:
            date = datetime.fromisoformat((party.get("date") or "").replace("Z", "+00:00"))
        except ValueError:
            return False
        return date > _now() - timedelta(hours=6)

    async def issue(party: dict, body: TicketRequest, kind: str) -> dict:
        await ensure_indexes()
        if await db.tickets.find_one({"party_slug": party["slug"], "email": body.email}, {"_id": 1}):
            raise HTTPException(409, "Já existe um ingresso para este e-mail nesta festa. Confira sua caixa de entrada.")
        counted = kind == "free"
        if counted:
            cap = int(party.get("capacity") or 0)
            await db.party_counters.update_one(
                {"slug": party["slug"]}, {"$setOnInsert": {"issued": 0}}, upsert=True
            )
            ok = await db.party_counters.find_one_and_update(
                {"slug": party["slug"], "issued": {"$lt": cap}}, {"$inc": {"issued": 1}}
            )
            if not ok:
                raise HTTPException(410, "Ingressos esgotados")
        ticket = {
            "id": str(uuid.uuid4()),
            "code": secrets.token_urlsafe(9),
            "party_slug": party["slug"],
            "party_title": party.get("title", ""),
            "party_date": party.get("date"),
            "venue": party.get("venue"),
            "address": party.get("address"),
            "name": body.name,
            "email": body.email,
            "phone": body.phone,
            "kind": kind,
            "status": "valid",
            "email_status": "pending",
            "created_at": _now().isoformat(),
            "checked_in_at": None,
        }
        try:
            await db.tickets.insert_one(dict(ticket))
        except DuplicateKeyError:
            if counted:
                await db.party_counters.update_one({"slug": party["slug"]}, {"$inc": {"issued": -1}})
            raise HTTPException(409, "Já existe um ingresso para este e-mail nesta festa.")
        ticket["email_status"] = await deliver(ticket)
        return ticket

    async def deliver(ticket: dict) -> str:
        site = (os.environ.get("PUBLIC_SITE_URL") or "").rstrip("/")
        status = "failed"
        if site.startswith("https://"):
            try:
                await send_email(
                    to=[ticket["email"]],
                    subject=f"Seu ingresso: {ticket['party_title']}",
                    html=_ticket_email(ticket, site),
                    idempotency_key=f"ticket-{ticket['code']}",
                )
                status = "sent"
            except (HTTPException, ValueError) as exc:
                logger.warning("ticket email not sent: %s", getattr(exc, "detail", exc))
        await db.tickets.update_one({"code": ticket["code"]}, {"$set": {"email_status": status}})
        return status

    async def list_parties(days_back: int) -> list:
        since = (_now() - timedelta(days=days_back)).isoformat()
        parties = await sanity_query(PARTIES_QUERY, {"since": since}) or []
        demo = demo_party()
        return parties + [demo] if demo else parties

    # ---------- Public ----------
    @router.get("/parties")
    async def parties():
        return await list_parties(0)

    @router.get("/parties/{slug}")
    async def party_detail(slug: str):
        return await fetch_party(slug)

    @router.post("/parties/{slug}/tickets", dependencies=[Depends(rate_limit("tickets", 5, 600))])
    async def claim_ticket(slug: str, body: PublicTicketRequest):
        party = await fetch_party(slug)
        if not party.get("ticketsOpen") or not party_open(party):
            raise HTTPException(403, "Ingressos indisponíveis para esta festa")
        ticket = await issue(party, body, "free")
        return {**_public(ticket), "email_status": ticket["email_status"]}

    @router.get("/parties/{slug}/availability")
    async def availability(slug: str):
        party = await fetch_party(slug)
        counter = await db.party_counters.find_one({"slug": slug}, {"_id": 0, "issued": 1})
        cap = int(party.get("capacity") or 0)
        issued = int(counter["issued"]) if counter else 0
        return {
            "capacity": cap,
            "remaining": max(0, cap - issued),
            "open": bool(party.get("ticketsOpen")) and party_open(party),
        }

    @router.get("/tickets/{code}")
    async def get_ticket(code: str):
        t = await db.tickets.find_one({"code": code}, {"_id": 0})
        if not t:
            raise HTTPException(404, "Ingresso não encontrado")
        return _public(t)

    @router.get("/tickets/{code}/qr.png")
    async def ticket_qr(code: str):
        if not await db.tickets.find_one({"code": code}, {"_id": 1}):
            raise HTTPException(404, "Ingresso não encontrado")
        buf = io.BytesIO()
        qrcode.make(code, box_size=10, border=2).save(buf, format="PNG")
        return Response(buf.getvalue(), media_type="image/png",
                        headers={"Cache-Control": "public, max-age=86400"})

    # ---------- Door panel (secret code) ----------
    door = [Depends(rate_limit("door", 120, 60)), Depends(require_door)]

    @router.post("/door/login", dependencies=[Depends(rate_limit("door-login", 10, 300)), Depends(require_door)])
    async def door_login():
        return {"ok": True}

    @router.get("/door/parties", dependencies=door)
    async def door_parties():
        return await list_parties(3)

    @router.get("/door/parties/{slug}/tickets", dependencies=door)
    async def guest_list(slug: str):
        rows = await db.tickets.find({"party_slug": slug}, {"_id": 0}).sort("created_at", -1).to_list(5000)
        stats = {k: sum(1 for r in rows if r["kind"] == k) for k in ("free", "cortesia", "vip")}
        stats["checked_in"] = sum(1 for r in rows if r["status"] == "checked_in")
        stats["total"] = len(rows)
        guests = [{**_public(r), "email": r["email"], "phone": r.get("phone", ""),
                   "email_status": r.get("email_status")} for r in rows]
        return {"stats": stats, "guests": guests}

    @router.get("/door/parties/{slug}/export.csv", dependencies=door)
    async def export_guests(slug: str):
        rows = await db.tickets.find({"party_slug": slug}, {"_id": 0}).sort("created_at", 1).to_list(10000)
        buf = io.StringIO()
        w = csv.writer(buf, delimiter=";")
        w.writerow(["Nome", "E-mail", "Telefone", "Tipo", "Status", "Emitido em", "Entrada em", "Código", "E-mail enviado"])
        kinds = {"free": "Gratuito", "cortesia": "Cortesia", "vip": "VIP"}
        for r in rows:
            w.writerow([
                r["name"], r["email"], r.get("phone", ""), kinds.get(r["kind"], r["kind"]),
                "Entrou" if r["status"] == "checked_in" else "Não entrou",
                _fmt_date(r.get("created_at")), _fmt_date(r.get("checked_in_at")), r["code"],
                "Sim" if r.get("email_status") == "sent" else "Não",
            ])
        filename = f"convidados-{re.sub(r'[^a-z0-9-]', '', slug.lower()) or 'festa'}.csv"
        return Response("\ufeff" + buf.getvalue(), media_type="text/csv; charset=utf-8",
                        headers={"Content-Disposition": f'attachment; filename="{filename}"'})

    @router.post("/door/parties/{slug}/courtesies", dependencies=door)
    async def issue_courtesy(slug: str, body: CourtesyRequest):
        party = await fetch_party(slug)
        existing = await db.tickets.find_one({"party_slug": slug, "email": body.email}, {"_id": 0})
        if existing:
            # Upgrade an existing ticket; a free one gives its slot back to the public.
            if existing["kind"] == body.kind:
                raise HTTPException(409, "Este convidado já tem esse tipo de ingresso.")
            await db.tickets.update_one({"code": existing["code"]}, {"$set": {"kind": body.kind}})
            if existing["kind"] == "free":
                await db.party_counters.update_one({"slug": slug}, {"$inc": {"issued": -1}})
            ticket = {**existing, "kind": body.kind}
            ticket["email_status"] = await deliver(ticket)
            return {**_public(ticket), "email_status": ticket["email_status"]}
        ticket = await issue(party, body, body.kind)
        return {**_public(ticket), "email_status": ticket["email_status"]}

    @router.post("/door/tickets/{code}/resend", dependencies=door)
    async def resend(code: str):
        t = await db.tickets.find_one({"code": code}, {"_id": 0})
        if not t:
            raise HTTPException(404, "Ingresso não encontrado")
        return {"email_status": await deliver(t)}

    @router.post("/door/checkin", dependencies=door)
    async def checkin(body: CheckinRequest):
        code = body.code.strip()
        t = await db.tickets.find_one({"code": code}, {"_id": 0})
        if not t:
            raise HTTPException(404, "Ingresso inválido")
        if body.party_slug and t["party_slug"] != body.party_slug:
            raise HTTPException(409, f"Ingresso de outra festa: {t['party_title']}")
        now = _now().isoformat()
        updated = await db.tickets.find_one_and_update(
            {"code": code, "status": "valid"},
            {"$set": {"status": "checked_in", "checked_in_at": now}},
            projection={"_id": 0},
            return_document=True,
        )
        if not updated:
            raise HTTPException(409, f"Ingresso já utilizado às {_fmt_date(t.get('checked_in_at'))} — {t['name']}")
        return _public(updated)

    return router
