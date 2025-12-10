(function(){
  const MAX_Q = 100;

  const examNameInput = document.getElementById('examNameInput');
  const saveExamNameBtn = document.getElementById('saveExamName');
  const openCreateExamBtn = document.getElementById('openCreateExamBtn');
  const examNamePreview = document.getElementById('examNamePreview');
  const examsList = document.getElementById('examsList');
  const examCountEl = document.getElementById('examCount');

  const subjectInput = document.getElementById('subjectInput');
  const addSubjectBtn = document.getElementById('addSubject');
  const subjectsWrap = document.getElementById('subjectsWrap');
  const subjectSelect = document.getElementById('subjectSelect');

  const examTimeInput = document.getElementById('examTimeInput');
  const allowReattempts = document.getElementById('allowReattempts');
  const applyExamSettingsBtn = document.getElementById('applyExamSettings');
  const exportJSONBtn = document.getElementById('exportJSON');
  const importJSONBtn = document.getElementById('importJSON');
  const importFileInput = document.getElementById('importFile');
  const clearAllBtn = document.getElementById('clearAll');
  const qCountEl = document.getElementById('qCount');

  const questionInput = document.getElementById('questionInput');
  const optionsList = document.getElementById('optionsList');
  const addOptionBtn = document.getElementById('addOption');
  const resetOptionsBtn = document.getElementById('resetOptions');
  const saveQuestionBtn = document.getElementById('saveQuestion');
  const saveAndNewBtn = document.getElementById('saveAndNew');
  const previewQuestionBtn = document.getElementById('previewQuestionBtn');
  const previewArea = document.getElementById('previewArea');
  const previewExamBtn = document.getElementById('previewExamBtn');
  const randomizeBtn = document.getElementById('randomizeBtn');
  const validateBtn = document.getElementById('validateBtn');

  const activeExamNameLabel = document.getElementById('activeExamNameLabel');
  const activeExamQCount = document.getElementById('activeExamQCount');
  const viewExamQuestionsBtn = document.getElementById('viewExamQuestionsBtn');

  const showExamSectionBtn = document.getElementById('showExamSectionBtn');
  const mainSection = document.getElementById('mainSection');
  const heroSection = document.getElementById('heroSection');

  // (Old sidebar refs kept safe – no elements now)
  const openSidebarBtn = document.getElementById('openSidebar');
  const closeSidebarBtn = document.getElementById('closeSidebar');
  const sidebar = document.getElementById('sidebar');

  // Popup elements
  const appModalEl = document.getElementById('appModal');
  const appModalContent = document.getElementById('appModalContent');
  const appModalTitle = document.getElementById('appModalTitle');
  const appModalBody = document.getElementById('appModalBody');
  const appModalIcon = document.getElementById('appModalIcon');

  const confirmModalEl = document.getElementById('confirmModal');
  const confirmModalTitle = document.getElementById('confirmModalTitle');
  const confirmModalBody = document.getElementById('confirmModalBody');
  const confirmYesBtn = document.getElementById('confirmYesBtn');

  const questionsModalEl = document.getElementById('questionsModal');
  const questionsModalTitle = document.getElementById('questionsModalTitle');
  const questionsModalList = document.getElementById('questionsModalList');

  const createExamModalEl = document.getElementById('createExamModal');

  const appModal = new bootstrap.Modal(appModalEl);
  const confirmModal = new bootstrap.Modal(confirmModalEl);
  const questionsModal = new bootstrap.Modal(questionsModalEl);
  const createExamModal = new bootstrap.Modal(createExamModalEl);
  let confirmHandler = null;

  let state = {
    exams: [],          
    activeExamId: null,  
    editingId: null     
  };

  // ---------- Popup helpers ----------
  function showPopup(type, title, message){
    appModalContent.classList.remove('app-modal-success','app-modal-error','app-modal-info');
    const iconMap = {
      success: 'bi-check-circle',
      error: 'bi-x-circle',
      info: 'bi-info-circle'
    };
    const cls = type === 'success' ? 'app-modal-success' :
                type === 'error' ? 'app-modal-error' : 'app-modal-info';
    appModalContent.classList.add(cls);

    appModalIcon.innerHTML = `<i class="bi ${iconMap[type] || iconMap.info}"></i>`;
    appModalTitle.textContent = title || 'Message';
    appModalBody.textContent = message || '';
    appModal.show();
  }

  function showConfirm(message, onYes, title){
    confirmModalTitle.textContent = title || 'Are you sure?';
    confirmModalBody.textContent = message || 'This action cannot be undone.';
    confirmHandler = onYes;
    confirmModal.show();
  }

  confirmYesBtn.addEventListener('click', function(){
    if(typeof confirmHandler === 'function'){
      confirmHandler();
    }
    confirmHandler = null;
    confirmModal.hide();
  });

  function getActiveExam(){
    if(!state.activeExamId) return null;
    return state.exams.find(e => e.id === state.activeExamId) || null;
  }

  function setActiveExam(id){
    const exam = state.exams.find(e => e.id === id);
    if(!exam) return;
    state.activeExamId = id;
    state.editingId = null;
    saveState();
    renderExamsList();
    renderSubjects();
    clearQuestionForm();
    refreshExamPreview();
    refreshExamFormFromState();
    updateActiveExamSummary();
  }

  function init(){
    loadState();
    renderExamsList();
    renderSubjects();
    ensureDefaultOptions();
    bindEvents();
    updateCounts();
    refreshExamPreview();
    refreshExamFormFromState();
    updateActiveExamSummary();
    renderPreviewFromInputs();
  }

  function bindEvents(){
    if (showExamSectionBtn && mainSection) {
      showExamSectionBtn.addEventListener('click', () => {
        mainSection.classList.remove('d-none');
        if (heroSection) {
          heroSection.classList.add('d-none');
        }
      });
    }

    openCreateExamBtn.addEventListener('click', ()=>{
      examNameInput.value = '';
      createExamModal.show();
      setTimeout(()=>{
        examNameInput.focus();
      },150);
    });

    saveExamNameBtn.addEventListener('click', onSaveExamName);

    addSubjectBtn.addEventListener('click', onAddSubject);
    applyExamSettingsBtn.addEventListener('click', onApplySettings);
    exportJSONBtn.addEventListener('click', onExportJSON);
    clearAllBtn.addEventListener('click', onClearAll);

    importJSONBtn.addEventListener('click', () => {
      importFileInput.value = '';
      importFileInput.click();
    });
    importFileInput.addEventListener('change', onImportFileChange);

    addOptionBtn.addEventListener('click', ()=>{
      addOption();
      renderPreviewFromInputs();
    });
    resetOptionsBtn.addEventListener('click', ()=>{
      ensureDefaultOptions();
      renderPreviewFromInputs();
    });
    saveQuestionBtn.addEventListener('click', onSaveQuestion);
    saveAndNewBtn.addEventListener('click', onSaveAndNew);
    previewQuestionBtn.addEventListener('click', renderPreviewFromInputs);
    previewExamBtn.addEventListener('click', renderExamPreview);
    randomizeBtn.addEventListener('click', onRandomize);
    validateBtn.addEventListener('click', onValidate);

    viewExamQuestionsBtn.addEventListener('click', ()=>{
      openQuestionsModal();
    });

    openSidebarBtn && openSidebarBtn.addEventListener('click', ()=>sidebar && sidebar.classList.add('show'));
    closeSidebarBtn && closeSidebarBtn.addEventListener('click', ()=>sidebar && sidebar.classList.remove('show'));

    questionInput.addEventListener('input', renderPreviewFromInputs);

    optionsList.addEventListener('input', function(){
      renderPreviewFromInputs();
    });
    optionsList.addEventListener('change', function(){
      renderPreviewFromInputs();
    });

    subjectSelect.addEventListener('change', renderPreviewFromInputs);
  }

  // Storage
  function loadState(){
    try{
      const json = localStorage.getItem('mcq_state_v2');
      if(json){
        state = JSON.parse(json);
      }
    }catch(e){
      console.warn('Failed to load state', e);
    }
  }

  function saveState(){
    localStorage.setItem('mcq_state_v2', JSON.stringify(state));
    updateCounts();
  }

  // Exam creation (ALWAYS new exam)
  function onSaveExamName(){
    const v = examNameInput.value.trim();
    if(!v){
      showPopup('error','Exam name required','Please enter exam name.');
      return;
    }

    // prevent duplicate exam name
    const exists = state.exams.find(e => (e.name || '').toLowerCase() === v.toLowerCase());
    if(exists){
      showPopup('error','Duplicate exam','An exam with this name already exists. Use another name.');
      return;
    }

    // Create NEW exam
    const exam = {
      id: 'exam_' + Date.now(),
      name: v,
      time: null,
      allowReattempts: false,
      subjects: [],
      questions: []
    };
    state.exams.push(exam);
    state.activeExamId = exam.id;
    state.editingId = null;
    saveState();
    renderExamsList();
    renderSubjects();
    clearQuestionForm();
    refreshExamPreview();
    refreshExamFormFromState();
    updateActiveExamSummary();
    examNameInput.value = '';
    createExamModal.hide();
    showPopup('success','Exam created','New exam has been created and set as active.');
  }

  // Exams list
  function renderExamsList(){
    examsList.innerHTML = '';
    if(!state.exams.length){
      examsList.innerHTML = '<div class="text-muted">No exams yet. Create one above.</div>';
      examCountEl.textContent = '0';
      return;
    }
    examCountEl.textContent = state.exams.length.toString();

    state.exams.forEach(exam=>{
      const totalQ = (exam.questions || []).length;
      const pill = document.createElement('div');
      pill.className = 'exam-pill' + (exam.id === state.activeExamId ? ' active' : '');
      pill.innerHTML = `
        <div class="flex-grow-1">
          <div class="exam-pill-title">${escapeHtml(exam.name || 'Untitled exam')}</div>
          <div class="exam-pill-meta">
            ${totalQ} question(s)${exam.time ? ' • '+exam.time+' min':''}
          </div>
        </div>
        <div class="d-flex gap-1">
          <button class="btn btn-sm btn-outline-secondary exam-set-active d-none">Active</button>
          <button class="btn btn-sm btn-outline-primary exam-view">View</button>
          <button class="btn btn-sm btn-outline-danger exam-delete">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      `;
      examsList.appendChild(pill);

      pill.addEventListener('click', (ev)=>{
        if(ev.target.closest('button')) return;
        setActiveExam(exam.id);
      });

      pill.querySelector('.exam-set-active').addEventListener('click', (ev)=>{
        ev.stopPropagation();
        setActiveExam(exam.id);
      });

      pill.querySelector('.exam-view').addEventListener('click', (ev)=>{
        ev.stopPropagation();
        setActiveExam(exam.id);
        openQuestionsModal(exam.id);
      });

      pill.querySelector('.exam-delete').addEventListener('click', (ev)=>{
        ev.stopPropagation();
        showConfirm(`Delete exam "${exam.name}" and all its questions?`, ()=>{
          state.exams = state.exams.filter(e => e.id !== exam.id);
          if(state.activeExamId === exam.id){
            state.activeExamId = null;
            state.editingId = null;
          }
          saveState();
          renderExamsList();
          renderSubjects();
          clearQuestionForm();
          refreshExamPreview();
          refreshExamFormFromState();
          updateActiveExamSummary();
          showPopup('success','Exam deleted','The exam and its questions have been removed.');
        }, 'Delete exam');
      });
    });
  }

  // Subjects for active exam
  function onAddSubject(){
    const exam = getActiveExam();
    if(!exam){
      showPopup('error','No active exam','Please create or select an exam first.');
      return;
    }
    const v = subjectInput.value.trim();
    if(!v) return;
    if(exam.subjects.includes(v)) {
      subjectInput.value='';
      showPopup('error','Duplicate subject','Subject already exists in this exam.');
      return;
    }
    exam.subjects.push(v);
    saveState();
    renderSubjects();
    subjectInput.value='';
    subjectSelect.value = v;
    renderPreviewFromInputs();
    showPopup('success','Subject added',`Subject "${v}" added to active exam.`);
  }

  function renderSubjects(){
    const exam = getActiveExam();
    subjectsWrap.innerHTML = '';

    if(!exam){
      subjectSelect.innerHTML = '<option value="">-- select subject --</option>';
      subjectsWrap.innerHTML = '<div class="small text-muted">No active exam.</div>';
      return;
    }

    exam.subjects.forEach(s=>{
      const badge = document.createElement('span');
      badge.className = 'badge bg-light me-2 mb-2 d-inline-flex align-items-center close_sub_btn';
      badge.innerHTML = `
        ${escapeHtml(s)}
        <button class="btn btn-sm btn-close ms-2" data-subject="${escapeHtml(s)}" aria-label="remove"></button>
      `;
      subjectsWrap.appendChild(badge);
    });

    if(exam.subjects.length){
      subjectSelect.innerHTML = '<option value="">-- select subject --</option>';
      exam.subjects.forEach(s=>{
        const opt = document.createElement('option');
        opt.value = s;
        opt.textContent = s;
        subjectSelect.appendChild(opt);
      });
    }else{
      subjectSelect.innerHTML = '<option value="">-- select subject --</option>';
    }

    subjectsWrap.querySelectorAll('[data-subject]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const s = btn.getAttribute('data-subject');
        showConfirm(`Remove subject "${s}" from this exam? Questions with this subject will remain but keep the old subject text.`, ()=>{
          const ex = getActiveExam();
          if(!ex) return;
          ex.subjects = ex.subjects.filter(x=>x!==s);
          saveState();
          renderSubjects();
          showPopup('success','Subject removed',`Subject "${s}" removed from active exam.`);
        }, 'Remove subject');
      });
    });
  }

  // Exam settings (active exam)
  function onApplySettings(){
    const exam = getActiveExam();
    if(!exam){
      showPopup('error','No active exam','Please create or select an exam first.');
      return;
    }
    const t = parseInt(examTimeInput.value)||null;
    exam.time = t;
    exam.allowReattempts = allowReattempts.checked;
    saveState();
    refreshExamPreview();
    updateActiveExamSummary();
    renderExamsList();
    showPopup('success','Settings applied','Exam settings have been saved for active exam.');
  }

  function refreshExamPreview(){
    const exam = getActiveExam();
    if(!exam){
      examNamePreview.textContent = 'No active exam';
      return;
    }
    examNamePreview.textContent = exam.name
      ? exam.name + (exam.time ? (' • '+exam.time+' min') : '')
      : 'Untitled exam';
  }

  function refreshExamFormFromState(){
    const exam = getActiveExam();
    if(!exam){
      examTimeInput.value = '';
      allowReattempts.checked = false;
      return;
    }
    examTimeInput.value = exam.time ? exam.time : '';
    allowReattempts.checked = !!exam.allowReattempts;
  }

  function updateActiveExamSummary(){
    const exam = getActiveExam();
    if(!exam){
      activeExamNameLabel.textContent = 'No active exam';
      activeExamQCount.textContent = '0';
      viewExamQuestionsBtn.disabled = true;
      return;
    }
    activeExamNameLabel.textContent = exam.name || 'Untitled exam';
    const cnt = (exam.questions || []).length;
    activeExamQCount.textContent = cnt.toString();
    viewExamQuestionsBtn.disabled = cnt === 0;
  }

  // Options management
  function ensureDefaultOptions(){
    optionsList.innerHTML='';
    for(let i=0;i<4;i++) addOption('', i===0);
  }

  function addOption(value='', checked=false){
    const div = document.createElement('div');
    div.className = 'd-flex gap-2 align-items-center mb-2 option-item';
    div.innerHTML = `
      <div class="input-group">
        <span class="input-group-text">
          <input name="correctOption" type="radio" class="form-check-input mt-0" aria-label="Correct" ${checked? 'checked':''}>
        </span>
        <input type="text" class="form-control option-text" placeholder="Option text" value="${escapeHtml(value)}">
      </div>
      <button class="btn btn-outline-danger btn-sm ms-auto remove-opt">
        <i class="bi bi-trash"></i>
      </button>
    `;
    optionsList.appendChild(div);
    div.querySelector('.remove-opt').addEventListener('click', ()=>{
      div.remove();
      renderPreviewFromInputs();
    });
  }

  function collectOptions(){
    const nodes = Array.from(optionsList.querySelectorAll('.option-item'));
    return nodes
      .map(n=>({
        text: n.querySelector('input[type="text"]').value.trim(),
        correct: !!n.querySelector('input[type="radio"]').checked
      }))
      .filter(o=>o.text);
  }

  // Questions (per active exam)
  function onSaveQuestion(){
    const exam = getActiveExam();
    if(!exam){
      showPopup('error','No active exam','Please create or select an exam first.');
      return false;
    }

    if(exam.questions.length >= MAX_Q && !state.editingId){
      showPopup('error','Limit reached',`Maximum of ${MAX_Q} questions reached for this exam.`);
      return false;
    }

    const subj = subjectSelect.value;
    if(!subj){
      showPopup('error','Subject required','Please select a subject first.');
      return false;
    }

    const qtext = questionInput.value.trim();
    if(!qtext){
      showPopup('error','Question required','Please enter question text.');
      return false;
    }

    const opts = collectOptions();
    if(opts.length < 2){
      showPopup('error','Not enough options','Provide at least 2 options.');
      return false;
    }

    if(!opts.some(o=>o.correct)){
      showPopup('error','Correct answer missing','Mark at least one option as correct.');
      return false;
    }

    if(state.editingId){
      const q = exam.questions.find(x=>x.id===state.editingId);
      if(!q) return false;
      q.subject = subj;
      q.text = qtext;
      q.options = opts;
      q.updated = Date.now();
      state.editingId = null;
    }else{
      const q = {
        id: 'q_'+Date.now(),
        subject:subj,
        text:qtext,
        options:opts,
        created:Date.now()
      };
      exam.questions.push(q);
    }

    saveState();
    renderExamsList();
    updateActiveExamSummary();
    clearQuestionForm();
    showPopup('success','Question saved','Your question has been saved in the active exam.');
    return true;
  }

  function onSaveAndNew(){
    const ok = onSaveQuestion();
    if(ok){
      questionInput.focus();
    }
  }

  function loadQuestionToForm(examId, questionId){
    const exam = state.exams.find(e => e.id === examId);
    if(!exam) return;
    const q = exam.questions.find(x=>x.id===questionId);
    if(!q) return;
    setActiveExam(examId);
    state.editingId = questionId;
    renderSubjects();
    subjectSelect.value = q.subject;
    questionInput.value = q.text;
    optionsList.innerHTML='';
    q.options.forEach(o=> addOption(o.text, o.correct));
    renderPreviewFromInputs();
    window.scrollTo({top:0,behavior:'smooth'});
  }

  function clearQuestionForm(){
    state.editingId = null;
    subjectSelect.value='';
    questionInput.value='';
    ensureDefaultOptions();
    renderPreviewFromInputs();
  }

  // Preview (LIVE)
  function renderPreviewFromInputs(){
    const qtext = questionInput.value.trim();
    const subj = subjectSelect.value || '';
    const opts = collectOptions();
    const exam = getActiveExam();

    if(!qtext && opts.length===0){
      previewArea.innerHTML = '<div class="small text-muted">Question preview will appear here.</div>';
      return;
    }

    previewArea.innerHTML = '';

    const top = document.createElement('div');
    top.className='d-flex justify-content-between align-items-start mb-2';

    const left = document.createElement('div');
    const title = document.createElement('div');
    title.className='fw-semibold';
    title.textContent = qtext || '—';
    left.appendChild(title);

    const meta = document.createElement('div');
    meta.className='small text-muted';
    let metaText = '';
    if(subj) metaText += subj;
    if(exam && exam.time){
      metaText += (metaText ? ' • ' : '') + exam.time+' min';
    }
    meta.textContent = metaText;
    left.appendChild(meta);

    top.appendChild(left);
    previewArea.appendChild(top);

    const list = document.createElement('div');
    list.className='mt-2';

    opts.forEach((o,i)=>{
      const row = document.createElement('div');
      row.className='form-check';

      const input = document.createElement('input');
      input.className='form-check-input';
      input.type = 'radio';
      input.name = 'pv';
      input.id = 'pv_'+i;

      const label = document.createElement('label');
      label.className='form-check-label';
      label.htmlFor = 'pv_'+i;
      label.innerHTML = escapeHtml(o.text) + (o.correct ? ' <span class="badge bg-success ms-2">Correct</span>' : '');

      row.appendChild(input);
      row.appendChild(label);
      list.appendChild(row);
    });

    previewArea.appendChild(list);
  }

  function renderExamPreview(){
    const exam = getActiveExam();
    if(!exam){
      showPopup('info','No active exam','Create or select an exam first.');
      return;
    }
    if(!exam.questions.length){
      showPopup('info','No questions yet','Add questions before previewing the exam.');
      return;
    }

    let html = `<div>
      <h5>${escapeHtml(exam.name||'Untitled exam')}</h5>
      <div class="small text-muted mb-2">${exam.time? exam.time+' min':''}</div>
    `;

    exam.questions.slice(0,20).forEach((q,i)=>{
      html += `<div class="mb-3">
        <div class="fw-bold">${i+1}. ${escapeHtml(q.text)}</div>`;
      q.options.forEach((o,optIndex)=>{
        const letter = String.fromCharCode(65 + optIndex);
        html += `<div class="small">${letter}. ${escapeHtml(o.text)} ${o.correct?'<span class="badge bg-success ms-1">Correct</span>':''}</div>`;
      });
      html += `</div>`;
    });

    html += '</div>';
    previewArea.innerHTML = html;
    window.scrollTo({top:0,behavior:'smooth'});
  }

  // Questions modal
  function openQuestionsModal(examId){
    const exam = examId
      ? state.exams.find(e => e.id === examId)
      : getActiveExam();

    if(!exam){
      showPopup('error','No exam','Please create or select an exam first.');
      return;
    }
    if(!exam.questions || !exam.questions.length){
      showPopup('info','No questions','This exam has no questions yet.');
      return;
    }

    questionsModalTitle.textContent = `Questions — ${exam.name || 'Untitled exam'}`;
    questionsModalList.innerHTML = '';

    const bySubject = {};
    exam.questions.forEach(q=>{
      const subjKey = q.subject && q.subject.trim() ? q.subject : 'No subject';
      if(!bySubject[subjKey]) bySubject[subjKey] = [];
      bySubject[subjKey].push(q);
    });

    const subjectOrder = [];
    (exam.subjects || []).forEach(s=>{
      if(bySubject[s]) subjectOrder.push(s);
    });
    Object.keys(bySubject).forEach(s=>{
      if(!subjectOrder.includes(s)) subjectOrder.push(s);
    });

    const letters = ['A','B','C','D','E','F','G','H'];

    subjectOrder.forEach(subjName=>{
      const qList = bySubject[subjName];
      if(!qList || !qList.length) return;

      const head = document.createElement('h6');
      head.className = 'fw-bold mt-3 mb-2';
      head.textContent = `Subject: ${subjName}`;
      questionsModalList.appendChild(head);

      qList.forEach((q, idx)=>{
        const serial = idx + 1;
        const el = document.createElement('div');
        el.className = 'list-group-item p-3 mb-2 border rounded-3';

        const createdText = q.created ? new Date(q.created).toLocaleString() : '';

        el.innerHTML = `
          <div class="d-flex">
            <div class="me-auto">
              <div class="fw-bold mb-1">
                ${serial}. ${escapeHtml(q.text.slice(0,200))}${q.text.length>200?'...':''}
              </div>
              <div class="small text-muted">
                Subject: ${escapeHtml(q.subject || '—')}
                ${createdText ? ' • '+createdText : ''}
              </div>
            </div>
            <div class="ms-2 d-flex flex-row align-items-center gap-1">
              <button class="btn btn-sm btn-outline-secondary q-edit">
                <i class="bi bi-pencil"></i>
              </button>
              <button class="btn btn-sm btn-outline-danger q-del">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </div>
          <div class="mt-2">
            ${q.options.map((o, optIndex) => `
              <div class="small">
                <strong>${letters[optIndex] || String.fromCharCode(65+optIndex)}.</strong>
                ${escapeHtml(o.text || '')}
                ${o.correct ? '<span class="badge bg-success ms-1">Correct</span>' : ''}
              </div>
            `).join('')}
          </div>
        `;

        el.querySelector('.q-edit').addEventListener('click', ()=>{
          questionsModal.hide();
          loadQuestionToForm(exam.id, q.id);
        });

        el.querySelector('.q-del').addEventListener('click', ()=>{
          showConfirm('Delete this question?', ()=>{
            exam.questions = exam.questions.filter(x => x.id !== q.id);
            saveState();
            renderExamsList();
            updateActiveExamSummary();
            openQuestionsModal(exam.id);
            showPopup('success','Question deleted','The question has been removed.');
          }, 'Delete question');
        });

        questionsModalList.appendChild(el);
      });
    });

    questionsModal.show();
  }

  // Randomize / Validate
  function onRandomize(){
    const exam = getActiveExam();
    if(!exam){
      showPopup('error','No active exam','Please create or select an exam first.');
      return;
    }
    exam.questions.forEach(q=>{
      q.options = shuffleArray(q.options);
    });
    saveState();
    showPopup('success','Randomized','Options randomized for all questions in active exam.');
  }

  function onValidate(){
    const exam = getActiveExam();
    if(!exam){
      showPopup('error','No active exam','Please create or select an exam first.');
      return;
    }
    const problems = [];
    exam.questions.forEach((q,idx)=>{
      if(!q.text) problems.push(idx+1+': empty text');
      if(!q.options || q.options.length<2) problems.push(idx+1+': less than 2 options');
      if(!q.options.some(o=>o.correct)) problems.push(idx+1+': no correct option');
    });

    if(!problems.length){
      showPopup('success','Validation passed','All questions in active exam look good.');
    }else{
      showPopup('error','Validation issues',problems.join(' | '));
    }
  }

  // Export / Import JSON
  function onExportJSON(){
    const exam = getActiveExam();
    if(!exam){
      showPopup('error','No active exam','Please create or select an exam first.');
      return;
    }
    const data = {
      exam: {
        name: exam.name,
        time: exam.time,
        allowReattempts: exam.allowReattempts,
        subjects: exam.subjects
      },
      questions: exam.questions
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href=url;
    a.download = (exam.name || 'mcq_exam')+'.json';
    a.click();
    URL.revokeObjectURL(url);
    showPopup('success','Exported','Active exam JSON has been downloaded.');
  }

  function onImportFileChange(e){
    const file = e.target.files && e.target.files[0];
    if(!file){
      return;
    }

    if(file.type && file.type !== 'application/json'){
      showPopup('error','Invalid file','Please select a JSON file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = function(ev){
      try{
        const text = ev.target.result;
        const data = JSON.parse(text);

        if(!data || typeof data !== 'object'){
          throw new Error('Invalid JSON structure');
        }

        if(!data.exam || !data.questions){
          throw new Error('JSON must contain "exam" and "questions" fields.');
        }

        const importedExam = data.exam || {};
        const importedQuestions = Array.isArray(data.questions) ? data.questions : [];

        if(importedQuestions.length > MAX_Q){
          showPopup('error','Too many questions',`Imported file has more than ${MAX_Q} questions.`);
          return;
        }

        const name = importedExam.name || ('Imported exam ' + (state.exams.length+1));
        const uniqueName = (function(base){
          let n = base;
          let i = 1;
          while(state.exams.some(e => (e.name || '').toLowerCase() === n.toLowerCase())){
            n = base + ' ('+ (++i) +')';
          }
          return n;
        })(name);

        const exam = {
          id: 'exam_import_'+Date.now(),
          name: uniqueName,
          time: importedExam.time || null,
          allowReattempts: !!importedExam.allowReattempts,
          subjects: Array.isArray(importedExam.subjects) ? importedExam.subjects : [],
          questions: importedQuestions.map((q, index)=>({
            id: q.id || ('q_import_'+Date.now()+'_'+index),
            subject: q.subject || '',
            text: q.text || '',
            options: Array.isArray(q.options) ? q.options.map(o=>({
              text: o.text || '',
              correct: !!o.correct
            })) : [],
            created: q.created || Date.now()
          }))
        };

        state.exams.push(exam);
        state.activeExamId = exam.id;
        state.editingId = null;

        saveState();
        renderExamsList();
        renderSubjects();
        refreshExamPreview();
        refreshExamFormFromState();
        clearQuestionForm();
        updateActiveExamSummary();
        showPopup('success','Imported','Exam JSON imported as a new exam.');

      }catch(err){
        console.error(err);
        showPopup('error','Import failed','Unable to import JSON file. Please check its format.');
      }
    };

    reader.onerror = function(){
      showPopup('error','Read error','Could not read the selected file.');
    };

    reader.readAsText(file);
  }

  function onClearAll(){
    showConfirm('Clear all exams and questions? This cannot be undone.', ()=>{
      state = {
        exams: [],
        activeExamId: null,
        editingId: null
      };
      saveState();
      renderExamsList();
      renderSubjects();
      ensureDefaultOptions();
      refreshExamPreview();
      refreshExamFormFromState();
      updateActiveExamSummary();
      renderPreviewFromInputs();
      showPopup('success','Cleared','All exam data has been cleared.');
    }, 'Clear all data');
  }

  // Utilities
  function updateCounts(){
    const totalQ = state.exams.reduce((sum, exam)=> sum + (exam.questions ? exam.questions.length : 0), 0);
    qCountEl.textContent = totalQ.toString();
    examCountEl.textContent = state.exams.length.toString();
  }

  function escapeHtml(s){
    return (s||'')
      .replaceAll('&','&amp;')
      .replaceAll('<','&lt;')
      .replaceAll('>','&gt;');
  }

  function shuffleArray(a){
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }

  // Initialize
  init();
})();