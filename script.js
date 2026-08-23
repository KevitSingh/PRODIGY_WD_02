/**
 * CHRONO STOPWATCH - High Precision Engine & UI Controller
 */

class StopwatchApp {
    constructor() {
        // Timing state variables
        this.startTime = 0;
        this.elapsedTime = 0;
        this.timerInterval = null;
        this.isRunning = false;
        this.isPaused = false;

        // Lap data
        this.laps = [];
        this.lastLapTime = 0;

        // Sound state
        this.isMuted = false;
        this.audioCtx = null;

        // Progress ring properties
        this.ringCircumference = 2 * Math.PI * 142; // r = 142

        // Cache DOM Elements
        this.initDOMElements();
        // Generate radial tick marks
        this.generateTicks();
        // Setup Event Listeners
        this.bindEvents();
        // Setup Keyboard Shortcuts
        this.bindKeyboardShortcuts();
        // Initialize Theme & Sound Settings
        this.initSettings();
    }

    initDOMElements() {
        // Display elements
        this.elHours = document.getElementById('display-hours');
        this.elMinutes = document.getElementById('display-minutes');
        this.elSeconds = document.getElementById('display-seconds');
        this.elMs = document.getElementById('display-ms');
        this.elStatusBadge = document.getElementById('status-badge');
        this.elStatusText = document.getElementById('status-text');

        // Progress Ring
        this.elProgressBar = document.getElementById('progress-bar');
        this.elTicksGroup = document.getElementById('ticks-group');

        // Lap preview
        this.elCurrentLapPreview = document.getElementById('current-lap-preview');
        this.elPreviewLapNum = document.getElementById('preview-lap-num');
        this.elPreviewLapTime = document.getElementById('preview-lap-time');

        // Buttons
        this.btnStart = document.getElementById('start-btn');
        this.btnStartText = document.getElementById('start-text');
        this.btnStartIcon = document.getElementById('start-icon');
        this.btnLap = document.getElementById('lap-btn');
        this.btnReset = document.getElementById('reset-btn');
        this.btnExport = document.getElementById('export-btn');
        this.btnClearLaps = document.getElementById('clear-laps-btn');

        this.btnSoundToggle = document.getElementById('sound-toggle');
        this.soundIcon = document.getElementById('sound-icon');
        this.btnThemeToggle = document.getElementById('theme-toggle');
        this.themeIcon = document.getElementById('theme-icon');

        // Stats Elements
        this.elStatCount = document.getElementById('stat-count');
        this.elStatFastest = document.getElementById('stat-fastest');
        this.elStatSlowest = document.getElementById('stat-slowest');
        this.elStatAvg = document.getElementById('stat-avg');

        // Lap Table List
        this.elLapsList = document.getElementById('laps-list');
        this.elEmptyState = document.getElementById('empty-state');
    }

    generateTicks() {
        if (!this.elTicksGroup) return;
        const totalTicks = 60;
        let svgContent = '';

        for (let i = 0; i < totalTicks; i++) {
            const angle = i * 6; // 360 / 60 = 6 deg
            const isMajor = i % 5 === 0;
            const tickLength = isMajor ? 12 : 6;
            const y1 = -136;
            const y2 = -136 + tickLength;
            const tickClass = isMajor ? 'major' : 'minor';

            svgContent += `<line class="${tickClass}" x1="0" y1="${y1}" x2="0" y2="${y2}" transform="rotate(${angle})" />`;
        }

        this.elTicksGroup.innerHTML = svgContent;
    }

    bindEvents() {
        this.btnStart.addEventListener('click', () => this.toggleStartPause());
        this.btnLap.addEventListener('click', () => this.recordLap());
        this.btnReset.addEventListener('click', () => this.reset());
        this.btnExport.addEventListener('click', () => this.exportCSV());
        this.btnClearLaps.addEventListener('click', () => this.clearLaps());

        this.btnSoundToggle.addEventListener('click', () => this.toggleSound());
        this.btnThemeToggle.addEventListener('click', () => this.toggleTheme());
    }

    bindKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ignore shortcut if user is focusing an input or editable element
            if (['INPUT', 'TEXTAREA', 'BUTTON'].includes(document.activeElement.tagName)) {
                if (e.code === 'Space') {
                    document.activeElement.blur(); // Blur button so space doesn't double-trigger
                }
            }

            if (e.code === 'Space') {
                e.preventDefault();
                this.toggleStartPause();
            } else if (e.key.toLowerCase() === 'l') {
                if (this.isRunning) {
                    e.preventDefault();
                    this.recordLap();
                }
            } else if (e.key.toLowerCase() === 'r') {
                if (this.elapsedTime > 0) {
                    e.preventDefault();
                    this.reset();
                }
            }
        });
    }

    // --- Audio Feedback Synth ---
    playSound(type = 'click') {
        if (this.isMuted) return;

        try {
            if (!this.audioCtx) {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                this.audioCtx = new AudioContext();
            }

            if (this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }

            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);

            const now = this.audioCtx.currentTime;

            if (type === 'start') {
                osc.frequency.setValueAtTime(523.25, now); // C5 tone
                osc.frequency.exponentialRampToValueAtTime(880, now + 0.1); // A5 tone
                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
                osc.start(now);
                osc.stop(now + 0.12);
            } else if (type === 'pause') {
                osc.frequency.setValueAtTime(659.25, now); // E5 tone
                osc.frequency.exponentialRampToValueAtTime(440, now + 0.1); // A4 tone
                gain.gain.setValueAtTime(0.12, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
                osc.start(now);
                osc.stop(now + 0.12);
            } else if (type === 'lap') {
                osc.frequency.setValueAtTime(800, now);
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                osc.start(now);
                osc.stop(now + 0.08);
            } else if (type === 'reset') {
                osc.frequency.setValueAtTime(350, now);
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
                osc.start(now);
                osc.stop(now + 0.08);
            }
        } catch (err) {
            console.warn('Audio playback not permitted or supported:', err);
        }
    }

    toggleSound() {
        this.isMuted = !this.isMuted;
        localStorage.setItem('chrono_muted', this.isMuted);
        this.updateSoundUI();
    }

    updateSoundUI() {
        if (this.isMuted) {
            this.soundIcon.setAttribute('data-lucide', 'volume-x');
            this.btnSoundToggle.classList.remove('active');
        } else {
            this.soundIcon.setAttribute('data-lucide', 'volume-2');
            this.btnSoundToggle.classList.add('active');
        }
        if (window.lucide) lucide.createIcons();
    }

    // --- Theme Switcher ---
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('chrono_theme', newTheme);
        this.updateThemeUI(newTheme);
    }

    updateThemeUI(theme) {
        if (theme === 'light') {
            this.themeIcon.setAttribute('data-lucide', 'sun');
        } else {
            this.themeIcon.setAttribute('data-lucide', 'moon');
        }
        if (window.lucide) lucide.createIcons();
    }

    initSettings() {
        const savedMute = localStorage.getItem('chrono_muted') === 'true';
        this.isMuted = savedMute;
        this.updateSoundUI();

        const savedTheme = localStorage.getItem('chrono_theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeUI(savedTheme);
    }

    // --- Core Stopwatch Controls ---
    toggleStartPause() {
        if (!this.isRunning) {
            this.start();
        } else {
            this.pause();
        }
    }

    start() {
        this.isRunning = true;
        this.isPaused = false;
        this.startTime = performance.now() - this.elapsedTime;

        // UI Updates
        this.btnStartText.textContent = 'Pause';
        this.btnStartIcon.setAttribute('data-lucide', 'pause');
        this.btnStart.classList.add('running');
        this.btnLap.disabled = false;
        this.btnReset.disabled = false;

        this.elStatusBadge.className = 'status-badge running';
        this.elStatusText.textContent = 'RUNNING';

        this.playSound('start');
        if (window.lucide) lucide.createIcons();

        // Start High Frequency Render Loop
        this.tick();
    }

    pause() {
        this.isRunning = false;
        this.isPaused = true;
        cancelAnimationFrame(this.timerInterval);

        // UI Updates
        this.btnStartText.textContent = 'Resume';
        this.btnStartIcon.setAttribute('data-lucide', 'play');
        this.btnStart.classList.remove('running');
        this.btnLap.disabled = true;

        this.elStatusBadge.className = 'status-badge paused';
        this.elStatusText.textContent = 'PAUSED';

        this.playSound('pause');
        if (window.lucide) lucide.createIcons();
    }

    reset() {
        this.isRunning = false;
        this.isPaused = false;
        cancelAnimationFrame(this.timerInterval);

        this.elapsedTime = 0;
        this.lastLapTime = 0;

        // Reset Display UI
        this.updateDisplay(0);
        this.updateRing(0);

        this.btnStartText.textContent = 'Start';
        this.btnStartIcon.setAttribute('data-lucide', 'play');
        this.btnStart.classList.remove('running');
        this.btnLap.disabled = true;
        this.btnReset.disabled = true;

        this.elStatusBadge.className = 'status-badge';
        this.elStatusText.textContent = 'READY';

        this.elPreviewLapNum.textContent = this.laps.length + 1;
        this.elPreviewLapTime.textContent = '00:00.000';

        this.playSound('reset');
        if (window.lucide) lucide.createIcons();
    }

    tick() {
        if (!this.isRunning) return;

        this.elapsedTime = performance.now() - this.startTime;
        this.updateDisplay(this.elapsedTime);
        this.updateRing(this.elapsedTime);

        // Update Lap Preview for current active lap
        const currentLapDuration = this.elapsedTime - this.lastLapTime;
        this.elPreviewLapTime.textContent = this.formatTime(currentLapDuration).formattedMain;

        this.timerInterval = requestAnimationFrame(() => this.tick());
    }

    updateDisplay(ms) {
        const time = this.formatTime(ms);
        this.elHours.textContent = time.hours;
        this.elMinutes.textContent = time.minutes;
        this.elSeconds.textContent = time.seconds;
        this.elMs.textContent = '.' + time.milliseconds;
    }

    updateRing(ms) {
        if (!this.elProgressBar) return;
        // Progress repeats every 60 seconds (60000ms)
        const secondsProgress = (ms % 60000) / 60000;
        const offset = this.ringCircumference - (secondsProgress * this.ringCircumference);
        this.elProgressBar.style.strokeDashoffset = offset;
    }

    formatTime(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        const milliseconds = Math.floor(ms % 1000);

        const pad = (num, size = 2) => String(num).padStart(size, '0');

        const hrsStr = pad(hours);
        const minsStr = pad(minutes);
        const secsStr = pad(seconds);
        const msStr = pad(milliseconds, 3);

        return {
            hours: hrsStr,
            minutes: minsStr,
            seconds: secsStr,
            milliseconds: msStr,
            formattedMain: `${hrsStr > 0 ? hrsStr + ':' : ''}${minsStr}:${secsStr}.${msStr}`,
            formattedFull: `${hrsStr}:${minsStr}:${secsStr}.${msStr}`
        };
    }

    // --- Lap Recording & Analytics ---
    recordLap() {
        if (!this.isRunning) return;

        const currentOverallTime = this.elapsedTime;
        const lapDuration = currentOverallTime - this.lastLapTime;
        this.lastLapTime = currentOverallTime;

        const lapNumber = this.laps.length + 1;
        const lapObj = {
            id: lapNumber,
            duration: lapDuration,
            overall: currentOverallTime
        };

        this.laps.unshift(lapObj); // Insert newest lap at top

        this.playSound('lap');
        this.renderLaps();
        this.updateStats();

        // Update Lap Preview counter
        this.elPreviewLapNum.textContent = this.laps.length + 1;
    }

    updateStats() {
        if (this.laps.length === 0) {
            this.elStatCount.textContent = '0';
            this.elStatFastest.textContent = '--:--.--';
            this.elStatSlowest.textContent = '--:--.--';
            this.elStatAvg.textContent = '--:--.--';
            this.btnExport.disabled = true;
            this.btnClearLaps.disabled = true;
            return;
        }

        this.btnExport.disabled = false;
        this.btnClearLaps.disabled = false;
        this.elStatCount.textContent = this.laps.length;

        // Calculate min, max, avg durations
        let minDuration = Infinity;
        let maxDuration = -Infinity;
        let totalDuration = 0;

        this.laps.forEach(lap => {
            if (lap.duration < minDuration) minDuration = lap.duration;
            if (lap.duration > maxDuration) maxDuration = lap.duration;
            totalDuration += lap.duration;
        });

        const avgDuration = totalDuration / this.laps.length;

        this.elStatFastest.textContent = this.formatTime(minDuration).formattedMain;
        this.elStatSlowest.textContent = this.formatTime(maxDuration).formattedMain;
        this.elStatAvg.textContent = this.formatTime(avgDuration).formattedMain;
    }

    renderLaps() {
        if (this.laps.length === 0) {
            this.elLapsList.innerHTML = `
                <tr class="empty-row" id="empty-state">
                    <td colspan="4">
                        <div class="empty-box">
                            <i data-lucide="clock-4"></i>
                            <p>No laps recorded yet</p>
                            <span>Press Start then click Lap to record splits</span>
                        </div>
                    </td>
                </tr>
            `;
            if (window.lucide) lucide.createIcons();
            return;
        }

        let minDuration = Infinity;
        let maxDuration = -Infinity;

        if (this.laps.length > 1) {
            this.laps.forEach(lap => {
                if (lap.duration < minDuration) minDuration = lap.duration;
                if (lap.duration > maxDuration) maxDuration = lap.duration;
            });
        }

        let rowsHtml = '';
        this.laps.forEach(lap => {
            const timeDur = this.formatTime(lap.duration);
            const timeOverall = this.formatTime(lap.overall);

            let highlightBadge = '';
            if (this.laps.length > 1) {
                if (lap.duration === minDuration) {
                    highlightBadge = `<span class="badge badge-fastest"><i data-lucide="zap"></i> Fastest</span>`;
                } else if (lap.duration === maxDuration) {
                    highlightBadge = `<span class="badge badge-slowest"><i data-lucide="turtle"></i> Slowest</span>`;
                }
            }

            rowsHtml += `
                <tr>
                    <td><strong>#${lap.id}</strong></td>
                    <td>${timeDur.formattedMain}</td>
                    <td>${timeOverall.formattedMain}</td>
                    <td class="text-right">${highlightBadge}</td>
                </tr>
            `;
        });

        this.elLapsList.innerHTML = rowsHtml;
        if (window.lucide) lucide.createIcons();
    }

    clearLaps() {
        if (this.laps.length === 0) return;
        this.laps = [];
        this.lastLapTime = this.elapsedTime;
        this.renderLaps();
        this.updateStats();
        this.elPreviewLapNum.textContent = 1;
        this.playSound('reset');
    }

    exportCSV() {
        if (this.laps.length === 0) return;

        let csvContent = 'data:text/csv;charset=utf-8,Lap Number,Lap Time (ms),Lap Time Formatted,Overall Time Formatted\n';

        // Export in chronological order (Lap 1 first)
        const sortedLaps = [...this.laps].reverse();
        sortedLaps.forEach(lap => {
            const dur = this.formatTime(lap.duration).formattedFull;
            const overall = this.formatTime(lap.overall).formattedFull;
            csvContent += `${lap.id},${lap.duration.toFixed(2)},${dur},${overall}\n`;
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `chrono_laps_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Initialize Application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.chronoApp = new StopwatchApp();
});
