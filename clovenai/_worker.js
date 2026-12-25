export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    const asset = (path) => env.ASSETS.fetch(new Request(new URL(path, url), request));

    // Public CLOVEN AI site: use the public homepage for the domain root.
    if (host === "clovenai.orynqia.name.ng") {
      if (url.pathname === "/" || url.pathname === "/index.html") return asset("/home.html");
      if (url.pathname === "/favicon.svg") return asset("/assets/cloven-ai-logo.svg");
      return env.ASSETS.fetch(request);
    }

    // Dashboard: deliberately do not redirect between / and /dashboard.
    // Serving both paths directly avoids redirect cycles caused by host-level
    // redirect rules while keeping the canonical entry point at /.
    if (host === "clovenai-dashboard.orynqia.name.ng") {
      if (url.pathname === "/" || url.pathname === "/index.html" ||
          url.pathname === "/dashboard" || url.pathname === "/dashboard/" ||
          url.pathname === "/dashboard/index.html") {
        return asset("/dashboard/index.html");
      }
      if (url.pathname.startsWith("/dashboard/")) {
        return asset(url.pathname);
      }
      if (url.pathname.startsWith("/assets/")) {
        return asset("/dashboard" + url.pathname);
      }
      return asset("/dashboard" + url.pathname);
    }

    // CLOVEN AI learning blog.
    if (host === "blogwithclovenai.orynqia.name.ng") {
      if (url.pathname === "/" || url.pathname === "/index.html") return asset("/blog/index.html");
      if (url.pathname === "/robots.txt" || url.pathname === "/sitemap.xml") return asset("/blog" + url.pathname);
      if (url.pathname.startsWith("/assets/")) return asset("/blog" + url.pathname);
      return asset("/blog" + url.pathname);
    }

    return env.ASSETS.fetch(request);
  }
};