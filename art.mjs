export function landscape(){
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
 return `<svg viewBox="0 0 720 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#e96941"/><stop offset=".62" stop-color="#ffbc62"/></linearGradient>
 <pattern id="ink" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".65" fill="#51251a" opacity=".22"/></pattern>
 </defs>
 <path fill="url(#sky)" d="M0 0H720V460H0z"/>
 <circle cx="403" cy="192" r="136" fill="#ffe18b"/>
 <g fill="#ffe2ac" opacity=".65">${repeat(10,i=>`<rect x="${i*157%650}" y="${35+i*17}" rx="4" width="${45+i*8}" height="4"/>`)}</g>
 <g fill="none" stroke="#123939" stroke-width="3">${repeat(5,i=>`<path transform="translate(${480+i*31} ${90-i*13+i%2*24}) scale(${.6+i%3*.23})" d="M-16 -5Q-5 -7 0 2Q5 -7 16 -5"/>`)}</g>
 <path fill="#c45836" d="M0 210Q100 84 232 206T470 197Q550 120 720 202V350H0Z"/>
 <path fill="#8e4534" d="M0 240Q135 125 310 230T591 180L720 140V290H0Z"/>
 <path fill="#235552" d="M0 195Q152 191 278 250T570 223L720 190V355H0Z"/>
 <path fill="#44817b" d="M0 286H720V460H0Z"/>
 ${repeat(84,i=>`<rect x="${i*113%720}" y="${288+i*31%171}" width="${12+i*17%70}" height="${i%4+1}" fill="${i*113%720>280&&i*113%720<470?'#ffd285':'#153b3d'}" opacity=".68"/>`)}
 <g stroke="#102f33" fill="none">
 ${repeat(5,j=>`<g transform="translate(${j*168-35},214)">
 <path stroke-width="6" d="M0 52L22 0H146L168 52M0 52H168"/>
 ${repeat(6,k=>`<path stroke-width="3" d="M${22+k*21} 0v52l21 -52v52z"/>`)}
 <path stroke-width="9" d="M0 52v54M-9 58H9"/></g>`)}
 <path stroke-width="11" d="M0 271H720"/></g>
 <g fill="#092f32"><path d="M0 354Q96 284 216 369T540 372L720 303V460H0Z"/>
 ${[32,166,602,674,541].map((x,i)=>`<g transform="translate(${x} ${390-i*5}) scale(${[1,.56,1.21,.65,.42][i]})" stroke="#092f32" stroke-width="19" fill="none" stroke-linecap="round"><path d="M0 0V-191M0 -88Q-40 -82 -40 -118V-146M0 -123Q32 -122 32 -148V-164"/></g>`).join('')}
 ${repeat(100,i=>`<path d="M${i*9} 450l-20 -${50+i*47%75} 36 76 12 -58 -5 100z"/>`)}</g>
 <path fill="url(#ink)" d="M0 0H720V460H0Z"/></svg>`
}
export function icon(section){
 const [bg,ink,path]=({
 Educação:['#fbd580','#744627','M12 23l20 -9 20 9 -20 9zM19 28v11q13 10 26 0V28M52 24v16'],
 Saúde:['#bde2d5','#155751','M25 13h14v12h12v14H39v12H25V39H13V25h12z'],
 Cultura:['#ffc6aa','#922e20','M24 44V19l24 -6v26M24 44a7 5 0 1 1 -1 -3M48 39a7 5 0 1 1 -1 -3']
 })[section]||['#dcebe9','#185454','M19 12h19l9 9v31H19zM37 12v11h10M26 31h14M26 38h14M26 45h8']
 return `<svg aria-hidden="true" viewBox="0 0 64 64" style="background:${bg}"><path d="${path}" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round"/></svg>`
}
