const agents={supervisor:"Supervisor Agent",research:"Research Agent",coding:"Coding Agent",data:"Data Agent"};
const $=s=>document.querySelector(s);
const conversation=$("#conversation"),welcome=$("#welcome"),promptBox=$("#prompt"),agentSelect=$("#agentSelect");
function addMessage(kind,name,text){const el=document.createElement("article");el.className="message "+kind;const head=document.createElement("div");head.className="message-head";head.textContent=name;const body=document.createElement("div");body.textContent=text;el.append(head,body);conversation.append(el);el.scrollIntoView({behavior:"smooth",block:"end"});}
function routeTask(task,agent){const lower=task.toLowerCase();if(agent==="supervisor"){if(/code|website|app|bug|program|software/.test(lower))agent="coding";else if(/data|csv|excel|report|metric/.test(lower))agent="data";else agent="research";}
const intros={research:"I am the Research Agent. In this MVP I can help structure a research task, but I am not connected to live web search yet.",coding:"I am the Coding Agent. In this MVP I can help break a software task into implementation steps, but I do not execute code yet.",data:"I am the Data Agent. In this MVP I can outline an analysis, but no dataset has been uploaded or processed.",supervisor:"I am the Supervisor Agent."};
return {agent:agents[agent],text:intros[agent]+"\n\nTask received: "+task+"\n\nSuggested next steps:\n1. Clarify the expected outcome and constraints.\n2. Break the task into small verifiable steps.\n3. Assign each step to the right specialist.\n4. Review the result before delivery.\n\nDemo limitation: this is local rule-based routing, not a live AI model response."};}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();const task=promptBox.value.trim();if(!task)return;welcome.hidden=true;addMessage("user","YOU",task);const result=routeTask(task,agentSelect.value);addMessage("agent",result.agent.toUpperCase(),result.text);promptBox.value="";});
document.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>{promptBox.value=b.dataset.prompt;promptBox.focus();}));
$("#newChat").addEventListener("click",()=>{conversation.replaceChildren();welcome.hidden=false;promptBox.focus();});
$("#menuBtn").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#agentsNav").addEventListener("click",()=>alert("Agents available in MVP: Supervisor, Research, Coding and Data."));
$("#activityNav").addEventListener("click",()=>alert("Activity history will be added with persistent database storage."));
