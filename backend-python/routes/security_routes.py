from flask import Blueprint, jsonify
import json

security_bp = Blueprint("security", __name__)

@security_bp.route("/security-logs", methods=["GET"])
def get_security_logs():

    with open("security/logs/security_logs.json", "r") as f:
        logs = json.load(f)

    return jsonify(logs)

