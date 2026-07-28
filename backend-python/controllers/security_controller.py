from flask import request, jsonify
from config.db import users_col
from bson import ObjectId
from security.graph_logic import run_security_pipeline

def chat_with_framework():
    data = request.json
    user_query = data.get("message", "")
    employee_id = data.get("employeeId", "")
    response_check = data.get("responseFilter", False)
    
    user = users_col.find_one({"_id": ObjectId(employee_id)})
    if not user:
        return jsonify({"reply": "User not found"}), 404

    user_role = user.get("role", "employee")
    user_name = user.get("name", "Unknown")

    # ✅ Saara kaam graph_logic karta hai
    result = run_security_pipeline(
        user_query=user_query,
        employee_id=employee_id,
        user_role=user_role,
        user_name=user_name,
        response_check=response_check
    )

    return jsonify({
        "reply": result["final_reply"],
        "mode": "framework",
        "risk_level": result["risk_level"],
        "risk_score": result["risk_score"],
        "action": result["action"],
        "breakdown": result["breakdown"]
    })

