import time
import matplotlib.pyplot as plt
from models import RecommendationItem

def calculate_match_score(all_skills, interests, location_preference, prefer_remote, internship):
    cand_skills = set(s.lower() for s in all_skills)
    intern_skills = set(s.lower() for s in internship.get('required_skills', []))
    
    matching_skills = list(cand_skills.intersection(intern_skills))
    missing_skills = list(intern_skills.difference(cand_skills))
    
    score = 0.0
    if intern_skills:
        score += (len(matching_skills) / len(intern_skills)) * 70  # 70% weight for skills
    else:
        score += 70
        
    intern_sector = internship.get('sector', '').lower()
    cand_interests = [i.lower() for i in interests]
    if intern_sector in cand_interests:
        score += 15 # 15% weight for sector
        
    intern_loc = internship.get('location', '').lower()
    cand_loc = location_preference.lower()
    
    loc_match = False
    if intern_loc == cand_loc:
        loc_match = True
    elif prefer_remote and internship.get('is_remote', False):
        loc_match = True
        
    if loc_match:
        score += 15 # 15% weight for location
        
    return score, matching_skills, missing_skills

def get_recommendations(candidate, internships, top_n=5):
    all_skills = list(set(candidate.get('skills', []) + candidate.get('parsed_skills', [])))
    interests = candidate.get('interests', [])
    loc_pref = candidate.get('location_preference', '')
    pref_remote = candidate.get('prefer_remote', False)
    
    recommendations = []
    for internship in internships:
        score, matching, missing = calculate_match_score(
            all_skills, interests, loc_pref, pref_remote, internship
        )
        
        item = RecommendationItem(
            internship_id=str(internship.get('_id', str(internship.get('id', '')))),
            title=internship.get('title', ''),
            company=internship.get('company', ''),
            sector=internship.get('sector', ''),
            location=internship.get('location', ''),
            is_remote=internship.get('is_remote', False),
            duration_months=internship.get('duration_months', 0),
            stipend=internship.get('stipend', 0),
            match_score=score,
            matching_skills=matching,
            missing_skills=missing
        )
        recommendations.append(item)
        
    recommendations.sort(key=lambda x: x.match_score, reverse=True)
    return recommendations[:top_n]

def calculate_gap_analysis(candidate_skills, internship_skills):
    cand_s = set(s.lower() for s in candidate_skills)
    intern_s = set(s.lower() for s in internship_skills)
    
    matching = list(cand_s.intersection(intern_s))
    missing = list(intern_s.difference(cand_s))
    
    match_percentage = 0.0
    if intern_s:
        match_percentage = (len(matching) / len(intern_s)) * 100
    else:
        match_percentage = 100.0
        
    recommendations = [f"Focus on improving your {skill} skills" for skill in missing]
    
    return {
        "matching_skills": matching,
        "missing_skills": missing,
        "match_percentage": match_percentage,
        "recommendations": recommendations
    }

# -------------------------------
# METRIC FUNCTIONS
# -------------------------------

def calculate_precision(recommendations, relevant_threshold=30):
    """
    Precision = relevant recommendations / total recommendations
    A recommendation is relevant if match_score >= threshold
    """
    if not recommendations:
        return 0

    relevant = [r for r in recommendations if r.match_score >= relevant_threshold]
    return len(relevant) / len(recommendations)


def calculate_avg_relevance(recommendations):
    """
    Average relevance = average of match_score
    """
    if not recommendations:
        return 0

    scores = [r.match_score for r in recommendations]
    return sum(scores) / len(scores)


# -------------------------------
# EVALUATION PIPELINE
# -------------------------------

def evaluate_model(candidate, internships, model_name="Model"):
    """
    Runs recommendation system and returns metrics
    """
    from recommendation_engine import get_recommendations  # your file

    start_time = time.time()

    recommendations = get_recommendations(candidate, internships)

    end_time = time.time()

    # Metrics
    precision = calculate_precision(recommendations)
    avg_relevance = calculate_avg_relevance(recommendations)
    avg_time = (end_time - start_time) * 1000  # ms

    return {
        "model": model_name,
        "precision": precision,
        "avg_time": avg_time,
        "avg_relevance": avg_relevance
    }


# -------------------------------
# GRAPH FUNCTION
# -------------------------------

def plot_metrics(results):
    models = [r["model"] for r in results]
    precision = [r["precision"] for r in results]
    avg_time = [r["avg_time"] for r in results]
    avg_relevance = [r["avg_relevance"] for r in results]

    # Precision graph
    plt.figure()
    plt.plot(models, precision, marker='o')
    plt.title("Precision Comparison")
    plt.xlabel("Models")
    plt.ylabel("Precision")
    plt.show()

    # Time graph
    plt.figure()
    plt.plot(models, avg_time, marker='o')
    plt.title("Average Time Comparison")
    plt.xlabel("Models")
    plt.ylabel("Time (ms)")
    plt.show()

    # Relevance graph
    plt.figure()
    plt.plot(models, avg_relevance, marker='o')
    plt.title("Average Relevance Score Comparison")
    plt.xlabel("Models")
    plt.ylabel("Relevance Score")
    plt.show()


# -------------------------------
# SAMPLE RUN
# -------------------------------

if __name__ == "__main__":

    # Example candidate
    candidate = {
        "skills": ["python", "ml", "data analysis"],
        "parsed_skills": ["pandas", "numpy"],
        "interests": ["ai", "data science"],
        "location_preference": "bangalore",
        "prefer_remote": True
    }

    # Example internships
    internships = [
        {
            "_id": 1,
            "title": "ML Intern",
            "company": "ABC",
            "sector": "ai",
            "location": "bangalore",
            "is_remote": True,
            "duration_months": 6,
            "stipend": 10000,
            "required_skills": ["python", "ml", "deep learning"],
            "is_active": True
        },
        {
            "_id": 2,
            "title": "Web Intern",
            "company": "XYZ",
            "sector": "web",
            "location": "delhi",
            "is_remote": False,
            "duration_months": 3,
            "stipend": 8000,
            "required_skills": ["html", "css", "javascript"],
            "is_active": True
        }
    ]

    # Run evaluation for different "versions"
    results = []

    results.append(evaluate_model(candidate, internships, "Baseline"))
    results.append(evaluate_model(candidate, internships, "Improved"))
    results.append(evaluate_model(candidate, internships, "Final"))

    # Print results
    for r in results:
        print(r)

    # Plot graphs
    plot_metrics(results)