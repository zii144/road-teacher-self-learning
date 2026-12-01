const LETTERS = ['A', 'B', 'C', 'D'];
const STORAGE_KEY = 'org-training-quiz-v2';
let state = { current: 0, answers: {}, submitted: {} };
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  if (saved && saved.answers) state = saved;
} catch (e) {}

const $ = (s) => document.querySelector(s);
const els = {
  qid: $('#qid'),
  qtype: $('#qtype'),
  question: $('#question'),
  qmeta: $('#qmeta'),
  options: $('#options'),
  feedback: $('#feedback'),
  prev: $('#prevBtn'),
  next: $('#nextBtn'),
  submit: $('#submitBtn'),
  progressBar: $('#progressBar'),
  progressText: $('#progressText'),
  scoreText: $('#scoreText'),
  sectionNav: $('#sectionList'),
  quizCard: $('#quizCard'),
  resultCard: $('#resultCard'),
  finalScore: $('#finalScore'),
  resultText: $('#resultText'),
  resultTitle: $('#resultTitle'),
  scoreRing: $('#scoreRing'),
  reviewList: $('#reviewList'),
};

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
function answeredCount() {
  return Object.keys(state.submitted).length;
}
function correctCount() {
  return Object.entries(state.submitted).filter(
    ([i]) => state.answers[i] === QUESTIONS[i].answer
  ).length;
}
function sectionStats(sectionKey) {
  const indexes = QUESTIONS.map((q, i) => (q.section === sectionKey ? i : -1)).filter(
    (i) => i >= 0
  );
  const total = indexes.length;
  const done = indexes.filter((i) => state.submitted[i]).length;
  const wrong = indexes.filter(
    (i) => state.submitted[i] && state.answers[i] !== QUESTIONS[i].answer
  ).length;
  return { total, done, wrong };
}

function sectionStatus(sectionKey) {
  const { total, done, wrong } = sectionStats(sectionKey);
  const pct = total ? Math.round((done / total) * 100) : 0;
  if (done === 0) return { key: 'idle', label: '尚未開始', pct: 0, total, showBar: false };
  if (done < total)
    return { key: 'progress', label: `${done} / ${total}`, pct, total, showBar: true };
  if (wrong > 0) return { key: 'red', label: '需複習', pct: 100, total, showBar: false };
  return { key: 'green', label: '全對', pct: 100, total, showBar: false };
}

function renderNav() {
  Object.entries(SECTION_TITLES).forEach(([key, title]) => {
    const b = document.createElement('button');
    b.className = 'section-btn status-idle';
    b.dataset.section = key;
    b.type = 'button';
    b.innerHTML = `<span class="sec-mark" aria-hidden="true"></span><span class="sec-id">${key}</span><span class="sec-title">${title}</span><span class="sec-aside"><span class="status-tag">尚未開始</span><span class="sec-count"></span></span><span class="sec-bar" aria-hidden="true"><i></i></span>`;
    b.onclick = () => {
      const i = QUESTIONS.findIndex((q) => q.section === key);
      state.current = i;
      save();
      render();
      scrollToQuiz();
      triggerQuizEnter(1);
    };
    els.sectionNav.appendChild(b);
  });
  updateSectionStatuses();
}

function updateSectionStatuses() {
  document.querySelectorAll('.section-btn').forEach((b) => {
    const status = sectionStatus(b.dataset.section);
    b.classList.remove(
      'status-idle',
      'status-progress',
      'status-green',
      'status-red',
      'has-progress'
    );
    if (status.key) b.classList.add(`status-${status.key}`);
    if (status.showBar) b.classList.add('has-progress');
    const tag = b.querySelector('.status-tag');
    const count = b.querySelector('.sec-count');
    const bar = b.querySelector('.sec-bar > i');
    if (tag) {
      tag.textContent = status.label;
      tag.hidden = status.key === 'idle';
    }
    if (count) {
      count.textContent = `${status.total} 題`;
      count.hidden = status.key !== 'idle';
    }
    if (bar) bar.style.width = `${status.pct}%`;
  });
}

function currentQ() {
  return QUESTIONS[state.current];
}
function render() {
  els.resultCard.classList.remove('show');
  els.quizCard.classList.remove('hidden');
  const q = currentQ();
  els.qid.textContent = q.id;
  els.qtype.textContent = typeLabel(q.type);
  els.question.textContent = q.question;
  els.qmeta.textContent = `${q.section}. ${SECTION_TITLES[q.section]}｜第 ${state.current + 1} / ${QUESTIONS.length} 題`;
  els.options.innerHTML = '';
  const chosen = state.answers[state.current];
  const submitted = state.submitted[state.current];
  q.options.forEach((txt, i) => {
    const lab = document.createElement('label');
    lab.className = 'option';
    if (chosen === i) lab.classList.add('selected');
    if (submitted) {
      lab.classList.add('disabled');
      if (i === q.answer) lab.classList.add('correct');
      else if (i === chosen) lab.classList.add('wrong');
    }
    lab.innerHTML = `<input type="radio" name="answer" value="${i}" ${chosen === i ? 'checked' : ''} ${submitted ? 'disabled' : ''}><span class="letter">${LETTERS[i]}</span><span>${txt}</span>`;
    if (!submitted)
      lab.onclick = () => {
        state.answers[state.current] = i;
        save();
        render();
      };
    els.options.appendChild(lab);
  });
  if (submitted) {
    const ok = chosen === q.answer;
    els.feedback.className = 'feedback show ' + (ok ? 'good' : 'bad');
    els.feedback.innerHTML = `<strong>${ok ? '答對了' : '答錯了｜正確答案：' + LETTERS[q.answer]}</strong>${q.explanation}`;
    els.submit.textContent = '已確認';
    els.submit.disabled = true;
  } else {
    els.feedback.className = 'feedback';
    els.feedback.innerHTML = '';
    els.submit.textContent = '確認答案';
    els.submit.disabled = chosen === undefined;
  }
  els.prev.disabled = state.current === 0;
  els.next.disabled = state.current === QUESTIONS.length - 1;
  document
    .querySelectorAll('.section-btn')
    .forEach((b) => b.classList.toggle('active', b.dataset.section === q.section));
  updateProgress();
}
function typeLabel(t) {
  return (
    { 觀: '觀念題', 操: '操作題', 情: '情境題', 陷: '常見錯誤題' }[t] || t
  );
}
function updateProgress() {
  const a = answeredCount(),
    c = correctCount();
  const p = (a / QUESTIONS.length) * 100;
  els.progressBar.style.width = p + '%';
  els.progressText.textContent = `已完成 ${a} / ${QUESTIONS.length}`;
  els.scoreText.textContent = `${c} / ${a} 正確`;
  updateSectionStatuses();
}
function submit() {
  if (state.submitted[state.current]) return;
  if (state.answers[state.current] === undefined) return;
  state.submitted[state.current] = true;
  save();
  render();
  if (answeredCount() === QUESTIONS.length) setTimeout(showResult, 250);
}
function move(delta) {
  const n = Math.min(QUESTIONS.length - 1, Math.max(0, state.current + delta));
  if (n !== state.current) {
    state.current = n;
    save();
    render();
    scrollToQuiz();
    triggerQuizEnter(delta);
  }
}
function resetPageScroll() {
  const html = document.documentElement;
  const prev = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  html.scrollTop = 0;
  document.body.scrollTop = 0;
  html.style.scrollBehavior = prev;
}

function prefersReducedMotion() {
  return (
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function triggerTabEnter(app) {
  if (!app || prefersReducedMotion()) return;
  app.classList.remove('tab-enter');
  void app.offsetWidth;
  app.classList.add('tab-enter');
  window.clearTimeout(triggerTabEnter._t);
  triggerTabEnter._t = window.setTimeout(() => {
    app.classList.remove('tab-enter');
  }, 320);
}

function triggerQuizEnter(direction) {
  const card = els.quizCard;
  if (!card || prefersReducedMotion() || card.classList.contains('hidden')) return;
  card.classList.remove('quiz-enter', 'quiz-enter-back');
  void card.offsetWidth;
  card.classList.add(direction < 0 ? 'quiz-enter-back' : 'quiz-enter');
  window.clearTimeout(triggerQuizEnter._t);
  triggerQuizEnter._t = window.setTimeout(() => {
    card.classList.remove('quiz-enter', 'quiz-enter-back');
  }, 300);
}

function setMobileTab(tab) {
  const app = document.querySelector('.app');
  if (!app) return;
  const allowed = ['sections', 'intro', 'quiz'];
  const next = allowed.includes(tab) ? tab : 'quiz';
  const changed = app.dataset.mobileTab !== next;
  app.dataset.mobileTab = next;
  document.querySelectorAll('.mobile-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === next);
  });
  if (changed) {
    resetPageScroll();
    requestAnimationFrame(() => resetPageScroll());
    triggerTabEnter(app);
  }
}

function scrollToQuiz() {
  setMobileTab('quiz');
  resetPageScroll();
}
function showResult() {
  const a = answeredCount(),
    c = correctCount();
  if (a < QUESTIONS.length) return;
  els.quizCard.classList.add('hidden');
  els.resultCard.classList.add('show');
  updateProgress();
  const pct = Math.round((c / QUESTIONS.length) * 100);
  els.finalScore.textContent = pct + '%';
  els.scoreRing.style.background = `conic-gradient(var(--accent) ${pct * 3.6}deg,#e9edf4 0deg)`;
  els.resultTitle.textContent =
    pct >= 90
      ? '非常熟悉 ORG 流程'
      : pct >= 75
        ? '已具備上線操作基礎'
        : pct >= 60
          ? '基本流程已掌握'
          : '建議先複習核心流程';
  els.resultText.textContent = `答對 ${c} / ${QUESTIONS.length} 題；答錯 ${QUESTIONS.length - c} 題。建議優先檢討匹配、刪除限制、個資與成果採計規則。`;
}
function reviewWrong() {
  const wrong = QUESTIONS.map((q, i) => ({ q, i })).filter(
    (x) => state.answers[x.i] !== x.q.answer
  );
  els.reviewList.innerHTML = '';
  wrong.forEach(({ q, i }) => {
    const d = document.createElement('div');
    d.className = 'review-item card';
    d.innerHTML = `<b>${q.id}｜${q.question}</b><div class="review-answer">你的答案：${LETTERS[state.answers[i]] || '未作答'}　｜　正確答案：${LETTERS[q.answer]}</div><div style="margin-top:6px">${q.explanation}</div>`;
    d.onclick = () => {
      state.current = i;
      save();
      els.resultCard.classList.remove('show');
      els.reviewList.classList.remove('show');
      els.quizCard.classList.remove('hidden');
      render();
      scrollToQuiz();
    };
    els.reviewList.appendChild(d);
  });
  els.reviewList.classList.add('show');
  els.reviewList.scrollIntoView({ behavior: 'smooth' });
}
function resetAll() {
  if (!confirm('確定要清除目前作答紀錄並重新開始嗎？')) return;
  state = { current: 0, answers: {}, submitted: {} };
  localStorage.removeItem(STORAGE_KEY);
  els.reviewList.classList.remove('show');
  render();
  scrollToQuiz();
}

const mobileTipModal = $('#mobileTipModal');
const mobileTipOk = $('#mobileTipOk');

function closeMobileTip() {
  if (!mobileTipModal) return;
  mobileTipModal.classList.remove('show');
  mobileTipModal.setAttribute('aria-hidden', 'true');
}

function openMobileTip() {
  if (!mobileTipModal) return;
  // Force a starting frame so opacity/transform can animate in.
  mobileTipModal.classList.remove('show');
  void mobileTipModal.offsetWidth;
  requestAnimationFrame(() => {
    mobileTipModal.classList.add('show');
    mobileTipModal.setAttribute('aria-hidden', 'false');
    if (mobileTipOk) mobileTipOk.focus();
  });
}

function isMobileTipOpen() {
  return !!(mobileTipModal && mobileTipModal.classList.contains('show'));
}

renderNav();
render();
if (answeredCount() === QUESTIONS.length) showResult();
els.submit.onclick = submit;
els.prev.onclick = () => move(-1);
els.next.onclick = () => move(1);
$('#resetBtn').onclick = resetAll;
const resetBtnMobile = $('#resetBtnMobile');
if (resetBtnMobile) resetBtnMobile.onclick = resetAll;
$('#restartBtn').onclick = resetAll;
$('#reviewWrongBtn').onclick = reviewWrong;
document.querySelectorAll('.mobile-tab').forEach((btn) => {
  btn.onclick = () => setMobileTab(btn.dataset.tab);
});
if (mobileTipOk) mobileTipOk.onclick = closeMobileTip;
if (mobileTipModal) {
  mobileTipModal.addEventListener('click', (e) => {
    if (e.target === mobileTipModal) closeMobileTip();
  });
}
document.addEventListener('keydown', (e) => {
  if (isMobileTipOpen() && e.key === 'Escape') {
    closeMobileTip();
    return;
  }
  if (
    document.activeElement &&
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
  )
    return;
  if (isMobileTipOpen()) return;
  const q = currentQ();
  if (
    ['a', 'b', 'c', 'd'].includes(e.key.toLowerCase()) &&
    !state.submitted[state.current]
  ) {
    const i = ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase());
    if (i < q.options.length) {
      state.answers[state.current] = i;
      save();
      render();
    }
  } else if (e.key === 'Enter') submit();
  else if (e.key === 'ArrowLeft') move(-1);
  else if (e.key === 'ArrowRight') move(1);
});

// Lift fixed chrome above overlapping browser toolbars (common on iPad Safari).
function syncBrowserChromeOffset() {
  const root = document.documentElement;
  const vv = window.visualViewport;
  if (!vv) {
    root.style.setProperty('--browser-chrome-bottom', '0px');
    return;
  }
  const obscured = Math.max(
    0,
    Math.round(window.innerHeight - vv.height - vv.offsetTop)
  );
  root.style.setProperty('--browser-chrome-bottom', obscured + 'px');
}

function bindBrowserChromeOffset() {
  const sync = () => syncBrowserChromeOffset();
  sync();
  window.addEventListener('resize', sync);
  window.addEventListener('orientationchange', () => setTimeout(sync, 50));
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', sync);
    window.visualViewport.addEventListener('scroll', sync);
  }
}
bindBrowserChromeOffset();

// Show tip after first paint so the dialog transition is visible.
// Skip when ?e2e=1 so automated tests are not blocked by the modal.
if (!new URLSearchParams(location.search).has('e2e')) {
  requestAnimationFrame(() => {
    setTimeout(openMobileTip, 200);
  });
}
