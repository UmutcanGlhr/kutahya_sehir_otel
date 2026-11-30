import {
  useState,
  type FormEvent,
} from "react";

import {
  Check,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import {
  changeAdminPassword,
} from "../../lib/api";

import {
  useAdmin,
} from "../AdminContext";

function AdminSecurity() {
  const navigate =
    useNavigate();

  const {
    logout,
  } = useAdmin();

  const [
    currentPassword,
    setCurrentPassword,
  ] = useState("");

  const [
    newPassword,
    setNewPassword,
  ] = useState("");

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");

  const [
    showCurrent,
    setShowCurrent,
  ] = useState(false);

  const [
    showNew,
    setShowNew,
  ] = useState(false);

  const [
    sending,
    setSending,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState("");

  async function handleSubmit(
    event:
      FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (sending) {
      return;
    }

    setError("");
    setSuccess("");

    if (
      newPassword.length <
      10
    ) {
      setError(
        "Yeni şifre en az 10 karakter olmalıdır."
      );

      return;
    }

    if (
      newPassword !==
      confirmPassword
    ) {
      setError(
        "Yeni şifreler birbiriyle eşleşmiyor."
      );

      return;
    }

    try {
      setSending(true);

      const message =
        await changeAdminPassword(
          currentPassword,
          newPassword
        );

      setSuccess(message);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      /*
       * Backend cookie'yi sildiği için
       * frontend admin state'ini de
       * temizliyoruz.
       */
      setTimeout(
        async () => {
          try {
            await logout();
          } catch {
            // Cookie zaten backend
            // tarafından silinmiş olabilir.
          }

          navigate(
            "/admin/giris",
            {
              replace: true,
            }
          );
        },
        1800
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Şifre değiştirilemedi."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      {/* TITLE */}
      <div className="mb-10">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-px w-8 bg-[#a17d4c]" />

          <span className="text-[9px] font-semibold tracking-[0.25em] text-[#9d7b4e]">
            HESAP GÜVENLİĞİ
          </span>
        </div>

        <h1 className="font-display text-[48px] leading-none text-[#222] sm:text-[62px]">
          Şifre
          <span className="italic text-[#9d7b4e]">
            {" "}
            değiştir.
          </span>
        </h1>

        <p className="mt-5 max-w-[650px] text-sm leading-7 text-[#77736b]">
          Yönetim panelinizin
          güvenliği için güçlü ve
          yalnızca sizin bildiğiniz
          bir şifre kullanın.
        </p>
      </div>

      <div className="grid gap-7 xl:grid-cols-[1fr_0.55fr]">

        {/* FORM */}
        <div className="border border-black/[0.07] bg-white p-7 sm:p-10">
          <form
            onSubmit={
              handleSubmit
            }
            className="space-y-8"
          >
            {/* CURRENT */}
            <PasswordField
              label="MEVCUT ŞİFRE"
              value={
                currentPassword
              }
              onChange={
                setCurrentPassword
              }
              visible={
                showCurrent
              }
              onToggle={() =>
                setShowCurrent(
                  (value) =>
                    !value
                )
              }
            />

            {/* NEW */}
            <PasswordField
              label="YENİ ŞİFRE"
              value={
                newPassword
              }
              onChange={
                setNewPassword
              }
              visible={
                showNew
              }
              onToggle={() =>
                setShowNew(
                  (value) =>
                    !value
                )
              }
            />

            {/* CONFIRM */}
            <PasswordField
              label="YENİ ŞİFRE TEKRAR"
              value={
                confirmPassword
              }
              onChange={
                setConfirmPassword
              }
              visible={
                showNew
              }
              onToggle={() =>
                setShowNew(
                  (value) =>
                    !value
                )
              }
            />

            {/* ERROR */}
            {error && (
              <div className="border-l-2 border-red-700 bg-red-50 px-5 py-4">
                <p className="text-xs leading-6 text-red-800">
                  {error}
                </p>
              </div>
            )}

            {/* SUCCESS */}
            {success && (
              <div className="flex items-start gap-3 border-l-2 border-green-700 bg-green-50 px-5 py-4">
                <Check
                  size={17}
                  className="mt-1 shrink-0 text-green-700"
                />

                <p className="text-xs leading-6 text-green-800">
                  {success}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={sending}
              className="flex h-16 w-full items-center justify-between bg-[#1d1e1b] px-7 text-[10px] font-semibold tracking-[0.18em] text-white transition hover:bg-[#b4915c] disabled:cursor-not-allowed disabled:opacity-60 sm:w-[320px]"
            >
              <span>
                {sending
                  ? "DEĞİŞTİRİLİYOR..."
                  : "ŞİFREYİ DEĞİŞTİR"}
              </span>

              <ShieldCheck
                size={17}
              />
            </button>
          </form>
        </div>

        {/* INFO */}
        <aside className="bg-[#1b1c19] p-8 text-white sm:p-10">
          <ShieldCheck
            size={28}
            strokeWidth={1.3}
            className="text-[#c5a36d]"
          />

          <span className="mt-8 block text-[8px] font-semibold tracking-[0.23em] text-[#c5a36d]">
            GÜVENLİ ŞİFRE
          </span>

          <h2 className="font-display mt-4 text-[38px] leading-none">
            Hesabınızı
            <br />

            <span className="italic text-[#d9be94]">
              koruyun.
            </span>
          </h2>

          <div className="mt-8 space-y-4 text-xs leading-6 text-white/45">
            <p>
              • En az 10 karakter
              kullanın.
            </p>

            <p>
              • Büyük ve küçük harf
              kullanın.
            </p>

            <p>
              • Rakam ve özel karakter
              ekleyin.
            </p>

            <p>
              • Başka sitelerde
              kullandığınız şifreyi
              burada kullanmayın.
            </p>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6">
            <div className="flex items-center gap-3">
              <Lock
                size={16}
                className="text-[#c5a36d]"
              />

              <p className="text-[10px] leading-5 text-white/35">
                Şifreniz bcrypt ile
                güvenli biçimde
                saklanır.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

type PasswordFieldProps = {
  label: string;
  value: string;
  onChange:
    (
      value: string
    ) => void;

  visible: boolean;
  onToggle: () => void;
};

function PasswordField({
  label,
  value,
  onChange,
  visible,
  onToggle,
}: PasswordFieldProps) {
  return (
    <div>
      <label className="text-[9px] font-semibold tracking-[0.18em] text-[#77736b]">
        {label}
      </label>

      <div className="relative mt-3">
        <Lock
          size={17}
          className="absolute left-0 top-1/2 -translate-y-1/2 text-[#a17d4c]"
        />

        <input
          type={
            visible
              ? "text"
              : "password"
          }
          value={value}
          required
          autoComplete="new-password"
          onChange={(event) =>
            onChange(
              event.target.value
            )
          }
          className="h-14 w-full border-0 border-b border-black/15 bg-transparent pl-8 pr-12 text-sm text-[#222] outline-none transition focus:border-[#a17d4c]"
        />

        <button
          type="button"
          onClick={
            onToggle
          }
          className="absolute right-1 top-1/2 -translate-y-1/2 text-black/30 transition hover:text-[#9d7b4e]"
        >
          {visible ? (
            <EyeOff
              size={18}
            />
          ) : (
            <Eye
              size={18}
            />
          )}
        </button>
      </div>
    </div>
  );
}

export default AdminSecurity;