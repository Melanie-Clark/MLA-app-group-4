import json
import os
from types import SimpleNamespace
import app as analytics_app

os.environ.setdefault("MONGO_URI", "mongodb://localhost:27017")
os.environ.setdefault("MONGO_DB", "analytics_test")


def test_index_returns_exercises(monkeypatch):
	exercises = [{"username": "alex", "duration": 30}]
	fake_db = SimpleNamespace(
		exercises=SimpleNamespace(find=lambda: exercises)
	)
	monkeypatch.setattr(analytics_app, "db", fake_db)

	response = analytics_app.app.test_client().get("/")

	assert response.status_code == 200
	assert json.loads(response.get_data(as_text=True)) == exercises
