let questions = [
  { id: 1, question: "What does CPU stand for?", choices: { A: "Central Process Unit", B: "Central Processing Unit", C: "Computer Personal Unit", D: "Central Program Utility" }, answer: "B" }
];

let currentIndex = 0;
let userAnswers = {};
let timerInterval;
let editingId = null;


document.getElementById('btn-preview').onclick = () => switchTab('preview-tab', 'btn-preview');
document.getElementById('btn-settings').onclick = () => switchTab('settings-tab', 'btn-settings');

function switchTab(tabId, btnId) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.add('hidden'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(tabId).classList.remove('hidden');
    document.getElementById(btnId).classList.add('active');
}


function startTimer() {
    let time = parseInt(document.getElementById('timer-input').value) * 60;
    const display = document.getElementById('timer-display');
    timerInterval = setInterval(() => {
        let mins = Math.floor(time / 60);
        let secs = time % 60;
        display.innerText = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
        if (--time < 0) { clearInterval(timerInterval); showResults(); }
    }, 1000);
}


function renderAdminList() {
    const list = document.getElementById('admin-questions-list');
    list.innerHTML = '';
    questions.forEach(q => {
        const li = document.createElement('li');
        li.className = 'admin-item';
        li.innerHTML = `<span>${q.question}</span> 
            <div>
                <button onclick="editQuestion(${q.id})">Edit</button>
                <button onclick="deleteQuestion(${q.id})">Delete</button>
            </div>`;
        list.appendChild(li);
    });
}

window.deleteQuestion = (id) => {
    questions = questions.filter(q => q.id !== id);
    renderAdminList();
};

window.editQuestion = (id) => {
    const q = questions.find(q => q.id === id);
    document.getElementById('admin-q').value = q.question;
    document.getElementById('admin-a').value = q.choices.A;
    document.getElementById('admin-b').value = q.choices.B;
    document.getElementById('admin-c').value = q.choices.C;
    document.getElementById('admin-d').value = q.choices.D;
    document.getElementById('admin-ans').value = q.answer;
    editingId = id;
    document.getElementById('save-q-btn').innerText = "Update Question";
};

document.getElementById('save-q-btn').onclick = () => {
    const qData = {
        id: editingId || Date.now(),
        question: document.getElementById('admin-q').value,
        choices: { A: document.getElementById('admin-a').value, B: document.getElementById('admin-b').value, C: document.getElementById('admin-c').value, D: document.getElementById('admin-d').value },
        answer: document.getElementById('admin-ans').value.toUpperCase()
    };
    if (editingId) { questions = questions.map(q => q.id === editingId ? qData : q); editingId = null; document.getElementById('save-q-btn').innerText = "Add Question"; }
    else { questions.push(qData); }
    renderAdminList();
    ['admin-q','admin-a','admin-b','admin-c','admin-d','admin-ans'].forEach(id => document.getElementById(id).value = '');
};


function renderQuestion() {
    const q = questions[currentIndex];
    document.getElementById('question-text').innerText = q.question;
    document.getElementById('q-counter').innerText = `Question ${currentIndex + 1} of ${questions.length}`;
    document.getElementById('progress-fill').style.width = `${((currentIndex + 1) / questions.length) * 100}%`;
    const container = document.getElementById('choices-container');
    container.innerHTML = '';
    Object.entries(q.choices).forEach(([key, text]) => {
        const btn = document.createElement('button');
        btn.className = `choice-btn ${userAnswers[q.id] === key ? 'selected' : ''}`;
        btn.innerHTML = `<strong>${key}:</strong> ${text}`;
        btn.onclick = () => { userAnswers[q.id] = key; renderQuestion(); };
        container.appendChild(btn);
    });
}

function showResults() {
    clearInterval(timerInterval);
    let score = 0;
    questions.forEach(q => { if (userAnswers[q.id] === q.answer) score++; });
    document.getElementById('user-score').innerText = `${score} / ${questions.length}`;
    document.getElementById('quiz-screen').classList.add('hidden');
    document.getElementById('result-screen').classList.remove('hidden');
}

document.getElementById('start-btn').onclick = () => {
    document.getElementById('home-screen').classList.add('hidden');
    document.getElementById('quiz-screen').classList.remove('hidden');
    startTimer();
    renderQuestion();
};

document.getElementById('next-btn').onclick = () => {
    if (currentIndex < questions.length - 1) { currentIndex++; renderQuestion(); }
    else { showResults(); }
};

document.getElementById('restart-btn').onclick = () => location.reload();
renderAdminList();