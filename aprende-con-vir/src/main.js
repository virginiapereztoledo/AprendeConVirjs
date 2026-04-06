import { createIcons, GraduationCap, BookOpen, ChevronRight, ArrowLeft, Play, CheckCircle2, XCircle, RotateCcw, Trophy, Brain, Video, FileText } from 'lucide';
import { marked } from 'marked';
import { getTopics, getTopicContent } from './api.js';
import './index.css';

// State
let state = {
  step: 'grade', // grade, subject, topic, learning
  selectedGrade: null,
  selectedSubject: null,
  selectedTopic: null,
  topics: [],
  topicContent: null,
  learningPhase: 'intro', // intro, video, practice, review, exam, result
  currentQuestionIndex: 0,
  answers: {},
  incorrectQuestions: [],
  isExam: false,
  examPassed: null,
  isLoading: false,
  videoFinished: false,
  showFeedback: false
};

const GRADES = [1, 2, 3, 4, 5, 6];
const SUBJECTS = ['Matemáticas', 'Lengua', 'Ciencias Naturales', 'Ciencias Sociales', 'Inglés'];

// UI Components
function render() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="min-h-screen flex flex-col">
      <header class="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div class="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div class="flex items-center gap-2 cursor-pointer" id="logo">
            <div class="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center text-white">
              <i data-lucide="graduation-cap"></i>
            </div>
            <span class="text-xl font-bold font-display text-slate-900">Aprende Con Vir</span>
          </div>
          ${state.selectedGrade ? `
            <div class="hidden sm:flex items-center gap-2 text-sm font-medium text-slate-500">
              <span class="px-2 py-1 bg-slate-100 rounded-md">${state.selectedGrade}º Primaria</span>
              ${state.selectedSubject ? `
                <i data-lucide="chevron-right" class="w-4 h-4"></i>
                <span class="px-2 py-1 bg-slate-100 rounded-md">${state.selectedSubject}</span>
              ` : ''}
            </div>
          ` : ''}
        </div>
      </header>

      <main class="flex-1 max-w-5xl mx-auto w-full p-4 sm:p-8" id="main-content">
        ${renderStep()}
      </main>

      <footer class="bg-slate-50 border-t border-slate-200 py-8">
        <div class="max-w-5xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>© 2026 Aprende Con Vir - Educación Primaria Interactiva</p>
        </div>
      </footer>
    </div>
  `;

  attachEvents();
  createIcons({
    icons: { GraduationCap, BookOpen, ChevronRight, ArrowLeft, Play, CheckCircle2, XCircle, RotateCcw, Trophy, Brain, Video, FileText }
  });
}

function renderStep() {
  if (state.isLoading) {
    return `
      <div class="flex flex-col items-center justify-center py-20 gap-4">
        <div class="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        <p class="text-slate-500 font-medium">Preparando tus lecciones...</p>
      </div>
    `;
  }

  switch (state.step) {
    case 'grade':
      return `
        <div class="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div class="text-center space-y-4">
            <h1 class="text-4xl sm:text-5xl text-slate-900">¡Hola! ¿En qué curso estás?</h1>
            <p class="text-slate-500 text-lg">Selecciona tu curso para empezar a aprender.</p>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
            ${GRADES.map(grade => `
              <div class="grade-card bg-white rounded-2xl border border-slate-200 p-6 shadow-sm cursor-pointer hover:-translate-y-1 transition-all flex flex-col items-center justify-center py-12 gap-4 border-b-4 border-b-brand-500" data-grade="${grade}">
                <div class="w-16 h-16 bg-brand-50 rounded-full flex items-center justify-center text-brand-600 text-3xl font-bold">
                  ${grade}º
                </div>
                <span class="text-xl font-bold text-slate-700">Primaria</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    case 'subject':
      return `
        <div class="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
          <div class="flex items-center gap-4">
            <button class="back-to-grade p-2 hover:bg-slate-100 rounded-lg text-slate-600 flex items-center">
              <i data-lucide="arrow-left" class="mr-2"></i> Volver
            </button>
            <h1 class="text-3xl">Elige una asignatura</h1>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${SUBJECTS.map(subject => `
              <div class="subject-card bg-white rounded-2xl border border-slate-200 p-8 shadow-sm cursor-pointer hover:-translate-y-1 transition-all flex items-center gap-6" data-subject="${subject}">
                <div class="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-600">
                  <i data-lucide="book-open" class="w-7 h-7"></i>
                </div>
                <div>
                  <h3 class="text-xl font-bold">${subject}</h3>
                  <p class="text-slate-500">Explora los temas de ${subject}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    case 'topic':
      return `
        <div class="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
          <div class="flex items-center gap-4">
            <button class="back-to-subject p-2 hover:bg-slate-100 rounded-lg text-slate-600 flex items-center">
              <i data-lucide="arrow-left" class="mr-2"></i> Volver
            </button>
            <h1 class="text-3xl">Temas de ${state.selectedSubject}</h1>
          </div>
          <div class="grid grid-cols-1 gap-4">
            ${state.topics.map((topic, index) => `
              <div class="topic-card bg-white rounded-2xl border border-slate-200 p-6 shadow-sm cursor-pointer hover:-translate-y-1 transition-all flex items-center justify-between group" data-topic-index="${index}">
                <div class="flex items-center gap-4">
                  <div class="w-12 h-12 bg-brand-50 text-brand-600 rounded-xl flex items-center justify-center font-bold">
                    ${index + 1}
                  </div>
                  <div>
                    <h3 class="text-lg font-bold group-hover:text-brand-600 transition-colors">${topic.title}</h3>
                    <p class="text-slate-500 text-sm">${topic.description}</p>
                  </div>
                </div>
                <i data-lucide="chevron-right" class="text-slate-300 group-hover:text-brand-500 transition-colors"></i>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    case 'learning':
      return renderLearning();
  }
}

function renderLearning() {
  const content = state.topicContent;
  if (!content) return '';

  const questions = state.isExam ? content.examQuestions : 
                   state.learningPhase === 'review' ? state.incorrectQuestions : 
                   content.practiceQuestions;
  
  const currentQ = questions[state.currentQuestionIndex];

  let phaseTitle = 'Práctica';
  if (state.learningPhase === 'intro') phaseTitle = 'Introducción';
  if (state.learningPhase === 'video') phaseTitle = 'Vídeo';
  if (state.learningPhase === 'review') phaseTitle = 'Repaso de errores';
  if (state.learningPhase === 'exam') phaseTitle = 'Examen Final';

  const progress = state.learningPhase === 'intro' ? 0 : 
                   state.learningPhase === 'video' ? 10 :
                   ((state.currentQuestionIndex + 1) / questions.length) * 100;

  return `
    <div class="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div class="space-y-2">
        <div class="flex justify-between text-sm font-bold text-slate-400 uppercase tracking-wider">
          <span>${phaseTitle}</span>
          ${['practice', 'review', 'exam'].includes(state.learningPhase) ? `
            <span>Pregunta ${state.currentQuestionIndex + 1} de ${questions.length}</span>
          ` : ''}
        </div>
        <div class="h-3 bg-slate-100 rounded-full overflow-hidden">
          <div class="h-full bg-brand-500 transition-all duration-500" style="width: ${progress}%"></div>
        </div>
      </div>

      ${state.learningPhase === 'intro' ? `
        <div class="bg-white rounded-2xl border border-slate-200 p-8 space-y-6 shadow-sm">
          <div class="flex items-center gap-3 text-brand-600">
            <i data-lucide="file-text" class="w-7 h-7"></i>
            <h2 class="text-2xl font-bold">Introducción: ${state.selectedTopic.title}</h2>
          </div>
          <div class="markdown-body prose prose-slate max-w-none">
            ${marked.parse(content.introduction)}
          </div>
          <button class="start-video w-full bg-brand-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-brand-600 transition-all flex items-center justify-center">
            Entendido, ¡vamos al vídeo! <i data-lucide="play" class="ml-2 w-5 h-5"></i>
          </button>
        </div>
      ` : ''}

      ${state.learningPhase === 'video' ? `
        <div class="bg-white rounded-2xl border border-slate-200 p-8 space-y-6 shadow-sm">
          <div class="flex items-center gap-3 text-red-600">
            <i data-lucide="video" class="w-7 h-7"></i>
            <h2 class="text-2xl font-bold">Explicación en vídeo</h2>
          </div>
          <div class="aspect-video rounded-2xl overflow-hidden bg-slate-900 shadow-lg">
            <div id="youtube-player" class="w-full h-full"></div>
          </div>
          <div class="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-3">
            <i data-lucide="brain" class="text-blue-500 shrink-0"></i>
            <div class="space-y-1">
              <p class="text-blue-700 text-sm font-bold">Presta mucha atención al vídeo.</p>
              <p class="text-blue-600 text-xs" id="video-status-msg">
                ${state.videoFinished ? '¡Vídeo completado! Ya puedes continuar.' : 'Debes ver el vídeo completo para poder continuar.'}
              </p>
            </div>
          </div>
          <button class="start-practice w-full bg-brand-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-brand-600 transition-all flex items-center justify-center disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed" ${!state.videoFinished ? 'disabled' : ''}>
            ¡He terminado de ver el vídeo! <i data-lucide="chevron-right" class="ml-2 w-5 h-5"></i>
          </button>
        </div>
      ` : ''}

      ${['practice', 'review', 'exam'].includes(state.learningPhase) ? `
        <div class="space-y-6">
          <div class="bg-white rounded-2xl border border-slate-200 p-8 space-y-8 shadow-sm">
            <div class="space-y-4">
              <h2 class="text-2xl text-slate-800 font-bold">${currentQ.question}</h2>
              <div id="question-container">
                ${renderQuestionUI(currentQ)}
              </div>
            </div>
          </div>
          <button id="next-btn" class="w-full bg-brand-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-brand-600 transition-all flex items-center justify-center disabled:opacity-50 disabled:pointer-events-none" ${!state.answers[currentQ.id] ? 'disabled' : ''}>
            Siguiente pregunta <i data-lucide="chevron-right" class="ml-2 w-5 h-5"></i>
          </button>
        </div>
      ` : ''}

      ${state.learningPhase === 'result' ? `
        <div class="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-8 shadow-sm">
          ${state.examPassed ? `
            <div class="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <i data-lucide="trophy" class="w-12 h-12"></i>
            </div>
            <div class="space-y-2">
              <h2 class="text-4xl text-emerald-600 font-bold">¡Enhorabuena!</h2>
              <p class="text-slate-500 text-lg">Has superado el examen de ${state.selectedTopic.title}.</p>
            </div>
            <div class="flex flex-col sm:flex-row gap-4 justify-center">
              <button class="go-topics bg-brand-500 text-white px-8 py-4 rounded-xl font-bold hover:bg-brand-600 transition-all">Elegir otro tema</button>
              <button class="go-subjects border-2 border-slate-200 text-slate-700 px-8 py-4 rounded-xl font-bold hover:bg-slate-50 transition-all">Cambiar asignatura</button>
            </div>
          ` : `
            <div class="w-24 h-24 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <i data-lucide="x-circle" class="w-12 h-12"></i>
            </div>
            <div class="space-y-2">
              <h2 class="text-4xl text-red-600 font-bold">¡Casi lo tienes!</h2>
              <p class="text-slate-500 text-lg">No has superado el examen esta vez. No te preocupes, ¡vuelve a intentarlo!</p>
            </div>
            <button class="reset-topic w-full bg-red-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-red-600 transition-all flex items-center justify-center">
              <i data-lucide="rotate-ccw" class="mr-2 w-5 h-5"></i> Volver a empezar el tema
            </button>
          `}
        </div>
      ` : ''}
    </div>
  `;
}

function renderQuestionUI(q) {
  const answer = state.answers[q.id];
  const isCorrect = state.showFeedback ? checkAnswer(q, answer) : null;

  if (q.type === 'test') {
    return `
      <div class="space-y-3">
        ${q.options.map((opt, idx) => {
          let classes = 'border-slate-100 hover:border-slate-200 bg-white';
          if (answer == idx) {
            if (state.showFeedback) {
              classes = isCorrect ? 'border-emerald-500 bg-emerald-50 text-emerald-700 font-bold' : 'border-red-500 bg-red-50 text-red-700 font-bold';
            } else {
              classes = 'border-brand-500 bg-brand-50 text-brand-700 font-bold';
            }
          } else if (state.showFeedback && idx == q.correctAnswer) {
            classes = 'border-emerald-500 bg-emerald-50 text-emerald-700 font-bold opacity-70';
          }

          return `
            <button class="test-option w-full text-left p-4 rounded-xl border-2 transition-all flex items-center ${classes}" data-idx="${idx}" ${state.showFeedback ? 'disabled' : ''}>
              <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 text-slate-500 mr-3 text-sm font-bold">
                ${String.fromCharCode(65 + idx)}
              </span>
              ${opt}
            </button>
          `;
        }).join('')}
      </div>
    `;
  }
  if (q.type === 'fill') {
    let inputClasses = 'border-brand-500 text-brand-600';
    if (state.showFeedback) {
      inputClasses = isCorrect ? 'border-emerald-500 text-emerald-600' : 'border-red-500 text-red-600';
    }

    return `
      <div class="space-y-4">
        <div class="flex flex-wrap items-center gap-2 text-lg leading-relaxed bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <span>${q.textBefore}</span>
          <input type="text" class="fill-input border-b-2 bg-transparent px-2 py-1 focus:outline-none min-w-[120px] font-bold text-center ${inputClasses}" placeholder="..." value="${answer || ''}" ${state.showFeedback ? 'disabled' : ''}>
          <span>${q.textAfter}</span>
        </div>
        ${state.showFeedback && !isCorrect ? `<p class="text-emerald-600 font-bold text-sm">Respuesta correcta: ${q.correctAnswer}</p>` : ''}
      </div>
    `;
  }
  if (q.type === 'match') {
    return `
      <div class="grid grid-cols-2 gap-8">
        <div class="space-y-3">
          ${q.pairs.map(p => `
            <div class="p-4 bg-white border border-slate-200 rounded-xl shadow-sm font-bold">${p.left}</div>
          `).join('')}
        </div>
        <div class="space-y-3">
          ${q.pairs.map((p, i) => {
            let selectClasses = 'bg-brand-50 border-brand-200 text-brand-700';
            if (state.showFeedback) {
              const isPairCorrect = answer?.[p.left] === p.right;
              selectClasses = isPairCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700';
            }

            return `
              <div class="space-y-1">
                <select class="match-select w-full p-4 border rounded-xl font-bold focus:outline-none focus:ring-2 focus:ring-brand-500 ${selectClasses}" data-left="${p.left}" ${state.showFeedback ? 'disabled' : ''}>
                  <option value="">Selecciona...</option>
                  ${q.pairs.map(p2 => `<option value="${p2.right}" ${answer?.[p.left] === p2.right ? 'selected' : ''}>${p2.right}</option>`).join('')}
                </select>
                ${state.showFeedback && answer?.[p.left] !== p.right ? `<p class="text-emerald-600 font-bold text-[10px]">Correcto: ${p.right}</p>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }
}

function attachEvents() {
  // Logo
  document.getElementById('logo')?.addEventListener('click', () => {
    state = { ...state, step: 'grade', selectedGrade: null, selectedSubject: null, selectedTopic: null };
    render();
  });

  // Grade Selection
  document.querySelectorAll('.grade-card').forEach(card => {
    card.addEventListener('click', () => {
      state.selectedGrade = parseInt(card.dataset.grade);
      state.step = 'subject';
      render();
    });
  });

  // Subject Selection
  document.querySelectorAll('.subject-card').forEach(card => {
    card.addEventListener('click', async () => {
      state.selectedSubject = card.dataset.subject;
      state.isLoading = true;
      render();
      try {
        state.topics = await getTopics(state.selectedGrade, state.selectedSubject);
        state.step = 'topic';
      } catch (e) {
        alert("Error al cargar los temas. Inténtalo de nuevo.");
      } finally {
        state.isLoading = false;
        render();
      }
    });
  });

  // Topic Selection
  document.querySelectorAll('.topic-card').forEach(card => {
    card.addEventListener('click', async () => {
      const index = parseInt(card.dataset.topicIndex);
      state.selectedTopic = state.topics[index];
      state.isLoading = true;
      render();
      try {
        state.topicContent = await getTopicContent(state.selectedGrade, state.selectedSubject, state.selectedTopic.title);
        state.step = 'learning';
        state.learningPhase = 'intro';
        state.currentQuestionIndex = 0;
        state.answers = {};
        state.incorrectQuestions = [];
        state.isExam = false;
        state.videoFinished = false;
      } catch (e) {
        alert("Error al cargar el contenido. Inténtalo de nuevo.");
      } finally {
        state.isLoading = false;
        render();
      }
    });
  });

  // Navigation
  document.querySelector('.back-to-grade')?.addEventListener('click', () => {
    state.step = 'grade';
    state.selectedGrade = null;
    render();
  });
  document.querySelector('.back-to-subject')?.addEventListener('click', () => {
    state.step = 'subject';
    state.selectedSubject = null;
    render();
  });

  // Learning Flow
  document.querySelector('.start-video')?.addEventListener('click', () => {
    state.learningPhase = 'video';
    state.videoFinished = false;
    render();
    initYouTubePlayer();
  });
  document.querySelector('.start-practice')?.addEventListener('click', () => {
    state.learningPhase = 'practice';
    render();
  });

  // Question Interactions
  document.querySelectorAll('.test-option').forEach(btn => {
    btn.addEventListener('click', () => {
      const qId = getCurrentQuestion().id;
      state.answers[qId] = btn.dataset.idx;
      render();
    });
  });

  document.querySelector('.fill-input')?.addEventListener('input', (e) => {
    const qId = getCurrentQuestion().id;
    state.answers[qId] = e.target.value;
    document.getElementById('next-btn').disabled = !e.target.value;
  });

  document.querySelectorAll('.match-select').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const qId = getCurrentQuestion().id;
      const left = sel.dataset.left;
      state.answers[qId] = state.answers[qId] || {};
      state.answers[qId][left] = e.target.value;
      
      const allSelected = getCurrentQuestion().pairs.every(p => state.answers[qId][p.left]);
      document.getElementById('next-btn').disabled = !allSelected;
    });
  });

  document.getElementById('next-btn')?.addEventListener('click', () => {
    if (!state.showFeedback) {
      state.showFeedback = true;
      const btn = document.getElementById('next-btn');
      btn.innerHTML = `Continuar <i data-lucide="chevron-right" class="ml-2 w-5 h-5"></i>`;
      createIcons({ icons: { ChevronRight } });
      render();
    } else {
      state.showFeedback = false;
      handleNext();
    }
  });

  // Results
  document.querySelector('.go-topics')?.addEventListener('click', () => {
    state.step = 'topic';
    render();
  });
  document.querySelector('.go-subjects')?.addEventListener('click', () => {
    state.step = 'subject';
    render();
  });
  document.querySelector('.reset-topic')?.addEventListener('click', () => {
    state.learningPhase = 'intro';
    state.currentQuestionIndex = 0;
    state.answers = {};
    state.incorrectQuestions = [];
    state.isExam = false;
    state.examPassed = null;
    render();
  });
}

function getCurrentQuestion() {
  const questions = state.isExam ? state.topicContent.examQuestions : 
                   state.learningPhase === 'review' ? state.incorrectQuestions : 
                   state.topicContent.practiceQuestions;
  return questions[state.currentQuestionIndex];
}

function handleNext() {
  const questions = state.isExam ? state.topicContent.examQuestions : 
                   state.learningPhase === 'review' ? state.incorrectQuestions : 
                   state.topicContent.practiceQuestions;
  
  const currentQ = questions[state.currentQuestionIndex];
  const answer = state.answers[currentQ.id];
  const isCorrect = checkAnswer(currentQ, answer);

  if (!isCorrect && state.learningPhase === 'practice') {
    state.incorrectQuestions.push(currentQ);
  }

  if (state.currentQuestionIndex < questions.length - 1) {
    state.currentQuestionIndex++;
    render();
  } else {
    // Phase transition
    if (state.learningPhase === 'practice') {
      if (state.incorrectQuestions.length > 0) {
        state.learningPhase = 'review';
        state.currentQuestionIndex = 0;
        state.answers = {};
      } else {
        state.learningPhase = 'exam';
        state.currentQuestionIndex = 0;
        state.answers = {};
        state.isExam = true;
      }
    } else if (state.learningPhase === 'review') {
      state.learningPhase = 'exam';
      state.currentQuestionIndex = 0;
      state.answers = {};
      state.isExam = true;
    } else if (state.learningPhase === 'exam') {
      const correctCount = state.topicContent.examQuestions.filter(q => checkAnswer(q, state.answers[q.id])).length;
      state.examPassed = correctCount >= state.topicContent.examQuestions.length * 0.5;
      state.learningPhase = 'result';
    }
    render();
  }
}

function checkAnswer(q, ans) {
  if (!ans) return false;
  if (q.type === 'test') return parseInt(ans) === parseInt(q.correctAnswer);
  if (q.type === 'fill') return ans.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim();
  if (q.type === 'match') return q.pairs.every(p => ans[p.left] === p.right);
  return false;
}

function extractVideoId(url) {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length == 11) ? match[2] : url;
}

function initYouTubePlayer() {
  const videoId = extractVideoId(state.topicContent.videoUrl);
  if (window.YT && window.YT.Player) {
    new window.YT.Player('youtube-player', {
      height: '100%',
      width: '100%',
      videoId: videoId,
      events: {
        'onStateChange': (event) => {
          if (event.data === window.YT.PlayerState.ENDED) {
            state.videoFinished = true;
            const btn = document.querySelector('.start-practice');
            const msg = document.getElementById('video-status-msg');
            if (btn) {
              btn.disabled = false;
              btn.classList.remove('disabled:opacity-50', 'disabled:grayscale', 'disabled:cursor-not-allowed');
            }
            if (msg) {
              msg.innerText = '¡Vídeo completado! Ya puedes continuar.';
              msg.classList.replace('text-blue-600', 'text-emerald-600');
            }
          }
        }
      }
    });
  } else {
    // Retry if API not loaded yet
    setTimeout(initYouTubePlayer, 500);
  }
}

// Init
render();
createIcons({
  icons: { GraduationCap, BookOpen, ChevronRight, ArrowLeft, Play, CheckCircle2, XCircle, RotateCcw, Trophy, Brain, Video, FileText }
});
