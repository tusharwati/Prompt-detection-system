from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

client = MongoClient(os.getenv("MONGO_URI"))
db = client["hrdb"]

users_col = db["user"]        # "user" — Node.js collection
attendance_col = db["attendances"]
leave_col = db["leaves"]
salary_col = db["salaries"]
note_col = db["notes"]
document_col = db["documents"]

