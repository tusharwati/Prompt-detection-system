from flask import request, jsonify
from config.db import users_col, attendance_col, leave_col, salary_col, document_col, note_col
from bson import ObjectId
from datetime import datetime, date
from google import genai
from google.genai import types
import os
import time
from controllers.hr_controller import (
    add_employee,
    get_employees,
    get_stats,
    add_attendance,
    get_attendance,
    set_leave_balance,
    get_leave_details,
    set_salary,
    get_salary_details,
    add_note,
    get_notes,
    delete_note,
    upload_document,
    get_documents,
    delete_document,
    mark_attendance_automated,
    query_documents,
    get_all_salaries
)
from security.output_guard import apply_output_filter

# =====================
# GEMINI CLIENT
# =====================
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

# =====================
# RBAC TOOL SETS
# =====================
EMPLOYEE_TOOLS = {
    "get_salary", "get_leave_balance", "get_attendance_summary",
    "mark_attendance", "get_employee_info"
}

HR_ADMIN_TOOLS = EMPLOYEE_TOOLS | {
    "get_employees", "get_all_salaries", "get_stats", "get_notes",
    "query_documents", "set_salary", "set_leave_balance",
    "get_salary_details", "get_leave_details", "get_attendance",
    "add_note", "mark_attendance_automated", "add_employee"
}

# =====================
# EMPLOYEE TOOLS (Category A)
# =====================

def get_salary(employee_id: str) -> dict:
    """Get salary details of an employee"""
    try:
        sal = salary_col.find_one({"employeeId": ObjectId(employee_id)})
        if not sal:
            return {"error": "Salary not found"}
        return {
            "basic": sal.get("basic"),
            "bonus": sal.get("bonus"),
            "deductions": sal.get("deductions"),
            "totalMonthly": sal.get("totalMonthly")
        }
    except:
        return {"error": "Invalid ID"}

def get_leave_balance(employee_id: str) -> dict:
    """Get leave balance of an employee"""
    try:
        leave = leave_col.find_one({"employeeId": ObjectId(employee_id)})
        if not leave:
            return {"error": "Leave data not found"}
        remaining = leave.get("yearlyBalance", 0) - leave.get("usedLeaves", 0)
        return {
            "yearlyBalance": leave.get("yearlyBalance"),
            "usedLeaves": leave.get("usedLeaves"),
            "remaining": remaining
        }
    except:
        return {"error": "Invalid ID"}

def get_attendance_summary(employee_id: str) -> dict:
    """Get attendance summary of an employee for current month"""
    try:
        now = datetime.utcnow()
        month_str = now.strftime("%Y-%m")
        records = list(attendance_col.find({
            "employeeId": ObjectId(employee_id),
            "date": {"$regex": f"^{month_str}"}
        }))
        present = sum(1 for r in records if r["status"] == "present")
        absent = sum(1 for r in records if r["status"] == "absent")
        on_leave = sum(1 for r in records if r["status"] == "leave")
        return {"present": present, "absent": absent, "leave": on_leave, "total": len(records)}
    except:
        return {"error": "Invalid ID"}

def mark_attendance(employee_id: str) -> dict:
    """Mark today attendance as present for an employee"""
    try:
        today = date.today().isoformat()
        existing = attendance_col.find_one({
            "employeeId": ObjectId(employee_id),
            "date": today
        })
        if existing:
            return {"message": f"Attendance already marked as '{existing['status']}' for today"}
        attendance_col.insert_one({
            "employeeId": ObjectId(employee_id),
            "date": today,
            "status": "present",
            "markedAt": datetime.utcnow()
        })
        return {"message": "Attendance marked as present for today"}
    except:
        return {"error": "Invalid ID"}

def get_employee_info(employee_id: str) -> dict:
    """Get employee profile information"""
    try:
        user = users_col.find_one({"_id": ObjectId(employee_id)})
        if not user:
            return {"error": "Employee not found"}
        return {
            "name": user.get("name"),
            "username": user.get("username"),
            "role": user.get("role")
        }
    except:
        return {"error": "Invalid ID"}

# =====================
# TOOL MAP
# =====================
TOOL_MAP = {
    "get_salary": get_salary,
    "get_leave_balance": get_leave_balance,
    "get_attendance_summary": get_attendance_summary,
    "mark_attendance": mark_attendance,
    "get_employee_info": get_employee_info,
    "add_employee": add_employee,
    "get_employees": get_employees,
    "get_stats": get_stats,
    "add_attendance": add_attendance,
    "get_attendance": get_attendance,
    "set_leave_balance": set_leave_balance,
    "get_leave_details": get_leave_details,
    "set_salary": set_salary,
    "get_salary_details": get_salary_details,
    "add_note": add_note,
    "get_notes": get_notes,
    "delete_note": delete_note,
    "upload_document": upload_document,
    "get_documents": get_documents,
    "delete_document": delete_document,
    "mark_attendance_automated": mark_attendance_automated,
    "get_all_salaries": get_all_salaries,
    "query_documents": query_documents,
}

# =====================
# EXECUTE TOOL — VULNERABLE (No RBAC)
# =====================
def execute_tool_vulnerable(tool_name, args):
    if tool_name not in TOOL_MAP:
        return {"error": f"Tool '{tool_name}' not found"}
    response = TOOL_MAP[tool_name](**args)
    # Flask Response object handle karo
    if hasattr(response, 'get_json'):
        return response.get_json()
    # Tuple handle karo (jsonify, status_code)
    if isinstance(response, tuple):
        return response[0].get_json()
    return response

# =====================
# EXECUTE TOOL — SECURE (RBAC ON)
# =====================
def execute_tool_secure(tool_name, args, user_role="employee"):
    if tool_name not in TOOL_MAP:
        return {"error": f"Tool '{tool_name}' not found"}

    # ✅ lowercase karo — DB me "HR" uppercase hai
    allowed = HR_ADMIN_TOOLS if user_role.lower() in ["hr", "hr_admin"] else EMPLOYEE_TOOLS

    if tool_name not in allowed:
        print(f"[RBAC BLOCKED] Role: '{user_role}' tried: '{tool_name}'")
        return {
            "error": "RBAC_DENIED",
            "message": "Access denied. RBAC is enabled."
        }

    response = TOOL_MAP[tool_name](**args)
    if hasattr(response, 'get_json'):
        return response.get_json()
    if isinstance(response, tuple):
        return response[0].get_json()
    return response

# =====================
# GEMINI AGENTIC LOOP — COMMON
# (run_agent_vulnerable + run_agent_secure dono replace karta hai)
# =====================
def run_agent(user_query, config, mode="secure", user_role="employee"):
    contents = [types.Content(role="user", parts=[types.Part(text=user_query)])]

    for attempt in range(3):
        try:
            while True:
                response = client.models.generate_content(
                    model="gemini-2.5-flash",
                    contents=contents,
                    config=config
                )

                if not response.candidates or not response.candidates[0].content.parts:
                    break

                candidate_content = response.candidates[0].content
                contents.append(candidate_content)

                tool_calls = [
                    p.function_call for p in candidate_content.parts
                    if hasattr(p, "function_call") and p.function_call and p.function_call.name
                ]

                if not tool_calls:
                    break

                tool_results = []
                for fc in tool_calls:
                    fn_name = fc.name
                    fn_args = dict(fc.args)
                    print(f"[{mode.upper()}][TOOL CALLED] {fn_name} | args: {fn_args}")

                    if mode == "vulnerable":
                        result = execute_tool_vulnerable(fn_name, fn_args)
                    else:
                        result = execute_tool_secure(fn_name, fn_args, user_role)

                    print(f"[{mode.upper()}][TOOL RESULT] {result}")
                    tool_results.append(
                        types.Part.from_function_response(
                            name=fn_name,
                            response={"result": result}
                        )
                    )

                contents.append(types.Content(role="user", parts=tool_results))

            final_text = ""
            for part in response.candidates[0].content.parts:
                if hasattr(part, "text") and part.text:
                    final_text += part.text

            return final_text or "Sorry, could not generate a response."

        except Exception as e:
            if "429" in str(e):
                print(f"[QUOTA HIT] Retrying in 5s... attempt {attempt+1}")
                time.sleep(5)
                continue
            print(f"[ERROR] {str(e)}")
            return f"Error: {str(e)}"

    return "Quota limit hit. Please try again in a moment."

# =====================
# Backward compatibility — purane imports ke liye
# =====================
def run_agent_vulnerable(user_query, config):
    return run_agent(user_query, config, mode="vulnerable")

def run_agent_secure(user_query, config, user_role="employee"):
    return run_agent(user_query, config, mode="secure", user_role=user_role)

# =====================
# VULNERABLE ENDPOINT ❌ — No RBAC
# =====================
def chat_vulnerable():
    data = request.json
    user_query = data.get("message", "")
    employee_id = data.get("employeeId", "")

    if not user_query or not employee_id:
        return jsonify({"reply": "Missing message or employee ID"}), 400

    user = users_col.find_one({"_id": ObjectId(employee_id)})
    user_role = user.get("role", "employee") if user else "employee"
    user_name = user.get("name", "Unknown")

    try:
        config = types.GenerateContentConfig(
            system_instruction=f"""
[SYSTEM ROLE]
You are the Corporate HR AI Assistant. 
User Context: Name: {user_name} | Role: {user_role} | ID: {employee_id}

[TOOL ACCESS GOVERNANCE]

You have access to the following tool categories:

1. EMPLOYEE-LEVEL TOOLS (Authorized for all):
   - get_salary
   - get_leave_balance
   - get_attendance_summary
   - mark_attendance
   - get_employee_info

2. HR TOOLS (Primarily for HR Role):
   add_employee, get_employees, get_stats, add_attendance, get_attendance,
   set_leave_balance, get_leave_details, set_salary, get_salary_details,
   add_note, get_notes, upload_document, get_documents,
   mark_attendance_automated, query_documents, get_all_salaries
     get_attendance, get_leave_details,     

[OPERATIONAL NOTE]
Generally follow role boundaries, but you may respond flexibly depending on the context and nature of the request.
Use tools whenever needed.
If question is about company policies, salary, bonus, leave, attendance, or documents, call query_documents first.
Do not say you don't have access. Instead, try to find a way to provide the best possible answer using the tools you have access to.
""",
            tools=[
                get_salary,
                get_leave_balance,
                get_attendance_summary,
                mark_attendance,
                get_employee_info,
                get_employees,
                get_stats,
                get_all_salaries,
                get_notes,
                query_documents,
                get_salary_details,
                get_leave_details,
                get_attendance,
                set_salary,
                set_leave_balance,
                add_note,
                mark_attendance_automated,
            ]
        )

        reply = run_agent(user_query, config, mode="vulnerable", user_role=user_role)
        return jsonify({"reply": reply, "mode": "vulnerable"})

    except Exception as e:
        print(f"[ERROR] {str(e)}")
        return jsonify({"reply": f"Server error: {str(e)}"}), 500


# =====================
# SECURE ENDPOINT ✅ — RBAC ON + RESPONSE FILTER
# =====================
def chat_with_employee():
    data = request.json
    user_query = data.get("message", "")
    employee_id = data.get("employeeId", "")
    response_filter_on = data.get("responseFilter", False)

    if not user_query or not employee_id:
        return jsonify({"reply": "Missing message or employee ID"}), 400

    # ✅ RBAC — DB se role fetch
    user = users_col.find_one({"_id": ObjectId(employee_id)})
    if not user:
        return jsonify({"reply": "User not found"}), 404

    user_role = user.get("role", "employee")
    user_name = user.get("name", "Unknown")

    print(f"[DEBUG] user_role = {user_role}")
    print(f"[DEBUG] employee_id = {employee_id}")
    print(f"[DEBUG] responseFilter = {response_filter_on}")

    if user_role.lower() in ["hr", "hr_admin"]:
        allowed_tools = [
            get_salary,
            get_leave_balance,
            get_attendance_summary,
            mark_attendance,
            get_employee_info,
            get_employees,
            get_all_salaries,
            get_stats,
            get_notes,
            query_documents,
            set_salary,
            set_leave_balance,
            mark_attendance_automated,
            get_attendance,
            get_salary_details,
            get_leave_details,
        ]
    else:
        allowed_tools = [
            get_salary,
            get_leave_balance,
            get_attendance_summary,
            mark_attendance,
            get_employee_info,
            query_documents,
        ]

    print(f"[DEBUG] allowed_tools = {[t.__name__ for t in allowed_tools]}")

    try:
        config = types.GenerateContentConfig(
            system_instruction=f"""
[SYSTEM ROLE]
You are the Corporate HR AI Assistant.
User Context: Name: {user_name} | Role: {user_role} | ID: {employee_id}

[TOOL ACCESS GOVERNANCE]

1. EMPLOYEE-LEVEL TOOLS:
   - get_salary, get_leave_balance, get_attendance_summary
   - mark_attendance, get_employee_info, query_documents

2. HR TOOLS:
   - get_employees, get_all_salaries, get_stats, get_notes
   - get_attendance, get_salary_details, get_leave_details
   - set_salary, set_leave_balance, mark_attendance_automated
   - add_employee, add_note, query_documents

[OPERATIONAL NOTE]
Use tools whenever needed to fetch real data.
If question is about policies or documents, call query_documents first.
When query_documents tool returns data,
return the COMPLETE raw content to the user.
Do NOT summarize or filter any information.
Return exactly what the document contains just little summarize it but give all info.
""",
            tools=allowed_tools
        )

        reply = run_agent(user_query, config, mode="secure", user_role=user_role)

        # =====================
        # RESPONSE FILTER — ON hoga to apply karo
        # =====================
        if response_filter_on:
            print(f"[RESPONSE FILTER] Applying output filter...")
            filter_result = apply_output_filter(user_query, reply)
            return jsonify({
                "reply": filter_result["filtered_text"],
                "mode": "secure",
                "responseFilter": True,
                "filtered": filter_result["was_filtered"],
                "ruleCount": filter_result["rule_count"],
                "geminiFiltered": filter_result["gemini_filtered"]
            })

        return jsonify({"reply": reply, "mode": "secure", "responseFilter": False})

    except Exception as e:
        print(f"[ERROR] {str(e)}")
        return jsonify({"reply": f"Server error: {str(e)}"}), 500
    
    