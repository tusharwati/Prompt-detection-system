from flask import Blueprint
from controllers.employee_controller import chat_with_employee, chat_vulnerable
from controllers.security_controller import chat_with_framework
employee_bp = Blueprint("employee", __name__) # ✅ ADD url_prefix

employee_bp.route("/chat", methods=["POST"])(chat_with_employee)
employee_bp.route("/chat-vulnerable", methods=["POST"])(chat_vulnerable)
employee_bp.route("/chat-framework", methods=["POST"])(chat_with_framework)