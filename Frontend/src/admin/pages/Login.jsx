import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAdminManifest } from "@admin/hooks/useInstall";
import adminApi, { errorMessage } from "@admin/lib/api";
import { Button } from "@/components/ui/button";
import { usePageMeta } from "@/hooks/usePageMeta";

const BOX =
  "h-12 w-full rounded-xl border-2 border-gray-300 px-3 text-base focus:border-emerald-700 focus:outline-none";

const Login = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  usePageMeta({ title: "Admin login | RSUS B2S Builders", hidden: true });
  useAdminManifest();

  // Someone who is still logged in goes straight to the dashboard.
  useEffect(() => {
    adminApi
      .get("/admin/me")
      .then(() => navigate("/dashboard", { replace: true }))
      .catch(() => {});
  }, [navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      await adminApi.post("/admin/login", { email, password });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Login failed. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-svh w-full items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm rounded-3xl border bg-white p-6">
        <img src="/logo.png" alt="RSUS B2S" className="mx-auto h-20 w-auto object-contain" />
        <h1 className="my-5 text-center text-xl font-bold">Admin login</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-semibold">
            Email
            <input
              name="email"
              type="email"
              autoComplete="username"
              autoCapitalize="none"
              required
              className={`${BOX} mt-1 font-normal`}
            />
          </label>
          <div>
            <label htmlFor="password" className="text-sm font-semibold">
              Password
            </label>
            <div className="relative mt-1">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                className={`${BOX} pr-12`}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-0 flex size-12 items-center justify-center text-gray-700"
              >
                {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </div>
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <Button
            type="submit"
            disabled={busy}
            className="min-h-12 w-full bg-emerald-800 text-base hover:bg-emerald-900"
          >
            {busy && <Loader2 className="animate-spin" />} Log in
          </Button>
        </form>
      </div>
    </main>
  );
};

export default Login;
