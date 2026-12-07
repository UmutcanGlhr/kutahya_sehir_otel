import { useId, useState, type FormEvent } from "react";
import { Check, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { changeAdminPassword } from "../../lib/api";
import { useAdmin } from "../AdminContext";

function AdminSecurity() {
  const navigate = useNavigate();
  const { logout } = useAdmin();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || success) return;
    setError("");
    setSuccess("");

    if (newPassword.length < 10) {
      setError("Yeni şifre en az 10 karakter olmalıdır.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Yeni şifreler birbiriyle eşleşmiyor.");
      return;
    }

    setSending(true);
    try {
      const message = await changeAdminPassword(currentPassword, newPassword);
      setSuccess(message || "Şifreniz değiştirildi.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Şifre değiştirilemedi.");
      setSending(false);
      return;
    }

    // Backend şifre değişikliğinde oturumu kapatır. Context'i de temizle.
    try {
      await logout();
    } catch {
      // Oturum cookie'si backend tarafından zaten silinmiş olabilir.
    } finally {
      navigate("/admin/giris", { replace: true });
    }
  }

  return (
    <div className="space-y-5 text-slate-900">
      <header>
        <h1 className="text-2xl font-semibold">Güvenlik</h1>
        <p className="mt-1 text-sm text-slate-500">Yönetici hesabınızın şifresini değiştirin.</p>
      </header>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,560px)_minmax(0,360px)]">
        <section className="rounded-md border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold">Şifre değiştir</h2>
            <p className="mt-1 text-sm text-slate-500">İşlemden sonra yeni şifrenizle tekrar giriş yapmanız gerekir.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4 p-5">
            <PasswordField label="Mevcut şifre" value={currentPassword}
              onChange={setCurrentPassword} visible={showCurrent}
              onToggle={() => setShowCurrent((value) => !value)}
              autoComplete="current-password" disabled={sending} />
            <PasswordField label="Yeni şifre" value={newPassword}
              onChange={setNewPassword} visible={showNew}
              onToggle={() => setShowNew((value) => !value)}
              autoComplete="new-password" minLength={10} disabled={sending} />
            <PasswordField label="Yeni şifre tekrar" value={confirmPassword}
              onChange={setConfirmPassword} visible={showConfirm}
              onToggle={() => setShowConfirm((value) => !value)}
              autoComplete="new-password" minLength={10} disabled={sending} />

            {error && <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            {success && <div role="status" className="flex items-center gap-2 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700"><Check size={16} className="shrink-0" />{success} Yeniden giriş ekranına yönlendiriliyorsunuz.</div>}

            <div className="flex justify-end border-t border-slate-200 pt-4">
              <button type="submit" disabled={sending || Boolean(success)}
                className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
                <ShieldCheck size={17} />
                {sending ? "İşlem yapılıyor..." : "Şifreyi değiştir"}
              </button>
            </div>
          </form>
        </section>

        <aside className="rounded-md border border-slate-200 bg-white p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={18} /> Şifre güvenliği</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-600">
            <li>En az 10 karakter kullanın.</li>
            <li>Büyük ve küçük harf, rakam ve özel karakter kullanın.</li>
            <li>Başka hesaplarda kullandığınız şifreleri tekrar kullanmayın.</li>
            <li>Şifrenizi kimseyle paylaşmayın.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}

type PasswordFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggle: () => void;
  autoComplete: "current-password" | "new-password";
  minLength?: number;
  disabled: boolean;
};

function PasswordField({ label, value, onChange, visible, onToggle, autoComplete, minLength, disabled }: PasswordFieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
      <div className="relative">
        <input id={id} type={visible ? "text" : "password"} value={value}
          required minLength={minLength} autoComplete={autoComplete} disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 pr-12 text-sm text-slate-900 outline-none focus:border-slate-600 focus:ring-2 focus:ring-slate-200 disabled:bg-slate-100" />
        <button type="button" onClick={onToggle} disabled={disabled}
          aria-label={`${label}: ${visible ? "gizle" : "göster"}`} aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-slate-500 hover:text-slate-900 disabled:opacity-50">
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

export default AdminSecurity;
