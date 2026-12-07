from dotenv import load_dotenv
from flask import Flask, jsonify, request, g
from pymongo import MongoClient
from flask_cors import CORS
from bson import json_util
import logging
import os
from datetime import datetime, timedelta

from auth import require_auth, forbid_other_users

load_dotenv()

app = Flask(__name__)

# Only our own frontends may call the API from a browser (Docker: port 80, npm start: port 3000)
allowed_origins = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost,http://localhost:3000,http://127.0.0.1,http://127.0.0.1:3000").split(",")
    if origin.strip()
]
CORS(app,
     resources={r"/*": {"origins": allowed_origins}},
     methods=["GET", "OPTIONS"],
     allow_headers=["Authorization", "Content-Type"])


@app.before_request
def reject_disallowed_origins():
    # CORS only stops a browser from *reading* the response; refuse cross-site requests outright
    # so a page on another site can't trigger them at all. Requests without an Origin header
    # (curl, server-to-server, same-origin GETs) are unaffected and still need a valid token.
    origin = request.headers.get("Origin")
    if origin is not None and origin not in allowed_origins:
        return jsonify(error="Origin not allowed"), 403

mongo_uri = os.getenv('MONGO_URI')
mongo_db = os.getenv('MONGO_DB')

client = MongoClient(mongo_uri)
db = client[mongo_db]


def user_totals_pipeline(username):
    return [
        {
            "$match": {"username": username}
        },
        {
            "$group": {
                "_id": {
                    "username": "$username",
                    "exerciseType": "$exerciseType"
                },
                "totalDuration": {"$sum": "$duration"}
            }
        },
        {
            "$group": {
                "_id": "$_id.username",
                "exercises": {
                    "$push": {
                        "exerciseType": "$_id.exerciseType",
                        "totalDuration": "$totalDuration"
                    }
                }
            }
        },
        {
            "$project": {
                "username": "$_id",
                "exercises": 1,
                "_id": 0
            }
        }
    ]


def run_aggregation(pipeline):
    try:
        return jsonify(stats=list(db.exercises.aggregate(pipeline)))
    except Exception:
        app.logger.exception("An error occurred while querying MongoDB")
        return jsonify(error="An internal error occurred"), 500


@app.route('/')
@require_auth
def index():
    exercises_list = list(db.exercises.find({"username": g.username}))
    return app.response_class(json_util.dumps(exercises_list), mimetype="application/json")


@app.route('/stats')
@require_auth
def stats():
    # Previously returned every user's totals; now scoped to the authenticated user
    return run_aggregation(user_totals_pipeline(g.username))


@app.route('/stats/<username>', methods=['GET'])
@require_auth
def user_stats(username):
    forbidden = forbid_other_users(username)
    if forbidden:
        return forbidden
    return run_aggregation(user_totals_pipeline(username))


@app.route('/stats/weekly/', methods=['GET'])
@require_auth
def weekly_user_stats():
    username = request.args.get('user', g.username)
    forbidden = forbid_other_users(username)
    if forbidden:
        return forbidden

    start_date_str = request.args.get('start')
    end_date_str = request.args.get('end')

    date_format = "%Y-%m-%d"
    try:
        start_date = datetime.strptime(start_date_str, date_format)
        end_date = datetime.strptime(end_date_str, date_format) + timedelta(days=1)  # Include the whole end day
    except (TypeError, ValueError):
        return jsonify(error="Invalid date format"), 400

    logging.info(f"Fetching weekly stats for user: {username} from {start_date} to {end_date}")

    pipeline = [
        {
            "$match": {
                "username": username,
                "date": {
                    "$gte": start_date,
                    "$lt": end_date
                }
            }
        },
        {
            "$group": {
                "_id": {
                    "exerciseType": "$exerciseType"
                },
                "totalDuration": {"$sum": "$duration"}
            }
        },
        {
            "$project": {
                "exerciseType": "$_id.exerciseType",
                "totalDuration": 1,
                "_id": 0
            }
        }
    ]

    return run_aggregation(pipeline)


if __name__ == "__main__":
    app.run(debug=os.getenv("FLASK_DEBUG") == "1", host='0.0.0.0', port=5050)
