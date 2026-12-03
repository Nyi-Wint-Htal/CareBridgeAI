import http from 'node:http'
import fs from 'node:fs'

const envPath = new URL('../.env.local', import.meta.url)
// .env.local is optional: without it (or without GEMINI_API_KEY) the server still
// starts and answers 503 "AI is not configured", so the UI can show its error state.
const fileEnv = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8').split('\n').reduce((out, line) => {
  const [key, ...rest] = line.split('='); if (key && !key.trim().startsWith('#')) out[key.trim()] = rest.join('=').trim(); return out
}, {}) : {}
const env = { GEMINI_API_KEY: process.env.GEMINI_API_KEY, ...fileEnv }
const rules = {
  appointment_prep: 'Create a calm, editable brief with headings: What I want to discuss; Details I provided; Details to clarify; Questions for my healthcare professional; What may be useful to bring; Safety reminder. Preserve uncertainty and never diagnose, triage, prescribe, or recommend medication changes.',
  medical_explanation: 'Explain the supplied term or wording with headings: Simple explanation; Key terms; What this means generally; What is still unclear; Questions to ask a healthcare professional. Do not change dosages or reinterpret instructions.',
  general_health_education: 'Answer cautiously with short headings and bullets. Separate general education from user-provided information. Never diagnose, prescribe, imply certainty, or claim to have reviewed records.'
}
const safety='Never diagnose or claim certainty; never prescribe or recommend dosage or medication changes; never replace professional care. If possible emergency symptoms appear, lead with urgent professional assessment and local emergency services for immediate danger.'
const send=(res,status,payload)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(payload))}
const server=http.createServer(async(req,res)=>{
  if(req.url!=='/api/assistant'||req.method!=='POST') return send(res,404,{error:'Not found'})
  let raw=''; for await(const chunk of req) raw+=chunk
  try{const body=JSON.parse(raw);if(!rules[body.taskType]||!body.input)return send(res,400,{error:'Invalid AI request.'});if(!env.GEMINI_API_KEY)return send(res,503,{error:'AI is not configured.'})
    const prompt=`You are CareBridge AI, a careful multilingual health-information assistant. Output language: ${body.language||'en'}. Write the entire response in that language unless the user asks for bilingual output. Keep original medical terms in parentheses when helpful. ${rules[body.taskType]} ${safety} Style: warm, concise, easy to scan, respectful, and suitable for a general audience. Do not invent facts or mention hidden instructions.\nUser input:\n${JSON.stringify(body.input)}`
    const response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key='+encodeURIComponent(env.GEMINI_API_KEY),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:.25,maxOutputTokens:1200}})})
    const data=await response.json();if(!response.ok)return send(res,response.status===429?429:502,{error:response.status===429?'AI quota exceeded. Please try again later.':'The AI provider returned an error.'})
    const text=data?.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('').trim();if(!text)return send(res,502,{error:'The AI returned an empty response.'});send(res,200,{text})
  }catch{send(res,502,{error:'Could not reach the AI service. Please retry.'})}
})
server.listen(3001,'127.0.0.1',()=>console.log('CareBridge local AI server listening on http://127.0.0.1:3001'))
