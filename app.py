
from flask import Flask, request, jsonify, send_from_directory
import requests
import os

app = Flask(__name__)

API_KEY = os.getenv("NEWS_API_KEY")
BASE_URL = "https://newsapi.org/v2"


@app.route("/")
def home():
    return send_from_directory(".", "index.html")


@app.route("/<path:filename>")
def static_files(filename):
    return send_from_directory(".", filename)


# Latest News
@app.route("/api/news")
def get_news():

    if not API_KEY:
        return jsonify({
            "error": "News API key is missing."
        }), 503

    category = request.args.get("category", "general")

    allowed_categories = [
        "general", "technology", "business",
        "sports", "health", "science"
    ]

    if category not in allowed_categories:
        return jsonify({"error": "Invalid category"}), 400

    params = {
        "country": "us",
        "category": category,
        "apiKey": API_KEY,
        "pageSize": 20
    }

    try:
        response = requests.get(
            f"{BASE_URL}/top-headlines",
            params=params,
            timeout=15
        )

        data = response.json()

        if response.status_code != 200:
            return jsonify({
                "error": data.get("message", "News service error")
            }), response.status_code

        return jsonify(data)

    except requests.RequestException:
        return jsonify({
            "error": "Unable to connect to news service."
        }), 502


# Search News
@app.route("/api/search")
def search_news():

    if not API_KEY:
        return jsonify({
            "error": "News API key is missing."
        }), 503

    query = request.args.get("q", "").strip()

    if not query:
        return jsonify({"error": "Enter a search term"}), 400

    params = {
        "q": query,
        "apiKey": API_KEY,
        "pageSize": 20,
        "sortBy": "publishedAt"
    }

    try:
        response = requests.get(
            f"{BASE_URL}/everything",
            params=params,
            timeout=15
        )

        data = response.json()

        if response.status_code != 200:
            return jsonify({
                "error": data.get("message", "Search error")
            }), response.status_code

        return jsonify(data)

    except requests.RequestException:
        return jsonify({
            "error": "Unable to connect to news service."
        }), 502


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
