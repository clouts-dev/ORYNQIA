import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const allowedOrigins = new Set(["https://orynqia.name.ng","https://www.orynqia.name.ng","https://students.orynqia.name.ng","https://cbt.orynqia.name.ng","https://one.orynqia.name.ng"]);
const headersFor=(req:Request)=>{const origin=req.headers.get("Origin")??"";const allowed=allowedOrigins.has(origin)||/^https:\/\/[a-z0-9-]+\.orynqia\.name\.ng$/i.test(origin);return {"Access-Control-Allow-Origin":allowed?origin:"https://orynqia.name.ng","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};};
const reply=(req:Request,body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...headersFor(req),"Content-Type":"application/json","Cache-Control":"no-store"}});
const examTypes:Record<string,string>={"JAMB UTME":"utme","WAEC":"wassce","NECO":"neco","Post-UTME":"post-utme"};
const slug=(s:string)=>s.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:headersFor(req)});
 if(req.method!=="POST")return reply(req, {error:"method_not_allowed"},405);
 const token=(req.headers.get("Authorization")??"").replace(/^Bearer\s+/i,"");
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!token||!url||!service)return reply(req, {error:"unauthorized"},401);
 const db=createClient(url,service,{auth:{persistSession:false}});
 const {data:{user},error:userErr}=await db.auth.getUser(token);
 if(userErr||!user)return reply(req, {error:"unauthorized"},401);
 const {data:role}=await db.from("user_roles").select("role").eq("user_id",user.id).eq("role","admin").maybeSingle();
 if(!role)return reply(req, {error:"admin_only"},403);
 let input:Record<string,unknown>;
 try{input=await req.json()}catch{return reply(req, {error:"invalid_json"},400)}
 if(input.action==="archive_report"){
  const result=await db.from("exam_questions").select("exam,year,subject,rights_status,verification_status,is_published").gte("year",2010).lte("year",2026).range(0,4999);
  if(result.error)return reply(req, {error:"archive_report_failed",message:result.error.message},500);
  const rows=result.data??[],groups:Record<string,{total:number;published:number;years:Set<number>;subjects:Set<string>}>={};
  for(const row of rows){const key=String(row.exam);if(!groups[key])groups[key]={total:0,published:0,years:new Set(),subjects:new Set()};groups[key].total++;if(row.is_published&&row.verification_status==="approved"&&["licensed","permission_granted","original","public_domain"].includes(row.rights_status)){groups[key].published++;groups[key].years.add(Number(row.year));groups[key].subjects.add(String(row.subject));}}
  const report=Object.entries(groups).map(([exam,g])=>({exam,total_records:g.total,published_verified:g.published,years_with_published_records:[...g.years].sort((a,b)=>a-b),subjects_with_published_records:[...g.subjects].sort()})).sort((a,b)=>a.exam.localeCompare(b.exam));
  return reply(req, {mode:"admin_archive_coverage",archive_years:{from:2010,to:2026},total_records:rows.length,total_published_verified:rows.filter(q=>q.is_published&&q.verification_status==="approved"&&["licensed","permission_granted","original","public_domain"].includes(q.rights_status)).length,exams:report});
 }
 if(input.action==="list_staged"){
  const status=String(input.status??"all");
  let query=db.from("question_source_staging").select("id,provider,external_id,exam,year,subject,topic,question_text,option_a,option_b,option_c,option_d,option_e,correct_option,explanation,source_url,rights_status,verification_status,is_published,imported_at,reviewed_at,review_notes",{count:"exact"}).order("imported_at",{ascending:false}).limit(100);
  if(status==="pending")query=query.in("verification_status",["unverified","pending"]);
  else if(status==="approved")query=query.eq("verification_status","approved");
  else if(status==="rejected")query=query.eq("verification_status","rejected");
  const result=await query;
  if(result.error)return reply(req, {error:"staging_read_failed",message:result.error.message},500);
  return reply(req, {mode:"admin_review_queue",questions:result.data??[],count:result.count??0});
 }
 if(input.action==="list_drafts"){
  const result=await db.from("exam_questions").select("id,exam,year,subject,topic,question_text,correct_option,access_level,rights_status,verification_status,is_published,source_name,created_at").eq("is_published",false).order("created_at",{ascending:false}).limit(100);
  if(result.error)return reply(req, {error:"draft_list_failed",message:result.error.message},500);
  return reply(req, {mode:"admin_question_drafts",questions:result.data??[],count:result.data?.length??0});
 }
 if(input.action==="publish"){
  const id=String(input.id??"");
  if(!id)return reply(req, {error:"question_id_required"},400);
  const update=await db.from("exam_questions").update({is_published:true,updated_at:new Date().toISOString()}).eq("id",id).eq("is_published",false).eq("verification_status","approved").in("rights_status",["licensed","permission_granted","original","public_domain"]).gte("year",2010).lte("year",2026).select("id,exam,year,subject,is_published,access_level").maybeSingle();
  if(update.error)return reply(req, {error:"publish_failed",message:update.error.message},500);
  if(!update.data)return reply(req, {error:"publish_blocked",message:"Only unpublished 2010–2026 drafts with approved content and cleared reuse rights can be published. Refresh the draft list and verify its review status."},409);
  return reply(req, {mode:"question_published",question:update.data,student_access:true});
 }
 if(input.action==="unpublish"){
  const id=String(input.id??"");
  if(!id)return reply(req, {error:"question_id_required"},400);
  const update=await db.from("exam_questions").update({is_published:false,updated_at:new Date().toISOString()}).eq("id",id).eq("is_published",true).select("id,is_published").maybeSingle();
  if(update.error)return reply(req, {error:"unpublish_failed",message:update.error.message},500);
  if(!update.data)return reply(req, {error:"question_not_found"},404);
  return reply(req, {mode:"question_unpublished",question:update.data,student_access:false});
 }
 if(input.action==="promote"){
  const id=String(input.id??"");
  if(!id)return reply(req, {error:"review_id_required"},400);
  const staged=await db.from("question_source_staging").select("*").eq("id",id).maybeSingle();
  if(staged.error)return reply(req, {error:"staging_read_failed",message:staged.error.message},500);
  const q=staged.data;
  if(!q)return reply(req, {error:"question_not_found"},404);
  if(q.verification_status!=="approved"||!["licensed","permission_granted","original","public_domain"].includes(q.rights_status))return reply(req, {error:"review_and_rights_required",message:"Approve the content and clear reuse rights before promoting it to the question-bank draft queue."},409);
  if(!["A","B","C","D","E"].includes(String(q.correct_option))||!String(q.explanation??"").trim())return reply(req, {error:"answer_or_explanation_missing",message:"A valid correct option and explanation are required before promotion."},409);
  if(!q.year||q.year<2010||q.year>2100)return reply(req, {error:"valid_year_required"},409);
  const accessLevel=String(input.access_level??"premium");
  if(!["free","premium"].includes(accessLevel))return reply(req, {error:"invalid_access_level"},400);
  const inserted=await db.from("exam_questions").insert({exam:q.exam,year:q.year,subject:q.subject,topic:q.topic,question_text:q.question_text,option_a:q.option_a,option_b:q.option_b,option_c:q.option_c,option_d:q.option_d,option_e:q.option_e,correct_option:q.correct_option,explanation:q.explanation,source_name:q.provider,source_url:q.source_url,rights_status:q.rights_status,is_published:false,access_level:accessLevel,verification_status:"approved",verification_notes:q.review_notes,verified_by:user.id,verified_at:new Date().toISOString(),staging_source_id:q.id}).select("id,exam,year,subject,is_published,verification_status").single();
  if(inserted.error){if(inserted.error.code==="23505")return reply(req, {error:"already_promoted",message:"This staged record has already been promoted to a question-bank draft."},409);return reply(req, {error:"promotion_failed",message:inserted.error.message},500);}
  return reply(req, {mode:"question_bank_draft_created",question:inserted.data,student_access:false});
 }
 if(input.action==="review"){
  const id=String(input.id??"");
  const rights=String(input.rights_status??"unverified");
  const verification=String(input.verification_status??"unverified");
  const notes=String(input.review_notes??"").slice(0,2000);
  if(!id)return reply(req, {error:"review_id_required"},400);
  if(!["unverified","licensed","permission_granted","original","public_domain","restricted"].includes(rights))return reply(req, {error:"invalid_rights_status"},400);
  if(!["pending","approved","rejected"].includes(verification))return reply(req, {error:"invalid_verification_status"},400);
  if(verification==="approved"&&!["licensed","permission_granted","original","public_domain"].includes(rights))return reply(req, {error:"rights_clearance_required",message:"A question cannot be approved until its reuse rights are cleared."},409);
  const update=await db.from("question_source_staging").update({rights_status:rights,verification_status:verification,reviewed_at:new Date().toISOString(),reviewed_by:user.id,review_notes:notes,is_published:false}).eq("id",id).select("id,rights_status,verification_status,is_published").maybeSingle();
  if(update.error)return reply(req, {error:"review_update_failed",message:update.error.message},500);
  if(!update.data)return reply(req, {error:"question_not_found"},404);
  return reply(req, {mode:"admin_review_saved",question:update.data,student_access:false});
 }
 const key=Deno.env.get("SDASH_API_KEY");
 if(!key)return reply(req, {error:"sdash_not_configured",message:"Add SDASH_API_KEY in Supabase Edge Function secrets, then retry."},503);
 const exam=String(input.exam??"JAMB UTME"),type=examTypes[exam],subject=slug(String(input.subject??""));
 const year=input.year===undefined||input.year===null||input.year===""?undefined:Number(input.year);
 const page=Math.max(1,Math.floor(Number(input.page??1)||1)),limit=Math.min(50,Math.max(1,Math.floor(Number(input.limit??10)||10)));
 const stage=input.stage===true;
 if(!type)return reply(req, {error:"unsupported_exam",supported:Object.keys(examTypes)},400);
 if(!subject||subject.length>80)return reply(req, {error:"subject_required"},400);
 if(year!==undefined&&(!Number.isInteger(year)||year<2010||year>2026))return reply(req, {error:"invalid_year",message:"This connector is restricted to 2010–2026."},400);
 const endpoint=new URL("https://sdashapi.com/api/v1/q");
 endpoint.searchParams.set("type",type);endpoint.searchParams.set("subject",subject);
 endpoint.searchParams.set("page",String(page));endpoint.searchParams.set("limit",String(limit));
 endpoint.searchParams.set("sort","year");endpoint.searchParams.set("order","desc");
 if(year!==undefined)endpoint.searchParams.set("year",String(year));
 try{
  const upstream=await fetch(endpoint,{headers:{"AccessToken":key,"Accept":"application/json"},signal:AbortSignal.timeout(20000)});
  const payload=await upstream.json().catch(()=>({}));
  if(!upstream.ok){
   const status=upstream.status===401?401:upstream.status===402||upstream.status===403?402:upstream.status===429?429:502;
   return reply(req, {error:"sdash_upstream_error",upstreamStatus:upstream.status,message:typeof payload?.message==="string"?payload.message:"SdashAPI request failed.",wallet:payload?.wallet??null,credits:payload?.credits??null},status);
  }
  const raw=Array.isArray(payload?.data)?payload.data:payload?.data?[payload.data]:[];
  const questions=raw.map((q:Record<string,unknown>)=>{
   const opts=(q.option??q.options??{}) as Record<string,unknown>;
   const ans=String(q.answer??q.correct_option??"").trim().toLowerCase();
   const map:Record<string,string>={a:"A",b:"B",c:"C",d:"D",e:"E"};
   const exp=q.explanation as Record<string,unknown>|string|undefined;
   const explanation=typeof exp==="string"?exp:exp?String(exp.detailed??exp.summary??JSON.stringify(exp)):String(q.solution??"");
   return {external_id:q.id===undefined||q.id===null?null:String(q.id),exam,year:Number(q.examyear??q.year??year??0)||null,subject:String(q.subject??subject),topic:q.topic??(q.metadata as Record<string,unknown>|undefined)?.topic??null,question_text:String(q.question??q.text??q.question_text??""),
    option_a:opts.a??null,option_b:opts.b??null,option_c:opts.c??null,option_d:opts.d??null,option_e:opts.e??null,correct_option:map[ans]??null,explanation,
    source_name:"SdashAPI",source_url:"https://sdashapi.com/docs",rights_status:"unverified",is_published:false,verification_status:"unverified",
    provenance:{provider:"SdashAPI",external_id:q.id??null,source_year:q.examyear??q.year??null,licence_review_required:true},source_payload:q};
  }).filter((q:Record<string,unknown>)=>q.question_text);
  let staged=0,duplicates=0;
  if(stage&&questions.length){
   const ids=questions.map((q:Record<string,unknown>)=>q.external_id).filter((v:unknown):v is string=>typeof v==="string");
   const existing=ids.length?await db.from("question_source_staging").select("external_id").eq("provider","SdashAPI").eq("exam",exam).in("external_id",ids):{data:[],error:null};
   if(existing.error)throw existing.error;
   const known=new Set((existing.data??[]).map((x:Record<string,unknown>)=>String(x.external_id)));
   const fresh=questions.filter((q:Record<string,unknown>)=>!q.external_id||!known.has(String(q.external_id)));
   const rows=fresh.map((q:Record<string,unknown>)=>({provider:"SdashAPI",external_id:q.external_id,exam:q.exam,year:q.year,subject:q.subject,topic:q.topic,question_text:q.question_text,option_a:q.option_a,option_b:q.option_b,option_c:q.option_c,option_d:q.option_d,option_e:q.option_e,correct_option:q.correct_option,explanation:q.explanation,source_url:q.source_url,source_payload:q.source_payload,rights_status:"unverified",verification_status:"unverified",is_published:false}));
   if(rows.length){const inserted=await db.from("question_source_staging").insert(rows).select("id");if(inserted.error)throw inserted.error;staged=inserted.data?.length??rows.length;}
   duplicates=questions.length-staged;
  }
  return reply(req, {source:"SdashAPI",mode:stage?"admin_staging":"admin_preview_only",student_access:false,staged,duplicates,licensing_notice:"Staged records remain unpublished and student-inaccessible. Confirm your SdashAPI plan permits storing and redistributing questions before any approval or publication.",questions:questions.map(({source_payload,...q}:Record<string,unknown>)=>q),pagination:payload.pagination??null,wallet:payload.wallet??null,credits:payload.credits??null,billing:payload.billing??null});
 }catch(e){return reply(req, {error:"sdash_unreachable",message:e instanceof Error?e.message:"Unable to contact SdashAPI."},502)}
});