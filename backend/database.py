"""
Database configuration and connection management for MongoDB
"""
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.server_api import ServerApi
import os

# MongoDB connection settings
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = "pm_internship_db2"

# Global database client
client = None
database = None


async def connect_to_mongo():
    """Connect to MongoDB"""
    global client, database
    try:
        client = AsyncIOMotorClient(MONGODB_URL, server_api=ServerApi('1'))
        database = client[DATABASE_NAME]
        # Test connection
        await client.admin.command('ping')
        print(f" Connected to MongoDB: {DATABASE_NAME}")
    except Exception as e:
        print(f" Error connecting to MongoDB: {e}")
        raise


async def close_mongo_connection():
    """Close MongoDB connection"""
    global client
    if client:
        client.close()
        print(" MongoDB connection closed")


def get_database():
    """Get database instance"""
    return database


# Collection names
USERS_COLLECTION = "users"
CANDIDATES_COLLECTION = "candidates"
INTERNSHIPS_COLLECTION = "internships"
APPLICATIONS_COLLECTION = "applications"
SKILLS_DATABASE_COLLECTION = "skills_database"
