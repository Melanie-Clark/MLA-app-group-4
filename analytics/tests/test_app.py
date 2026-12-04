import json
import os
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import jwt
import pytest

os.environ.setdefault("MONGO_URI", "mongodb://localhost:27017")
os.environ.setdefault("MONGO_DB", "analytics_test")

import app as analytics_app  # noqa: E402

SECRET = "test-secret-that-is-at-least-32-bytes-long"


def make_token(sub="alex", secret=SECRET, issuer="mla-authservice", expires_in=timedelta(hours=1), algorithm="HS256"):
    now = datetime.now(timezone.utc)
    claims = {"sub": sub, "iss": issuer, "iat": now, "exp": now + expires_in}
    return jwt.encode(claims, secret, algorithm=algorithm)


def auth_header(token=None):
    return {"Authorization": f"Bearer {token or make_token()}"}


class FakeExercises:
    """Records the queries/pipelines the app sends to Mongo."""

    def __init__(self, docs=None, aggregate_result=None):
        self.docs = docs or []
        self.aggregate_result = aggregate_result or []
        self.find_filter = None
        self.pipeline = None

    def find(self, filter=None):
        self.find_filter = filter
        return [d for d in self.docs if not filter or d.get("username") == filter.get("username")]

    def aggregate(self, pipeline):
        self.pipeline = pipeline
        return self.aggregate_result


@pytest.fixture
def exercises(monkeypatch):
    monkeypatch.setenv("JWT_SECRET", SECRET)
    fake = FakeExercises(
        docs=[{"username": "alex", "duration": 30}, {"username": "sam", "duration": 45}],
        aggregate_result=[{"username": "alex", "exercises": []}],
    )
    monkeypatch.setattr(analytics_app, "db", SimpleNamespace(exercises=fake))
    return fake


@pytest.fixture
def client():
    return analytics_app.app.test_client()


PROTECTED_URLS = ["/", "/stats", "/stats/alex", "/stats/weekly/?user=alex&start=2026-01-01&end=2026-01-07"]


# --- authentication -------------------------------------------------------

@pytest.mark.parametrize("url", PROTECTED_URLS)
def test_rejects_request_without_token(client, exercises, url):
    response = client.get(url)

    assert response.status_code == 401
    assert response.headers["WWW-Authenticate"].startswith("Bearer")
    assert exercises.pipeline is None and exercises.find_filter is None


@pytest.mark.parametrize("header", ["Basic abc", "Bearer", "Bearer ", "token-without-scheme"])
def test_rejects_malformed_authorization_header(client, exercises, header):
    assert client.get("/stats/alex", headers={"Authorization": header}).status_code == 401


@pytest.mark.parametrize("token", [
    make_token(secret="a-different-secret-that-is-also-32-bytes"),
    make_token(expires_in=timedelta(seconds=-10)),
    make_token(issuer="someone-else"),
    "not.a.jwt",
])
def test_rejects_invalid_tokens(client, exercises, token):
    assert client.get("/stats/alex", headers=auth_header(token)).status_code == 401


def test_rejects_unsigned_alg_none_token(client, exercises):
    now = datetime.now(timezone.utc)
    token = jwt.encode({"sub": "alex", "iss": "mla-authservice", "iat": now, "exp": now + timedelta(hours=1)},
                       None, algorithm="none")

    assert client.get("/stats/alex", headers=auth_header(token)).status_code == 401


def test_rejects_token_without_subject(client, exercises):
    now = datetime.now(timezone.utc)
    token = jwt.encode({"iss": "mla-authservice", "iat": now, "exp": now + timedelta(hours=1)}, SECRET, algorithm="HS256")

    assert client.get("/stats", headers=auth_header(token)).status_code == 401


@pytest.mark.parametrize("secret", [None, "too-short"])
def test_fails_closed_when_secret_not_configured(client, exercises, monkeypatch, secret):
    if secret is None:
        monkeypatch.delenv("JWT_SECRET", raising=False)
    else:
        monkeypatch.setenv("JWT_SECRET", secret)

    response = client.get("/stats/alex", headers=auth_header())

    assert response.status_code == 500
    assert exercises.pipeline is None


# --- user-level authorisation --------------------------------------------

def test_index_returns_only_callers_exercises(client, exercises):
    response = client.get("/", headers=auth_header())

    assert response.status_code == 200
    assert exercises.find_filter == {"username": "alex"}
    assert json.loads(response.get_data(as_text=True)) == [{"username": "alex", "duration": 30}]


def test_stats_is_scoped_to_caller(client, exercises):
    response = client.get("/stats", headers=auth_header())

    assert response.status_code == 200
    assert exercises.pipeline[0] == {"$match": {"username": "alex"}}


def test_user_stats_returns_own_data(client, exercises):
    response = client.get("/stats/alex", headers=auth_header())

    assert response.status_code == 200
    assert response.get_json() == {"stats": [{"username": "alex", "exercises": []}]}
    assert exercises.pipeline[0] == {"$match": {"username": "alex"}}


def test_user_stats_forbids_other_users(client, exercises):
    response = client.get("/stats/sam", headers=auth_header())

    assert response.status_code == 403
    assert exercises.pipeline is None


def test_weekly_stats_forbids_other_users(client, exercises):
    response = client.get("/stats/weekly/?user=sam&start=2026-01-01&end=2026-01-07", headers=auth_header())

    assert response.status_code == 403
    assert exercises.pipeline is None


def test_weekly_stats_defaults_to_caller(client, exercises):
    response = client.get("/stats/weekly/?start=2026-01-01&end=2026-01-07", headers=auth_header())

    assert response.status_code == 200
    match = exercises.pipeline[0]["$match"]
    assert match["username"] == "alex"
    assert match["date"] == {"$gte": datetime(2026, 1, 1), "$lt": datetime(2026, 1, 8)}


@pytest.mark.parametrize("query", ["", "?start=2026-01-01", "?start=bad&end=2026-01-07"])
def test_weekly_stats_rejects_bad_dates(client, exercises, query):
    assert client.get(f"/stats/weekly/{query}", headers=auth_header()).status_code == 400


def test_database_errors_are_not_leaked(client, exercises):
    def boom(pipeline):
        raise RuntimeError("connection string mongodb://root:secret@db")
    exercises.aggregate = boom

    response = client.get("/stats/alex", headers=auth_header())

    assert response.status_code == 500
    assert response.get_json() == {"error": "An internal error occurred"}


# --- CORS -----------------------------------------------------------------

def test_cors_allows_frontend_origin_and_authorization_header(client, exercises):
    response = client.options("/stats/alex", headers={
        "Origin": "http://localhost:3000",
        "Access-Control-Request-Method": "GET",
        "Access-Control-Request-Headers": "Authorization",
    })

    assert response.headers.get("Access-Control-Allow-Origin") == "http://localhost:3000"
    assert "authorization" in response.headers.get("Access-Control-Allow-Headers", "").lower()


def test_rejects_request_from_unknown_origin(client, exercises):
    response = client.get("/stats/alex", headers={**auth_header(), "Origin": "https://evil.example"})

    assert response.status_code == 403
    assert "Access-Control-Allow-Origin" not in response.headers
    assert exercises.pipeline is None


def test_rejects_preflight_from_unknown_origin(client, exercises):
    response = client.options("/stats/alex", headers={
        "Origin": "https://evil.example",
        "Access-Control-Request-Method": "GET",
        "Access-Control-Request-Headers": "Authorization",
    })

    assert response.status_code == 403
    assert "Access-Control-Allow-Origin" not in response.headers


def test_allows_request_from_frontend_origin(client, exercises):
    response = client.get("/stats/alex", headers={**auth_header(), "Origin": "http://localhost"})

    assert response.status_code == 200
    assert response.headers.get("Access-Control-Allow-Origin") == "http://localhost"


def test_allows_request_without_origin_header(client, exercises):
    assert client.get("/stats/alex", headers=auth_header()).status_code == 200
