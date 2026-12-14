"""Voting on a specific generated itinerary option, backed by the existing
itineraries/votes tables (see db/schema.sql) — not a bespoke table. One vote
per (itinerary_id, user_id), enforced by a unique index; casting again just
updates the existing row rather than erroring, since re-voting is the
expected way to change your mind.

Deliberately per real user_id, not per subgroup: subgroups are a
generation-time concept (a plain int scoped to one request), not an
authenticated identity — there's no way to attribute "the subgroup's vote"
to anyone without picking a specific person to click the button, so a vote
that's meant to be shared across the group has to be per-member. Whoever
wires up the UI for this should show each member's vote, not try to force a
single vote out of a subgroup.
"""
from __future__ import annotations

from dataclasses import dataclass

from db import get_connection


class VoteError(Exception):
    pass


@dataclass
class VoteRow:
    user_id: str
    vote: int
    comment: str | None


def cast_vote(itinerary_id: str, user_id: str, vote: int, comment: str | None) -> None:
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute("SELECT 1 FROM itineraries WHERE id = %s", (itinerary_id,))
        if cur.fetchone() is None:
            cur.close()
            raise VoteError(f"itinerary {itinerary_id} not found")

        cur.execute(
            """
            INSERT INTO votes (id, itinerary_id, user_id, vote, comment, created_at)
            VALUES (gen_random_uuid(), %s, %s, %s, %s, now())
            ON CONFLICT (itinerary_id, user_id)
            DO UPDATE SET vote = EXCLUDED.vote, comment = EXCLUDED.comment
            """,
            (itinerary_id, user_id, vote, comment),
        )
        cur.close()


def list_votes(itinerary_id: str) -> list[VoteRow]:
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT user_id, vote, comment FROM votes WHERE itinerary_id = %s ORDER BY created_at",
            (itinerary_id,),
        )
        rows = [VoteRow(user_id=str(u), vote=v, comment=c) for u, v, c in cur.fetchall()]
        cur.close()
        return rows
