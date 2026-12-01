
window.LessonWidgets = {panel(id, phase, lesson) {
  const labels={resources:'Resources',assessments:'Assessments',adaptation:'Adaptation',hot:'HOT',ai:'AI literacy',uae:'UAE National Agenda'};
  const pages=id==='resources' ? lesson.resourcePages :
    id==='assessments' ? [{heading:'Exam-style question',text:'Show your new-check answer to your teacher, then use the route they give you.'}] :
    id==='adaptation' && phase.supportDevice ? window.BreathingSupport :
    id==='adaptation' ? [{heading:'Support after an attempt',text:'Show your first response. Follow the feedback your teacher chooses and try the new check.'}] :
    [{heading:'This lesson',text:'Continue with the task your teacher has set.'}];
  return {title:labels[id],subtitle:phase.title,tabs:[{label:labels[id],pages}]};
}};
