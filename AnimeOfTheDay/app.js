//app.js
function utcDateKey(date =new Date()) {
    //YYYT-MM-DD in UTC so everyone shares the same daily pick globally
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2,"0");
    const d = String(date.getUTCDate()).padStart(2,"0");
    return `${y}-${m}-${d}`;
}

//Simple string hash -> 32-bit insigned
//Turns Date into random Seed
function xfnv1a(str) {
    let h = 2166136261;
    for (let i=0; i<str.length; i++){
        h^=str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

//Seeded PRNG (Mulberry32)
//Turns Hash from xfnv1a into useable Seed
function mulberry32(seed) {
    return function() {
        let t = seed += 0x6D2B79F5;
        t = Math.imul(t^(t>>>15), t|1);
        t ^= t + Math.imul(t^(t>>>7), t|61);
        return ((t^(t>>>14)) >>> 0) / 4294967296;
    };
}

function pickAnimeForToday(animeList, dateKey){
    const seed = xfnv1a(`anime-of-the-day::${dateKey}`);
    const rand = mulberry32(seed);
    const idx = Math.floor(rand() * animeList.length);
    return animeList[idx];
}

function dateKeyMinusDays(dateKey, days){
    //dateKey is "YYYY-MM-DD" in UTC
    const [y, m, d] = dateKey.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m-1, d));
    dt.setUTCDate(dt.getUTCDate()-days);

    const yy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(dt.getUTCDate()).padStart(2, "0");
    return `${yy}-${mm}-${dd}`;
}

function pickIndexDeterministic(listLength, dateKey, attempt = 0){
    //attempt lets us reroll deterministically
    const seed = xfnv1a(`anime-of-the-day::${dateKey}::${attempt}`);
    const rand = mulberry32(seed);
    return Math.floor(rand()*listLength);
}

/**
 * Deterministic "anime of the day" with a constraint:
 * today's anime cannot match any of the previous `noRepeatDays` picks.
 */

function makePickerNoRecentRepeats(animeList, noRepeatDays = 3, maxAttempts = 100) {
  const memo = new Map(); // dateKey -> chosen anime object

  function pickIndexDeterministic(listLength, dateKey, attempt = 0) {
    const seed = xfnv1a(`anime-of-the-day::${dateKey}::${attempt}`);
    const rand = mulberry32(seed);
    return Math.floor(rand() * listLength);
  }

  function computeOneDay(dateKey) {
    // If your list is too small, constraint may be impossible.
    if (animeList.length <= noRepeatDays) {
      const idx = pickIndexDeterministic(animeList.length, dateKey, 0);
      return animeList[idx];
    }

    // Build forbidden set from the *already computed* previous days
    const forbidden = new Set();
    for (let i = 1; i <= noRepeatDays; i++) {
      const prevKey = dateKeyMinusDays(dateKey, i);
      const prevAnime = memo.get(prevKey);
      if (prevAnime) forbidden.add(prevAnime.id ?? prevAnime.title);
    }

    // Deterministically reroll until not forbidden
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const idx = pickIndexDeterministic(animeList.length, dateKey, attempt);
      const candidate = animeList[idx];
      const key = candidate.id ?? candidate.title;
      if (!forbidden.has(key)) return candidate;
    }

    // Fallback
    return animeList[pickIndexDeterministic(animeList.length, dateKey, maxAttempts)];
  }

  function pickForDate(dateKey) {
    if (memo.has(dateKey)) return memo.get(dateKey);

    // IMPORTANT: Pre-compute only a fixed window of days, oldest -> newest,
    // so when we compute a day, its previous days are already in memo.
    for (let back = noRepeatDays; back >= 0; back--) {
      const k = dateKeyMinusDays(dateKey, back);
      if (!memo.has(k)) {
        memo.set(k, computeOneDay(k));
      }
    }

    return memo.get(dateKey);
  }

  return pickForDate;
}



function render(anime, dateKey){
    document.getElementById("dateLine").textContent = `Today (UTC): ${dateKey}`;
    document.getElementById("title").textContent = anime.title;
    document.getElementById("plot").textContent = anime.plot;

    const bg = anime.theme?.bg || "#0b0f1a";
    const card = anime.theme?.card || "rgba(255,255,255,0.05)";
    document.documentElement.style.setProperty("--page-bg", bg);
    document.documentElement.style.setProperty("--card-bg", card);

    const metaParts = [];
    if (anime.year) metaParts.push(anime.year);
    if (anime.genres?.length) metaParts.push(anime.genres.join(" . "));
    document.getElementById("meta").textContent = metaParts.join(" - ");

    const framesEl = document.getElementById("frames");
    framesEl.innerHTML = "";

    for (const src of (anime.frames || [])) {
        const img = document.createElement("img");
        img.loading = "lazy";
        img.src = src;
        img.alt = `${anime.title} frame`;
        framesEl.appendChild(img);
    }

    

}





async function main() {
    const res = await fetch("data/anime_data.json");
    if (!res.ok) throw new Error("Failed to load anime_data.json");
    const animeList = await res.json();

    if (!Array.isArray(animeList) || animeList.length === 0) {
        throw new Error("anime_data.json must be a non-empty array.");
    }

    const dateKey = utcDateKey();
    const pickForDate = makePickerNoRecentRepeats(animeList, 3);
    const anime = pickForDate(dateKey);
    render(anime, dateKey);

}

main().catch(err => {
    console.error(err);
    document.body.innerHTML = `<pre style="color:white;padding:24px;">${err.message}</pre>`;

});