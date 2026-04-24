import asyncio
import time
import re
import matplotlib.pyplot as plt
import pandas as pd
from tabulate import tabulate
from motor.motor_asyncio import AsyncIOMotorClient
from sklearn.feature_extraction.text import TfidfVectorizer, CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")

MONGODB_URL = "mongodb://localhost:27017"
DATABASE_NAME = "pm_internship_db2"

# ---------------- TEXT PREPROCESSING ----------------
def preprocess_text(text: str) -> str:
    if not isinstance(text, str):
        return ""
    text = text.lower()
    text = re.sub(r'[^\w\s]', ' ', text)
    stop_words = {'and','or','the','a','an','in','on','with','to','of','for','experience','knowledge','skills'}
    tokens = text.split()
    tokens = [t for t in tokens if t not in stop_words]
    tokens = [t[:-1] if t.endswith('s') and len(t) > 3 else t for t in tokens]
    return ' '.join(tokens)

def get_candidate_text(candidate) -> str:
    skills = candidate.get('skills', [])
    parsed_skills = candidate.get('parsed_skills', [])
    interests = candidate.get('interests', [])
    return preprocess_text(' '.join([str(t) for t in (skills + parsed_skills + interests)]))

def get_internship_text(internship) -> str:
    title = internship.get('title', '')
    req_skills = internship.get('required_skills', [])
    sector = internship.get('sector', '')
    return preprocess_text(' '.join([str(t) for t in ([title] + req_skills + [sector])]))

# ---------------- RELEVANCE CHECK ----------------
def is_relevant(candidate, internship) -> bool:
    candidate_skills = set([s.lower() for s in (candidate.get('skills', []) + candidate.get('parsed_skills', []))])
    internship_skills = set([s.lower() for s in internship.get('required_skills', [])])
    candidate_sectors = set([s.lower() for s in candidate.get('interests', [])])
    internship_sector = internship.get('sector', '').lower()
    return (len(candidate_skills & internship_skills) > 0) or (internship_sector in candidate_sectors)

# ---------------- FETCH DATA ----------------
async def fetch_data():
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client[DATABASE_NAME]
    candidates = await db.candidates.find({}).to_list(None)
    internships = await db.internships.find({}).to_list(None)
    client.close()
    return candidates, internships

# ---------------- TF-IDF ONLY ----------------
class TFIDFOnlyEngine:
    def __init__(self, internships):
        self.internships = internships
        self.vectorizer = TfidfVectorizer()
        corpus = [get_internship_text(i) for i in internships]
        self.tfidf_matrix = self.vectorizer.fit_transform(corpus)

    def recommend(self, candidate, top_n=5):
        c_text = get_candidate_text(candidate)
        c_tokens = c_text.split()
        scores = []
        for i, intern in enumerate(self.internships):
            intern_vec = self.tfidf_matrix[i].toarray()[0]
            score = 0.0
            for term in c_tokens:
                if term in self.vectorizer.vocabulary_:
                    idx = self.vectorizer.vocabulary_[term]
                    score += intern_vec[idx]
            scores.append((intern, score))
        scores.sort(key=lambda x: x[1], reverse=True)
        return scores[:top_n]

# ---------------- COSINE ONLY ----------------
class CosineOnlyEngine:
    def __init__(self, internships):
        self.internships = internships
        self.vectorizer = CountVectorizer()
        corpus = [get_internship_text(i) for i in internships]
        self.cv_matrix = self.vectorizer.fit_transform(corpus)

    def recommend(self, candidate, top_n=5):
        c_text = get_candidate_text(candidate)
        c_vec = self.vectorizer.transform([c_text])
        sim_scores = cosine_similarity(c_vec, self.cv_matrix).flatten()
        scores = [(self.internships[i], sim_scores[i]) for i in range(len(self.internships))]
        scores.sort(key=lambda x: x[1], reverse=True)
        return scores[:top_n]

# ---------------- HYBRID ----------------
class HybridEngine:
    def __init__(self, internships):
        self.internships = internships
        self.vectorizer = TfidfVectorizer()
        corpus = [get_internship_text(i) for i in internships]
        self.tfidf_matrix = self.vectorizer.fit_transform(corpus)

    def recommend(self, candidate, top_n=5):
        c_text = get_candidate_text(candidate)
        c_vec = self.vectorizer.transform([c_text])
        cosine_scores = cosine_similarity(c_vec, self.tfidf_matrix).flatten()

        c_skills = set([s.lower() for s in (candidate.get('skills', []) + candidate.get('parsed_skills', []))])
        c_interests = set([s.lower() for s in candidate.get('interests', [])])
        c_loc = candidate.get('location_preference', '').lower()

        scores = []
        for i, intern in enumerate(self.internships):
            intern_skills = set([s.lower() for s in intern.get('required_skills', [])])
            intern_sector = intern.get('sector', '').lower()
            intern_loc = intern.get('location', '').lower()

            skill_overlap = len(c_skills & intern_skills) / (len(c_skills) + 1)
            domain_match = 1 if intern_sector in c_interests else 0
            location_match = 1 if c_loc == intern_loc else 0

            hybrid_score = (
                0.30 * cosine_scores[i] +
                0.40 * skill_overlap +
                0.20 * cosine_scores[i] +
                0.07 * domain_match +
                0.03 * location_match
            )

            scores.append((intern, hybrid_score))

        scores.sort(key=lambda x: x[1], reverse=True)
        return scores[:top_n]

# ---------------- EVALUATION ----------------
def evaluate_method(engine, candidates, method_name):
    total_time = 0
    total_relevance = 0
    precisions = []
    sample_recommendation = None

    for idx, c in enumerate(candidates):
        start = time.time()
        recs = engine.recommend(c)
        total_time += (time.time() - start)

        if not recs:
            precisions.append(0)
            continue

        relevant_count = sum([1 for r, s in recs if is_relevant(c, r)])
        precisions.append(relevant_count / len(recs))

        scores_only = [s for r, s in recs]
        min_s, max_s = min(scores_only), max(scores_only)
        if max_s - min_s > 0:
            norm_scores = [(s - min_s) / (max_s - min_s) for s in scores_only]
        else:
            norm_scores = scores_only

        total_relevance += sum(norm_scores) / len(norm_scores)

        if idx == 0:
            sample_recommendation = (c, recs)

    return {
        "Method": method_name,
        "Precision@5": sum(precisions)/len(precisions),
        "Avg Time (s)": total_time/len(candidates),
        "Avg Relevance Score": total_relevance/len(candidates)
    }, sample_recommendation

# ---------------- MAIN ----------------
async def main():
    logging.info("Fetching data from database...")
    candidates, internships = await fetch_data()

    methods = [
        ("TF-IDF Only", TFIDFOnlyEngine(internships)),
        ("Cosine Only", CosineOnlyEngine(internships)),
        ("Hybrid (TF-IDF + Cosine)", HybridEngine(internships))
    ]

    results = []
    samples = {}

    for name, engine in methods:
        logging.info(f"Evaluating {name}...")
        metrics, sample = evaluate_method(engine, candidates, name)
        results.append(metrics)
        samples[name] = sample

    df = pd.DataFrame(results)
    print(tabulate(df, headers='keys', tablefmt='psql'))

    # Charts
    plt.figure()
    plt.bar(df['Method'], df['Precision@5'])
    plt.title("Precision@5 Comparison")
    plt.show()

    plt.figure()
    plt.bar(df['Method'], df['Avg Time (s)'])
    plt.title("Average Time Comparison")
    plt.xlabel("Method")
    plt.ylabel("Time (seconds)")
    plt.show()

    plt.figure()
    plt.bar(df['Method'], df['Avg Relevance Score'])
    plt.title("Average Relevance Score Comparison")
    plt.xlabel("Method")
    plt.ylabel("Relevance Score")
    plt.show()

if __name__ == "__main__":
    asyncio.run(main())