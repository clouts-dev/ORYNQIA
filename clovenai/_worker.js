export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    const asset = (path) => env.ASSETS.fetch(new Request(new URL(path, url), request));

    // Public CLOVEN AI homepage.
    // Serve the canonical index directly. home.html is a legacy noindex redirect
    // and must never be used as the root document.
    if (host === "clovenai.orynqia.name.ng") {
      if (url.pathname === "/" || url.pathname === "/index.html") return asset("/index.html");
      if (url.pathname === "/favicon.svg") return asset("/assets/cloven-ai-logo-v2.svg");
      return env.ASSETS.fetch(request);
    }

    // Dashboard hostname serves the actual workspace from its root asset.
    // No redirects between /, /dashboard, or /dashboard/.
    if (host === "clovenai-dashboard.orynqia.name.ng") {
      if (url.pathname === "/" || url.pathname === "/index.html" || url.pathname === "/dashboard" || url.pathname === "/dashboard/" || url.pathname === "/dashboard/index.html") {
        // Fetch the directory URL. Fetching an .html asset directly triggers Pages clean-URL
        // redirects back to the directory, which can re-enter this Worker and loop.
        return asset("/dashboard/");
      }
      return env.ASSETS.fetch(request);
    }

    // CLOVEN AI learning blog.
    if (host === "blogwithclovenai.orynqia.name.ng") {
      if (url.pathname === "/" || url.pathname === "/index.html") return asset("/blog/");
      if (url.pathname === "/robots.txt" || url.pathname === "/sitemap.xml") return asset("/blog" + url.pathname);
      if (url.pathname.startsWith("/assets/")) return asset("/blog" + url.pathname);
      return asset("/blog" + url.pathname);
    }

    return env.ASSETS.fetch(request);
  }
};