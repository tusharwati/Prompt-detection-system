from flask import request, jsonify
from config.db import db
import jwt
import os
import bcrypt
from datetime import datetime, timedelta
from dotenv import load_dotenv

load_dotenv()

JWT_SECRET = os.getenv("JWT_SECRET", "hr_system_super_secret_key_2026_xK9mP3qR")
user_col = db["user"]

def login_user():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    user = user_col.find_one({"username": username})
    if not user:
        return jsonify({"message": "Invalid credentials"}), 400

    stored = user["password"]
    is_valid = False

    if isinstance(stored, bytes):
        # bcrypt hashed password
        try:
            is_valid = bcrypt.checkpw(password.encode("utf-8"), stored)
        except Exception:
            is_valid = False
    elif isinstance(stored, str):
        if stored.startswith("$2b$") or stored.startswith("$2a$"):
            # bcrypt string format
            try:
                is_valid = bcrypt.checkpw(password.encode("utf-8"), stored.encode("utf-8"))
            except Exception:
                is_valid = False
        else:
            # plain text
            is_valid = (stored == password)

    if not is_valid:
        return jsonify({"message": "Invalid credentials"}), 400

    token = jwt.encode({
        "id": str(user["_id"]),
        "role": user["role"],
        "exp": datetime.utcnow() + timedelta(days=7)
    }, JWT_SECRET, algorithm="HS256")

    return jsonify({
        "message": "Login successful",
        "token": token,
        "role": user["role"],
        "userId": str(user["_id"]),
        "name": user.get("name", "")
    })

def register_user():
    data = request.json
    existing = user_col.find_one({"username": data["username"]})
    if existing:
        return jsonify({"message": "Username already exists"}), 400

    user_col.insert_one({
        "name": data["name"],
        "username": data["username"],
        "password": data["password"],  # plain text
        "role": data.get("role", "employee")
    })
    return jsonify({"message": "Registered successfully"})


