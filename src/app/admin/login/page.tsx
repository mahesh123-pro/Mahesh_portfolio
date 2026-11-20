import { LoginForm } from "@/components/admin/login-form";
export const metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};
export default function Login() {
  return (
    <main className="login-page">
      <div className="login-decoration" aria-hidden="true">
        <div className="orb-fallback">
          <div />
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="login-card">
        <a className="brand" href="/">
          <span className="brand-mark">
            BM
            <span />
          </span>
          <span>
            Bakki Mahesh<small>CONTENT STUDIO</small>
          </span>
        </a>
        <span className="eyebrow">AUTHORIZED PERSONNEL ONLY</span>
        <h1>
          Welcome to
          <br />
          your workspace.
        </h1>
        <p>Good things start behind the scenes.</p>
        <LoginForm />
        <p className="login-note">
          Access is provisioned by the server administrator.
          <br />
          There is no public registration.
        </p>
        <a className="text-button" href="/">
          ← Back to portfolio
        </a>
      </div>
    </main>
  );
}
