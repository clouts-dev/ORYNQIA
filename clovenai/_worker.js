export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "clovenai-dashboard.orynqia.name.ng") {
      if (url.pathname === "/" || url.pathname === "/index.html") {
        const dashboard = new URL("/dashboard/index.html", url);
        return env.ASSETS.fetch(new Request(dashboard, request));
      }
      if (url.pathname === "/dashboard" || url.pathname === "/dashboard/" || url.pathname === "/dashboard/index.html") {
        return Response.redirect(new URL("/", url).toString(), 301);
      }
      if (url.pathname.startsWith("/dashboard/") && !url.pathname.startsWith("/dashboard/assets/")) {
        const canonicalPath = url.pathname.slice("/dashboard".length) || "/";
        return Response.redirect(new URL(canonicalPath + url.search, url).toString(), 301);
      }
    }
    return env.ASSETS.fetch(request);
  }
};