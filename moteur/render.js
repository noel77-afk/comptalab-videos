// node render.js check|video  (lit spec.json)
const{chromium}=require('playwright'),{spawn,execSync}=require('child_process'),fs=require('fs');
(async()=>{const X=JSON.parse(fs.readFileSync('spec.json')),W=1080,H=X.format=='carre'?1080:1920;
fs.writeFileSync('p.html',fs.readFileSync('page.html','utf8').replace('__SPEC__',()=>JSON.stringify(X)));
const open=async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>{console.log('ERREUR',e.message);process.exitCode=1});await p.goto('file://'+process.cwd()+'/p.html');await p.evaluate(()=>document.fonts.ready);return[b,p]};
const[b,p]=await open(),I=await p.evaluate(()=>({T:TOTAL,ev:EV,mid:MID,err:ERR,ck:check()}));console.log('durée',I.T.toFixed(1),I.err||'journal OK',I.ck.length?I.ck.join(' | '):'mise en page OK');
if(process.argv[2]!='video'){for(let i=0;i<I.mid.length;i++){await p.evaluate(t=>seek(t),I.mid[i]);await p.screenshot({path:`s${i}.jpg`,type:'jpeg',quality:80})}
execSync(`ffmpeg -v error -y -i s%d.jpg -vf "scale=400:-1,tile=4x2" -frames:v 1 planche.jpg`);return b.close()}
await b.close();if(I.err||I.ck.length)process.exit(1);fs.writeFileSync('ev.json',JSON.stringify(I));execSync('python3 music.py');
const N=Math.ceil(I.T*30),K=2;await Promise.all([...Array(K).keys()].map(async k=>{const[b,p]=await open(),f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p',`c${k}.mp4`],{stdio:['pipe','inherit','inherit']});
for(let i=Math.floor(N*k/K);i<Math.floor(N*(k+1)/K);i++){await p.evaluate(t=>seek(t),i/30);if(!f.stdin.write(await p.screenshot({type:'jpeg',quality:90})))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await new Promise(r=>f.on('close',r));await b.close()}));
fs.writeFileSync('l.txt',[...Array(K).keys()].map(k=>`file 'c${k}.mp4'`).join('\n'));execSync('ffmpeg -v error -y -f concat -safe 0 -i l.txt -i m.wav -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart sortie.mp4');console.log('sortie.mp4 prête')})();
