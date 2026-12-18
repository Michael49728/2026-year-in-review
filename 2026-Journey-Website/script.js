(() => {
  'use strict';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
  }
  const bar = document.getElementById('reading-progress');
  const chapters = [...document.querySelectorAll('[data-section]')];
  let framePending = false;
  function updatePosition() {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = `${total > 0 ? Math.min(100, Math.max(0, window.scrollY / total * 100)) : 0}%`;
    let active = null;
    for (const link of chapters) {
      const section = document.getElementById(link.dataset.section);
      if (section.getBoundingClientRect().top <= window.innerHeight * .45) active = link;
    }
    chapters.forEach((link) => {
      link.classList.toggle('active', link === active);
      if (link === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    framePending = false;
  }
  function requestUpdate() {
    if (!framePending) { framePending = true; requestAnimationFrame(updatePosition); }
  }
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  updatePosition();

  const hobbies = {
    soccer: 'A break from the screen and a chance to enjoy the game.',
    table: 'A fast-paced way to spend time with others and sharpen focus.',
    chess: 'A hobby that rewards planning, patience and thinking ahead.',
    music: 'A creative part of everyday life and an inspiration for the choir project.'
  };
  document.querySelectorAll('[data-hobby]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-hobby]').forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
      document.getElementById('hobby-detail').textContent = hobbies[button.dataset.hobby];
    });
  });

  const questions = [
    { prompt: 'What does DNS help computers do?', options: ['Find domain names’ IP addresses', 'Create images', 'Charge batteries', 'Encrypt every file'], answer: 0, explanation: 'DNS translates names into network addresses.' },
    { prompt: 'Which chess piece moves in an L shape?', options: ['Bishop', 'Rook', 'Knight', 'King'], answer: 2, explanation: 'The knight moves two squares in one direction and one perpendicular.' },
    { prompt: 'What does Git primarily help developers manage?', options: ['Website colors', 'Changes to source code', 'Screen brightness', 'Wi-Fi passwords'], answer: 1, explanation: 'Git tracks versions and changes in a project.' }
  ];
  const progress = document.getElementById('quiz-progress');
  const question = document.getElementById('question');
  const answers = document.getElementById('answers');
  const feedback = document.getElementById('quiz-feedback');
  const next = document.getElementById('quiz-next');
  let index = 0, score = 0, selected = false, finished = false;
  function renderQuestion() {
    selected = false;
    finished = false;
    const current = questions[index];
    progress.textContent = `Question ${index + 1} of ${questions.length}`;
    question.textContent = current.prompt;
    answers.replaceChildren();
    feedback.textContent = '';
    next.hidden = true;
    current.options.forEach((option, optionIndex) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = option;
      button.addEventListener('click', () => {
        if (selected) return;
        selected = true;
        const correct = optionIndex === current.answer;
        if (correct) score++;
        [...answers.children].forEach((answerButton, i) => {
          answerButton.disabled = true;
          if (i === current.answer) answerButton.classList.add('correct');
          if (i === optionIndex && !correct) answerButton.classList.add('incorrect');
        });
        feedback.textContent = (correct ? 'Correct! ' : 'Good try. ') + current.explanation;
        next.textContent = index === questions.length - 1 ? 'See score' : 'Next question';
        next.hidden = false;
        next.focus();
      });
      answers.appendChild(button);
    });
  }
  next.addEventListener('click', () => {
    if (finished) { index = 0; score = 0; renderQuestion(); answers.firstChild.focus(); return; }
    if (!selected) return;
    index++;
    if (index < questions.length) { renderQuestion(); answers.firstChild.focus(); }
    else {
      finished = true;
      progress.textContent = 'Round complete';
      question.textContent = `You scored ${score} out of ${questions.length}!`;
      answers.replaceChildren();
      feedback.textContent = 'Thanks for playing this small browser-based demo.';
      next.textContent = 'Play again';
      next.focus();
    }
  });
  renderQuestion();
})();
