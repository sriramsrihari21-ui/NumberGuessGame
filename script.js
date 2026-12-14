"use strict";

const form = document.querySelector("#guess-form");
const input = document.querySelector("#guess-input");
const feedback = document.querySelector("#feedback");
const attemptCount = document.querySelector("#attempt-count");
const attemptLabel = document.querySelector("#attempt-label");
const restartButton = document.querySelector("#restart-button");
const guessButton = form.querySelector('button[type="submit"]');

let secretNumber;
let attempts;
let gameOver;

function startGame() {
  secretNumber = Math.floor(Math.random() * 100) + 1;
  attempts = 0;
  gameOver = false;
  attemptCount.textContent = "0";
  attemptLabel.textContent = "attempts";
  feedback.textContent = "Take your first shot. Trust your instincts.";
  feedback.dataset.state = "";
  input.value = "";
  input.disabled = false;
  guessButton.disabled = false;
  input.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (gameOver) {
    return;
  }

  const guess = Number(input.value);

  if (!input.value.trim() || !Number.isInteger(guess) || guess < 1 || guess > 100) {
    feedback.textContent = "Enter a whole number between 1 and 100.";
    feedback.dataset.state = "error";
    input.focus();
    return;
  }

  attempts += 1;
  attemptCount.textContent = String(attempts);
  attemptLabel.textContent = attempts === 1 ? "attempt" : "attempts";

  if (guess === secretNumber) {
    feedback.textContent = `You got it! The number was ${secretNumber}.`;
    feedback.dataset.state = "won";
    gameOver = true;
    input.disabled = true;
    guessButton.disabled = true;
  } else if (guess > secretNumber) {
    feedback.textContent = "Too high — try a little lower.";
    feedback.dataset.state = "high";
  } else {
    feedback.textContent = "Too low — try a little higher.";
    feedback.dataset.state = "low";
  }

  if (!gameOver) {
    input.select();
  }
});

restartButton.addEventListener("click", startGame);

startGame();
