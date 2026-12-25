
const newsContainer = document.getElementById("newsContainer");
const bookmarkContainer = document.getElementById("bookmarkContainer");

let bookmarks = JSON.parse(localStorage.getItem("bookmarks")) || [];

// Load News
async function loadNews(category = "general") {
    newsContainer.innerHTML = "<p>Loading news...</p>";

    try {
        const response = await fetch(`/api/news?category=${category}`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to load news");
        }

        displayNews(data.articles);

    } catch (error) {
        newsContainer.innerHTML = `<p>${error.message}</p>`;
    }
}

// Display News
function displayNews(articles) {
    newsContainer.innerHTML = "";

    if (!articles || articles.length === 0) {
        newsContainer.innerHTML = "<p>No news found.</p>";
        return;
    }

    articles.forEach(article => {
        const card = document.createElement("div");
        card.className = "news-card";

        const image = document.createElement("img");
        image.src = article.urlToImage ||
            "https://placehold.co/600x400?text=NewsHub";

        image.alt = "News image";

        image.onerror = () => {
            image.src = "https://placehold.co/600x400?text=NewsHub";
        };

        const content = document.createElement("div");
        content.className = "news-content";

        const title = document.createElement("h3");
        title.textContent = article.title || "Untitled";

        const description = document.createElement("p");
        description.textContent =
            article.description || "No description available.";

        const link = document.createElement("a");
        link.href = article.url || "#";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Read More →";

        const button = document.createElement("button");
        button.className = "bookmark-btn";
        button.textContent = "⭐ Bookmark";
        button.onclick = () => addBookmark(article);

        content.append(title, description, link, button);
        card.append(image, content);

        newsContainer.appendChild(card);
    });
}

// Search News
async function searchNews() {
    const query = document.getElementById("searchInput").value.trim();

    if (!query) {
        alert("Please enter something to search.");
        return;
    }

    newsContainer.innerHTML = "<p>Searching...</p>";

    try {
        const response = await fetch(
            `/api/search?q=${encodeURIComponent(query)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Search failed");
        }

        displayNews(data.articles);

    } catch (error) {
        newsContainer.innerHTML = `<p>${error.message}</p>`;
    }
}

// Add Bookmark
function addBookmark(article) {
    const exists = bookmarks.some(item => item.url === article.url);

    if (exists) {
        alert("Already bookmarked!");
        return;
    }

    bookmarks.push(article);

    localStorage.setItem("bookmarks", JSON.stringify(bookmarks));

    displayBookmarks();
    alert("News bookmarked successfully!");
}

// Display Bookmarks
function displayBookmarks() {
    bookmarkContainer.innerHTML = "";

    if (bookmarks.length === 0) {
        bookmarkContainer.innerHTML = "<p>No bookmarks yet.</p>";
        return;
    }

    bookmarks.forEach((article, index) => {
        const card = document.createElement("div");
        card.className = "news-card";

        const content = document.createElement("div");
        content.className = "news-content";

        const title = document.createElement("h3");
        title.textContent = article.title;

        const link = document.createElement("a");
        link.href = article.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Read Article →";

        const remove = document.createElement("button");
        remove.className = "bookmark-btn";
        remove.textContent = "Remove";

        remove.onclick = () => {
            bookmarks.splice(index, 1);

            localStorage.setItem(
                "bookmarks",
                JSON.stringify(bookmarks)
            );

            displayBookmarks();
        };

        content.append(title, link, remove);
        card.appendChild(content);
        bookmarkContainer.appendChild(card);
    });
}

// Dark Mode
document.getElementById("themeBtn").addEventListener("click", () => {
    document.body.classList.toggle("dark");
});

// Initial Load
loadNews();
displayBookmarks();
