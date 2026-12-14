# HablaQuest

**HablaQuest** is a full-stack interactive AI Spanish-learning web application featuring **Profe Sol**—an adaptive voice & chat tutor powered by `@google/genai`, strict CEFR leveling (`A1`–`C2`), regional dialect support, interest-driven learning modes, a personal Phrasebook, and Duolingo-style vocabulary/idiom sprints.

## Features

- **5 Practice Modes per Interest:** Free Talk, 3-Objective Roleplay Missions, Hot Takes & Debate, Interactive Story, and 5-Round Duolingo-Style Vocab & Idiom Sprints.
- **Two-Way Interactive Voice:** Browser Speech-to-Text (`es-MX`, `es-419`, `es-ES`, `es-AR`) + Spanish Text-to-Speech with Push-to-Talk, Hands-Free Auto-Listen, `0.75x` Slow Tutor speed, and Listening Challenge (blurred text) mode, built on a modular `VoiceTransportAdapter` ready for `gemini-4-live` WebSockets.
- **CEFR Calibration & AI Placement Check:** Strict `A1`–`C2` calibration plus an interactive 5-question AI Placement Evaluator.
- **In-Chat Flow-First Coaching:** Collapsible Gentle Corrections, Spotlight Word/Idiom cards with 1-click Phrasebook saving, and Suggested Replies.
- **Gamification & Data Portability:** Daily Streak, Total XP & Rank Badges, Daily XP Ring, Unlockable Achievements, "Quiz Me on Saved Words", and JSON Progress Export/Import.

---

## Prerequisites

- **Node.js** `>= 20.0.0`
- Either a **Gemini API Key** (Google AI Studio) OR a **Google Cloud Project** with Vertex AI API enabled.

---

## Quick Start

### 1. Install Dependencies

```bash
npm install
