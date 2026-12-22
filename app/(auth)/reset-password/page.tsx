"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/client";
import IdentifierInput from "../../../components/IdentifierInput";
import FloatingPanel from "../../../components/FloatingPanel";
import Toast from "../../../components/Toast";
import { Dela_Gothic_One, Great_Vibes } from "next/font/google";

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
});

const delaGothicOne = Dela_Gothic_One({
  weight: "400",
  subsets: ["latin"],
});

const supabase = createClient();

const LOGIN_ROUTE = "/"; // change to your actual login route

export default function ResetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);          // true once the recovery session exists
  const [checked, setChecked] = useState(false);      // true once we've looked for that session
  const [visible, setVisible] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "error" | "success";
  } | null>(null);

  const requirements = {
    minLength: password.length >= 12,
    upperCase: /[A-Z]/.test(password),
    lowerCase: /[a-z]/.test(password),
    specialChar: /[^A-Za-z0-9]/.test(password),
    digit: /[0-9]/.test(password),
    equality: confirmPassword.length > 0 && password === confirmPassword,
  };
  
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!visible) return;
    const svg = svgRef.current;
    if (svg && typeof svg.setCurrentTime === "function") {
      svg.setCurrentTime(0);
    }
  }, [visible]);

  useEffect(() => {
    const id = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(id);
  }, []);

  // The emailed link signs the user in with a temporary "recovery" session.
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) {
        setReady(true);
        setChecked(true);
      }
    });

    // Covers the case where the session was already established before we subscribed
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
      setChecked(true);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const handleReset = async () => {
    if (loading) return;

    if (
      !requirements.minLength ||
      !requirements.upperCase ||
      !requirements.lowerCase ||
      !requirements.digit ||
      !requirements.specialChar
    ) {
      setToast({
        type: "error",
        message: "Please meet all password requirements.",
      });
      return;
    }

    if (!requirements.equality) {
      setToast({ type: "error", message: "Passwords do not match." });
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      console.error(error.message);
      setLoading(false);
      setToast({ type: "error", message: error.message });
      return;
    }

    // End the recovery session so they log in fresh with the new password
    await supabase.auth.signOut();

    setToast({
      type: "success",
      message: "Password updated. Redirecting to login...",
    });

    setTimeout(() => router.push(LOGIN_ROUTE), 1500);
  };

  const eyeButton = (
    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      aria-label={showPassword ? "Hide password" : "Show password"}
      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#443760] cursor-pointer"
    >
      {showPassword ? <EyeOff size={24} /> : <Eye size={24} />}
    </button>
  );

  const eyeButton2 = (
    <button
      type="button"
      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#443760] cursor-pointer"
    >
      {showConfirmPassword ? <EyeOff size={24} /> : <Eye size={24} />}
    </button>
  );

  const flightPath =
    "M -3 377 C 266 337 420 88 243 185 C 60 111 268 299 314 300 C 374 332 459 299 597 330";

  return (
    <div className="isolate relative flex min-h-[100dvh] w-full flex-col overflow-x-hidden overflow-y-auto lg:block lg:min-h-screen lg:overflow-hidden">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Background — fixed so it stays behind content */}
      <div className="pointer-events-none fixed inset-0 -z-20 overflow-hidden">
        <Image
          src="/campus-bg.png"
          alt="Meneses Campus"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
      </div>

      {/* Color gradient overlay */}
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-75 bg-[radial-gradient(at_0%_0%,#CF9493_0%,#9B7675_20%,#FFA2D2_40%,#9F517A_60%,#DC62A1_80%,#FFA2D2_100%)]" />

      {/* Dark rounded rectangle (behind logo and panel) */}
      <div
        className={`
          pointer-events-none absolute inset-2 z-0 rounded-[28px] bg-black/25
          transition-opacity duration-700 ease-out motion-reduce:transition-none
          sm:inset-3 sm:rounded-[36px]
          lg:left-[3vw] lg:right-[3vw] lg:top-[3vh] lg:bottom-[3vh] lg:rounded-[50px]
          ${visible ? "opacity-100" : "opacity-0"}
        `}
      />

      {/* Logo */}
      <div className="relative z-20 flex shrink-0 items-center gap-2.5 px-5 pt-5 sm:gap-3 sm:px-7 sm:pt-7 lg:absolute lg:left-[4%] lg:top-[5%] lg:items-start lg:gap-[1vw] lg:p-0">
        <Image
          src="/mns-logo.png"
          alt="Meneses logo"
          width={100}
          height={100}
          className="size-[clamp(40px,11vw,54px)] shrink-0 lg:size-[clamp(50px,7vw,100px)]"
        />
        <div className="leading-tight text-white">
          <div className="whitespace-nowrap font-['Times_New_Roman'] font-bold text-[clamp(0.78rem,3.5vw,1.25rem)] lg:text-[clamp(1.25rem,2vw,2.5rem)]">
            BULACAN STATE UNIVERSITY
          </div>
          <div className="font-['Times_New_Roman'] text-[clamp(0.7rem,2.9vw,1rem)] lg:text-[clamp(1rem,1.75vw,2rem)]">
            MENESES CAMPUS
          </div>
        </div>
      </div>

      {/* Main panel wrapper */}
      <div
        className={`
          relative z-10 flex flex-1 flex-col
          px-5 pt-3 pb-7 sm:px-7 sm:pt-4 sm:pb-8
          transition-all duration-700 ease-out motion-reduce:transition-none
          lg:absolute lg:inset-0 lg:block lg:p-0
          ${visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}
        `}
      >
        <div className="flex w-full flex-1 flex-col lg:contents">
          <FloatingPanel position="right">
            {checked && !ready ? (
              /* Opened without a valid link, or the link expired */
              <>
                <div className="text-center">
                  <div className="font-['Times_New_Roman'] font-bold text-[1.75rem] leading-tight sm:text-[2rem] lg:text-[clamp(1.25rem,2.5vw,3rem)] lg:leading-normal">
                    Link expired
                  </div>
                  <div className="mt-1 text-sm sm:text-base lg:mt-0 lg:text-[clamp(1rem,1.25vw,2rem)]">
                    This reset link is invalid or has expired. Request a new one
                    to continue.
                  </div>
                </div>

                <button
                  onClick={() => router.push("/forgot-password")}
                  className="
                    h-12 w-full sm:w-2/3 whitespace-nowrap rounded-[10px] bg-[#443760] px-4
                    text-white cursor-pointer transition hover:brightness-110
                    text-base lg:px-0 lg:text-[clamp(1rem,1.15vw,2rem)]
                    shadow-[5px_5px_0px_0px_rgba(68,55,96,0.50),12px_10px_4px_0px_rgba(0,0,0,0.20)]
                  "
                >
                  REQUEST NEW LINK
                </button>
              </>
            ) : (
              <>
                <div className="text-center">
                  <div className="font-['Times_New_Roman'] font-bold text-[1.75rem] leading-tight sm:text-[2rem] lg:text-[clamp(1.25rem,2.5vw,3rem)] lg:leading-normal">
                    Reset Password
                  </div>
                  <div className="mt-1 text-sm sm:text-base lg:mt-0 lg:text-[clamp(1rem,1.25vw,2rem)]">
                    Choose a new password for your MCOS account
                  </div>
                </div>

                {/* New Password */}
                <IdentifierInput
                  uniqueIdentifier="createPassword"
                  inputLabel="New Password"
                  id="createPassword"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="************"
                  shadowDirection="right"
                >
                  {eyeButton}
                </IdentifierInput>

                <div className="w-full -my-1.5 space-y-1 text-xs leading-snug lg:my-0 lg:w-auto lg:space-y-0 lg:text-sm lg:leading-normal">
                  <div className="flex flex-row items-center gap-1.5 lg:gap-0">
                    <Image
                      src={requirements.minLength ? "/passed-icon.png" : "/not-passed-icon.png"}
                      alt="validation status"
                      width={20}
                      height={20}
                      className="size-4 shrink-0 lg:size-5"
                    />
                    At least 12 characters
                  </div>

                  <div className="flex flex-row items-center gap-1.5 lg:gap-0">
                    <Image
                      src={(requirements.upperCase && requirements.lowerCase) ? "/passed-icon.png" : "/not-passed-icon.png"}
                      alt="validation status"
                      width={20}
                      height={20}
                      className="size-4 shrink-0 lg:size-5"
                    />
                    At least one uppercase and lowercase letter
                  </div>

                  <div className="flex flex-row items-center gap-1.5 lg:gap-0">
                    <Image
                      src={requirements.digit ? "/passed-icon.png" : "/not-passed-icon.png"}
                      alt="validation status"
                      width={20}
                      height={20}
                      className="size-4 shrink-0 lg:size-5"
                    />
                    At least one number
                  </div>

                  <div className="flex flex-row items-center gap-1.5 lg:gap-0">
                    <Image
                      src={requirements.specialChar ? "/passed-icon.png" : "/not-passed-icon.png"}
                      alt="validation status"
                      width={20}
                      height={20}
                      className="size-4 shrink-0 lg:size-5"
                    />
                    At least one special character
                  </div>
                </div>

                {/* Confirm Password */}
                <div
                  className="contents"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleReset();
                  }}
                >
                  <IdentifierInput
                    uniqueIdentifier="confirmPassword"
                    inputLabel="Confirm Password"
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="************"
                    shadowDirection="right"
                  >
                    {eyeButton2}
                  </IdentifierInput>
                </div>

                <p className={`-my-2 text-center text-xs leading-none lg:my-0 lg:text-sm lg:leading-normal ${requirements.equality ? "text-[#00BF15]" : "text-[#671410]"}`}>
                  {requirements.equality ? "Password matched" : "Password does not match"}
                </p>

                <button
                  onClick={handleReset}
                  disabled={loading || !ready}
                  className="
                    h-12 w-full sm:w-2/3 whitespace-nowrap rounded-[10px] bg-[#443760] px-4
                    text-white cursor-pointer transition hover:brightness-110
                    text-base lg:px-0 lg:text-[clamp(1rem,1.15vw,2rem)]
                    shadow-[5px_5px_0px_0px_rgba(68,55,96,0.50),12px_10px_4px_0px_rgba(0,0,0,0.20)]
                    disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:brightness-100
                  "
                >
                  {loading ? "SAVING..." : "UPDATE PASSWORD"}
                </button>
              </>
            )}
          </FloatingPanel>
        </div>
      
        {/* Paper Plane flying along its trail — hidden on mobile, visible on lg+ */}
        {visible && (
          <div className="pointer-events-none hidden lg:block lg:absolute lg:left-0 lg:top-[-4%] lg:w-[78vw]">
            <svg
              ref={svgRef}
              viewBox="0 0 1000 500"
              width="1000"
              height="500"
              className="h-auto w-full overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <mask
                  id="trailMask"
                  maskUnits="userSpaceOnUse"
                  x="-100"
                  y="-100"
                  width="1300"
                  height="800"
                >
                  <path
                    d={flightPath}
                    fill="none"
                    stroke="white"
                    strokeWidth="19"
                    strokeLinecap="round"
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset="1"
                  >
                    <animate
                      attributeName="stroke-dashoffset"
                      values="1;0"
                      begin="0.6s"
                      dur="3.4s"
                      fill="freeze"
                      calcMode="spline"
                      keyTimes="0;1"
                      keySplines="0.4 0 0.2 1"
                    />
                  </path>
                </mask>
              </defs>

              {/* Dashed trail */}
              <path
                d={flightPath}
                fill="none"
                stroke="white"
                strokeOpacity="0.85"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="7 16"
                mask="url(#trailMask)"
              />

              {/* Plane (bigger). Its final heading = the direction of the path's last segment */}
              <g opacity="0">
                <set attributeName="opacity" to="1" begin="0.6s" fill="freeze" />
                <animateMotion
                  path={flightPath}
                  begin="0.6s"
                  dur="3.4s"
                  fill="freeze"
                  rotate="auto"
                  calcMode="spline"
                  keyPoints="0;1"
                  keyTimes="0;1"
                  keySplines="0.4 0 0.2 1"
                />
                {/* Change rotate(0) if your plane image doesn't point right by default */}
                <g transform="rotate(-5) scale(1.3)">
                  <image
                    href="/paper-plane.png"
                    x="-120"
                    y="-80"
                    width="340"
                    height="170"
                    preserveAspectRatio="xMidYMid meet"
                  />
                </g>
              </g>
            </svg>
          </div>
        )}

        {/* Tagline: hidden on mobile, pinned just left of the panel on lg+ */}
        <div className="hidden lg:block lg:absolute lg:bottom-[9%] lg:right-[45%] lg:w-max lg:text-right lg:text-white lg:text-[clamp(1.5rem,4.2vw,5rem)]">
          <div className={`${greatVibes.className} leading-none`}>
            Recovery is
          </div>

          <div className={`${greatVibes.className} leading-none`}>
            One Step Away
          </div>

          <div className={`${delaGothicOne.className} text-[1.1em] leading-none`}>
            From Completion.
          </div>
        </div>
      </div>
    </div>
  );
}