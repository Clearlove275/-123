'use strict';
const paths={
  liner:'M2 17Q10 6 18 10L22 6 19 13Q11 10 2 17Z',
  brow:'M2 13Q7 6 13 8L21 11Q22 12 20 15L12 12Q8 10 2 13Z',
  lash:'M3 12Q12 4 21 12M4 11 1 8M7 9 5 5M12 8V3M17 9 19 5M20 11 23 8M4 15Q12 22 20 15',
  contour:'M6 3Q1 12 7 19Q12 25 17 19Q23 12 18 3M5 11 8 14M19 11 16 14M12 9V13L13 14',
  puff:'M12 2C11 2 3 10 4 15A8 7 0 0 0 20 15C21 10 13 2 12 2ZM7 15Q7 18 11 19',
  brush:'M12 10 15 13 7 21Q4 23 3 20ZM12 10Q10 6 12 3Q20 3 21 11Q18 14 15 13ZM10 12 13 15',
  blend:'M21 11C21 2 5 0 3 11S20 25 18 13C17 6 7 6 7 12S15 16 13 12',
  erase:'M3 13 13 3Q14 2 15 3L21 9Q22 10 21 11L12 20H8L3 15Q2 14 3 13ZM8 8 16 16M12 20H22',
  bottle:'M8 2h8v6H8zM6 10q0-2 2-2h8q2 0 2 2v10q0 2-2 2H8q-2 0-2-2ZM6 12h12M9.5 16h5',
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  shine:'M10 3Q10 12 1 13Q10 13 10 23Q11 13 19 13Q11 12 10 3Z M19 0Q19 5 14 5Q19 5 19 10Q19 5 24 5Q19 5 19 0Z',
  help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M9.3 9a2.8 2.8 0 1 1 4.1 2.4Q12 12.2 12 13.5M12 16.5h.01',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 8h.01 M12 11v5',
  download:'M12 2.5V15m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2 M3 17l5-5 5 5 4-4 4 4 M16.5 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
  camera:'M8 5l1.5-2h5L16 5h3q3 0 3 3v10q0 2-2 2H4q-2 0-2-2V8q0-3 3-3Z M16 12.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  compare:'M12 2v20M9 5H5Q3 5 3 7v10q0 2 2 2h4M15 5h4q2 0 2 2v10q0 2-2 2h-4M6 9v6',
  user:'M15.8 8a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 1 1 7.6 0M4.5 21a7.5 6.2 0 1 1 15 0Z',
  down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',split:'M9 8l-4 4 4 4m6 0 4-4-4-4',
  focus:'M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4m0 6v4q0 2-2 2h-4m-6 0H5q-2 0-2-2v-4 M8 9v2m8-2v2m-7 4q3 3 6 0',
  zoom:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15.5 15.5 21 21M7.5 10.5h6M10.5 7.5v6',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  shield:'M12 2q5 3 8 3v6q0 7-8 11Q4 18 4 11V5q3 0 8-3Z M8.5 12l2.4 2.4 4.8-5',
  undo:'M8 5l-5 5 5 5M3 10h11q7 0 7 6v3',
  reset:'M3 4v6h6 M3.5 9a9 9 0 1 1 .4 7',
  lip:'M1 12C5 10 7 5 10 7L12 8 14 7C17 5 19 10 23 12Q12 24 1 12Z M1 12C5 13 8 10 12 12C16 10 19 13 23 12',
  blush:'M4 12C-1 1 25 1 20 12M4 12H20Q23 12 22 16C21 22 3 22 2 16Q1 12 4 12Z M2 15Q12 19 22 15M7 12C7 9 17 9 17 12',
  eye:'M2 13Q12 1 22 13Q12 23 2 13Z M15.5 12.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M3 9 1 7M7 6 6 4M12 5V2.5M17 6l1-2M21 9l2-2',
  sparkle:'M10 4Q10.6 12 18 13Q11 14 10 22Q9 14 2 13Q9 12 10 4ZM19 2v6M16 5h6M19 17v4m-2-2h4',
  heart:'M12 21C9 18 2 14 2 8.5C2 3 9 1 12 6C15 1 22 3 22 8.5C22 14 15 18 12 21Z',
  minus:'M4 12h16',close:'M5 5l14 14M19 5 5 19',
  layers:'M2 8l10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  check:'M4 12l5 5L20 6'
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="'+(name==='shine'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
}
function paintIcons() {
  document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
}

// Original vector illustrations, tinted from the selected shade.
function productArt(p) {
  const grad=(id,colors)=>'<linearGradient id="'+id+'">'+colors.split(' ').map((c,i,a)=>
    '<stop offset="'+i/(a.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const color=p.color;
  const mark=p.brand==='Charlotte Tilbury'?'CT':p.brand==='L’Oréal Paris'?'L’Oréal':p.brand;
  const labelSize=Math.min(11,Math.round(58/mark.length));
  const defs=grad('metal','#525158 #f5e5dc #ffffff #a7a1a0 #ebe8e4 #625c5a #201e20 #eee1d9')+
    grad('case','#09080c #23232c #3d3c42 #141318 #08070a #252429')+
    grad('tint',color+' '+color+' '+color)+grad('shade','#00000052 #ffffff27 #ffffff04 #1200025c')+
    grad('rim','#c4b4a3 #f8eee0 #b4a494 #524b46');
  const tube='<g transform="translate(21 6) rotate(16 65 87)">'+
    '<rect x="45" y="91" width="41" height="88" rx="4" fill="url(#case)"/>'+
    '<rect x="46" y="88" width="39" height="13" fill="url(#metal)"/>'+
    '<rect x="49" y="50" width="33" height="42" rx="2" fill="url(#metal)"/>'+
    '<path d="M52 50V29C52 19 66 5 74 5Q79 5 79 14V50Z" fill="'+color+'"/>'+
    '<path d="M52 50V29C52 19 66 5 74 5Q79 5 79 14V50Z" fill="url(#shade)"/>'+
    '<ellipse cx="64.5" cy="17" rx="15.5" ry="5" transform="rotate(-45 64.5 17)" fill="'+color+'"/>'+
    '<ellipse cx="64.5" cy="17" rx="15.5" ry="5" transform="rotate(-45 64.5 17)" fill="#ffffff24"/>'+
    '<path stroke="#121217" stroke-width="1.4" d="M49 85H82M50 53H81M46 95H85M46 98H85"/>'+
    '<rect x="44" y="104" width="42" height="3" fill="url(#metal)"/>'+
    '<path d="M49 111h31v57H49z" fill="none" stroke="#ffffff26"/>'+
    '<text x="65" y="144" text-anchor="middle" font-size="'+labelSize+'" fill="#e5d9d1" font-family="Georgia">'+mark+'</text></g>';
  const gloss='<g transform="rotate(15 85 90)"><rect x="67" y="7" width="37" height="77" rx="3" fill="url(#metal)"/>'+
    '<rect x="65" y="82" width="41" height="97" rx="4" fill="'+color+'" stroke="#ffffff" stroke-opacity=".55" stroke-width="5"/>'+
    '<rect x="65" y="82" width="41" height="97" rx="4" fill="url(#shade)"/>'+
    '<text x="85" y="133" text-anchor="middle" font-size="'+Math.min(14,labelSize+1)+'" fill="#fff">'+mark+'</text></g>';
  const bottle='<g transform="rotate(12 85 94)"><rect x="56" y="9" width="58" height="48" rx="7" fill="url(#case)"/>'+
    '<rect x="57" y="53" width="56" height="8" rx="2" fill="url(#metal)"/>'+
    '<rect x="51" y="60" width="68" height="112" rx="12" fill="'+color+'" stroke="#ffffffad" stroke-width="4"/>'+
    '<rect x="51" y="60" width="68" height="112" rx="12" fill="url(#shade)"/>'+
    '<path d="M59 75v77" stroke="white" stroke-opacity=".42" stroke-width="2.5"/>'+
    '<text x="85" y="111" fill="#271615" font-size="16" text-anchor="middle" font-family="Georgia">'+p.brand+'</text>'+
    '<text x="85" y="144" fill="#271615" font-size="9" text-anchor="middle">'+p.code+'</text></g>';
  const compact='<g transform="rotate(-14 85 96)">'+
    '<rect x="29" y="20" width="112" height="85" rx="17" fill="url(#case)"/>'+
    '<rect x="36" y="27" width="98" height="68" rx="12" fill="url(#rim)"/>'+
    '<rect x="22" y="87" width="127" height="78" rx="19" fill="url(#case)"/>'+
    '<rect x="28" y="91" width="115" height="62" rx="14" fill="url(#rim)"/>'+
    '<rect x="32" y="94" width="107" height="55" rx="12" fill="'+color+'"/>'+
    '<rect x="32" y="94" width="107" height="55" rx="12" fill="url(#shade)"/>'+
    '<text x="85" y="71" text-anchor="middle" fill="white" font-size="22" font-family="Georgia">'+p.brand+'</text></g>';
  const pencil='<g transform="rotate(24 85 91)"><rect x="76" y="32" width="18" height="145" rx="3" fill="url(#case)"/>'+
    '<path d="M76 37L85 5L94 37Z" fill="#d6bca0"/><path d="M81 19L85 5L89 19Z" fill="'+color+'"/>'+
    '<rect x="76" y="135" width="18" height="5" fill="url(#metal)"/><path d="M76 149h18v24H76z" fill="'+color+'"/></g>';
  const wand='<g transform="rotate(13 85 90)"><rect x="48" y="44" width="37" height="126" rx="5" fill="url(#case)"/>'+
    '<rect x="53" y="35" width="27" height="12" rx="2" fill="url(#metal)"/><text x="66" y="107" text-anchor="middle" fill="#edce94" font-size="'+labelSize+'">'+mark+'</text>'+
    '<path d="M111 44v92" stroke="#312c30" stroke-width="5"/><rect x="96" y="116" width="30" height="54" rx="3" fill="url(#case)"/>'+
    '<rect x="102" y="5" width="18" height="54" rx="9" fill="'+color+'" stroke="'+color+'" stroke-width="6" stroke-dasharray="2 2"/></g>';
  const liquid='<g transform="rotate(12 85 90)">'+
    '<rect x="58" y="64" width="54" height="106" rx="13" fill="'+color+'" stroke="#fff9" stroke-width="4"/>'+
    '<rect x="58" y="64" width="54" height="106" rx="13" fill="url(#shade)"/>'+
    '<rect x="60" y="52" width="50" height="19" rx="4" fill="#f5e8dc"/>'+
    '<circle cx="85" cy="35" r="23" fill="#ecd7c8"/><circle cx="78" cy="26" r="7" fill="#fff9"/>'+
    '<text x="85" y="122" font-size="12" text-anchor="middle" fill="#fff">Rare</text></g>';
  const stick='<g transform="rotate(16 85 90)"><rect x="72" y="46" width="26" height="132" rx="4" fill="url(#case)"/>'+
    '<rect x="75" y="11" width="20" height="37" rx="10" fill="'+color+'"/>'+
    '<rect x="74" y="31" width="22" height="19" fill="url(#metal)"/>'+
    '<path d="M72 163h26v12H72z" fill="'+color+'"/></g>';
  if(p.brand==='Rare Beauty'||p.brand==='Bobbi Brown')
    return '<svg viewBox="0 0 170 185"><defs>'+defs+'</defs>'+(p.category==='eye'?stick:liquid)+'</svg>';
  if(['liner','brow','lash'].includes(p.category))return '<svg viewBox="0 0 170 185"><defs>'+defs+'</defs>'+(p.category==='lash'?wand:pencil)+'</svg>';
  return '<svg viewBox="0 0 170 185"><defs>'+defs+'</defs>'+
    (p.category==='lip'?(p.finish==='镜面'||p.formula==='ink'?gloss:tube):(p.category==='foundation'||p.brand==='Armani')?bottle:compact)+'</svg>';
}
