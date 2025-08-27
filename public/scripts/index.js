let newsArticleEl = document.querySelector(".news-article");
let newsTextEl = newsArticleEl.querySelector(".text");

let newsTitleEl = document.createElement("h3");
newsTextEl.appendChild(newsTitleEl);

let newsParagraphEl = document.createElement("p");
newsTextEl.appendChild(newsParagraphEl);

let newsLinkEl = document.createElement("a");
newsTextEl.appendChild(newsLinkEl);

let newsFigureEl = newsArticleEl.querySelector("figure");

let newsImgEl = document.createElement("img");
newsFigureEl.appendChild(newsImgEl);

let newsControlEl = document.querySelector(".news-interact");
let newsLeftArrowEl = newsControlEl.querySelector(".fa-arrow-left");
let newsRightArrowEl = newsControlEl.querySelector(".fa-arrow-right");

let currentId;
fetch("/news", { method: "post" })
    .then((res) => res.text())
    .then((res) => {
        currentId = res;
        loadNews(currentId);
    });

let nextId;
let previousId;
function loadNews(id) {
    fetch("/news/" + id, { method: "post" })
        .then((res) => res.json())
        .then((res) => {
            newsTitleEl.textContent = res.heading;
            newsParagraphEl.textContent = res.text;
            newsLinkEl.textContent = res.link.text;
            newsLinkEl.setAttribute("href", res.link.reference);
            newsImgEl.setAttribute("src", res.image.path);
            newsImgEl.setAttribute("alt", res.image.alternativeText);

            nextId = res.nextId;
            newsLeftArrowEl.classList.toggle("inactive", nextId == "");

            previousId = res.previousId;
            newsRightArrowEl.classList.toggle("inactive", previousId == "");
        });
}

newsLeftArrowEl.addEventListener("click", () => {
    loadNews(nextId);
});

newsRightArrowEl.addEventListener("click", () => {
    loadNews(previousId);
});
