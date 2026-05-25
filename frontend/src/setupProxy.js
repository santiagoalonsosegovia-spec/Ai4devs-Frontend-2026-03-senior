/**
 * Security headers for the CRA webpack dev server.
 *
 * CRA exposes the Express app through setupProxy.js, so we can add
 * custom middleware here — including security response headers — without
 * ejecting. This only affects the local dev server (port 3000).
 *
 * For production, configure equivalent headers at your web server / CDN:
 *   - Nginx: add_header directives in server {} block
 *   - Netlify / Cloudflare Pages: see public/_headers
 *   - Vercel: see vercel.json headers array
 */

module.exports = function (app) {
  app.use(function (_req, res, next) {
    // Prevents the page from being loaded inside <iframe> (clickjacking)
    res.setHeader('X-Frame-Options', 'DENY');

    // Prevents browsers from MIME-sniffing the Content-Type
    res.setHeader('X-Content-Type-Options', 'nosniff');

    // Controls how much referrer info is sent with navigations
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    // Disable browser features not used by this app
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

    // Content Security Policy
    // Notes:
    //   unsafe-inline in script-src: required by CRA hot-reload in dev
    //   unsafe-inline in style-src:  required by Bootstrap inline styles
    //   data: in img-src:            required by react-bootstrap icon SVGs
    var apiOrigin = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3010';
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "connect-src 'self' " + apiOrigin + " ws://localhost:3000",
        "script-src 'self' 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "frame-ancestors 'none'",
      ].join('; ')
    );

    next();
  });
};
