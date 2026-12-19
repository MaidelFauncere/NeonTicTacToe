if(typeof Phaser==='undefined'){document.getElementById('error').hidden=false;}else{
const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const cyan=0x55eaff,pink=0xf78acb;
let audio, muted=false;
function beep(freq=440){if(muted)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;g.gain.setValueAtTime(.055,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.15);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.16);}catch(e){}}
class Game extends Phaser.Scene{
 constructor(){super('game');}
 create(){this.mode='';this.score={X:0,O:0,D:0};this.menu();}
 label(x,y,s,size=20,color='#e8efff'){return this.add.text(x,y,s,{fontFamily:'Arial',fontSize:size+'px',color,align:'center'}).setOrigin(.5);}
 button(x,y,w,s,fn){const b=this.add.rectangle(x,y,w,46,0x26304b).setStrokeStyle(1,0x536488).setInteractive({useHandCursor:true});this.label(x,y,s,17);b.on('pointerover',()=>b.setFillStyle(0x394b70)).on('pointerout',()=>b.setFillStyle(0x26304b)).on('pointerdown',()=>{beep();fn();});}
 clear(){
    this.time.removeAllEvents();
    this.tweens.killAll();

    const objects = [...this.children.list];

    for (const obj of objects) {
        obj.destroy();
    }
}
 menu(){this.clear();this.label(240,100,'ВЫБЕРИ РЕЖИМ',26,'#55eaff');this.label(240,175,'X  ·  O  ·  X',46,'#f78acb');this.button(240,265,320,'Два игрока',()=>this.start('local'));this.button(240,325,320,'Против компьютера',()=>this.start('bot'));this.label(240,420,'Собери три символа в ряд.\nПо горизонтали, вертикали или диагонали.',16,'#a6b0cc');this.button(240,510,200,muted?'Звук: выкл.':'Звук: вкл.',()=>{muted=!muted;this.menu();});}
 start(mode){this.mode=mode;this.score={X:0,O:0,D:0};this.round();}
 round(){this.clear();this.board=Array(9).fill('');this.turn='X';this.finished=false;this.cells=[];this.label(240,32,this.mode==='bot'?'ПРОТИВ КОМПЬЮТЕРА':'ДВА ИГРОКА',16,'#a6b0cc');this.scoreText=this.label(240,68,'',19);this.status=this.label(240,110,'Ход: X',24,'#55eaff');for(let i=0;i<9;i++){let x=120+i%3*120,y=190+Math.floor(i/3)*120;let r=this.add.rectangle(x,y,108,108,0x1d253b).setStrokeStyle(2,0x354563).setInteractive({useHandCursor:true});this.cells.push(r);r.on('pointerover',()=>{if(!this.board[i]&&!this.finished)r.setFillStyle(0x2a3956);}).on('pointerout',()=>r.setFillStyle(0x1d253b)).on('pointerdown',()=>{if(this.mode==='bot'&&this.turn==='O')return;this.move(i);});}this.updateScore();this.button(240,535,280,'Новый раунд',()=>this.round());this.button(240,595,280,'Главное меню',()=>this.menu());}
 updateScore(){this.scoreText.setText(`X: ${this.score.X}     Ничьи: ${this.score.D}     O: ${this.score.O}`);}
 move(i){if(this.finished||this.board[i])return;let p=this.turn;this.board[i]=p;let x=120+i%3*120,y=190+Math.floor(i/3)*120;let g=this.add.graphics({x,y});g.lineStyle(8,p==='X'?cyan:pink,1);if(p==='X'){g.beginPath();g.moveTo(-26,-26);g.lineTo(26,26);g.moveTo(26,-26);g.lineTo(-26,26);g.strokePath();}else g.strokeCircle(0,0,29);g.setScale(.1);this.tweens.add({targets:g,scale:1,duration:180,ease:'Back.Out'});beep(p==='X'?520:390);let line=wins.find(a=>a.every(j=>this.board[j]===p));if(line){this.finished=true;this.score[p]++;this.updateScore();this.status.setText('Победил '+p+'!').setColor(p==='X'?'#55eaff':'#f78acb');for(let j of line)this.cells[j].setStrokeStyle(4,p==='X'?cyan:pink);beep(780);return;}if(this.board.every(Boolean)){this.finished=true;this.score.D++;this.updateScore();this.status.setText('Ничья!').setColor('#e8efff');return;}this.turn=p==='X'?'O':'X';this.status.setText('Ход: '+this.turn).setColor(this.turn==='X'?'#55eaff':'#f78acb');if(this.mode==='bot'&&this.turn==='O')this.time.delayedCall(350,()=>this.bot());}
 bot(){if(this.finished||this.turn!=='O')return;let free=this.board.map((v,i)=>v?-1:i).filter(i=>i>=0);let tactical=p=>free.find(i=>wins.some(a=>a.includes(i)&&a.every(j=>j===i||this.board[j]===p)));let i=tactical('O')??tactical('X')??(free.includes(4)?4:free[Math.floor(Math.random()*free.length)]);this.move(i);}
}
new Phaser.Game({type:Phaser.AUTO,width:480,height:640,parent:'game',backgroundColor:'#101525',scene:Game,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH}});
}
