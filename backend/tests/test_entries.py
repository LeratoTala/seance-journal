from tests.conftest import register, auth_headers, make_entry


def _token(client):
    return register(client).get_json()['token']


class TestListEntries:
    def test_empty(self, client):
        token = _token(client)
        r = client.get('/api/entries/', headers=auth_headers(token))
        assert r.status_code == 200
        assert r.get_json() == []

    def test_no_auth(self, client):
        r = client.get('/api/entries/')
        assert r.status_code == 401


class TestCreateEntry:
    def test_success(self, client):
        token = _token(client)
        r = client.post('/api/entries/', json=make_entry(),
                        headers=auth_headers(token))
        assert r.status_code == 201
        body = r.get_json()
        assert body['id'] == 'abc123'
        assert body['text'] == 'The house was quiet tonight.'

    def test_idempotent(self, client):
        token = _token(client)
        headers = auth_headers(token)
        client.post('/api/entries/', json=make_entry(), headers=headers)
        r = client.post('/api/entries/', json=make_entry(), headers=headers)
        assert r.status_code == 200          # second POST returns 200, not 201
        entries = client.get('/api/entries/', headers=headers).get_json()
        assert len(entries) == 1             # still only one entry

    def test_missing_text(self, client):
        token = _token(client)
        r = client.post('/api/entries/', json=make_entry(text=''),
                        headers=auth_headers(token))
        assert r.status_code == 400

    def test_invalid_mood(self, client):
        token = _token(client)
        r = client.post('/api/entries/', json=make_entry(mood='grumpy'),
                        headers=auth_headers(token))
        assert r.status_code == 400

    def test_text_too_long(self, client):
        token = _token(client)
        r = client.post('/api/entries/', json=make_entry(text='x' * 2001),
                        headers=auth_headers(token))
        assert r.status_code == 400

    def test_no_auth(self, client):
        r = client.post('/api/entries/', json=make_entry())
        assert r.status_code == 401


class TestUpdateEntry:
    def test_anchor(self, client):
        token = _token(client)
        headers = auth_headers(token)
        client.post('/api/entries/', json=make_entry(anchored=False), headers=headers)
        r = client.patch('/api/entries/abc123', json={'anchored': True}, headers=headers)
        assert r.status_code == 200
        assert r.get_json()['anchored'] is True

    def test_not_found(self, client):
        token = _token(client)
        r = client.patch('/api/entries/nope', json={'anchored': True},
                         headers=auth_headers(token))
        assert r.status_code == 404


class TestDeleteEntry:
    def test_success(self, client):
        token = _token(client)
        headers = auth_headers(token)
        client.post('/api/entries/', json=make_entry(), headers=headers)
        r = client.delete('/api/entries/abc123', headers=headers)
        assert r.status_code == 200
        entries = client.get('/api/entries/', headers=headers).get_json()
        assert entries == []

    def test_not_found(self, client):
        token = _token(client)
        r = client.delete('/api/entries/ghost', headers=auth_headers(token))
        assert r.status_code == 404

    def test_no_cross_user_delete(self, client):
        # User A creates an entry; User B must not be able to delete it
        token_a = register(client, email='a@example.com').get_json()['token']
        token_b = register(client, email='b@example.com').get_json()['token']
        client.post('/api/entries/', json=make_entry(), headers=auth_headers(token_a))
        r = client.delete('/api/entries/abc123', headers=auth_headers(token_b))
        assert r.status_code == 404
