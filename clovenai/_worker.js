export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    const serve = (path) => env.ASSETS.fetch(new Request(new URL(path, url), request));
    const redirect = (path, status = 301) => Response.redirect(new URL(path + url.search, url).toString(), status);

    // Public CLOVEN AI homepage.
    if (host === "clovenai.orynqia.name.ng") {
      if (url.pathname === "/" || url.pathname === "/index.html") return serve("/home.html");
      if (url.pathname === "/favicon.svg") return serve("/assets/cloven-ai-logo.svg");
      return env.ASSETS.fetch(request);
    }

    // Private dashboard stays permanently at the hostname root.
    if (host === "clovenai-dashboard.orynqia.name.ng") {
      if (url.pathname === "/" || url.pathname === "/index.html") return serve("/dashboard/index.html");
      if (url.pathname === "/dashboard" || url.pathname === "/dashboard/" || url.pathname === "/dashboard/index.html") return redirect("/");
      if (url.pathname.startsWith("/dashboard/assets/")) return env.ASSETS.fetch(request);
      if (url.pathname.startsWith("/dashboard/")) return redirect(url.pathname.slice("/dashboard".length) || "/");
      return env.ASSETS.fetch(request);
    }

    // Blog subdomain serves the CLOVEN learning blog at its root.
    if (host === "blogwithclovenai.orynqia.name.ng") {
      if (url.pathname === "/" || url.pathname === "/index.html") return serve("/blog/index.html");
      if (url.pathname === "/robots.txt" || url.pathname === "/sitemap.xml") return serve("/blog" + url.pathname);
      if (url.pathname.startsWith("/assets/")) return serve("/blog" + url.pathname);
      return serve("/blog" + url.pathname);
    }

    return env.ASSETS.fetch(request);
  }
};