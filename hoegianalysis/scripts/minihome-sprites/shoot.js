const http=require('http'),fs=require('fs'),{spawn}=require('child_process');
// 실행: node shoot.js <Kenney Furniture Kit을 푼 폴더>  (같은 폴더에 out/과, esbuild로 묶은 b.js가 있어야 한다)
const G=process.argv[2]+'/Models/GLTF format/';
const s=http.createServer((q,r)=>{const u=decodeURIComponent(q.url);
 if(q.method==='POST'){const b=[];q.on('data',d=>b.push(d)).on('end',()=>{const B=Buffer.concat(b);r.end();if(u==='/done'){fs.writeFileSync('out/log.json',B);console.log(B.toString().slice(0,3000));c.kill();s.close();setTimeout(()=>process.exit(),300)}else if(/^\/save\/[\w-]+$/.test(u))fs.writeFileSync('out/'+u.slice(6)+'.png',B)});return}
 if(u==='/'){r.setHeader('content-type','text/html');return r.end('<script src="/b.js"></script>')}
 if(u==='/b.js')return r.end(fs.readFileSync('b.js'));
 const m=/^\/m\/(\w+\.glb)$/.exec(u);if(m)return r.end(fs.readFileSync(G+m[1]));r.statusCode=404;r.end()}).listen(3991,'127.0.0.1');
const c=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--use-angle=metal','--no-first-run','--user-data-dir='+__dirname+'/chrome','http://127.0.0.1:3991/'],{stdio:'ignore'});
setTimeout(()=>{console.log('TIMEOUT');c.kill();process.exit(1)},100000);
