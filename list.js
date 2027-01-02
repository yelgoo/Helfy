'use strict';
const byId=id=>document.getElementById(id);
const input=byId('items'), tasks=byId('tasks'), de=document.documentElement.lang==='de';
const seen=new Set();
function update(){
  const done=tasks.querySelectorAll(':checked').length;
  byId('status').textContent=de ? done+' von '+seen.size+' erledigt' : done+' of '+seen.size+' done';
}
byId('add').onclick=()=>{
  for(const entry of input.value.split(/[,;\n]+/)){
    const text=entry.trim(), key=text.normalize().toLowerCase();
    if(!text || seen.has(key))continue;
    seen.add(key);
    const li=document.createElement('li'), label=document.createElement('label'), check=document.createElement('input');
    check.type='checkbox';
    label.append(check,document.createTextNode(text));
    li.append(label);
    const deletee = document.createElement('button');
    deletee.type = 'button';
    if (de) {
        deletee.textContent = 'Entfernen';
        deletee.setAttribute('aria-label', text + ' entfernen');
    } else {
        deletee.textContent = 'Remove';
        deletee.setAttribute('aria-label', 'Remove '  + text);
    }
    li.append(deletee);
    deletee.addEventListener('click',()=>{
      const neighbor=li.nextElementSibling || li.previousElementSibling;
      const focusTarget=neighbor?.querySelector('button') || input;
      li.remove();
      seen.delete(key);
      update();
      focusTarget.focus();
    })
    tasks.append(li);
  }
  input.value='';
  update();
};
tasks.onchange=update;
byId('reset').onclick=()=>{
  input.value='';
  tasks.replaceChildren();
  seen.clear();
  update();
  input.focus();
};
update();
