const questions = [
  { topic: 'basics', label: 'Основы', prompt: 'Что покажет эта команда?', code: 'print("Привет, Python!")', options: ['Привет, Python!', 'print', 'Ничего', 'Ошибка'], correct: 0, hint: 'print выводит текст на экран.' },
  { topic: 'basics', label: 'Основы', prompt: 'Какая функция превращает текст в целое число?', options: ['str()', 'int()', 'number()', 'floatText()'], correct: 1, hint: 'int — от слова integer, то есть целое число.' },
  { topic: 'basics', label: 'Основы', prompt: 'Что делает input()?', options: ['Рисует круг', 'Повторяет код', 'Считывает ответ пользователя', 'Останавливает программу'], correct: 2, hint: 'input ждёт, пока пользователь что-то введёт.' },
  { topic: 'basics', label: 'Основы', prompt: 'Какой тип данных хранит текст "котёнок"?', options: ['int', 'str', 'bool', 'list'], correct: 1, hint: 'str — строка, то есть текст.' },
  { topic: 'loops', label: 'Циклы', prompt: 'Сколько раз напечатается число 2?', code: 'for i in range(3):\n    print(2)', options: ['1', '2', '3', '0'], correct: 2, hint: 'range(3) даёт три шага: 0, 1 и 2.' },
  { topic: 'loops', label: 'Циклы', prompt: 'Какой цикл удобен, когда мы знаем количество повторений?', options: ['for', 'if', 'input', 'str'], correct: 0, hint: 'for часто используют вместе с range().' },
  { topic: 'loops', label: 'Циклы', prompt: 'Что делает while?', options: ['Проверяет условие и повторяет код', 'Только печатает текст', 'Создаёт функцию', 'Рисует квадрат'], correct: 0, hint: 'while работает, пока условие истинно.' },
  { topic: 'conditions', label: 'Условия', prompt: 'Что напечатает программа?', code: 'age = 10\nif age < 12:\n    print("Привет!")', options: ['Пока!', 'Привет!', '10', 'Ошибка'], correct: 1, hint: '10 меньше 12, поэтому условие выполняется.' },
  { topic: 'conditions', label: 'Условия', prompt: 'Какое слово начинает проверку условия?', options: ['when', 'check', 'if', 'test'], correct: 2, hint: 'if переводится как «если».' },
  { topic: 'turtle', label: 'Turtle', kind: 'code', prompt: 'Напиши код, который подключает turtle и передвигает черепашку вперёд на 100 шагов.', hint: 'Нужны две команды: import turtle и turtle.forward(100).', checks: [/^import\s+turtle$/m, /turtle\s*\.\s*forward\s*\(\s*100\s*\)/] },
  { topic: 'turtle', label: 'Turtle', kind: 'code', prompt: 'Нарисуй квадрат циклом: четыре раза пройти 60 шагов и повернуть направо на 90 градусов.', hint: 'Используй for i in range(4):, а внутри цикла — turtle.forward(60) и turtle.right(90).', checks: [/^import\s+turtle$/m, /for\s+\w+\s+in\s+range\s*\(\s*4\s*\)\s*:/, /turtle\s*\.\s*forward\s*\(\s*60\s*\)/, /turtle\s*\.\s*right\s*\(\s*90\s*\)/] },
  { topic: 'functions', label: 'Функции', prompt: 'Как объявить функцию в Python?', options: ['function hello():', 'def hello():', 'create hello():', 'fun hello():'], correct: 1, hint: 'def — специальное слово для создания функции.' },
  { topic: 'functions', label: 'Функции', prompt: 'Зачем нужны функции?', options: ['Чтобы переиспользовать набор команд', 'Чтобы выключить компьютер', 'Чтобы заменить числа', 'Чтобы удалить Python'], correct: 0, hint: 'Функцию можно вызвать много раз и не писать код заново.' }
];

const state = { questions: [...questions], index: 0, selected: null, checked: false, score: 0, streak: 0, sound: false, mistakes: [] };
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const letters = ['A', 'Б', 'В', 'Г'];
const questionTitle = $('#question-title');
const codeBlock = $('#code-block');
const codeExercise = $('#code-exercise');
const codeEditor = $('#code-editor');
const codeResult = $('#code-result');
const runCodeButton = $('#run-code-button');
const answers = $('#answers');
const nextButton = $('#next-button');
const feedback = $('#feedback');
const questionNumber = $('#question-number');
const topicPill = $('#topic-pill');
const progressLabel = $('#progress-label');
const progressBar = $('#progress-bar');
const progressMessage = $('#progress-message');
const streakValue = $('#streak-value');
const quizCard = $('#quiz-card');
const resultCard = $('#result-card');
const soundToggle = $('#sound-toggle');
const successDialog = $('#success-dialog');
const successDescription = $('#success-description');
const successClose = $('#success-close');

function showSuccess(message) {
  successDescription.textContent = message;
  if (!successDialog.open) successDialog.showModal();
}
successClose.addEventListener('click', () => successDialog.close());
successDialog.addEventListener('click', (event) => {
  if (event.target === successDialog) successDialog.close();
});
successDialog.addEventListener('close', () => nextButton.focus());

function playTone(correct) {
  if (!state.sound) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const audio = new AudioContext();
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.frequency.value = correct ? 660 : 220;
  oscillator.type = 'sine';
  gain.gain.setValueAtTime(.08, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .18);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + .18);
}

function renderQuestion() {
  const question = state.questions[state.index];
  if (!question) return;
  state.selected = null;
  state.checked = false;
  quizCard.classList.remove('has-selection', 'is-checked', 'is-incorrect');
  $('.question-state').textContent = question.kind === 'code' ? 'напиши и проверь' : 'решай спокойно';
  $('.progress-check').textContent = state.index === 0 ? '○' : '◌';
  questionNumber.textContent = `Вопрос ${String(state.index + 1).padStart(2, '0')}`;
  topicPill.textContent = question.label;
  questionTitle.textContent = question.prompt;
  const isCodeExercise = question.kind === 'code';
  codeBlock.hidden = isCodeExercise || !question.code;
  codeBlock.querySelector('code').textContent = question.code || '';
  codeExercise.hidden = !isCodeExercise;
  codeEditor.value = '';
  codeResult.hidden = true;
  codeResult.textContent = '';
  runCodeButton.disabled = false;
  answers.hidden = isCodeExercise;
  answers.replaceChildren();
  question.options?.forEach((option, optionIndex) => {
    const button = document.createElement('button');
    button.className = 'answer';
    button.type = 'button';
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', 'false');
    button.innerHTML = `<span class="answer-letter">${letters[optionIndex]}</span><span>${option}</span>`;
    button.addEventListener('click', () => selectAnswer(optionIndex));
    answers.append(button);
  });
  feedback.textContent = '';
  feedback.className = 'feedback';
  nextButton.disabled = true;
  nextButton.innerHTML = 'Проверить ответ <span>→</span>';
  updateProgress();
}

function selectAnswer(index) {
  if (state.checked) return;
  state.selected = index;
  $$('.answer').forEach((button, buttonIndex) => {
    const selected = index === buttonIndex;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-checked', String(selected));
  });
  nextButton.disabled = false;
  quizCard.classList.add('has-selection');
}

function checkCode() {
  const question = state.questions[state.index];
  const code = codeEditor.value.trim();
  const passed = question.checks.every((check) => check.test(code));
  codeResult.hidden = false;
  codeResult.className = `code-result ${passed ? 'is-correct' : 'is-wrong'}`;
  codeResult.textContent = passed ? '✓ Отлично! Решение подходит.' : 'Пока не получилось. Проверь подсказку и попробуй ещё раз.';
  if (passed) {
    state.score += 1;
    state.streak += 1;
    state.checked = true;
    feedback.textContent = question.hint;
    feedback.className = 'feedback success';
    nextButton.disabled = false;
    nextButton.innerHTML = state.index === state.questions.length - 1 ? 'Узнать результат <span>→</span>' : 'Следующее задание <span>→</span>';
    runCodeButton.disabled = true;
    playTone(true);
    showSuccess(question.hint);
  } else {
    state.streak = 0;
    feedback.textContent = question.hint;
    feedback.className = 'feedback error';
    playTone(false);
  }
  streakValue.textContent = state.streak;
  quizCard.classList.toggle('is-checked', passed);
  quizCard.classList.toggle('is-incorrect', !passed);
  $('.question-state').textContent = passed ? 'готово' : 'попробуй ещё';
  updateProgress();
}

function checkAnswer() {
  const question = state.questions[state.index];
  const isCorrect = state.selected === question.correct;
  state.checked = true;
  $$('.answer').forEach((button, buttonIndex) => {
    button.disabled = true;
    button.classList.toggle('correct', buttonIndex === question.correct);
    button.classList.toggle('wrong', buttonIndex === state.selected && !isCorrect);
  });
  if (isCorrect) {
    state.score += 1;
    state.streak += 1;
    feedback.textContent = `Верно! ${question.hint}`;
    feedback.className = 'feedback success';
  } else {
    state.streak = 0;
    state.mistakes.push({ question, selected: state.selected });
    feedback.textContent = `Почти! ${question.hint}`;
    feedback.className = 'feedback error';
  }
  streakValue.textContent = state.streak;
  quizCard.classList.toggle('is-checked', isCorrect);
  quizCard.classList.toggle('is-incorrect', !isCorrect);
  $('.question-state').textContent = isCorrect ? 'готово' : 'разберём дальше';
  $('.progress-check').textContent = isCorrect ? '✓' : '↗';
  playTone(isCorrect);
  if (isCorrect) showSuccess(question.hint);
  nextButton.innerHTML = state.index === state.questions.length - 1 ? 'Узнать результат <span>→</span>' : 'Следующий вопрос <span>→</span>';
  updateProgress();
}

function updateProgress() {
  const completed = state.checked ? state.index + 1 : state.index;
  const total = state.questions.length;
  progressLabel.textContent = `${completed} / ${total}`;
  progressBar.style.width = `${(completed / total) * 100}%`;
  progressMessage.textContent = completed === 0 ? 'Начнём маленький квест?' : completed < total ? 'Так держать, идём дальше!' : 'Квест пройден!';
}

function showResult() {
  quizCard.hidden = true;
  resultCard.hidden = false;
  $('#score-value').textContent = state.score;
  const percent = state.score / state.questions.length;
  $('#result-title').textContent = percent >= .8 ? 'Супер результат!' : percent >= .5 ? 'Хорошая попытка!' : 'Продолжай пробовать!';
  $('#result-message').textContent = percent >= .8 ? 'Ты уже уверенно ориентируешься в основах Python.' : 'Ошибки — это подсказки для следующего раунда. Повтори темы и попробуй ещё раз!';
}

function nextQuestion() {
  if (!state.checked) {
    const question = state.questions[state.index];
    if (question.kind === 'code') {
      checkCode();
    } else {
      checkAnswer();
    }
    return;
  }
  if (state.index === state.questions.length - 1) {
    showResult();
    return;
  }
  state.index += 1;
  renderQuestion();
}

function setTopic(topic) {
  $$('.topic-button').forEach((button) => button.classList.toggle('is-active', button.dataset.topic === topic));
  state.questions = topic === 'all' ? [...questions] : questions.filter((question) => question.topic === topic);
  state.index = 0;
  state.score = 0;
  state.streak = 0;
  state.mistakes = [];
  quizCard.hidden = false;
  resultCard.hidden = true;
  renderQuestion();
}

function restart() {
  state.questions = [...questions];
  state.index = 0;
  state.score = 0;
  state.streak = 0;
  state.mistakes = [];
  quizCard.hidden = false;
  resultCard.hidden = true;
  $$('.topic-button').forEach((button) => button.classList.toggle('is-active', button.dataset.topic === 'all'));
  renderQuestion();
}

function reviewMistakes() {
  if (!state.mistakes.length) {
    $('#result-message').textContent = 'Ошибок нет — ты ответил правильно на все вопросы!';
    return;
  }
  const firstMistake = state.mistakes[0];
  state.questions = [firstMistake.question];
  state.index = 0;
  state.score = 0;
  state.mistakes = [];
  quizCard.hidden = false;
  resultCard.hidden = true;
  renderQuestion();
}

$$('.topic-button').forEach((button) => button.addEventListener('click', () => setTopic(button.dataset.topic)));
nextButton.addEventListener('click', nextQuestion);
runCodeButton.addEventListener('click', checkCode);
codeEditor.addEventListener('input', () => {
  if (!state.checked) {
    codeResult.hidden = true;
    codeResult.textContent = '';
  }
});
codeEditor.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') {
    event.preventDefault();
    const start = codeEditor.selectionStart;
    const end = codeEditor.selectionEnd;
    codeEditor.setRangeText('    ', start, end, 'end');
  }
});
$('#restart-button').addEventListener('click', restart);
$('#review-button').addEventListener('click', reviewMistakes);
soundToggle.addEventListener('click', () => {
  state.sound = !state.sound;
  soundToggle.classList.toggle('is-on', state.sound);
  soundToggle.setAttribute('aria-label', state.sound ? 'Выключить звуки' : 'Включить звуки');
});

renderQuestion();
