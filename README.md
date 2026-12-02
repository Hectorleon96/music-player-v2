# Music Player V2

A lightweight music player built with vanilla HTML, CSS, and JavaScript, using native browser APIs without frameworks, external dependencies, or build tools.

The project focuses on understanding and working directly with the browser's capabilities, from audio playback and file handling to real-time audio analysis and Canvas rendering.

## Features

- **Audio playback:** Play, pause, and stop audio.
- **Local files:** Load audio files directly from the user's device.
- **Example tracks:** Select from a small collection of built-in tracks.
- **Playback controls:** Volume adjustment, repeat mode, and keyboard shortcuts.
- **Progress control:** Seek through tracks, with current time and duration display.
- **A–B loop:** Define two playback points and automatically repeat the selected interval.
- **Audio visualization:** A real-time frequency visualizer rendered with Canvas.
- **Persistent settings:** Preserve selected preferences using Local Storage.
- **Responsive interface:** Layout adapted for desktop, tablet, and mobile screens.

## Technologies & Browser APIs

The project uses browser-native technologies and APIs:

- **HTML5** — Document structure and native audio elements.
- **CSS3** — Layout, styling, and responsive design.
- **JavaScript** — Application logic, state handling, and DOM manipulation.
- **HTMLAudioElement** — Audio playback and playback controls.
- **Web Audio API** — Audio analysis through `AudioContext` and `AnalyserNode`.
- **Canvas API** — Rendering the real-time frequency visualizer.
- **File API** — Reading audio files selected from the local device.
- **URL API** — Creating and releasing object URLs for local audio files.
- **Local Storage** — Persisting user preferences.
- **Proxy** — Managing state changes and their corresponding UI updates.
- **requestAnimationFrame** — Updating the visualizer efficiently.

## Technical Highlights

- Real-time audio frequency analysis using the Web Audio API.
- Custom A–B playback loop with configurable start and end points.
- Progress bar interaction, seeking, and visual loop indicators.
- Local audio file handling without uploading files to an external service.
- Responsive interface built without CSS frameworks.
- No third-party JavaScript dependencies or build pipeline.

## Project Philosophy

This project is part of my approach to recreational programming and software craftsmanship.

Rather than introducing abstractions or dependencies by default, I prefer to understand the underlying mechanisms and use the tools that are actually needed to solve a problem.

Working directly with browser APIs provides an opportunity to explore how things work, experiment with their behavior, and gain a better understanding of the platform itself.

This does not mean avoiding frameworks or libraries altogether. It means understanding the problem first, choosing the appropriate tools, and being able to reason about the solutions being built.

The goal is not simply to make something work, but to understand how and why it works.

## Getting Started

No installation, dependencies, or build process are required.

1. Clone or download this repository.
2. Start a local HTTP server from the project directory.
3. Open the provided local URL in a modern browser.
4. Load a local audio file or select one of the example tracks.

**Development note:** The project should be served over HTTP during development rather than opened directly through `file://`. Browsers may restrict local resource loading when using the `file://` protocol, which can prevent the example audio tracks from loading correctly.

Some audio formats may depend on the browser's codec support.

## Project Goals

- Explore native browser APIs through practical implementation.
- Develop a better understanding of audio playback and digital audio analysis.
- Practice building interactive interfaces with vanilla JavaScript.
- Keep the implementation focused, understandable, and free from unnecessary complexity.

## Example Songs

1. https://pixabay.com/music/meditationspiritual-no-copyright-music-528321/

2. https://pixabay.com/music/funk-no-copyright-music-201745/
