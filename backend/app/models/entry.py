from datetime import datetime, timezone
from app import db

VALID_MOODS = {
    'serene', 'joyful', 'grateful', 'hopeful',
    'restless', 'anxious', 'sorrowful', 'haunted'
}


class Entry(db.Model):
    __tablename__ = 'entries'

    id         = db.Column(db.Integer, primary_key=True)
    # client_id mirrors the browser-generated id so an import can avoid duplicates
    client_id  = db.Column(db.String(64), nullable=False)
    user_id    = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    text       = db.Column(db.Text,     nullable=False)
    mood       = db.Column(db.String(32), nullable=False)
    anchored   = db.Column(db.Boolean,  default=False, nullable=False)
    created_at = db.Column(db.BigInteger, nullable=False)   # Unix ms, same as the frontend
    synced_at  = db.Column(db.DateTime,
                           default=lambda: datetime.now(timezone.utc),
                           onupdate=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        db.UniqueConstraint('user_id', 'client_id', name='uq_user_client'),
    )

    def to_dict(self):
        return {
            'id':         self.client_id,   # surface the client-side id
            'text':       self.text,
            'mood':       self.mood,
            'anchored':   self.anchored,
            'created':    self.created_at,  # Unix ms
        }

    @staticmethod
    def validate(data: dict) -> str | None:
        """Return an error string, or None when data is valid."""
        if not isinstance(data.get('text'), str) or not data['text'].strip():
            return 'text is required'
        if len(data['text']) > 2000:
            return 'text must be 2000 characters or fewer'
        if data.get('mood') not in VALID_MOODS:
            return f"mood must be one of {', '.join(sorted(VALID_MOODS))}"
        created = data.get('created')
        if not isinstance(created, (int, float)) or not (0 < created < 9_999_999_999_999):
            return 'created must be a Unix timestamp in milliseconds'
        return None
