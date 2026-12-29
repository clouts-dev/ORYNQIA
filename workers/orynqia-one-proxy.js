export default {
 async fetch(request) {
  const incoming=new URL(request.url),upstream=new URL(request.url);
  if(incoming.hostname==="orynqia.name.ng"&&incoming.pathname==="/services/pay.html")return Response.redirect("https://pay.orynqia.name.ng/"+incoming.search,301);
  if(incoming.hostname==="orynqia.name.ng"&&(incoming.pathname==="/ecosystem.html"||incoming.pathname==="/nexus.html"))return Response.redirect("https://circles.orynqia.name.ng/",301);
  if(incoming.hostname==="orynqia.name.ng"&&incoming.pathname==="/team.html")return Response.redirect("https://team.orynqia.name.ng/",301);
  if((incoming.hostname==="nexus.orynqia.name.ng"||incoming.hostname==="ecosystem.orynqia.name.ng")&&incoming.pathname==="/")return Response.redirect("https://circles.orynqia.name.ng/",301);
  if(incoming.hostname==="school.orynqia.name.ng"&&incoming.pathname==="/team.html")return Response.redirect("https://team.orynqia.name.ng/",301);
  if(incoming.hostname==="scholarship.orynqia.name.ng"&&incoming.pathname==="/")return Response.redirect("https://scholarships.orynqia.name.ng/",301);
  if(incoming.hostname!=="one.orynqia.name.ng"&&incoming.pathname==="/auth.html"){
   const target=new URL("https://one.orynqia.name.ng/auth.html");
   for(const [key,value] of incoming.searchParams){if(["return","return_to","next"].includes(key)){try{target.searchParams.set(key,new URL(value,incoming.origin).href)}catch{target.searchParams.set(key,incoming.origin+"/")}}else target.searchParams.set(key,value)}
   if(!target.searchParams.has("return")&&!target.searchParams.has("return_to")&&!target.searchParams.has("next"))target.searchParams.set("return",incoming.origin+"/");
   return Response.redirect(target.toString(),302);
  }
  const canonicalRootPaths={
   "learn.orynqia.name.ng":["/learn.html"],
   "dashboard.orynqia.name.ng":["/dashboard.html"],
   "cbt.orynqia.name.ng":["/cbt.html"],
   "school.orynqia.name.ng":["/school.html"],
   "questions.orynqia.name.ng":["/question-bank.html"],
   "shop.orynqia.name.ng":["/services/shop.html"],
   "creative.orynqia.name.ng":["/services/creative.html"],
   "business.orynqia.name.ng":["/business-centre.html"],
   "news.orynqia.name.ng":["/services/news.html"],
   "support.orynqia.name.ng":["/support.html"],
   "admin.orynqia.name.ng":["/admin.html"],
   "clovenai.orynqia.name.ng":["/cloven-home.html","/clovenai/","/clovenai/index.html"],
   "pay.orynqia.name.ng":["/services/airtime.html"],
   "scholarships.orynqia.name.ng":["/scholarships.html"],
   "textbooks.orynqia.name.ng":["/textbooks.html"],
   "tutors.orynqia.name.ng":["/tutor-dashboard.html"],
   "courier.orynqia.name.ng":["/courier-dashboard.html"],
   "social.orynqia.name.ng":["/community.html"],
   "student-connect.orynqia.name.ng":["/student-connect.html"],
   "atlas.orynqia.name.ng":["/atlas.html"],
   "atlas-dashboard.orynqia.name.ng":["/atlas-dashboard.html"],
   "concord.orynqia.name.ng":["/concord.html"],
   "upreneur.orynqia.name.ng":["/upreneur.html"],
   "campus.orynqia.name.ng":["/campus.html"],
   "team.orynqia.name.ng":["/team.html"],
   "connect.orynqia.name.ng":["/connect.html"],
   "ajoora.orynqia.name.ng":["/ajoora.html"],
   "myajoora.orynqia.name.ng":["/ajoora-dashboard.html"],
   "circles.orynqia.name.ng":["/circles.html"]
  };
  const canonicalPath=canonicalRootPaths[incoming.hostname];
  if(canonicalPath?.includes(incoming.pathname)){
   const target=new URL(incoming.toString());target.pathname="/";target.hash="";return Response.redirect(target.toString(),301);
  }
  if(incoming.hostname==="airtime.orynqia.name.ng"&&incoming.pathname==="/services/airtime.html")return Response.redirect("https://pay.orynqia.name.ng/"+incoming.search,301);
  if(incoming.hostname==="scholarship.orynqia.name.ng"&&incoming.pathname==="/scholarships.html")return Response.redirect("https://scholarships.orynqia.name.ng/"+incoming.search,301);
  if(incoming.hostname==="search.orynqia.name.ng"&&incoming.pathname==="/atlas.html")return Response.redirect("https://atlas.orynqia.name.ng/"+incoming.search,301);
  if(incoming.hostname==="airtime.orynqia.name.ng"&&incoming.pathname==="/")return Response.redirect("https://pay.orynqia.name.ng/"+incoming.search,301);
  if(incoming.hostname==="search.orynqia.name.ng"&&incoming.pathname==="/")return Response.redirect("https://atlas.orynqia.name.ng/"+incoming.search,301);
  if(incoming.hostname==="clovenai.orynqia.name.ng"){
   const clovenPaths={"/clovenai/blog.html":"/blog.html","/clovenai/faq.html":"/faq.html","/clovenai/guides.html":"/guides.html","/clovenai/home.html":"/home.html","/clovenai/news.html":"/news.html"};
   if(clovenPaths[incoming.pathname]){const target=new URL(incoming.toString());target.pathname=clovenPaths[incoming.pathname];return Response.redirect(target.toString(),301);}
  }
  upstream.protocol="https:";upstream.hostname="orynqia.onrender.com";
  const rootRoutes={
   "one.orynqia.name.ng":"/auth.html",
   "students.orynqia.name.ng":"/dashboard.html",
   "learn.orynqia.name.ng":"/learn.html","school.orynqia.name.ng":"/school.html",
   "questions.orynqia.name.ng":"/question-bank.html","shop.orynqia.name.ng":"/services/shop.html",
   "creative.orynqia.name.ng":"/services/creative.html","business.orynqia.name.ng":"/business-centre.html",
   "news.orynqia.name.ng":"/services/news.html","support.orynqia.name.ng":"/support.html",
   "admin.orynqia.name.ng":"/admin.html","clovenai.orynqia.name.ng":"/cloven-home.html",
   "pay.orynqia.name.ng":"/pay-site/index.html","scholarships.orynqia.name.ng":"/scholarships.html",
   "scholarship.orynqia.name.ng":"/scholarships.html","textbooks.orynqia.name.ng":"/textbooks.html",
   "tutors.orynqia.name.ng":"/tutor-dashboard.html","courier.orynqia.name.ng":"/courier-dashboard.html",
   "social.orynqia.name.ng":"/community.html","student-connect.orynqia.name.ng":"/student-connect.html",
   "airtime.orynqia.name.ng":"/services/airtime.html","atlas.orynqia.name.ng":"/atlas.html",
   "atlas-dashboard.orynqia.name.ng":"/atlas-dashboard.html",
   "search.orynqia.name.ng":"/atlas.html","ecosystem.orynqia.name.ng":"/ecosystem.html",
   "concord.orynqia.name.ng":"/concord.html","upreneur.orynqia.name.ng":"/upreneur.html",
   "campus.orynqia.name.ng":"/campus.html","team.orynqia.name.ng":"/team.html",
   "nexus.orynqia.name.ng":"/circles.html",
   "circles.orynqia.name.ng":"/circles.html",
   "ecosystem.orynqia.name.ng":"/circles.html",
   "myajoora.orynqia.name.ng":"/ajoora-dashboard.html",
   "connect.orynqia.name.ng":"/connect.html","ajoora.orynqia.name.ng":"/ajoora.html"
  };
  if(incoming.hostname==="clovenai.orynqia.name.ng"&&["/blog.html","/faq.html","/guides.html","/home.html","/news.html"].includes(incoming.pathname))upstream.pathname="/clovenai"+incoming.pathname;
  if((upstream.pathname==="/"||upstream.pathname==="/index.html")&&rootRoutes[incoming.hostname])upstream.pathname=rootRoutes[incoming.hostname];
  if(incoming.hostname==="ajoora.orynqia.name.ng"&&upstream.pathname==="/sitemap.xml")upstream.pathname="/ajoora-sitemap.xml";
  if(incoming.hostname==="dashboard.orynqia.name.ng"&&(upstream.pathname==="/"||upstream.pathname==="/index.html"))upstream.pathname="/dashboard.html";
  if(incoming.hostname==="cbt.orynqia.name.ng"&&(upstream.pathname==="/"||upstream.pathname==="/index.html"))upstream.pathname="/cbt.html";
  const headers=new Headers(request.headers);headers.set("X-Forwarded-Host",incoming.host);headers.set("X-Forwarded-Proto","https");
  const originResponse=await fetch(new Request(upstream.toString(),{method:request.method,headers,body:request.method==="GET"||request.method==="HEAD"?undefined:request.body,redirect:"manual"}));
  let response;
  if(incoming.hostname==="one.orynqia.name.ng"&&upstream.pathname==="/auth.html"&&originResponse.headers.get("content-type")?.includes("text/html")){
   let html=await originResponse.text();
   const oldList="const allowedOrigins=['https://orynqia.name.ng','https://clovenai.orynqia.name.ng','https://one.orynqia.name.ng','https://dashboard.orynqia.name.ng'];";
   const newList="const allowedOrigins=['https://orynqia.name.ng','https://www.orynqia.name.ng','https://one.orynqia.name.ng','https://dashboard.orynqia.name.ng','https://learn.orynqia.name.ng','https://school.orynqia.name.ng','https://clovenai.orynqia.name.ng','https://cbt.orynqia.name.ng','https://questions.orynqia.name.ng','https://shop.orynqia.name.ng','https://creative.orynqia.name.ng','https://business.orynqia.name.ng','https://news.orynqia.name.ng','https://support.orynqia.name.ng','https://admin.orynqia.name.ng','https://pay.orynqia.name.ng','https://scholarships.orynqia.name.ng','https://textbooks.orynqia.name.ng','https://tutors.orynqia.name.ng','https://courier.orynqia.name.ng','https://social.orynqia.name.ng','https://student-connect.orynqia.name.ng','https://airtime.orynqia.name.ng','https://atlas.orynqia.name.ng','https://atlas-dashboard.orynqia.name.ng','https://search.orynqia.name.ng','https://ecosystem.orynqia.name.ng','https://concord.orynqia.name.ng','https://upreneur.orynqia.name.ng','https://campus.orynqia.name.ng','https://team.orynqia.name.ng','https://connect.orynqia.name.ng','https://ajoora.orynqia.name.ng','https://nexus.orynqia.name.ng','https://myajoora.orynqia.name.ng','https://circles.orynqia.name.ng'];";
   html=html.replace(oldList,newList);const h=new Headers(originResponse.headers);h.delete("content-length");h.delete("content-encoding");h.set("X-Robots-Tag","noindex, nofollow");h.set("Cache-Control","no-store, no-cache, must-revalidate, max-age=0");h.set("Pragma","no-cache");h.set("Referrer-Policy","no-referrer");
   response=new Response(html,{status:originResponse.status,statusText:originResponse.statusText,headers:h});
  }else if((incoming.hostname==="orynqia.name.ng"||incoming.hostname.endsWith(".orynqia.name.ng"))&&incoming.hostname!=="one.orynqia.name.ng"&&originResponse.headers.get("content-type")?.includes("text/html")){
   let html=await originResponse.text();
   const isAjooraHost=["ajoora.orynqia.name.ng","myajoora.orynqia.name.ng"].includes(incoming.hostname);
   if(!isAjooraHost&&!html.includes("orynqia-brand-system.css")){
    const sharedStyle='<link rel="stylesheet" href="https://orynqia.name.ng/assets/orynqia-brand-system.css?v=2">';
    if(/<style\b/i.test(html))html=html.replace(/<style\b/i,sharedStyle+"<style");
    else html=html.replace(/<\/head>/i,sharedStyle+"</head>");
   }
   // Do not inject wallet or membership redirects into unrelated ORYNQIA services.
   const h=new Headers(originResponse.headers);h.delete("content-length");h.delete("content-encoding");
   response=new Response(html,{status:originResponse.status,statusText:originResponse.statusText,headers:h});
  }else response=new Response(originResponse.body,originResponse);
  const loc=response.headers.get("Location");if(loc){try{const u=new URL(loc,upstream);if(u.hostname==="orynqia.onrender.com"){u.hostname=incoming.hostname;u.protocol="https:";response.headers.set("Location",u.toString())}}catch{}}
  if(incoming.hostname==="students.orynqia.name.ng"&&response.headers.get("content-type")?.includes("text/html")){const h=new Headers(response.headers);h.set("Cache-Control","no-store, no-cache, must-revalidate, max-age=0");h.set("Pragma","no-cache");h.set("Referrer-Policy","no-referrer");response=new Response(response.body,{status:response.status,statusText:response.statusText,headers:h});}
  response.headers.set("X-ORYNQIA-Proxy","Cloudflare Worker");return response;
 }
};