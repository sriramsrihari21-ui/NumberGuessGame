"use strict";

const form = document.querySelector("#guess-form");
const input = document.querySelector("#guess-input");
const feedback = document.querySelector("#feedback");
const attemptCount = document.querySelector("#attempt-count");
const attemptLabel = document.querySelector("#attempt-label");
const scoreCount = document.querySelector("#score-count");
const restartButton = document.querySelector("#restart-button");
const startButton = document.querySelector("#start-button");
const rangeMax = document.querySelector("#range-max");
const rangeNote = document.querySelector("#range-note");
const leaderboardList = document.querySelector("#leaderboard-list");
const leaderboardStatus = document.querySelector("#leaderboard-status");
const difficultyOptions = document.querySelectorAll('input[name="difficulty"]');
const guessButton = form.querySelector('button[type="submit"]');

const LEADERBOARD_KEY = "number-guess-leaderboard";
const difficulties = {
  easy: { max: 50, name: "Easy" },
  medium: { max: 100, name: "Medium" },
  hard: { max: 500, name: "Hard" }
};

let maxNumber;
let secretNumber;
let attempts;
let score;
let gameOver;
let gameStarted;
let leaderboard = [];
let leaderboardAvailable = true;

function isLeaderboardEntry(entry) {
  return entry !== null
    && typeof entry === "object"
    && Number.isInteger(entry.score)
    && entry.score >= 0
    && entry.score <= 100
    && Number.isInteger(entry.attempts)
    && entry.attempts > 0
    && Object.values(difficulties).some((difficulty) => difficulty.name === entry.difficulty);
}

function renderLeaderboard() {
  leaderboardList.replaceChildren();

  if (leaderboard.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "leaderboard-empty";
    emptyMessage.textContent = "Win a game to add your first score.";
    leaderboardList.append(emptyMessage);
    return;
  }

  for (const [index, entry] of leaderboard.entries()) {
    const row = document.createElement("li");
    row.className = "leaderboard-row";

    const rank = document.createElement("span");
    rank.className = "leaderboard-rank";
    rank.textContent = String(index + 1).padStart(2, "0");

    const details = document.createElement("span");
    details.className = "leaderboard-details";

    const difficulty = document.createElement("strong");
    difficulty.className = "leaderboard-difficulty";
    difficulty.textContent = entry.difficulty;

    const attemptsText = document.createElement("span");
    attemptsText.className = "leaderboard-attempts";
    attemptsText.textContent = `${entry.attempts} ${entry.attempts === 1 ? "guess" : "guesses"}`;

    const points = document.createElement("strong");
    points.className = "leaderboard-score";
    points.textContent = `${entry.score} pts`;

    details.append(difficulty, attemptsText);
    row.append(rank, details, points);
    leaderboardList.append(row);
  }
}

function loadLeaderboard() {
  let savedScores;

  try {
    savedScores = localStorage.getItem(LEADERBOARD_KEY);
  } catch {
    leaderboardAvailable = false;
    leaderboardStatus.textContent = "Leaderboard storage is unavailable in this browser.";
    renderLeaderboard();
    return;
  }

  if (savedScores === null) {
    renderLeaderboard();
    return;
  }

  let parsedScores;
  try {
    parsedScores = JSON.parse(savedScores);
  } catch {
    leaderboardAvailable = false;
    leaderboardStatus.textContent = "Saved leaderboard data is invalid and could not be loaded.";
    renderLeaderboard();
    return;
  }

  if (!Array.isArray(parsedScores) || !parsedScores.every(isLeaderboardEntry)) {
    leaderboardAvailable = false;
    leaderboardStatus.textContent = "Saved leaderboard data is invalid and could not be loaded.";
    renderLeaderboard();
    return;
  }

  leaderboard = parsedScores
    .sort((first, second) => second.score - first.score)
    .slice(0, 5);
  renderLeaderboard();
}

function saveWinningScore() {
  if (!leaderboardAvailable) {
    return;
  }

  const difficulty = getSelectedDifficulty();
  leaderboard = [...leaderboard, { score, difficulty: difficulty.name, attempts }]
    .sort((first, second) => second.score - first.score)
    .slice(0, 5);

  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(leaderboard));
  } catch {
    leaderboardAvailable = false;
    leaderboardStatus.textContent = "Your score was won, but the leaderboard couldn't be saved in this browser.";
    return;
  }

  leaderboardStatus.textContent = "Scores are saved in this browser.";
  renderLeaderboard();
}

function getSelectedDifficulty() {
  const selected = document.querySelector('input[name="difficulty"]:checked');
  return difficulties[selected.value];
}

function prepareGame() {
  const difficulty = getSelectedDifficulty();
  maxNumber = difficulty.max;
  rangeMax.textContent = String(maxNumber);
  rangeNote.textContent = `01 — ${maxNumber}`;
  input.max = String(maxNumber);
  attempts = 0;
  score = 100;
  gameStarted = false;
  gameOver = true;
  attemptCount.textContent = "0";
  attemptLabel.textContent = "attempts";
  scoreCount.textContent = String(score);
  feedback.textContent = `${difficulty.name} selected. Start your game when you're ready.`;
  feedback.dataset.state = "";
  input.value = "";
  input.disabled = true;
  guessButton.disabled = true;
  form.hidden = true;
  startButton.hidden = false;
  restartButton.hidden = true;
}

function startGame() {
  secretNumber = Math.floor(Math.random() * maxNumber) + 1;
  attempts = 0;
  score = 100;
  gameStarted = true;
  gameOver = false;
  attemptCount.textContent = "0";
  attemptLabel.textContent = "attempts";
  scoreCount.textContent = String(score);
  feedback.textContent = "Take your first shot. Trust your instincts.";
  feedback.dataset.state = "";
  input.value = "";
  input.disabled = false;
  guessButton.disabled = false;
  form.hidden = false;
  startButton.hidden = true;
  restartButton.hidden = false;
  input.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!gameStarted || gameOver) {
    return;
  }

  const guess = Number(input.value);

  if (!input.value.trim() || !Number.isInteger(guess) || guess < 1 || guess > maxNumber) {
    feedback.textContent = `Enter a whole number between 1 and ${maxNumber}.`;
    feedback.dataset.state = "error";
    input.focus();
    return;
  }

  attempts += 1;
  attemptCount.textContent = String(attempts);
  attemptLabel.textContent = attempts === 1 ? "attempt" : "attempts";

  if (guess === secretNumber) {
    feedback.textContent = `You got it! The number was ${secretNumber}. Final score: ${score} points.`;
    feedback.dataset.state = "won";
    gameOver = true;
    input.disabled = true;
    guessButton.disabled = true;
    saveWinningScore();
  } else if (guess > secretNumber) {
    score = Math.max(0, score - 5);
    scoreCount.textContent = String(score);
    feedback.textContent = "Too high — try a little lower.";
    feedback.dataset.state = "high";
  } else {
    score = Math.max(0, score - 5);
    scoreCount.textContent = String(score);
    feedback.textContent = "Too low — try a little higher.";
    feedback.dataset.state = "low";
  }

  if (!gameOver) {
    input.select();
  }
});

for (const option of difficultyOptions) {
  option.addEventListener("change", prepareGame);
}

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);

loadLeaderboard();
prepareGame();
