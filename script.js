let QUIZ = [];
let order = [];
let idx = 0;
let userSel = new Set();

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

async function loadQuiz() {
  const r = await fetch('quiz.json');
  QUIZ = await r.json();
  order = shuffle([...Array(QUIZ.length).keys()]);
  idx = 0;
  render();
}

function render() {
  userSel.clear();
  const q = QUIZ[ order[idx] ];
  document.getElementById('counter').textContent = `Question ${idx+1} of ${QUIZ.length}`;
  document.getElementById('barFill').style.width = `${((idx)/QUIZ.length)*100}%`;

  const qEl = document.getElementById('question');
  qEl.textContent = q.question;

  const exDiv = document.getElementById('exhibit');
  exDiv.innerHTML = '';
  exDiv.classList.add('hidden');
  if (q.exhibit && typeof q.exhibit.image === 'string' && q.exhibit.image.trim() !== '') {
    const img = document.createElement('img');
    img.src = q.exhibit.image;
    img.alt = q.exhibit.image_alt || 'Exhibit';
    img.loading = 'lazy';
    img.addEventListener('click', () => {
      const lb = document.getElementById('lightbox');
      const lbImg = document.getElementById('lightboxImg');
      lb.style.display = 'flex';
      lbImg.src = img.src;
    });
    exDiv.appendChild(img);
    const pill = document.createElement('div');
    pill.textContent = 'Exhibit';
    pill.className = 'pill';
    exDiv.appendChild(pill);
    exDiv.classList.remove('hidden');
  }

  const form = document.getElementById('form');
  form.innerHTML = '';
  const shuffled = shuffle(q.choices.slice());
  for (const c of shuffled) {
    const id = Math.random().toString(36).slice(2);
    const lab = document.createElement('label');
    const inp = document.createElement('input');
    inp.type = q.type === 'multiple' ? 'checkbox' : 'radio';
    inp.name = 'choice';
    inp.value = c;
    inp.id = id;
    inp.addEventListener('change', () => {
      if (q.type === 'multiple') {
        if (inp.checked) userSel.add(c); else userSel.delete(c);
      } else {
        userSel = new Set([c]);
      }
    });
    const span = document.createElement('span');
    span.textContent = c;
    lab.appendChild(inp);
    lab.appendChild(span);
    form.appendChild(lab);
  }

  document.getElementById('result').textContent = '';
  document.getElementById('explain').textContent = '';
}

function check() {
  const q = QUIZ[ order[idx] ];
  const selected = Array.from(userSel);
  const correct = (q.correct || []);
  const ok = selected.length === correct.length && selected.every(x => correct.includes(x));
  const res = document.getElementById('result');
  if (ok) {
    res.textContent = 'Correct!';
    res.style.color = '#30d158';
  } else {
    res.innerHTML = `Incorrect. <span class="muted">Correct answer(s):</span> ${correct.map(t=>`“${t}”`).join(', ')}`;
    res.style.color = '#ff453a';
  }
  const ex = document.getElementById('explain');
  ex.textContent = q.explanations ? q.explanations : '';
}

document.getElementById('checkBtn').addEventListener('click', (e) => { e.preventDefault(); check(); });
document.getElementById('nextBtn').addEventListener('click', (e) => { e.preventDefault(); idx = (idx + 1) % QUIZ.length; render(); });
document.getElementById('lightbox').addEventListener('click', (e) => {
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  if (e.target === lb || e.target === lbImg) { lb.style.display = 'none'; lbImg.src = ''; }
});

loadQuiz();
