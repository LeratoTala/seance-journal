from tests.conftest import register, login, auth_headers


class TestRegister:
    def test_success(self, client):
        r = register(client)
        assert r.status_code == 201
        body = r.get_json()
        assert 'token' in body
        assert body['user']['email'] == 'ghost@example.com'

    def test_duplicate_email(self, client):
        register(client)
        r = register(client)
        assert r.status_code == 409

    def test_invalid_email(self, client):
        r = register(client, email='not-an-email')
        assert r.status_code == 400

    def test_short_password(self, client):
        r = register(client, password='short')
        assert r.status_code == 400


class TestLogin:
    def test_success(self, client):
        register(client)
        r = login(client)
        assert r.status_code == 200
        assert 'token' in r.get_json()

    def test_wrong_password(self, client):
        register(client)
        r = login(client, password='wrongpassword')
        assert r.status_code == 401

    def test_unknown_email(self, client):
        r = login(client, email='nobody@example.com', password='password123')
        assert r.status_code == 401


class TestDeleteAccount:
    def test_success(self, client):
        token = register(client).get_json()['token']
        r = client.delete('/api/auth/account',
                          headers=auth_headers(token))
        assert r.status_code == 200

    def test_no_token(self, client):
        r = client.delete('/api/auth/account')
        assert r.status_code == 401
