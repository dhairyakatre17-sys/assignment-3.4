const searchButton = document.getElementById("search-button");
const searchInput = document.getElementById("search-input");
const results = document.getElementById("results");
const resultCount = document.getElementById("result-count");
const emptyState = document.getElementById("empty-state");

searchButton.form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const query = searchInput.value.trim();
  if (!query) return;

  results.innerHTML = "";
  emptyState.hidden = true;
  resultCount.textContent = `Searching Commons for “${query}”…`;

  const requestUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url&iiurlwidth=720&format=json&origin=*`;
  const response = await fetch(requestUrl);
  if (!response.ok) {
    throw new Error(`Image search failed (${response.status}).`);
  }

  const data = await response.json();
  const pages = Object.values(data.query?.pages ?? {}).filter((page) =>
    page.thumbnail?.source || page.imageinfo?.[0]?.url
  );

  pages.forEach((page) => {
    const title = page.title.replace(/^File:/, "").replaceAll("_", " ");
    const imageUrl = page.thumbnail?.source ?? page.imageinfo[0].url;
    const card = document.createElement("article");
    card.className = "result-card";

    const link = document.createElement("a");
    link.className = "result-card-link";
    link.href = `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title.replaceAll(" ", "_"))}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = title;
    image.loading = "lazy";
    image.decoding = "async";

    const caption = document.createElement("span");
    caption.className = "result-card-caption";
    caption.textContent = title;

    link.appendChild(image);
    link.appendChild(caption);
    card.appendChild(link);
    results.appendChild(card);
  });

  emptyState.hidden = pages.length > 0;
  resultCount.textContent = `Showing ${pages.length} result${pages.length === 1 ? "" : "s"} for “${query}”`;
});
