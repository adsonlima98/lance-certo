// A precisão precisa ficar perto da do Chess.com nas partidas de calibração (avaliações salvas, não abre o motor).
import fs from 'fs';import assert from 'assert';import {resumo} from '../analise.js';
const t0=performance.now();const P=JSON.parse(fs.readFileSync(new URL('./precisao.json',import.meta.url))),e=[];
for(const {w,b,sans,ana} of P){const r=resumo({cor:'b',sans,ana},{});for(const [c,alvo] of [['b',b],['w',w]]){const d=r[c].prec-alvo;e.push(Math.abs(d));console.log(c,'Chess.com',alvo,'Lance Certo',r[c].prec.toFixed(1))}}
const m=e.reduce((a,b)=>a+b)/e.length;console.log('erro médio',m.toFixed(1));assert(m<3&&Math.max(...e)<8);
// a classificação roda na tela: se ficar lenta, o app inteiro trava ao abrir
const ms=(performance.now()-t0)/P.length;console.log('ms por partida',ms.toFixed(0));assert(ms<100);
