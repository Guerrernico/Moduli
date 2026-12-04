// Settings start
const baseUrl = "https://www.mangaworld.me"; // Includi 'https://' all'inizio, non aggiungere "/" alla fine
// Settings end

async function mwFetch(url, options = { headers: {}, method: "GET", body: null, encoding: "utf-8" }) {
    try {
        return await fetchv2(url, options.headers ?? {}, options.method ?? "GET", options.body ?? null, true, options.encoding ?? "utf-8");
    } catch (e) {
        try {
            return await fetch(url, options);
        } catch (error) {
            return null;
        }
    }
}

function decodeHtmlEntities(text) {
    return text
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&#0?39;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">");
}

async function searchResults(keyword) {
    const results = [];

    try {
        const response = await mwFetch(`${baseUrl}/archive?keyword=${encodeURIComponent(keyword)}`);
        const html = await response.text();

        // Each result card (redesigned site, Dec 2026): <a class="card-cover"
        // href="URL" ... title="TITLE"><img src="IMG" ...>
        const entryRegex = /<a class="card-cover" href="([^"]+)"[^>]*title="([^"]*)"[^>]*>\s*<img src="([^"]+)"/g;
        let match;
        while ((match = entryRegex.exec(html)) !== null) {
            results.push({
                title: decodeHtmlEntities(match[2]),
                image: match[3],
                href: match[1],
            });
        }

        return JSON.stringify(results);
    } catch (error) {
        console.log("Search error:", error);
        return JSON.stringify([]);
    }
}

async function extractChapters(url) {
    const chapters = [];

    try {
        const response = await mwFetch(url);
        const html = await response.text();

        // <a class="ch" href="URL" title="..."><span class="ch-label"><span
        // class="ch-name">Capitolo N</span></span><span class="ch-date">DATE</span>
        const chapterRegex = /<a class="ch" href="([^"]+)"[^>]*>\s*<span class="ch-label"><span class="ch-name">Capitolo ([\d.]+)<\/span><\/span>\s*<span class="ch-date">([^<]*)<\/span>/g;
        let match;
        while ((match = chapterRegex.exec(html)) !== null) {
            chapters.push({
                href: match[1],
                number: parseFloat(match[2]),
                date: match[3].trim(),
            });
        }

        return JSON.stringify(chapters);
    } catch (error) {
        console.log("Chapters error:", error);
        return JSON.stringify([]);
    }
}

async function extractPages(url) {
    const pages = [];

    try {
        // ?style=list loads every page's <img> on one response instead of a
        // paginated single-page-per-request reader.
        const readUrl = url.includes("?") ? `${url}&style=list` : `${url}?style=list`;
        const response = await mwFetch(readUrl);
        const html = await response.text();

        // <img class="reader-page" src="URL" ...>
        const pageRegex = /<img class="reader-page" src="([^"]+)"/g;
        let match;
        while ((match = pageRegex.exec(html)) !== null) {
            pages.push(match[1]);
        }

        return JSON.stringify(pages);
    } catch (error) {
        console.log("Pages error:", error);
        return JSON.stringify([]);
    }
}
