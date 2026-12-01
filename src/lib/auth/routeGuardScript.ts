import {
  ADMIN_PATH_PREFIX,
  GUEST_ONLY_PATHS,
  PROTECTED_PATH_PREFIXES,
} from "@/src/config/auth-routes";

/**
 * Runs before React hydrates — protects routes when using `output: "export"` (middleware does not run on static hosts).
 */
export function getAuthRouteGuardScript(): string {
  const protectedJson = JSON.stringify(PROTECTED_PATH_PREFIXES);
  const guestJson = JSON.stringify(GUEST_ONLY_PATHS);
  const adminPrefix = JSON.stringify(ADMIN_PATH_PREFIX);

  return `(() => {
    try {
      var path = window.location.pathname;
      var token = localStorage.getItem("Fastwin-auth-token");
      var protectedPrefixes = ${protectedJson};
      var guestPaths = ${guestJson};
      var adminPrefix = ${adminPrefix};

      function isProtected(p) {
        return protectedPrefixes.some(function (prefix) {
          return p === prefix || p.indexOf(prefix + "/") === 0;
        });
      }

      function isAdmin(p) {
        return p === adminPrefix || p.indexOf(adminPrefix + "/") === 0;
      }

      function adminVerified() {
        return document.cookie.split(";").some(function (c) {
          return c.trim().indexOf("Fastwin_admin_verified=true") === 0;
        });
      }

      if (!token && isProtected(path)) {
        var next = encodeURIComponent(path + window.location.search);
        window.location.replace("/login?next=" + next);
        return;
      }

      if (!token && isAdmin(path)) {
        window.location.replace("/login");
        return;
      }

      if (token && guestPaths.indexOf(path) !== -1) {
        if (!adminVerified()) {
          try {
            var raw = localStorage.getItem("Fastwin-auth");
            var parsed = raw ? JSON.parse(raw) : null;
            var role = parsed && parsed.state && parsed.state.role;
            if (role === "admin") {
              return;
            }
          } catch (e) {}
        }
        window.location.replace("/home");
        return;
      }

      if (token && isAdmin(path) && !adminVerified()) {
        window.location.replace("/login");
      }
    } catch (e) {}
  })();`;
}
