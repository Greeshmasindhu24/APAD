import { Link, useSearchParams } from "react-router-dom";
import AuthLayout from "../../components/layout/AuthLayout";
import { LinkButton } from "../../components/ui/Button";
import { getFlow } from "../../lib/auth";

export default function LinkComplete() {
  const [params] = useSearchParams();
  const flow = getFlow();
  const mobile = params.get("mobile") || flow.mobile;
  const masked = flow.maskedMobile;
  const showPocOtp = Boolean(flow.otpForScreen);

  return (
    <AuthLayout
      title="Code sent"
      subtitle={
        masked
          ? `We sent a verification code to ${masked}.`
          : "We sent a verification code to your mobile number."
      }
    >
      {showPocOtp && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-xs font-medium text-amber-800">Development mode</p>
          <p className="mt-1 text-sm text-amber-900">
            No real SMS was sent. Your code is{" "}
            <span className="font-mono font-semibold tracking-widest">
              {flow.otpForScreen}
            </span>
          </p>
        </div>
      )}

      <p className="text-center text-sm text-slate-600">
        {showPocOtp
          ? "Enter the code below to finish signing in."
          : "Open the APAD website on your phone or computer, go to sign in, and enter the code you received by SMS."}
      </p>
      <LinkButton to="/otp-verification" fullWidth className="mt-8">
        Enter verification code
      </LinkButton>
      <Link
        to="/login"
        className="mt-4 block text-center text-sm font-medium text-apad-600 hover:text-apad-700"
      >
        Back to sign in
      </Link>
    </AuthLayout>
  );
}
