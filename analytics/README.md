## To run the analytics app locally (outside Docker)
 Ensure you have python version 3.9 installed on your machine
1. Create a virtual environment (venv) and activate it
```
cd analytics
python -m venv .venv
source .venv/bin/activate
```

2. Install the requirements `pip install -r requirements.txt`
3. Run the MongoDB service (`docker compose...`)
4. Now you can run the analytics app! `python app.py` 

## To run tests

1. Activate your python venv
2. Run pytest `pytest test`

## Authentication & authorisation

Every endpoint requires `Authorization: Bearer <token>`, where the token is the JWT returned by
the authservice's `POST /api/auth/login` (`token` field). Tokens are HS256, signed with the
`JWT_SECRET` shared by both services (min 32 bytes; the value in `.env` / `docker-compose.yml`
is for local dev only), and expire after 60 minutes.

Users can only read their own analytics:

| Endpoint | Behaviour |
|---|---|
| `GET /` | the caller's raw exercises |
| `GET /stats` | the caller's totals per exercise type |
| `GET /stats/<username>` | `403` unless `<username>` is the caller |
| `GET /stats/weekly/?user=&start=&end=` | `user` defaults to the caller; `403` for anyone else |

Missing/invalid/expired token → `401`. If `JWT_SECRET` is unset the service fails closed (`500`).
Browser requests are limited to the origins in `ALLOWED_ORIGINS` (default: `localhost` and `127.0.0.1`, ports 80 and 3000);
a request with any other `Origin` header gets `403` before it reaches the endpoint.

