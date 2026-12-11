import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, addQuestion, startReview, checkAnswer, nextQuestion, totalPoints, availablePoints, requestReward, validateReward, showRewardChoices, rollDay, snapshot, hydrate } from '../src/model.js';
import { topics } from '../src/topics.js';
const DAY = '2026-12-11';
function solve(s) { for(let i=0;i<3;i++){const p=s.plan[s.index];s.selection=topics[p.key].questions[p.q].a;assert.equal(checkAnswer(s),true);nextQuestion(s);} }
test('El repaso requiere consultas y combina solamente temas consultados',()=>{
  const s=createState(DAY);assert.equal(startReview(s),false);
  addQuestion(s,'mamiferos','Mi pregunta');addQuestion(s,'plantas','Otra pregunta');startReview(s);
  assert.deepEqual(s.plan.map(p=>p.key),['mamiferos','plantas','mamiferos']);
  const old=structuredClone(s.plan);addQuestion(s,'reparto','Consulta posterior');startReview(s);assert.deepEqual(s.plan,old);
});
test('Un error permite corregir y un acierto no suma puntos dos veces',()=>{
  const s=createState(DAY);addQuestion(s,'mamiferos','Ejemplo');startReview(s);s.selection=0;
  assert.equal(checkAnswer(s),false);assert.equal(totalPoints(s),0);assert.equal(nextQuestion(s),false);
  s.selection=1;checkAnswer(s);checkAnswer(s);assert.equal(totalPoints(s),10);assert.deepEqual(s.solved,[0]);
});
test('Recargar conserva el avance sin conservar preguntas de texto libre',()=>{
  const s=createState(DAY);addQuestion(s,'mamiferos','Texto privado de la pregunta');startReview(s);s.selection=1;checkAnswer(s);
  const saved=JSON.parse(JSON.stringify(snapshot(s)));assert.ok(!JSON.stringify(saved).includes('Texto privado'));
  const restored=hydrate(saved,DAY);assert.equal(totalPoints(restored),10);assert.deepEqual(restored.solved,[0]);assert.equal(restored.feedback,true);
  checkAnswer(restored);assert.equal(totalPoints(restored),10);
});
test('Un canje reserva saldo y solo puede validarse una vez',()=>{
  const s=createState(DAY);assert.equal(requestReward(s,'Diploma de exploración'),false);
  addQuestion(s,'mamiferos','Ejemplo');startReview(s);solve(s);assert.equal(totalPoints(s),30);
  assert.equal(requestReward(s,'Diploma de exploración'),true);assert.equal(availablePoints(s),0);
  assert.equal(requestReward(s,'Elegir el cuento del curso'),false);assert.equal(validateReward(s),true);assert.equal(validateReward(s),false);assert.equal(availablePoints(s),0);
});
test('El nuevo día conserva puntos y canjes pero permite un repaso nuevo',()=>{
  const s=createState(DAY);addQuestion(s,'mamiferos','Ejemplo');startReview(s);solve(s);requestReward(s,'Diploma de exploración');validateReward(s);
  rollDay(s,'2026-12-12');assert.equal(totalPoints(s),30);assert.equal(availablePoints(s),0);assert.equal(s.plan.length,0);assert.equal(s.history.length,0);
  addQuestion(s,'plantas','Ejemplo');startReview(s);solve(s);assert.equal(totalPoints(s),60);assert.equal(availablePoints(s),30);
  showRewardChoices(s);assert.equal(requestReward(s,'Elegir el cuento del curso'),true);assert.equal(s.claims.length,2);assert.equal(availablePoints(s),0);
});
test('Los registros dañados no crean saldo negativo ni preguntas inexistentes',()=>{
  const s=hydrate({version:4,day:DAY,role:'admin',age:500,history:['__proto__','desconocido'],awards:{'2026-12-11:0':1000},claims:[{id:'DEMO-001',cost:30,label:'Diploma de exploración',status:'validated'}]},DAY);
  assert.equal(s.role,'alumno');assert.equal(s.age,10);assert.deepEqual(s.history,[]);assert.equal(totalPoints(s),0);assert.equal(availablePoints(s),0);
});
