# Anime of the Day

A lightweight web project that displays a different anime every day from a curated collection.

The website automatically selects an anime based on the current date, displays a short description, showcases frames from the series, and dynamically changes the website's visual theme depending on the selected anime.

---

## Overview

This project was created as a small front-end coding exercise focused on:

* Working with JSON data
* DOM manipulation with JavaScript
* Deterministic randomization
* Dynamic UI updates
* Responsive layouts
* Modular project organization

The project is fully static and runs entirely in the browser without requiring a backend or database.

---

## Features

### Daily Anime Selection

* Every day, the website selects a new anime from the collection.
* The same anime is shown to all users for the same day.
* Selection is based on a deterministic seeded randomization system.

### No Recent Repeats

* The website prevents the same anime from appearing repeatedly over the previous few days.
* This ensures better rotation variety.

### Dynamic Themes

Each anime can define its own visual theme:

* Background colors
* Gradient backgrounds
* Card styling

Examples:

* Attack on Titan → Orange theme
* Demon Slayer → Green theme
* Other series → Custom themes

### Anime Information

Each entry can contain:

* Title
* Release year
* Genres
* Plot description
* Image gallery / frames

### Responsive Layout

The website adapts cleanly across different screen sizes.

---

## Technologies Used

* HTML5
* CSS3
* Vanilla JavaScript
* JSON

No frameworks or external libraries were used.

---

## Project Structure

```text
AnimeOfTheDay/
│
├── index.html
├── styles.css
├── app.js
│
├── data/
│   └── anime_data.json
│
└── assets/
    └── frames/
        ├── aot-1.jpg
        ├── ds-1.jpg
        ├── jjk-1.jpg
        └── ...
```

---

## How It Works

### 1. Date-Based Selection

The website generates a UTC date key:

```js
2026-03-17
```

This date is then:

1. Hashed into a numeric seed
2. Passed into a seeded pseudo-random generator
3. Used to select the anime of the day

This guarantees:

* Consistency across refreshes
* Same result for all users on the same day
* Different anime on different days

---

### 2. Seeded Randomization

The project uses:

* A custom string hash function (`xfnv1a`)
* A deterministic PRNG (`mulberry32`)

This allows the website to generate repeatable "random" results.

---

### 3. Repeat Prevention System

The application keeps track of recently selected anime and prevents immediate repetition over a configurable number of days.

This improves variety while maintaining deterministic behavior.

---

## Adding New Anime

To add a new anime, simply create a new entry in:

```text
/data/anime_data.json
```

Example:

```json
{
  "id": "aot",
  "title": "Attack on Titan",
  "plot": "Humanity fights for survival against gigantic humanoid creatures known as Titans.",
  "year": 2013,
  "genres": ["Action", "Drama", "Fantasy"],

  "theme": {
    "bg": "radial-gradient(circle at top, #E67E22, #B3541E 70%)"
  },

  "frames": [
    "assets/frames/aot-1.jpg",
    "assets/frames/aot-2.jpg",
    "assets/frames/aot-3.jpg"
  ]
}
```

Then place the corresponding frame images inside:

```text
/assets/frames/
```

---

## Running the Project Locally

Because the project loads JSON files through `fetch()`, it should be run through a local web server.

### Recommended Option (VS Code)

Use the **Live Server** extension.

Then open:

```text
http://127.0.0.1:5500
```

### Alternative Option (Python)

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

---

## Future Improvements

Possible future additions include:

* Previous / next day browsing
* Anime history section
* Search and filtering
* Clickable image gallery / modal viewer
* Favorite anime system using localStorage
* Animated transitions between anime
* External anime database integration
* Audio themes / openings

---

## Challenges During Development

Some interesting challenges encountered during development:

* Creating deterministic daily randomization
* Preventing recent anime repetition
* Handling seeded pseudo-random generation
* Managing dynamic theming through CSS variables
* Working with JSON-based content systems
* Browser autoplay restrictions during audio experiments

---

## Learning Goals

This project was useful practice for:

* JavaScript fundamentals
* Working with APIs like `fetch()`
* DOM manipulation
* Dynamic rendering
* Front-end project structure
* Responsive web design
* Debugging browser issues

---

## Screenshots

<img width="1918" height="873" alt="image" src="https://github.com/user-attachments/assets/3b4ef2ab-49be-4f05-8383-32a92447aed2" />


---

## Author

Created as a personal coding project and front-end practice exercise.

---

## License

This project is intended for educational and personal portfolio use.
