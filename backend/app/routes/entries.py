from flask import Blueprint, request, jsonify, g
from app import db
from app.models.entry import Entry
from app.utils.auth import token_required

entries_bp = Blueprint('entries', __name__)


@entries_bp.get('/')
@token_required
def list_entries():
    entries = (
        Entry.query
        .filter_by(user_id=g.user.id)
        .order_by(Entry.created_at.desc())
        .all()
    )
    return jsonify([e.to_dict() for e in entries]), 200


@entries_bp.post('/')
@token_required
def create_entry():
    data = request.get_json(silent=True) or {}
    err = Entry.validate(data)
    if err:
        return jsonify({'error': err}), 400

    client_id = str(data.get('id', '')).strip()
    if not client_id:
        return jsonify({'error': 'id (client-side identifier) is required'}), 400

    # Silently succeed if this client_id already exists (idempotent POST)
    existing = Entry.query.filter_by(user_id=g.user.id, client_id=client_id).first()
    if existing:
        return jsonify(existing.to_dict()), 200

    entry = Entry(
        client_id  = client_id,
        user_id    = g.user.id,
        text       = data['text'].strip(),
        mood       = data['mood'],
        anchored   = bool(data.get('anchored', False)),
        created_at = int(data['created']),
    )
    db.session.add(entry)
    db.session.commit()
    return jsonify(entry.to_dict()), 201


@entries_bp.patch('/<string:client_id>')
@token_required
def update_entry(client_id):
    entry = Entry.query.filter_by(user_id=g.user.id, client_id=client_id).first()
    if not entry:
        return jsonify({'error': 'Entry not found'}), 404

    data = request.get_json(silent=True) or {}
    # Only anchored state can be changed after creation
    if 'anchored' in data:
        entry.anchored = bool(data['anchored'])
    db.session.commit()
    return jsonify(entry.to_dict()), 200


@entries_bp.delete('/<string:client_id>')
@token_required
def delete_entry(client_id):
    entry = Entry.query.filter_by(user_id=g.user.id, client_id=client_id).first()
    if not entry:
        return jsonify({'error': 'Entry not found'}), 404

    db.session.delete(entry)
    db.session.commit()
    return jsonify({'message': 'Entry deleted'}), 200
