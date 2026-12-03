import re
from flask import Blueprint, request, jsonify
from app import db, bcrypt
from app.models.user import User
from app.utils.auth import create_token

auth_bp = Blueprint('auth', __name__)

EMAIL_RE = re.compile(r'^[^@\s]+@[^@\s]+\.[^@\s]+$')


def _validate_credentials(email, password):
    if not email or not EMAIL_RE.match(email):
        return 'A valid email address is required'
    if not password or len(password) < 8:
        return 'Password must be at least 8 characters'
    return None


@auth_bp.post('/register')
def register():
    data = request.get_json(silent=True) or {}
    email    = str(data.get('email', '')).strip().lower()
    password = str(data.get('password', ''))

    err = _validate_credentials(email, password)
    if err:
        return jsonify({'error': err}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'An account with that email already exists'}), 409

    hashed = bcrypt.generate_password_hash(password).decode('utf-8')
    user = User(email=email, password=hashed)
    db.session.add(user)
    db.session.flush()   # assign id without full commit so the identity map is clean
    db.session.commit()
    db.session.refresh(user)

    token = create_token(user.id)
    return jsonify({'token': token, 'user': user.to_dict()}), 201


@auth_bp.post('/login')
def login():
    data = request.get_json(silent=True) or {}
    email    = str(data.get('email', '')).strip().lower()
    password = str(data.get('password', ''))

    user = User.query.filter_by(email=email).first()
    if not user or not bcrypt.check_password_hash(user.password, password):
        return jsonify({'error': 'Invalid email or password'}), 401

    token = create_token(user.id)
    return jsonify({'token': token, 'user': user.to_dict()}), 200


@auth_bp.delete('/account')
def delete_account():
    from app.utils.auth import token_required
    from flask import g

    # Inline guard to avoid circular import in the decorator chain
    token = None
    auth = request.headers.get('Authorization', '')
    if auth.startswith('Bearer '):
        token = auth[7:]
    if not token:
        return jsonify({'error': 'Missing authorization token'}), 401

    from app.utils.auth import decode_token
    payload = decode_token(token)
    if not payload:
        return jsonify({'error': 'Invalid or expired token'}), 401

    user = db.session.get(User, payload['user_id'])
    if not user:
        return jsonify({'error': 'User not found'}), 401

    db.session.delete(user)
    db.session.commit()
    return jsonify({'message': 'Account and all whispers deleted'}), 200
