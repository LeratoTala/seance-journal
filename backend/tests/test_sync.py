from tests.conftest import register, auth_headers, make_entry


def _token(client, email='ghost@example.com'):
    return register(client, email=email).get_json()['token']


class TestSync:
    def test_sync_new_entries(self, client):
        token = _token(client)
        entries = [
            make_entry(id='e1', text='First whisper'),
            make_entry(id='e2', text='Second whisper', mood='haunted'),
        ]
        r = client.post('/api/sync/', json={'entries': entries},
                        headers=auth_headers(token))
        assert r.status_code == 200
        body = r.get_json()
        assert body['saved'] == 2
        assert len(body['entries']) == 2

    def test_sync_merges_anchored(self, client):
        token = _token(client)
        headers = auth_headers(token)
        # First sync: anchored=False
        client.post('/api/sync/', json={'entries': [make_entry(anchored=False)]},
                    headers=headers)
        # Second sync: same id, anchored=True
        r = client.post('/api/sync/', json={'entries': [make_entry(anchored=True)]},
                        headers=headers)
        body = r.get_json()
        assert body['entries'][0]['anchored'] is True

    def test_sync_skips_invalid(self, client):
        token = _token(client)
        entries = [
            make_entry(id='good'),
            make_entry(id='bad', mood='not-a-mood'),
        ]
        r = client.post('/api/sync/', json={'entries': entries},
                        headers=auth_headers(token))
        body = r.get_json()
        assert body['saved'] == 1
        assert body['skipped'] == 1
        assert 'errors' in body

    def test_sync_requires_auth(self, client):
        r = client.post('/api/sync/', json={'entries': []})
        assert r.status_code == 401

    def test_sync_bad_payload(self, client):
        token = _token(client)
        r = client.post('/api/sync/', json={'entries': 'not-a-list'},
                        headers=auth_headers(token))
        assert r.status_code == 400
