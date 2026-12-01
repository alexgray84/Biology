
window.LessonAnswers = (() => {
  const data = window.LessonAnswerData.main;
  const escape = text => String(text ?? '').replace(/[&<>"']/g, value =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[value]);
  function panel(phase) {
    const entry = data[phase.id];
    const heading = entry.marks ? 'Mark scheme · ' + entry.marks + ' marks' : 'Success criteria';
    const pages = entry.models.map((model,index) => {
      const text = '<div class="flow-review"><p class="flow-model">' + escape(model.text) +
        '</p><h4>' + heading + '</h4><ul class="flow-criteria">' + entry.criteria[index].items.map(item =>
          '<li>' + escape(item) + '</li>').join('') + '</ul></div>';
      return {heading:model.heading,html:text};
    });
    return {title:'Model answer & mark scheme',subtitle:phase.title,
      tabs:[{id:'review',label:'Model and criteria',pages}]};
  }
  return {has:phase=>Boolean(data[phase.id]),panel,widget:()=>null};
})();
