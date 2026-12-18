'use strict';
function solve(graph,weights){
  if (!weights) return null;
  let q=[[0,graph.start,[]]], dist={[graph.start]:0}, adj={};
  for(let n of graph.graph.nodes)adj[n.id]=[];
  for(let {src:a,dst:b,id:k} of graph.graph.edges)if(k in weights){
    adj[a].push([b,k]);adj[b].push([a,k]);
  }
  while(q.length){
    q.sort((x,y)=>x[0]-y[0]||(x[1]<y[1]?-1:1));
    let [cost,u,p]=q.shift();
    if(cost>dist[u])continue;
    if(u===graph.goal)return p;
    for(let [v,k] of adj[u])if(cost+weights[k]<(dist[v]??Infinity)){
      dist[v]=cost+weights[k];q.push([dist[v],v,[...p,k]]);
    }
  }
  return [];
}
function costMap(d,s,m,k,method,weight,over={}){
  const g=d.maps[m],person=d.people[k],w={};
  for(const e of g.graph.edges){
    const row=d.evidence[s][d.assigned[s][m][e.id]];
    if(method==='time'){w[e.id]=e.duration_min;continue;}
    const bits=over[e.id]??row.flags[method];
    if(bits==null)return null;
    const cases=s==='Seoul'?{wide15:bits[0]==='1',wide20:bits[1]==='1',gentle:bits[2]==='1',level:bits[3]==='1',gradeA:bits[4]==='1'}:{green:bits[0]==='1',fewVehicles:bits[1]==='0',fewPeople:bits[2]==='0',manyPeople:bits[2]==='1'};
    if(person.hard.every(f=>cases[f]))w[e.id]=e.duration_min*(1+weight*person.soft.filter(f=>!cases[f]).length/person.soft.length);
  }
  return w;
}
function evaluate(d,s,m,k,a,weight=.5,over={}){
  if(s==='Kypseli'){
    const z=d.ky.trips[m].routes[k][a],ref=d.ky.trips[m].routes[k].reference.path;
    return {...z,ref,status:z.status==='valid'?(z.excess<1.e-7?'optimal':'costlier'):z.status};
  }
  const graph=d.maps[m],c=costMap(d,s,m,k,'reference',weight),guess=costMap(d,s,m,k,a,weight,over);
  const ref=solve(graph,c),path=solve(graph,guess),fails=(path||[]).filter(e=>!(e in c));
  const sum=p=>p.reduce((r,e)=>r+c[e],0);
  const best=ref.length?sum(ref):null;
  const excess=path&&path.length&&!fails.length?(sum(path)/best-1)*100:null;
  const status=path===null?'missing':!path.length?(ref.length?'false_no_route':'correct_no_route'):fails.length?'constraint_violation':excess<1.e-7?'optimal':'costlier';
  return {path:path||[],ref,fails,status,best,excess};
}
if(typeof module!=='undefined')module.exports={evaluate,solve,costMap};

