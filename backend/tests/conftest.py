import pytest
from app import create_app, db as _db
from app.config import TestConfig


@pytest.fixture(scope='session')
def app():
    application = create_app(TestConfig.__dict__)
    with application.app_context():
        _db.create_all()
        yield application
        _db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture(autouse=True)
def clean_db(app):
    """Wipe all rows between tests without dropping the schema."""
    yield
    with app.app_context():
        for table in reversed(_db.metadata.sorted_tables):
            _db.session.execute(table.delete())
        _db.session.commit()


# ── helpers ──────────────────────────────────────────────────────────────────

def register(client, email='ghost@example.com', password='haunted123'):
    return client.post('/api/auth/register',
                       json={'email': email, 'password': password})


def login(client, email='ghost@example.com', password='haunted123'):
    return client.post('/api/auth/login',
                       json={'email': email, 'password': password})


def auth_headers(token):
    return {'Authorization': f'Bearer {token}'}


def make_entry(**kwargs):
    base = {
        'id': 'abc123',
        'text': 'The house was quiet tonight.',
        'mood': 'serene',
        'anchored': False,
        'created': 1_700_000_000_000,
    }
    base.update(kwargs)
    return base
