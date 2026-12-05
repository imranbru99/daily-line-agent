import Link from "next/link";
import { Disclaimer } from "@/components/disclaimer";
import { Logo } from "@/components/bits";
import { ThemeToggle } from "@/components/theme-toggle";
import { can } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";
import { logout } from "@/server/auth-actions";

const PUBLIC = [
  ["/about", "About"],
  ["/the-prompt", "The prompt"],
  ["/the-reply", "The reply"],
  ["/week-replies", "Week replies"],
  ["/blog", "Journal"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
] as const;

export function SiteHeader({ user }: { user: SessionUser | null; companyName: string }) {
  return (
    <header className="site-bar">
      <div className="bar-row">
        <Logo />
        <nav className="top-nav" aria-label="Public">
          {PUBLIC.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="bar-actions">
          <ThemeToggle />
          {user ? (
            <Link className="btn" href="/dashboard">
              Open desk
            </Link>
          ) : (
            <Link className="btn" href="/login">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ supportEmail }: { supportEmail: string }) {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <Disclaimer />
        <div className="footer-row">
          <p style={{ maxWidth: "36rem", margin: 0 }}>
            Software contact: Imran Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>. Desk mail: {supportEmail}.
          </p>
          <nav className="footer-links" aria-label="Footer">
            <Link href="/how-it-works">How it works</Link>
            <Link href="/features">Features</Link>
            <Link href="/pricing">Plans</Link>
            <Link href="/boundaries">Boundaries</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/accessibility">Access</Link>
            <a href="https://github.com/imranbru99">GitHub</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

const DESK = [
  ["/dashboard", "Dashboard"],
  ["/today", "Today"],
  ["/prompts", "Prompts"],
  ["/replies", "Replies"],
  ["/week", "This week"],
  ["/archive", "Archive"],
  ["/export", "CSV"],
  ["/guide", "Guide"],
  ["/notifications", "Notices"],
  ["/profile", "Profile"],
  ["/settings", "Preferences"],
] as const;

function current(path: string, href: string) {
  if (href === "/admin" || href === "/dashboard") return path === href;
  if (href === "/prompts") return path === "/prompts" || /^\/prompts\/(?!new$).+/.test(path);
  if (href === "/replies") return path === "/replies" || path.startsWith("/replies/");
  if (href === "/admin/prompts") return path === "/admin/prompts" || path.startsWith("/admin/prompts/");
  if (href === "/admin/replies") return path === "/admin/replies" || path.startsWith("/admin/replies/");
  if (href === "/admin/blog") return path === "/admin/blog" || path.startsWith("/admin/blog/");
  if (href === "/admin/users") return path === "/admin/users" || path.startsWith("/admin/users/");
  if (href === "/admin/jobs") return path === "/admin/jobs" || path.startsWith("/admin/jobs/");
  if (href === "/admin/roles") return path === "/admin/roles" || path.startsWith("/admin/roles/");
  if (href === "/admin/contacts") return path === "/admin/contacts" || path.startsWith("/admin/contacts/");
  return path === href || path.startsWith(`${href}/`);
}

export function DeskShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <div className="desk">
      <aside className="spine">
        <Logo />
        <p style={{ margin: "0.8rem 0 0" }}>{user.name}</p>
        <p className="muted" style={{ margin: 0 }}>
          {user.role}
        </p>
        <nav aria-label="Your desk">
          {DESK.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current(path, href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
          {can(user, "prompts.write") ? (
            <Link className="nav-link" href="/prompts/new" aria-current={current(path, "/prompts/new") ? "page" : undefined}>
              New prompt
            </Link>
          ) : null}
          {user.role !== "USER" ? (
            <Link className="nav-link" href="/admin">
              Office
            </Link>
          ) : null}
        </nav>
        <ThemeToggle />
        <form action={logout} style={{ marginTop: "0.6rem" }}>
          <button className="btn btn-ghost" type="submit">
            Sign out
          </button>
        </form>
      </aside>
      <div className="desk-main">
        {children}
        <Disclaimer />
      </div>
    </div>
  );
}

const OFFICE = [
  ["/admin", "Overview"],
  ["/admin/prompts", "Prompts"],
  ["/admin/replies", "Replies"],
  ["/admin/weeks", "Weeks"],
  ["/admin/users", "People"],
  ["/admin/roles", "Roles"],
  ["/admin/permissions", "Permissions"],
  ["/admin/jobs", "Jobs"],
  ["/admin/audit", "Audit"],
  ["/admin/settings", "Settings"],
  ["/admin/blog", "Journal"],
  ["/admin/contacts", "Messages"],
  ["/admin/notifications", "Notices"],
  ["/admin/testimonials", "Quotes"],
  ["/admin/pricing", "Plans"],
  ["/admin/media", "Media"],
  ["/admin/export", "CSV"],
] as const;

export function AdminShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <div className="desk">
      <aside className="spine">
        <Logo />
        <p style={{ margin: "0.8rem 0 0" }}>Office</p>
        <p className="muted" style={{ margin: 0 }}>
          {user.name}
        </p>
        <nav aria-label="Office">
          {OFFICE.map(([href, label]) => (
            <Link key={href} className="nav-link" href={href} aria-current={current(path, href) ? "page" : undefined}>
              {label}
            </Link>
          ))}
          <Link className="nav-link" href="/dashboard">
            Back to your desk
          </Link>
        </nav>
        <ThemeToggle />
        <form action={logout} style={{ marginTop: "0.6rem" }}>
          <button className="btn btn-ghost" type="submit">
            Sign out
          </button>
        </form>
      </aside>
      <div className="desk-main">
        {children}
        <Disclaimer />
      </div>
    </div>
  );
}
