from datetime import datetime, timezone
from app import db


class User(db.Model):
    __tablename__ = 'users'

    id         = db.Column(db.Integer,  primary_key=True)
    email      = db.Column(db.String(255), unique=True, nullable=False)
    password   = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    entries = db.relationship('Entry', backref='owner', lazy=True,
                              cascade='all, delete-orphan')

    def to_dict(self):
        return {'id': self.id, 'email': self.email,
                'created_at': self.created_at.isoformat()}
