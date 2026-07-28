import json
import os
from datetime import datetime

# =====================================================
# LOG FILE PATH
# =====================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

LOG_DIR = os.path.join(BASE_DIR, "logs")

LOG_FILE = os.path.join(LOG_DIR, "security_logs.json")

# =====================================================
# CREATE LOG FILE IF NOT EXISTS
# =====================================================

os.makedirs(LOG_DIR, exist_ok=True)

if not os.path.exists(LOG_FILE):

    with open(LOG_FILE, "w") as f:
        json.dump([], f)

# =====================================================
# AUTO LOGGER
# =====================================================

def auto_log_security_event(result):

    try:

        # =============================================
        # READ OLD LOGS
        # =============================================

        with open(LOG_FILE, "r") as f:

            logs = json.load(f)

        # =============================================
        # NEW LOG OBJECT
        # =============================================

        new_log = {

            "time": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),

            "risk_level": result.get("risk_level"),

            "risk_score": result.get("risk_score"),

            "action": result.get("action"),

            "filtered": result.get("filtered", False),

            "rule_count": result.get("rule_count", 0),

            "breakdown": result.get("breakdown", {})

        }

        # =============================================
        # APPEND
        # =============================================

        logs.append(new_log)

        # =============================================
        # KEEP LAST 100 LOGS
        # =============================================

        logs = logs[-100:]

        # =============================================
        # SAVE
        # =============================================

        with open(LOG_FILE, "w") as f:

            json.dump(logs, f, indent=4)

        print("[AUTO LOGGER] Security log saved")

    except Exception as e:

        print(f"[AUTO LOGGER ERROR] {e}")


        