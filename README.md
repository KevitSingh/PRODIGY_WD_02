# PRODIGY_WD_02 - Stopwatch Web Application

A sleek, high-precision, modern **Stopwatch Web Application** created as part of the **Prodigy InfoTech Web Development Internship (Task 02)**.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

---

## 🚀 Features

- ⏱️ **Sub-Millisecond High Precision**: Built using `performance.now()` and `requestAnimationFrame` for drift-free timing (`00:00:00.000`).
- 🎨 **Modern Glassmorphism Design**: Dark theme with glowing neon accents, fluid typography (`Outfit` & `JetBrains Mono`), and an animated radial SVG progress dial.
- 🏁 **Lap Split Tracking & Analytics**:
  - Highlights **Fastest Lap** (emerald badge) and **Slowest Lap** (rose badge).
  - Real-time statistics: Total Laps, Fastest Lap, Slowest Lap, and Average Lap time.
  - Dynamic live lap duration preview directly on the timer dial.
- 📥 **Export to CSV**: Download recorded lap splits as a `.csv` file.
- 🔊 **Synthesized Web Audio SFX**: Audio feedback for Start, Pause, Lap, and Reset without external audio file dependencies (toggleable mute).
- 🌓 **Theme Switcher**: Dark and Light theme toggle preserved in `localStorage`.
- ⌨️ **Keyboard Shortcuts**:
  - `Space` — Start / Pause
  - `L` — Record Lap
  - `R` — Reset

---

## 📁 Repository Structure

```text
PRODIGY_WD_02/
├── index.html     # Main HTML structure & layout
├── style.css      # Custom styling, dark/light themes & animations
├── script.js       # High-precision stopwatch engine, audio synth & UI logic
└── README.md      # Project documentation
```

---

## 🛠️ Usage / How to Run

1. Clone this repository:
   ```bash
   git clone https://github.com/KevitSingh/PRODIGY_WD_02.git
   ```
2. Open `index.html` in any modern web browser or run using a local development server (e.g., Live Server extension in VS Code).

---

## 📜 License

This project is created for educational and internship assessment purposes.
