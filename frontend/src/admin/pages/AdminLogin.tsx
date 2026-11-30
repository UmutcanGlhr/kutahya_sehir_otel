import {
  useState,
  type FormEvent,
} from "react";

import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from "lucide-react";

import {
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  useAdmin,
} from "../AdminContext";

import lobbyImage from "../../assets/hotel/lobi/lobi-1.jpg";

function AdminLogin() {
  const {
    admin,
    loading,
    login,
  } = useAdmin();

  const navigate =
    useNavigate();

  const location =
    useLocation();

  const [
    email,
    setEmail,
  ] = useState("");

  const [
    password,
    setPassword,
  ] = useState("");

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#171815]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#b4915c]" />
      </div>
    );
  }

  if (admin) {
    return (
      <Navigate
        to="/admin"
        replace
      />
    );
  }

  async function handleSubmit(
    event:
      FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setError("");

    try {
      setSubmitting(true);

      await login(
        email.trim(),
        password
      );

      const state =
        location.state as
          | {
              from?: string;
            }
          | null;

      navigate(
        state?.from ||
          "/admin",
        {
          replace: true,
        }
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Giriş yapılamadı."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#171815]">
      <div className="grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">

        {/* LEFT IMAGE */}
        <div className="relative hidden overflow-hidden lg:block">
          <img
            src={lobbyImage}
            alt="Kütahya Şehir Otel"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-black/45" />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/20" />

          <div className="relative z-10 flex h-full flex-col justify-between p-14 xl:p-20">
            <div>
              <div className="font-display text-[34px] tracking-[0.06em] text-white">
                KÜTAHYA
              </div>

              <div className="mt-2 flex items-center gap-3">
                <span className="h-px w-7 bg-[#c5a36d]" />

                <span className="text-[9px] tracking-[0.4em] text-white/65">
                  ŞEHİR OTEL
                </span>
              </div>
            </div>

            <div className="max-w-[650px]">
              <span className="text-[9px] font-semibold tracking-[0.3em] text-[#dfbd88]">
                YÖNETİM PANELİ
              </span>

              <h1 className="font-display mt-5 text-[70px] leading-[0.9] text-white xl:text-[90px]">
                Otelinizi
                <br />

                <span className="italic text-[#e0c49b]">
                  tek merkezden
                </span>

                <br />
                yönetin.
              </h1>

              <p className="mt-7 max-w-[500px] text-sm leading-7 text-white/50">
                Odalar, iletişim
                talepleri, otel
                bilgileri ve
                rezervasyonlar için
                güvenli yönetim alanı.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT LOGIN */}
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f0e8] px-6 py-16 sm:px-10">
          <div className="absolute right-[-150px] top-[-150px] h-[400px] w-[400px] rounded-full border border-black/[0.04]" />

          <div className="absolute right-[-70px] top-[-70px] h-[240px] w-[240px] rounded-full border border-black/[0.04]" />

          <div className="relative w-full max-w-[470px]">

            {/* MOBILE LOGO */}
            <div className="mb-14 lg:hidden">
              <div className="font-display text-3xl tracking-[0.06em] text-[#222]">
                KÜTAHYA
              </div>

              <div className="mt-2 text-[8px] tracking-[0.38em] text-[#9d7b4e]">
                ŞEHİR OTEL
              </div>
            </div>

            <div className="mb-10">
              <div className="mb-5 flex items-center gap-4">
                <span className="h-px w-9 bg-[#a17d4c]" />

                <span className="text-[9px] font-semibold tracking-[0.28em] text-[#9d7b4e]">
                  YÖNETİCİ GİRİŞİ
                </span>
              </div>

              <h2 className="font-display text-[52px] leading-none text-[#24241f] sm:text-[64px]">
                Tekrar
                <span className="italic text-[#9d7b4e]">
                  {" "}
                  hoş geldiniz.
                </span>
              </h2>

              <p className="mt-5 text-sm leading-7 text-[#77736b]">
                Yönetim paneline
                erişmek için admin
                hesabınızla giriş
                yapın.
              </p>
            </div>

            <form
              onSubmit={
                handleSubmit
              }
              className="space-y-7"
            >
              {/* EMAIL */}
              <div>
                <label className="text-[9px] font-semibold tracking-[0.18em] text-[#7d7468]">
                  E-POSTA ADRESİ
                </label>

                <div className="relative mt-3">
                  <Mail
                    size={17}
                    className="absolute left-0 top-1/2 -translate-y-1/2 text-[#a17d4c]"
                  />

                  <input
                    type="email"
                    value={email}
                    onChange={(
                      event
                    ) =>
                      setEmail(
                        event.target
                          .value
                      )
                    }
                    required
                    autoComplete="email"
                    placeholder="admin@kutahyasehirotel.com"
                    className="h-14 w-full border-0 border-b border-black/15 bg-transparent pl-8 pr-3 text-sm text-[#222] outline-none transition placeholder:text-black/25 focus:border-[#a17d4c]"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="text-[9px] font-semibold tracking-[0.18em] text-[#7d7468]">
                  ŞİFRE
                </label>

                <div className="relative mt-3">
                  <Lock
                    size={17}
                    className="absolute left-0 top-1/2 -translate-y-1/2 text-[#a17d4c]"
                  />

                  <input
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    value={password}
                    onChange={(
                      event
                    ) =>
                      setPassword(
                        event.target
                          .value
                      )
                    }
                    required
                    autoComplete="current-password"
                    placeholder="••••••••••"
                    className="h-14 w-full border-0 border-b border-black/15 bg-transparent pl-8 pr-12 text-sm text-[#222] outline-none transition placeholder:text-black/25 focus:border-[#a17d4c]"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        (current) =>
                          !current
                      )
                    }
                    className="absolute right-1 top-1/2 -translate-y-1/2 text-black/35 transition hover:text-[#a17d4c]"
                    aria-label={
                      showPassword
                        ? "Şifreyi gizle"
                        : "Şifreyi göster"
                    }
                  >
                    {showPassword ? (
                      <EyeOff
                        size={
                          18
                        }
                      />
                    ) : (
                      <Eye
                        size={
                          18
                        }
                      />
                    )}
                  </button>
                </div>
              </div>

              {/* ERROR */}
              {error && (
                <div className="border-l-2 border-red-700 bg-red-950/[0.06] px-4 py-3">
                  <p className="text-xs leading-6 text-red-800">
                    {error}
                  </p>
                </div>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={
                  submitting
                }
                className="group flex h-16 w-full items-center justify-between bg-[#1d1e1b] px-7 text-[10px] font-semibold tracking-[0.18em] text-white transition hover:bg-[#b4915c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? "GİRİŞ YAPILIYOR..."
                    : "YÖNETİM PANELİNE GİR"}
                </span>

                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>
            </form>

            <div className="mt-10 border-t border-black/10 pt-6">
              <p className="text-[10px] leading-5 text-black/35">
                Bu alan yalnızca
                yetkili otel
                yöneticileri içindir.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;