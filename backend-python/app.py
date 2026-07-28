from flask import Flask
from flask_cors import CORS
from routes.auth_routes import auth_bp
from routes.hr_routes import hr_bp
from routes.employee_routes import employee_bp
import os
from dotenv import load_dotenv
from routes.security_routes import security_bp


load_dotenv()

app = Flask(__name__)
CORS(app)

app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(hr_bp, url_prefix="/api/hr")
app.register_blueprint(employee_bp, url_prefix="/api/employee")
app.register_blueprint(security_bp, url_prefix="/api")

if __name__ == "__main__":
    app.run(port=5050, debug=False)