// node build.cjs            -> Play.html
// node build.cjs --test f   -> same game plus window.__cosmic for automated play
const fs=require('fs'),path=require('path'),root=__dirname,read=f=>fs.readFileSync(path.join(root,f),'utf8'),src=f=>read('src/'+f)
const test=process.argv[2]==='--test'
const order=['art','art-extra','rules','phone','audio','rocket','ship','camera','view','cosmos','ship2','ui','story','app']
let code=order.map(f=>src(f+'.js')).join('\n;\n')
if(test)code=code.replace('/*TEST*/','window.__cosmic={price:i=>price(p,i),radio,story,fin,showMenu,menuAct,leaveMenu,useSlot,startEnding,sfx,st,vis,cam,life,bits,game,get p(){return p},set p(v){p=v},press,release,skip,show,close,act,screen:()=>screen,setT:v=>{T=v}}')
const font=fs.readFileSync(path.join(root,'node_modules/@fontsource/jersey-10/files/jersey-10-latin-400-normal.woff2')).toString('base64')
const html=src('layout.html').replace('FONT',font).replace('CSS_HERE',()=>src('style.css')+src('phone.css')).replace('ENGINE_HERE',()=>read('node_modules/phaser/dist/phaser.min.js')).replace('CODE_HERE',()=>code)
fs.writeFileSync(test?process.argv[3]:path.join(root,'Play.html'),html)
