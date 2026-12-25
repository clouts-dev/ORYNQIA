export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    const serve = (path) => {
      const target = new URL(path, url);
      return env.ASSETS.fetch(new Request(target, request));
    };
    const redirect = (path, status = 301) =>
      Response.redirect(new URL(path + url.search, url).toString(), status);

    // Public CLOVEN AI website: serve its own homepage at the hostname root.
    if (host === "clovenai.orynqia.name.ng") {
      if (url.pathname === "/" || url.pathname === "/index.html") return serve("/clovenai/home.html");
      if (url.pathname === "/favicon.svg") return serve("/clovenai/assets/cloven-ai-logo.svg");
      if (url.pathname.startsWith("/assets/")) return serve("/clovenai" + url.pathname);
      if (url.pathname === "/robots.txt" || url.pathname === "/sitemap.xml") return serve("/clovenai" + url.pathname);
      if (url.pathname === "/home.html") return redirect("/");
      return serve("/clovenai" + url.pathname);
    }

    // Private workspace: the dashboard is served at /, never /dashboard/.
    if (host === "clovenai-dashboard.orynqia.name.ng") {
      if (url.pathname === "/" || url.pathname === "/index.html") return serve("/clovenai/dashboard/index.html");
      if (url.pathname === "/dashboard" || url.pathname === "/dashboard/" || url.pathname === "/dashboard/index.html") return redirect("/");
      if (url.pathname.startsWith("/dashboard/assets/")) return serve("/clovenai" + url.pathname);
      if (url.pathname.startsWith("/dashboard/")) return redirect(url.pathname.slice("/dashboard".length) || "/");
      if (url.pathname.startsWith("/assets/")) return serve("/clovenai" + url.pathname);
      return serve("/clovenai/dashboard" + url.pathname);
    }

    // CLOVEN AI learning blog, served on its own subdomain.
    if (host === "blogwithclovenai.orynqia.name.ng") {
      if (url.pathname === "/" || url.pathname === "/index.html") return serve("/clovenai/blog/index.html");
      if (url.pathname === "/robots.txt" || url.pathname === "/sitemap.xml") return serve("/clovenai/blog" + url.pathname);
      if (url.pathname.startsWith("/assets/")) return serve("/clovenai/blog" + url.pathname);
      return serve("/clovenai/blog" + url.pathname);
    }

    // Leave every other ORYNQIA hostname and route untouched.
    return env.ASSETS.fetch(request);
  }
};
