"""Bearer-token authentication for the analytics API.

Tokens are issued by the authservice on login (HS256, shared secret in JWT_SECRET).
Every analytics endpoint must be wrapped in @require_auth; the verified username is
then available as flask.g.username and is the only user whose data may be returned.
"""
from functools import wraps
import logging
import os

import jwt
from flask import g, jsonify, request

ISSUER = "mla-authservice"
ALGORITHMS = ["HS256"]  # pinned: never trust the algorithm named in the token header
MIN_SECRET_BYTES = 32

logger = logging.getLogger(__name__)


def _get_secret():
    secret = os.getenv("JWT_SECRET")
    if not secret or len(secret.encode("utf-8")) < MIN_SECRET_BYTES:
        return None
    return secret


def _unauthorised(message):
    response = jsonify(error=message)
    response.status_code = 401
    response.headers["WWW-Authenticate"] = 'Bearer realm="analytics"'
    return response


def require_auth(view):
    @wraps(view)
    def wrapper(*args, **kwargs):
        secret = _get_secret()
        if secret is None:
            # Fail closed: a missing/weak secret must never mean "no auth"
            logger.error("JWT_SECRET is not configured (or shorter than %d bytes)", MIN_SECRET_BYTES)
            return jsonify(error="Authentication is not configured"), 500

        header = request.headers.get("Authorization", "")
        scheme, _, token = header.partition(" ")
        if scheme.lower() != "bearer" or not token.strip():
            return _unauthorised("Missing bearer token")

        try:
            claims = jwt.decode(
                token.strip(),
                secret,
                algorithms=ALGORITHMS,
                issuer=ISSUER,
                options={"require": ["exp", "iat", "sub", "iss"]},
            )
        except jwt.ExpiredSignatureError:
            return _unauthorised("Token has expired")
        except jwt.InvalidTokenError:
            return _unauthorised("Invalid token")

        username = claims.get("sub")
        if not isinstance(username, str) or not username:
            return _unauthorised("Invalid token")

        g.username = username
        return view(*args, **kwargs)

    return wrapper


def forbid_other_users(requested_username):
    """Return a 403 response if the caller asks for someone else's data, else None."""
    if requested_username != g.username:
        return jsonify(error="You can only access your own analytics"), 403
    return None
