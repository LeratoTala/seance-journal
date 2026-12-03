"""
Bulk sync endpoint.

POST /api/sync
  Body:  { "entries": [ ...frontend entry objects... ] }
  Reply: { "saved": <count>, "skipped": <count>, "entries": [ ...all server entries... ] }

The client sends its full local store; the server deduplicates by client_id,
merges the anchored flag for entries it already knows about, and returns
the full server-side list so the client can update localStorage.
"""
from flask import Blueprint, request, jsonify, g
from app import db
from app.models.entry import Entry
from app.utils.auth import token_required

sync_bp = Blueprint('sync', __name__)


@sync_bp.post('/')
@token_required
def sync():
    data = request.get_json(silent=True) or {}
    incoming = data.get('entries', [])

    if not isinstance(incoming, list):
        return jsonify({'error': 'entries must be a list'}), 400

    saved = 0
    skipped = 0
    errors = []

    for raw in incoming:
        if not isinstance(raw, dict):
            skipped += 1
            continue

        err = Entry.validate(raw)
        if err:
            skipped += 1
            errors.append({'id': raw.get('id'), 'error': err})
            continue

        client_id = str(raw.get('id', '')).strip()
        if not client_id:
            skipped += 1
            continue

        existing = Entry.query.filter_by(user_id=g.user.id, client_id=client_id).first()
        if existing:
            # Merge: the client wins on anchored state
            existing.anchored = bool(raw.get('anchored', existing.anchored))
            skipped += 1
        else:
            entry = Entry(
                client_id  = client_id,
                user_id    = g.user.id,
                text       = raw['text'].strip(),
                mood       = raw['mood'],
                anchored   = bool(raw.get('anchored', False)),
                created_at = int(raw['created']),
            )
            db.session.add(entry)
            saved += 1

    db.session.commit()

    all_entries = (
        Entry.query
        .filter_by(user_id=g.user.id)
        .order_by(Entry.created_at.desc())
        .all()
    )

    response = {
        'saved':   saved,
        'skipped': skipped,
        'entries': [e.to_dict() for e in all_entries],
    }
    if errors:
        response['errors'] = errors

    return jsonify(response), 200
