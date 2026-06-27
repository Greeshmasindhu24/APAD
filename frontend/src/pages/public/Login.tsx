import { FormEvent, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../../components/layout/AuthLayout";
import { Button } from "../../components/ui/Button";
import SmsPreview from "../../components/ui/SmsPreview";
import PhoneInput from "../../components/ui/PhoneInput";
import { apiPublic } from "../../lib/api";
import { saveFlow } from "../../lib/auth";

interface LoginResponse {
  exists: boolean;
  requires_admin_login?: boolean;
  link_sent?: boolean;
  masked_mobile?: string;
  token?: string;
  sms_preview?: string | null;
  ad_preview_url?: string;
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const preset = (location.state as { mobile?: string })?.mobile || "";
  const [mobile, setMobile] = useState(preset);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [smsPreview, setSmsPreview] = useState<string | null>(null);
  const [adPreviewUrl, setAdPreviewUrl] = useState<string | null>(null);
  const [loginToken, setLoginToken] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSmsPreview(null);
    setAdPreviewUrl(null);
    setLoginToken(null);
    setLoading(true);
    try {
      const { data } = await apiPublic.post<LoginResponse>("/api/login", { mobile });
      if (!data.exists) {
        setError("Mobile not registered. Please create an account first.");
        return;
      }
      if (data.requires_admin_login) {
        setError("This number is for admin. Use Admin login instead.");
        return;
      }
      if (!data.link_sent) {
        setError("Could not send the offer link. Try again.");
        return;
      }
      saveFlow({
        mobile,
        token: data.token,
        maskedMobile: data.masked_mobile,
        loginSmsPreview: data.sms_preview ?? undefined,
        adPreviewUrl: data.ad_preview_url,
      });
      if (data.sms_preview) {
        setSmsPreview(data.sms_preview);
      }
      if (data.ad_preview_url) {
        setAdPreviewUrl(data.ad_preview_url);
      }
      if (data.token) {
        setLoginToken(data.token);
      }
      navigate("/otp-verification", {
        state: { awaitingSmsLink: true, smsPreview: data.sms_preview },
      });
    } catch {
      setError("Could not verify your number. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Enter your mobile number. We will text you a personalized offer link."
    >
      <p className="mb-4 text-center text-sm text-slate-500">
        Admin?{" "}
        <Link to="/admin/login" className="font-medium text-apad-600 hover:text-apad-700">
          Admin login
        </Link>
      </p>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Mobile number
          </label>
          <PhoneInput value={mobile} onChange={setMobile} required />
        </div>
        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        )}
        {smsPreview && (
          <SmsPreview
            text={smsPreview}
            adPreviewUrl={adPreviewUrl}
            token={loginToken}
          />
        )}
        <Button type="submit" fullWidth disabled={loading}>
          {loading ? "Sending link…" : "Send offer link"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        New here?{" "}
        <Link to="/register" className="font-semibold text-apad-600 hover:text-apad-700">
          Create account
        </Link>
      </p>
    </AuthLayout>
  );
}
