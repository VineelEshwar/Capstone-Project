"""
Seed data for internships across all 14 sectors
"""
from database import get_database, INTERNSHIPS_COLLECTION
import asyncio


INTERNSHIP_DATA = [
    # Computer Science/IT (8 internships)
    {
        "title": "Software Development Intern",
        "company": "Tech Solutions Pvt Ltd",
        "description": "Work on full-stack web development projects using modern technologies",
        "required_skills": ["python", "javascript", "react", "sql", "git"],
        "sector": "Computer Science/IT",
        "location": "Bangalore",
        "is_remote": False,
        "duration_months": 6,
        "stipend": 15000,
        "is_active": True
    },
    {
        "title": "Data Science Intern",
        "company": "Analytics India",
        "description": "Analyze large datasets and build machine learning models",
        "required_skills": ["python", "machine learning", "data analysis", "sql", "statistics"],
        "sector": "Computer Science/IT",
        "location": "Hyderabad",
        "is_remote": True,
        "duration_months": 3,
        "stipend": 20000,
        "is_active": True
    },
    {
        "title": "Mobile App Development Intern",
        "company": "AppTech Solutions",
        "description": "Develop Android and iOS applications",
        "required_skills": ["android", "java", "kotlin", "react", "git"],
        "sector": "Computer Science/IT",
        "location": "Pune",
        "is_remote": False,
        "duration_months": 4,
        "stipend": 12000,
        "is_active": True
    },
    {
        "title": "DevOps Intern",
        "company": "CloudOps Technologies",
        "description": "Learn CI/CD pipelines and cloud infrastructure management",
        "required_skills": ["docker", "kubernetes", "aws", "linux", "git", "devops"],
        "sector": "Computer Science/IT",
        "location": "Mumbai",
        "is_remote": True,
        "duration_months": 6,
        "stipend": 18000,
        "is_active": True
    },
    {
        "title": "Cybersecurity Intern",
        "company": "SecureNet India",
        "description": "Assist in security audits and vulnerability assessments",
        "required_skills": ["cybersecurity", "networking", "linux", "python"],
        "sector": "Computer Science/IT",
        "location": "Delhi",
        "is_remote": False,
        "duration_months": 5,
        "stipend": 16000,
        "is_active": True
    },
    {
        "title": "Full Stack Developer Intern",
        "company": "WebCraft Studios",
        "description": "Build end-to-end web applications",
        "required_skills": ["javascript", "node.js", "react", "mongodb", "api development"],
        "sector": "Computer Science/IT",
        "location": "Chennai",
        "is_remote": True,
        "duration_months": 6,
        "stipend": 14000,
        "is_active": True
    },
    {
        "title": "AI/ML Research Intern",
        "company": "AI Labs India",
        "description": "Research and implement deep learning algorithms",
        "required_skills": ["python", "machine learning", "artificial intelligence", "data structures"],
        "sector": "Computer Science/IT",
        "location": "Bangalore",
        "is_remote": False,
        "duration_months": 4,
        "stipend": 22000,
        "is_active": True
    },
    {
        "title": "Backend Developer Intern",
        "company": "API Masters",
        "description": "Design and develop RESTful APIs",
        "required_skills": ["python", "node.js", "sql", "api development", "git"],
        "sector": "Computer Science/IT",
        "location": "Noida",
        "is_remote": True,
        "duration_months": 5,
        "stipend": 13000,
        "is_active": True
    },
    
    # Electronics/Electrical Engineering (5 internships)
    {
        "title": "Embedded Systems Intern",
        "company": "ElectroTech Industries",
        "description": "Work on IoT devices and embedded system projects",
        "required_skills": ["embedded systems", "arduino", "c++", "circuit design"],
        "sector": "Electronics/Electrical Engineering",
        "location": "Pune",
        "is_remote": False,
        "duration_months": 6,
        "stipend": 12000,
        "is_active": True
    },
    {
        "title": "PCB Design Intern",
        "company": "CircuitCraft Solutions",
        "description": "Design and test printed circuit boards",
        "required_skills": ["pcb design", "circuit design", "autocad electrical"],
        "sector": "Electronics/Electrical Engineering",
        "location": "Bangalore",
        "is_remote": False,
        "duration_months": 4,
        "stipend": 11000,
        "is_active": True
    },
    {
        "title": "Robotics Intern",
        "company": "RoboIndia Labs",
        "description": "Build and program autonomous robots",
        "required_skills": ["robotics", "arduino", "raspberry pi", "python", "control systems"],
        "sector": "Electronics/Electrical Engineering",
        "location": "Hyderabad",
        "is_remote": False,
        "duration_months": 5,
        "stipend": 14000,
        "is_active": True
    },
    {
        "title": "VLSI Design Intern",
        "company": "ChipDesign Technologies",
        "description": "Assist in VLSI chip design and verification",
        "required_skills": ["vlsi", "signal processing", "matlab"],
        "sector": "Electronics/Electrical Engineering",
        "location": "Chennai",
        "is_remote": False,
        "duration_months": 6,
        "stipend": 15000,
        "is_active": True
    },
    {
        "title": "IoT Development Intern",
        "company": "SmartHome Solutions",
        "description": "Develop IoT solutions for smart homes",
        "required_skills": ["iot", "embedded systems", "arduino", "python"],
        "sector": "Electronics/Electrical Engineering",
        "location": "Mumbai",
        "is_remote": True,
        "duration_months": 4,
        "stipend": 13000,
        "is_active": True
    },
    
    # Mechanical Engineering (4 internships)
    {
        "title": "CAD Design Intern",
        "company": "MechDesign Studios",
        "description": "Create 3D models and technical drawings",
        "required_skills": ["solidworks", "autocad", "product design"],
        "sector": "Mechanical Engineering",
        "location": "Pune",
        "is_remote": False,
        "duration_months": 5,
        "stipend": 10000,
        "is_active": True
    },
    {
        "title": "Manufacturing Process Intern",
        "company": "AutoParts Manufacturing",
        "description": "Learn manufacturing processes and quality control",
        "required_skills": ["manufacturing", "quality control", "lean manufacturing"],
        "sector": "Mechanical Engineering",
        "location": "Chennai",
        "is_remote": False,
        "duration_months": 6,
        "stipend": 11000,
        "is_active": True
    },
    {
        "title": "Product Development Intern",
        "company": "Innovation Labs",
        "description": "Assist in new product design and prototyping",
        "required_skills": ["product design", "solidworks", "3d printing", "catia"],
        "sector": "Mechanical Engineering",
        "location": "Bangalore",
        "is_remote": False,
        "duration_months": 4,
        "stipend": 12000,
        "is_active": True
    },
    {
        "title": "Thermal Analysis Intern",
        "company": "Energy Systems Ltd",
        "description": "Perform thermal and fluid analysis using simulation tools",
        "required_skills": ["ansys", "thermodynamics", "fluid mechanics", "fea"],
        "sector": "Mechanical Engineering",
        "location": "Mumbai",
        "is_remote": False,
        "duration_months": 5,
        "stipend": 13000,
        "is_active": True
    },
    
    # Civil Engineering (4 internships)
    {
        "title": "Structural Design Intern",
        "company": "BuildRight Consultants",
        "description": "Assist in structural analysis and design",
        "required_skills": ["structural analysis", "autocad", "revit"],
        "sector": "Civil Engineering",
        "location": "Delhi",
        "is_remote": False,
        "duration_months": 6,
        "stipend": 10000,
        "is_active": True
    },
    {
        "title": "Construction Management Intern",
        "company": "MegaProjects India",
        "description": "Learn project planning and site management",
        "required_skills": ["construction management", "project planning", "estimation"],
        "sector": "Civil Engineering",
        "location": "Mumbai",
        "is_remote": False,
        "duration_months": 5,
        "stipend": 11000,
        "is_active": True
    },
    {
        "title": "Surveying Intern",
        "company": "GeoSurvey Solutions",
        "description": "Conduct land surveys and prepare reports",
        "required_skills": ["surveying", "autocad", "geotechnical"],
        "sector": "Civil Engineering",
        "location": "Bangalore",
        "is_remote": False,
        "duration_months": 4,
        "stipend": 9000,
        "is_active": True
    },
    {
        "title": "Urban Planning Intern",
        "company": "SmartCity Planners",
        "description": "Assist in urban development projects",
        "required_skills": ["project planning", "sketchup", "transportation", "building codes"],
        "sector": "Civil Engineering",
        "location": "Pune",
        "is_remote": False,
        "duration_months": 5,
        "stipend": 10000,
        "is_active": True
    },
    
    # Business/Management (5 internships)
    {
        "title": "Business Analyst Intern",
        "company": "Consulting Partners LLP",
        "description": "Analyze business processes and provide insights",
        "required_skills": ["business analysis", "data analysis", "excel", "powerpoint"],
        "sector": "Business/Management",
        "location": "Mumbai",
        "is_remote": True,
        "duration_months": 4,
        "stipend": 12000,
        "is_active": True
    },
    {
        "title": "Project Management Intern",
        "company": "PMO Solutions",
        "description": "Support project managers in planning and execution",
        "required_skills": ["project management", "agile", "excel", "communication"],
        "sector": "Business/Management",
        "location": "Bangalore",
        "is_remote": False,
        "duration_months": 6,
        "stipend": 13000,
        "is_active": True
    },
    {
        "title": "Strategy Intern",
        "company": "Growth Advisors",
        "description": "Assist in strategic planning and market research",
        "required_skills": ["strategic planning", "market research", "data analysis", "powerpoint"],
        "sector": "Business/Management",
        "location": "Delhi",
        "is_remote": True,
        "duration_months": 3,
        "stipend": 15000,
        "is_active": True
    },
    {
        "title": "Operations Intern",
        "company": "OptiOps India",
        "description": "Learn operations management and process improvement",
        "required_skills": ["operations management", "data analysis", "excel", "lean operations"],
        "sector": "Business/Management",
        "location": "Hyderabad",
        "is_remote": False,
        "duration_months": 5,
        "stipend": 11000,
        "is_active": True
    },
    {
        "title": "Management Trainee",
        "company": "Corporate Solutions Ltd",
        "description": "Rotational program across different business functions",
        "required_skills": ["leadership", "team management", "business analysis", "communication"],
        "sector": "Business/Management",
        "location": "Chennai",
        "is_remote": False,
        "duration_months": 6,
        "stipend": 14000,
        "is_active": True
    },
    
    # Commerce/Finance/Accounting (4 internships)
    {
        "title": "Accounting Intern",
        "company": "FinServe Consultants",
        "description": "Assist in bookkeeping and financial reporting",
        "required_skills": ["accounting", "tally", "excel"],
        "sector": "Commerce/Finance/Accounting",
        "location": "Mumbai",
        "is_remote": False,
        "duration_months": 4,
        "stipend": 10000,
        "is_active": True
    },
    {
        "title": "Financial Analyst Intern",
        "company": "Investment Partners",
        "description": "Analyze financial statements and market trends",
        "required_skills": ["financial analysis", "excel", "financial modeling"],
        "sector": "Commerce/Finance/Accounting",
        "location": "Bangalore",
        "is_remote": True,
        "duration_months": 5,
        "stipend": 14000,
        "is_active": True
    },
    {
        "title": "Tax Consultant Intern",
        "company": "TaxCare Services",
        "description": "Learn taxation and GST compliance",
        "required_skills": ["taxation", "accounting", "tally"],
        "sector": "Commerce/Finance/Accounting",
        "location": "Delhi",
        "is_remote": False,
        "duration_months": 6,
        "stipend": 11000,
        "is_active": True
    },
    {
        "title": "Audit Intern",
        "company": "Audit Associates",
        "description": "Assist in financial audits and compliance",
        "required_skills": ["auditing", "accounting", "excel", "financial analysis"],
        "sector": "Commerce/Finance/Accounting",
        "location": "Pune",
        "is_remote": False,
        "duration_months": 5,
        "stipend": 12000,
        "is_active": True
    },
    
    # Arts/Humanities/Literature (3 internships)
    {
        "title": "Content Writer Intern",
        "company": "WordCraft Media",
        "description": "Write articles, blogs, and creative content",
        "required_skills": ["content writing", "creative writing", "editing"],
        "sector": "Arts/Humanities/Literature",
        "location": "Mumbai",
        "is_remote": True,
        "duration_months": 3,
        "stipend": 8000,
        "is_active": True
    },
    {
        "title": "Research Intern",
        "company": "Academic Publishers",
        "description": "Conduct research and assist in publication",
        "required_skills": ["research", "critical thinking", "technical writing"],
        "sector": "Arts/Humanities/Literature",
        "location": "Delhi",
        "is_remote": True,
        "duration_months": 4,
        "stipend": 9000,
        "is_active": True
    },
    {
        "title": "Editorial Intern",
        "company": "Publishing House India",
        "description": "Edit manuscripts and manage content",
        "required_skills": ["editing", "content writing", "literature", "communication"],
        "sector": "Arts/Humanities/Literature",
        "location": "Bangalore",
        "is_remote": False,
        "duration_months": 5,
        "stipend": 10000,
        "is_active": True
    },
    
    # Design/Fine Arts/Creative (4 internships)
    {
        "title": "Graphic Design Intern",
        "company": "DesignHub Studios",
        "description": "Create visual designs for digital and print media",
        "required_skills": ["photoshop", "illustrator", "graphic design"],
        "sector": "Design/Fine Arts/Creative",
        "location": "Mumbai",
        "is_remote": True,
        "duration_months": 4,
        "stipend": 10000,
        "is_active": True
    },
    {
        "title": "UI/UX Design Intern",
        "company": "UserFirst Design",
        "description": "Design user interfaces and improve user experience",
        "required_skills": ["ui/ux", "figma", "sketch", "graphic design"],
        "sector": "Design/Fine Arts/Creative",
        "location": "Bangalore",
        "is_remote": True,
        "duration_months": 5,
        "stipend": 12000,
        "is_active": True
    },
    {
        "title": "Video Editor Intern",
        "company": "VideoWorks Production",
        "description": "Edit videos and create motion graphics",
        "required_skills": ["premiere pro", "after effects", "video production"],
        "sector": "Design/Fine Arts/Creative",
        "location": "Delhi",
        "is_remote": False,
        "duration_months": 3,
        "stipend": 11000,
        "is_active": True
    },
    {
        "title": "3D Animation Intern",
        "company": "AnimateIndia Studios",
        "description": "Create 3D models and animations",
        "required_skills": ["blender", "animation", "3d modeling"],
        "sector": "Design/Fine Arts/Creative",
        "location": "Hyderabad",
        "is_remote": False,
        "duration_months": 6,
        "stipend": 13000,
        "is_active": True
    },
    
    # Media/Communication/Journalism (3 internships)
    {
        "title": "Journalism Intern",
        "company": "News Today Network",
        "description": "Report news and write articles",
        "required_skills": ["news writing", "reporting", "interviewing"],
        "sector": "Media/Communication/Journalism",
        "location": "Delhi",
        "is_remote": False,
        "duration_months": 4,
        "stipend": 9000,
        "is_active": True
    },
    {
        "title": "Social Media Manager Intern",
        "company": "Digital Media Agency",
        "description": "Manage social media accounts and create content",
        "required_skills": ["social media", "content writing", "photography"],
        "sector": "Media/Communication/Journalism",
        "location": "Mumbai",
        "is_remote": True,
        "duration_months": 3,
        "stipend": 10000,
        "is_active": True
    },
    {
        "title": "Video Production Intern",
        "company": "MediaCraft Productions",
        "description": "Assist in video shooting and production",
        "required_skills": ["video production", "editing", "photography", "final cut pro"],
        "sector": "Media/Communication/Journalism",
        "location": "Bangalore",
        "is_remote": False,
        "duration_months": 5,
        "stipend": 11000,
        "is_active": True
    },
    
    # Marketing/Sales/Digital Marketing (4 internships)
    {
        "title": "Digital Marketing Intern",
        "company": "GrowthHackers India",
        "description": "Execute digital marketing campaigns",
        "required_skills": ["seo", "sem", "google analytics", "social media marketing"],
        "sector": "Marketing/Sales/Digital Marketing",
        "location": "Bangalore",
        "is_remote": True,
        "duration_months": 4,
        "stipend": 11000,
        "is_active": True
    },
    {
        "title": "SEO Specialist Intern",
        "company": "RankFirst Digital",
        "description": "Optimize websites for search engines",
        "required_skills": ["seo", "google analytics", "content marketing"],
        "sector": "Marketing/Sales/Digital Marketing",
        "location": "Pune",
        "is_remote": True,
        "duration_months": 3,
        "stipend": 9000,
        "is_active": True
    },
    {
        "title": "Sales & Marketing Intern",
        "company": "SalesForce India",
        "description": "Support sales team and marketing activities",
        "required_skills": ["sales", "crm", "lead generation", "communication"],
        "sector": "Marketing/Sales/Digital Marketing",
        "location": "Mumbai",
        "is_remote": False,
        "duration_months": 5,
        "stipend": 10000,
        "is_active": True
    },
    {
        "title": "Performance Marketing Intern",
        "company": "AdTech Solutions",
        "description": "Manage paid advertising campaigns",
        "required_skills": ["google ads", "facebook ads", "sem", "data analysis"],
        "sector": "Marketing/Sales/Digital Marketing",
        "location": "Delhi",
        "is_remote": True,
        "duration_months": 4,
        "stipend": 12000,
        "is_active": True
    },
    
    # Human Resources/Psychology (3 internships)
    {
        "title": "HR Recruitment Intern",
        "company": "TalentAcquire Solutions",
        "description": "Assist in recruitment and candidate screening",
        "required_skills": ["recruitment", "talent acquisition", "communication"],
        "sector": "Human Resources/Psychology",
        "location": "Bangalore",
        "is_remote": False,
        "duration_months": 4,
        "stipend": 10000,
        "is_active": True
    },
    {
        "title": "HR Operations Intern",
        "company": "PeopleFirst HR",
        "description": "Support HR operations and employee relations",
        "required_skills": ["hr policies", "employee relations", "hris", "excel"],
        "sector": "Human Resources/Psychology",
        "location": "Mumbai",
        "is_remote": False,
        "duration_months": 5,
        "stipend": 11000,
        "is_active": True
    },
    {
        "title": "Learning & Development Intern",
        "company": "SkillUp Training",
        "description": "Design training programs and conduct workshops",
        "required_skills": ["training", "performance management", "communication"],
        "sector": "Human Resources/Psychology",
        "location": "Pune",
        "is_remote": True,
        "duration_months": 3,
        "stipend": 9000,
        "is_active": True
    },
    
    # Operations/Supply Chain/Logistics (3 internships)
    {
        "title": "Supply Chain Intern",
        "company": "LogiChain Solutions",
        "description": "Learn supply chain management and logistics",
        "required_skills": ["supply chain", "logistics", "inventory management"],
        "sector": "Operations/Supply Chain/Logistics",
        "location": "Mumbai",
        "is_remote": False,
        "duration_months": 5,
        "stipend": 11000,
        "is_active": True
    },
    {
        "title": "Warehouse Operations Intern",
        "company": "WareHouse India",
        "description": "Manage warehouse operations and inventory",
        "required_skills": ["warehouse", "inventory management", "erp"],
        "sector": "Operations/Supply Chain/Logistics",
        "location": "Delhi",
        "is_remote": False,
        "duration_months": 4,
        "stipend": 10000,
        "is_active": True
    },
    {
        "title": "Procurement Intern",
        "company": "BuyRight Procurement",
        "description": "Assist in vendor management and procurement",
        "required_skills": ["procurement", "vendor management", "supply chain"],
        "sector": "Operations/Supply Chain/Logistics",
        "location": "Bangalore",
        "is_remote": False,
        "duration_months": 6,
        "stipend": 12000,
        "is_active": True
    },
    
    # Other Engineering/Sciences (3 internships)
    {
        "title": "Research Assistant Intern",
        "company": "Science Research Institute",
        "description": "Assist in scientific research and experiments",
        "required_skills": ["research methodology", "laboratory", "data analysis"],
        "sector": "Other Engineering/Sciences",
        "location": "Bangalore",
        "is_remote": False,
        "duration_months": 6,
        "stipend": 12000,
        "is_active": True
    },
    {
        "title": "Data Analysis Intern",
        "company": "Analytics Lab",
        "description": "Analyze scientific data and prepare reports",
        "required_skills": ["data analysis", "statistics", "python", "excel"],
        "sector": "Other Engineering/Sciences",
        "location": "Hyderabad",
        "is_remote": True,
        "duration_months": 4,
        "stipend": 11000,
        "is_active": True
    },
    {
        "title": "Technical Documentation Intern",
        "company": "TechDocs Solutions",
        "description": "Create technical documentation and manuals",
        "required_skills": ["technical writing", "documentation", "research"],
        "sector": "Other Engineering/Sciences",
        "location": "Pune",
        "is_remote": True,
        "duration_months": 3,
        "stipend": 9000,
        "is_active": True
    },
]


async def seed_internships():
    """Seed the database with internship data"""
    db = get_database()
    collection = db[INTERNSHIPS_COLLECTION]
    
    # Clear existing data
    await collection.delete_many({})
    
    # Insert new data
    result = await collection.insert_many(INTERNSHIP_DATA)
    
    print(f"✅ Seeded {len(result.inserted_ids)} internships across 14 sectors")
    return len(result.inserted_ids)


if __name__ == "__main__":
    # Run seeding
    from database import connect_to_mongo, close_mongo_connection
    
    async def main():
        await connect_to_mongo()
        await seed_internships()
        await close_mongo_connection()
    
    asyncio.run(main())
