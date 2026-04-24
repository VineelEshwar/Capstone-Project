#!/usr/bin/env python3
"""
Quick script to verify backend-frontend connection
"""
import asyncio
import sys
from database import connect_to_mongo, close_mongo_connection, get_database

async def check_connection():
    """Check if database connection is working"""
    try:
        print("  Checking MongoDB connection...")
        await connect_to_mongo()
        
        db = get_database()
        
        # Try to count documents in each collection
        from database import (
            USERS_COLLECTION, CANDIDATES_COLLECTION, 
            INTERNSHIPS_COLLECTION, APPLICATIONS_COLLECTION
        )
        
        users_count = await db[USERS_COLLECTION].count_documents({})
        candidates_count = await db[CANDIDATES_COLLECTION].count_documents({})
        internships_count = await db[INTERNSHIPS_COLLECTION].count_documents({})
        applications_count = await db[APPLICATIONS_COLLECTION].count_documents({})
        
        print("\n Database Statistics:")
        print(f"   Users: {users_count}")
        print(f"   Candidates: {candidates_count}")
        print(f"   Internships: {internships_count}")
        print(f"   Applications: {applications_count}")
        
        if internships_count == 0:
            print("\n  WARNING: No internships found in database!")
            print("   Run 'python seed_data.py' to populate the database.")
        else:
            print("\n Database is properly configured and contains data!")
        
        await close_mongo_connection()
        return True
        
    except Exception as e:
        print(f"\n Connection failed: {e}")
        print("\n Troubleshooting:")
        print("   1. Make sure MongoDB is running")
        print("   2. Check MONGODB_URL in .env file")
        print("   3. For local MongoDB: mongod should be running")
        print("   4. For MongoDB Atlas: check connection string and network access")
        return False

if __name__ == "__main__":
    success = asyncio.run(check_connection())
    sys.exit(0 if success else 1)
