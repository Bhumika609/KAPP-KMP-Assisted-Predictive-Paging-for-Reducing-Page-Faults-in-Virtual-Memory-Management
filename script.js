// script.js: handles UI interactions, calls backend and plots Chart.js bar chart

async function postJson(url, data){
  const resp = await fetch(url, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(data)
  });
  if(!resp.ok){
    const txt = await resp.text();
    throw new Error(txt || 'Server error');
  }
  return resp.json();
}

function parseFramesInput(s){
  return s.split(',').map(x=>parseInt(x.trim())).filter(x=>!isNaN(x));
}

document.getElementById('run').addEventListener('click', async ()=>{
  const ref = document.getElementById('ref').value;
  const frames = document.getElementById('frames').value;
  const base = document.getElementById('base').value;
  const use_kmp = document.getElementById('use_kmp').checked;
  const kmp_window = parseInt(document.getElementById('kmp_window').value) || 4;
  const action = document.getElementById('action').value;

  const payload = {reference: ref, frames: frames, base: base, use_kmp: use_kmp, kmp_window: kmp_window, action: action};
  try{
    const res = await postJson('/run', payload);
    document.getElementById('results_text').textContent = 'Frames: ' + res.frames.join(', ') + '\\n' +
      'Base faults: ' + res.base_faults.join(', ') + '\\n' +
      'KAPP faults: ' + res.kapp_faults.join(', ');
    // hide chart until user clicks graph
    document.getElementById('chart_card').classList.add('hidden');
    document.getElementById('anim_card').classList.add('hidden');
  }catch(e){
    alert('Error: ' + e.message);
  }
});

document.getElementById('graph').addEventListener('click', async ()=>{
  const ref = document.getElementById('ref').value;
  const frames = document.getElementById('frames').value;
  const base = document.getElementById('base').value;
  const use_kmp = document.getElementById('use_kmp').checked;
  const kmp_window = parseInt(document.getElementById('kmp_window').value) || 4;
  const action = document.getElementById('action').value;
  const payload = {reference: ref, frames: frames, base: base, use_kmp: use_kmp, kmp_window: kmp_window, action: action};
  try{
    const res = await postJson('/run', payload);
    // show chart
    document.getElementById('chart_card').classList.remove('hidden');
    const ctx = document.getElementById('chart_canvas').getContext('2d');
    const labels = res.frames.map(x=>x.toString());
    const dataBase = res.base_faults;
    const dataKapp = res.kapp_faults;
    if(window.kappChart) window.kappChart.destroy();
    window.kappChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          { label: 'Base (no KMP)', data: dataBase, backgroundColor: 'rgba(38,240,240,0.6)' },
          { label: 'With KMP', data: dataKapp, backgroundColor: 'rgba(90,242,199,0.6)' }
        ]
      },
      options: { responsive:true, plugins:{legend:{labels:{color:'#bfeef0'}}}, scales:{x:{ticks:{color:'#bfeef0'}}, y:{ticks:{color:'#bfeef0'}}} }
    });
  }catch(e){
    alert('Error: ' + e.message);
  }
});

document.getElementById('animate').addEventListener('click', async ()=>{
  const ref = document.getElementById('ref').value;
  const frames = document.getElementById('frames').value;
  const base = document.getElementById('base').value;
  const use_kmp = document.getElementById('use_kmp').checked;
  const kmp_window = parseInt(document.getElementById('kmp_window').value) || 4;
  const action = document.getElementById('action').value;
  const payload = {reference: ref, frames: frames, base: base, use_kmp: use_kmp, kmp_window: kmp_window, action: action};
  try{
    const res = await postJson('/run', payload);
    // we'll animate the trace for the smallest frame size selected (first)
    const f = res.frames[0];
    const trace = res.traces[String(f)];
    if(!trace){ alert('No trace data'); return; }
    const animCard = document.getElementById('anim_card');
    animCard.classList.remove('hidden');
    const canvas = document.getElementById('anim_canvas');
    const ctx = canvas.getContext('2d');
    // draw frames over time
    const framesOverTime = trace.kapp; // KAPP trace
    const rows = f;
    const cols = framesOverTime.length || 1;
    const cellW = Math.floor(canvas.width / Math.max(1, cols));
    const cellH = Math.floor(canvas.height / Math.max(1, rows));
    let t = 0;
    function step(){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      for(let time=0; time<=t; time++){
        const state = framesOverTime[time] || [];
        for(let r=0;r<rows;r++){
          const x = time * cellW;
          const y = r * cellH;
          ctx.fillStyle = 'rgba(14,20,20,0.6)';
          ctx.fillRect(x+2, y+2, cellW-4, cellH-4);
          if(r < state.length){
            ctx.fillStyle = '#26f0f0';
            ctx.font = (cellH/2)+'px monospace';
            ctx.fillText(String(state[r]), x + cellW/2 - (cellH/4), y + cellH/2 + (cellH/8));
          }
        }
      }
      t++;
      if(t < cols) setTimeout(step, 250);
    }
    step();
  }catch(e){
    alert('Error: ' + e.message);
  }
});

document.getElementById('reset').addEventListener('click', ()=>{
  document.getElementById('ref').value = '1 2 3 4 1 2 3 4 1 2 3 4';
  document.getElementById('frames').value = '2,3,4';
  document.getElementById('base').value = 'LRU';
  document.getElementById('kmp_window').value = '4';
  document.getElementById('action').value = 'prefetch';
  document.getElementById('use_kmp').checked = true;
  document.getElementById('chart_card').classList.add('hidden');
  document.getElementById('anim_card').classList.add('hidden');
  document.getElementById('results_text').textContent = 'Run a simulation to see results.';
});

// Modified: single frame used for sim/anim, fixed 2,3,4,5 for chart.
function getComparisonFrames(){return [2,3,4,5];}


// New graph handler added below to use dynamic frames


// Modified: Comparison Graph now uses a range centered on user-selected frame
function getComparisonFramesFromSelected(){
  const f = parseInt(document.getElementById('frames').value) || 3;
  const arr = [];
  for(let d=-2; d<=2; d++){
    const v = f + d;
    if(v >= 1) arr.push(v);
  }
  return Array.from(new Set(arr)).sort((a,b)=>a-b);
}

document.getElementById('graph').addEventListener('click', async ()=>{
  const ref = document.getElementById('ref').value;
  const frames = getComparisonFramesFromSelected();
  const base = document.getElementById('base').value;
  const use_kmp = document.getElementById('use_kmp').checked;
  const kmp_window = parseInt(document.getElementById('kmp_window').value) || 4;
  const action = document.getElementById('action').value;
  const payload = {reference: ref, frames: frames, base: base, use_kmp: use_kmp, kmp_window: kmp_window, action: action};
  try{
    const res = await postJson('/run', payload);
    document.getElementById('chart_card').classList.remove('hidden');
    const ctx = document.getElementById('chart_canvas').getContext('2d');
    const labels = res.frames.map(x=>x.toString());
    const dataBase = res.base_faults;
    const dataKapp = res.kapp_faults;
    if(window.kappChart) window.kappChart.destroy();
    window.kappChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          { label: 'Base (no KMP)', data: dataBase, backgroundColor: 'rgba(38,240,240,0.6)' },
          { label: 'With KMP', data: dataKapp, backgroundColor: 'rgba(90,242,199,0.6)' }
        ]
      },
      options: { responsive:true, plugins:{legend:{labels:{color:'#bfeef0'}}}, scales:{x:{ticks:{color:'#bfeef0'}}, y:{ticks:{color:'#bfeef0'}}} }
    });
  }catch(e){
    alert('Error: ' + e.message);
  }
});
