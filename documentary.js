export function clinicalSheet(i){
  if(!i)return '';
  let h='';
  if(i.regimens&&i.regimens.length){
    h+='<h3>Regimes</h3><ul class="dl-reg">';
    for(const r of i.regimens){h+='<li>'+String(r.text||r).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</li>';}
    h+='</ul>';
  }
  if(i.references&&i.references.length){
    h+='<h3>Referências</h3><ul class="dl-ref">';
    for(const r of i.references.slice(0,10)){const u=String(r.url||r);h+='<li><a href="'+u.replace(/"/g,'%22')+'" target="_blank" rel="noopener">'+u.slice(0,90)+'</a></li>';}
    h+='</ul>';
  }
  return h;
}
