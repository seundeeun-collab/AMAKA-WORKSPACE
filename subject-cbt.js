// Subject-level 25-question practice built from lesson facts across the selected subject.
function makeSubjectQuestions(subject){
  const list=topics.filter(t=>t.subject===subject);
  return Array.from({length:25},(_,i)=>{
    const topic=list[Math.floor(i*list.length/25)], bank=makeQuestions(topic);
    const q=bank[(i*7+topic.index-1)%bank.length];
    return {...q,question:q.question.replace(/^\d+\.\s*/,''),topicId:topic.id,topicTitle:topic.title};
  });
}
function subjectTest(subject){
  if(!CATALOG[subject])return home();
  if(!activeTest||activeTest.subjectMode!==subject)activeTest={id:'subject-'+subject,subjectMode:subject,qs:makeSubjectQuestions(subject),answers:Array(25).fill(null),current:0,seconds:1500,start:Date.now(),finished:false,submitted:false};
  const x=activeTest;
  if(x.submitted){subjectResult(subject);return;}
  const q=x.qs[x.current],answered=x.answers[x.current]!==null,correct=answered&&x.answers[x.current]===q.answer,done=x.answers.filter(a=>a!==null).length;
  app.innerHTML=`${crumb([['Home','home'],[subject,'subject/'+subject],['Subject CBT','#']]}<div class="test-top"><div><span class="eyebrow">${esc(subject.toUpperCase())} · SUBJECT CBT</span><h1>${esc(subject)} practice test</h1><p>25 questions · 25 minutes · Question ${x.current+1} of 25</p></div><div class="timer" id="subjectTimer">◷ ${Math.floor(x.seconds/60)}:${String(x.seconds%60).padStart(2,'0')}</div></div><div class="test-progress"><span>You have answered ${done} / 25</span><div class="bar"><i style="width:${done*4}%"></i></div></div><section class="question-card subject-question"><div class="question-meta"><span>QUESTION ${x.current+1} <small>OF 25</small></span><span>${esc(q.topicTitle)}</span></div><h2>${esc(q.question)}</h2><div class="option-list">${q.options.map((o,j)=>`<button class="option ${answered&&j===q.answer?'correct-option':''} ${answered&&j===x.answers[x.current]&&j!==q.answer?'wrong-option':''}" data-action="subject-answer:${j}" ${answered||x.finished?'disabled':''}><b>${'ABCD'[j]}</b><span>${esc(o)}</span>${answered&&j===q.answer?'<i>✓</i>':''}</button>`).join('')}</div>${answered?`<div class="answer-feedback ${correct?'feedback-correct':'feedback-wrong'}"><b>${correct?'Correct!':'Incorrect. The correct answer is '+('ABCD'[q.answer])+'.'}</b><p>${esc(q.explanation)}</p></div>`:''}<div class="question-controls">${x.current>0?'<button class="btn btn-outline" data-action="subject-prev">Previous</button>':''}${x.current<24?`<button class="btn btn-primary" data-action="subject-next" ${answered?'':'disabled'}>Next question →</button>`:`<button class="btn btn-primary" data-action="subject-finish" ${answered?'':'disabled'}>Finish Test</button>`}</div>${x.finished?btn('Check My Score','subject-check','btn btn-primary large'):''}</section>`;
  if(!x.finished)startSubjectTimer();
}
function startSubjectTimer(){
  clearInterval(timer);timer=setInterval(()=>{
    if(!activeTest||!activeTest.subjectMode||activeTest.finished)return;
    activeTest.seconds--;const e=document.querySelector('#subjectTimer');
    if(e)e.textContent='◷ '+Math.floor(activeTest.seconds/60)+':'+String(Math.max(0,activeTest.seconds%60)).padStart(2,'0');
    if(activeTest.seconds<=0){activeTest.seconds=0;activeTest.finished=true;clearInterval(timer);subjectTest(activeTest.subjectMode);}
  },1000);
}
function subjectResult(subject){
  const x=activeTest,correct=x.qs.reduce((n,q,i)=>n+(x.answers[i]===q.answer?1:0),0),wrong=25-correct,percent=Math.round(correct/25*100),remark=percent>=80?'Excellent':percent>=60?'Good':percent>=50?'Fair':'Keep practising';
  app.innerHTML=`${crumb([['Home','home'],[subject,'subject/'+subject],['CBT result','#']])}<div class="result-hero ${percent>=50?'passed':'failed'}"><span class="eyebrow">${x.seconds===0?'TIME EXPIRED':'TEST COMPLETE'}</span><h1>${esc(subject)} CBT result</h1><p>You completed ${x.answers.filter(a=>a!==null).length} of 25 questions.</p><div class="result-metrics"><div><b>${correct}<small>/25</small></b><span>Score</span></div><div><b>${percent}%</b><span>Percentage</span></div><div><b>${correct}</b><span>Correct</span></div><div><b>${wrong}</b><span>Wrong / blank</span></div></div><h2>${remark}</h2><div class="result-actions"><button class="btn btn-outline" data-action="subject-review">Review Answers</button><button class="btn btn-primary" data-action="subject-retake">Retake Test</button></div></div><div id="subjectAnswerReview" class="subject-review-list">${x.qs.map((q,i)=>{const ok=x.answers[i]===q.answer;return `<article class="review-row ${ok?'correct':'wrong'}"><b>Q${i+1} · ${esc(q.topicTitle)} · ${ok?'Correct':'Wrong or unanswered'}</b><p>${esc(q.question)}</p><small>Your answer: ${x.answers[i]===null?'Not answered':esc(q.options[x.answers[i]])}</small><small>Correct answer: ${esc(q.options[q.answer])}</small><small>Explanation: ${esc(q.explanation)}</small></article>`}).join('')}</div>`;
  x.submitted=true;state.subjectResults=state.subjectResults||[];state.subjectResults.push({subject,score:correct,at:Date.now(),used:1500-x.seconds});save();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
  if(a.startsWith('subject-answer:')&&activeTest?.subjectMode){activeTest.answers[activeTest.current]=Number(a.split(':')[1]);subjectTest(activeTest.subjectMode);}
  else if(a==='subject-next'&&activeTest?.subjectMode){activeTest.current=Math.min(24,activeTest.current+1);subjectTest(activeTest.subjectMode);}
  else if(a==='subject-prev'&&activeTest?.subjectMode){activeTest.current=Math.max(0,activeTest.current-1);subjectTest(activeTest.subjectMode);}
  else if(a==='subject-finish'&&activeTest?.subjectMode){activeTest.finished=true;clearInterval(timer);subjectTest(activeTest.subjectMode);}
  else if(a==='subject-check'&&activeTest?.subjectMode){clearInterval(timer);subjectResult(activeTest.subjectMode);}
  else if(a==='subject-retake'&&activeTest?.subjectMode){const s=activeTest.subjectMode;activeTest=null;subjectTest(s);}
  else if(a==='subject-review'){document.querySelector('#subjectAnswerReview')?.scrollIntoView({behavior:'smooth'});}
});
