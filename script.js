// ── QUESTIONS ──
const questions = [
  {
    q: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    answer: 1
  },
  {
    q: "How many continents are there on Earth?",
    options: ["5", "6", "7", "8"],
    answer: 2
  },
  {
    q: "What is the capital city of Japan?",
    options: ["Beijing", "Seoul", "Bangkok", "Tokyo"],
    answer: 3
  },
  {
    q: "Which gas do plants absorb from the atmosphere?",
    options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
    answer: 2
  },
  {
    q: "Who painted the Mona Lisa?",
    options: ["Vincent van Gogh", "Pablo Picasso", "Michelangelo", "Leonardo da Vinci"],
    answer: 3
  },
  {
    q: "What is the largest ocean on Earth?",
    options: ["Atlantic Ocean", "Indian Ocean", "Pacific Ocean", "Arctic Ocean"],
    answer: 2
  },
  {
    q: "How many sides does a hexagon have?",
    options: ["5", "6", "7", "8"],
    answer: 1
  },
  {
    q: "Which country is the largest by land area?",
    options: ["China", "USA", "Canada", "Russia"],
    answer: 3
  },
  {
    q: "What is the chemical symbol for Gold?",
    options: ["Go", "Gd", "Au", "Ag"],
    answer: 2
  },
  {
    q: "Which animal is the fastest on land?",
    options: ["Lion", "Cheetah", "Horse", "Leopard"],
    answer: 1
  }
];

// ── STATE ──
let currentQ    = 0;
let score       = 0;
let timerInterval = null;
let timeLeft    = 20;
let answered    = false;
let userAnswers = [];

const TIMER_MAX   = 20;
const CIRCUMFERENCE = 2 * Math.PI * 18; // r=18

// ── SCREEN HELPERS ──
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ── START ──
function startQuiz() {
  currentQ    = 0;
  score       = 0;
  userAnswers = [];
  showScreen('quiz-screen');
  loadQuestion();
}

// ── LOAD QUESTION ──
function loadQuestion() {
  answered = false;
  const q = questions[currentQ];

  // Update UI
  document.getElementById('q-counter').textContent  = `Question ${currentQ + 1} of ${questions.length}`;
  document.getElementById('q-number').textContent   = `Q${currentQ + 1}`;
  document.getElementById('q-text').textContent     = q.q;
  document.getElementById('score-display').textContent = score;
  document.getElementById('btn-next').style.display = 'none';

  // Progress bar
  const pct = ((currentQ) / questions.length) * 100;
  document.getElementById('progress-bar').style.width = pct + '%';

  // Render options
  const grid = document.getElementById('options-grid');
  grid.innerHTML = '';
  const labels = ['A', 'B', 'C', 'D'];
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.innerHTML = `<span class="option-label">${labels[i]}</span>${opt}`;
    btn.onclick = () => selectAnswer(i, btn);
    grid.appendChild(btn);
  });

  // Animate card
  const card = document.getElementById('question-card');
  card.style.animation = 'none';
  void card.offsetWidth;
  card.style.animation = 'slideIn .4s ease both';

  // Start timer
  startTimer();
}

// ── TIMER ──
function startTimer() {
  clearInterval(timerInterval);
  timeLeft = TIMER_MAX;
  updateTimerUI();

  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerUI();
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      if (!answered) timeUp();
    }
  }, 1000);
}

function updateTimerUI() {
  const circle = document.getElementById('timer-circle');
  const text   = document.getElementById('timer-text');
  const pct    = timeLeft / TIMER_MAX;
  const offset = CIRCUMFERENCE * (1 - pct);

  circle.style.strokeDashoffset = offset;
  text.textContent = timeLeft;

  // Color warning
  if (timeLeft <= 5) {
    circle.style.stroke = '#FF4D6D';
    text.style.color    = '#FF4D6D';
  } else if (timeLeft <= 10) {
    circle.style.stroke = '#FFD93D';
    text.style.color    = '#FFD93D';
  } else {
    circle.style.stroke = '#4CC9F0';
    text.style.color    = '#1a1a2e';
  }
}

function timeUp() {
  answered = true;
  userAnswers.push({ q: currentQ, chosen: -1, correct: false });
  revealAnswer();
  document.getElementById('btn-next').style.display = 'block';
}

// ── SELECT ANSWER ──
function selectAnswer(index, btn) {
  if (answered) return;
  answered = true;
  clearInterval(timerInterval);

  const correct = questions[currentQ].answer;
  const isRight = index === correct;

  if (isRight) {
    score++;
    btn.classList.add('correct');
    launchConfetti(8);
  } else {
    btn.classList.add('wrong');
  }

  userAnswers.push({ q: currentQ, chosen: index, correct: isRight });
  revealAnswer(index);
  document.getElementById('btn-next').style.display = 'block';
}

function revealAnswer(chosen) {
  const correct = questions[currentQ].answer;
  const btns    = document.querySelectorAll('.option-btn');

  btns.forEach((btn, i) => {
    btn.disabled = true;
    if (i === correct && i !== chosen) btn.classList.add('reveal');
  });
}

// ── NEXT QUESTION ──
function nextQuestion() {
  currentQ++;
  if (currentQ >= questions.length) {
    showResult();
  } else {
    loadQuestion();
  }
}

// ── RESULT ──
function showResult() {
  showScreen('result-screen');
  document.getElementById('progress-bar').style.width = '100%';

  const pct = score / questions.length;
  document.getElementById('result-score').textContent = `${score} / ${questions.length}`;

  // Emoji & message
  let emoji, title, msg;
  if (pct === 1)        { emoji = '🏆'; title = 'Perfect Score!';  msg = 'You\'re an absolute genius! 10/10!'; launchConfetti(40); }
  else if (pct >= 0.8)  { emoji = '🎉'; title = 'Outstanding!';    msg = 'Almost flawless — brilliant work!'; launchConfetti(25); }
  else if (pct >= 0.6)  { emoji = '😎'; title = 'Great Job!';      msg = 'Solid knowledge — keep it up!'; }
  else if (pct >= 0.4)  { emoji = '🤔'; title = 'Not Bad!';        msg = 'Good effort! A little more study time won\'t hurt.'; }
  else                  { emoji = '😅'; title = 'Keep Trying!';     msg = 'Don\'t give up! Every quiz makes you smarter.'; }

  document.getElementById('result-emoji').textContent   = emoji;
  document.getElementById('result-title').textContent   = title;
  document.getElementById('result-message').textContent = msg;

  // Animate result bar
  setTimeout(() => {
    document.getElementById('result-bar').style.width = (pct * 100) + '%';
  }, 300);

  // Answer Review
  const review = document.getElementById('answer-review');
  review.innerHTML = '<p class="review-title">📋 Answer Review</p>';
  userAnswers.forEach(a => {
    const q    = questions[a.q];
    const div  = document.createElement('div');
    div.className = `review-item ${a.correct ? 'r-correct' : 'r-wrong'}`;
    const chosenText = a.chosen === -1 ? 'Time\'s up!' : q.options[a.chosen];
    div.innerHTML = `
      <span class="review-icon">${a.correct ? '✅' : '❌'}</span>
      <span class="review-text">
        ${q.q}
        <span class="review-answer">
          ${a.correct ? '✓ ' + q.options[a.answer] : '✗ You said: ' + chosenText + ' | Correct: ' + q.options[a.answer]}
        </span>
      </span>
    `;
    review.appendChild(div);
  });
}

// ── RESTART ──
function restartQuiz() {
  showScreen('start-screen');
}

// ── SHARE ──
function shareScore() {
  const text = `I scored ${score}/10 on BrainPop! General Knowledge Quiz 🧠⚡ Can you beat me?`;
  if (navigator.share) {
    navigator.share({ title: 'BrainPop! Quiz', text });
  } else {
    navigator.clipboard.writeText(text);
    alert('Score copied to clipboard! 📋');
  }
}

// ── CONFETTI ──
function launchConfetti(count) {
  const container = document.getElementById('confetti-container');
  const colors = ['#FFD93D','#FF6B9D','#C77DFF','#4CC9F0','#06D6A0','#FF4D6D'];

  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.left     = Math.random() * 100 + 'vw';
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.width    = (Math.random() * 8 + 6) + 'px';
    el.style.height   = (Math.random() * 8 + 6) + 'px';
    el.style.borderRadius = Math.random() > .5 ? '50%' : '2px';
    el.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
    el.style.animationDelay   = (Math.random() * .5) + 's';
    container.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }
}