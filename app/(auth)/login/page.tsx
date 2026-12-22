"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Dancing_Script, Dela_Gothic_One, Great_Vibes } from "next/font/google";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/client";
import IdentifierInput from "../../../components/IdentifierInput";
import FloatingPanel from "../../../components/FloatingPanel";
import Toast from "../../../components/Toast";

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
});

const dancingScript = Dancing_Script({
  subsets: ["latin"],
});

const delaGothicOne = Dela_Gothic_One({
  weight: "400",
  subsets: ["latin"],
});

const supabase = createClient();

export default function LoginPage() {
  // Hook States
  const [showLogin, setShowLogin] = useState(false);       // handles the transition from start to login form
  const [hideHero, setHideHero] = useState(false);         // status handler for hiding the initial login UI
  const [email, setEmail] = useState("");                  // for tracking email inputs
  const [password, setPassword] = useState("");            // for tracking password inputs
  const [showPassword, setShowPassword] = useState(false); // for toggling hide or unhide password input (eye icon)
  const [loginVisible, setLoginVisible] = useState(false); // drives the staged entrance after the form mounts
  const [toast, setToast] = useState<{                     // Toast error handler
    message: string;
    type: "error" | "success";
  } | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  useEffect(() => {
    if (!loginVisible) return;
    const svg = svgRef.current;
    if (svg && typeof svg.setCurrentTime === "function") {
      svg.setCurrentTime(0);
    }
  }, [loginVisible]);

  useEffect(() => {
    if (!showLogin) return;
    // Short delay so the hidden state is painted before flipping, otherwise no transition occurs
    const id = setTimeout(() => setLoginVisible(true), 50);
    return () => clearTimeout(id);
  }, [showLogin]);

  const router = useRouter();

  const handleLogin = async () => {
    let loginEmail = email;

    if (!email.includes("@")) {
      // Student number → email via RPC. Direct reads of student_profiles/profiles
      // are blocked for unauthenticated users (anon), so this must go through the
      // SECURITY DEFINER function. See supabase/migrations/<file>_get_login_email.sql
      const { data: resolvedEmail, error: lookupError } = await supabase.rpc(
        "get_login_email",
        { p_student_number: email.trim() }
      );

      if (lookupError) {
        console.error(lookupError.message);
      }

      if (lookupError || !resolvedEmail) {
        setToast({
          type: "error",
          message: "Student number not found.",
        });
        return;
      }

      loginEmail = resolvedEmail;
    }

    // 3. Email + password → Supabase Auth
    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    });

    if (error) {
      console.error(error.message);

      setToast({
        type: "error",
        message: error.message,
      });

      return;
    }

    // Fetch this user's role from the profiles table
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    console.log("User ID from auth:", data.user.id);
    console.log("Profile result:", profile);
    console.log("Profile error:", profileError);

    if (profileError || !profile) {
      console.error(profileError?.message ?? "No profile found");

      setToast({
        type: "error",
        message: "Could not find account role. Contact an administrator.",
      });

      return;
    }

    // Redirect based on role
    if (profile.role === "superadmin" || profile.role === "admin") {
      router.push("/admin"); // change to your actual admin route
    } else {
      router.push("/student");
    }
  };

  const flightPath =
    "M -3 377 C 266 337 420 88 243 185 C 60 111 268 299 314 300 C 374 332 459 299 597 330";

  // Main UI Code
  return (
    <div
      className={`
        isolate relative flex w-full flex-col overflow-x-hidden
        lg:block lg:min-h-screen lg:overflow-hidden
        ${showLogin ? "min-h-[100dvh] overflow-y-auto" : "h-[100dvh] overflow-hidden"}
      `}
    >
      {/* Renders Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Background — fixed so it stays behind content instead of pushing sections down */}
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

      {/* Color Gradient on top of the background */}
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-75 bg-[radial-gradient(at_0%_0%,#CF9493_0%,#9B7675_20%,#FFA2D2_40%,#9F517A_60%,#DC62A1_80%,#FFA2D2_100%)]" />

      {/* Black Rectangle w/ opacity of 25 (behind logo and login card) */}
      {showLogin && (
        <div
          className={`
            pointer-events-none absolute inset-2 z-0 rounded-[28px] bg-black/25
            transition-opacity duration-700 ease-out motion-reduce:transition-none
            sm:inset-3 sm:rounded-[36px]
            lg:left-[3vw] lg:right-[3vw] lg:top-[3vh] lg:bottom-[3vh] lg:rounded-[50px]
            ${loginVisible ? "opacity-100" : "opacity-0"}
          `}
        />
      )}

      {/* Logo Part */}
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

      {/* UI before pressing LOG IN ➔ */}
      {!showLogin && (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-between px-5 pt-4 pb-10 sm:pb-14 lg:contents">
          <div
            className={`
              my-auto w-full text-center text-white
              transition-all duration-700 ease-out motion-reduce:transition-none
              lg:absolute lg:left-1/2 lg:top-[30%] lg:my-0 lg:-translate-x-1/2
              ${
                hideHero
                  ? "-translate-y-8 scale-95 opacity-0"
                  : "translate-y-0 scale-100 opacity-100"
              }
            `}
          >
            <div
              className={`${greatVibes.className} text-[clamp(2.6rem,11.5vw,4.75rem)] leading-none lg:text-[clamp(3rem,8vw,8rem)]`}
            >
              Meneses Campus
            </div>

            <div
              className={`${delaGothicOne.className} mt-1 text-[clamp(2rem,8.5vw,3.75rem)] leading-none lg:mt-0 lg:text-[clamp(2.5rem,5vw,6rem)]`}
            >
              ONE-STOP
            </div>
          </div>

          <button
            onClick={() => {
              setHideHero(true);

              setTimeout(() => {
                setShowLogin(true);
              }, 700);
            }}
            className={`
              h-14 w-full max-w-[16rem] shrink-0
              rounded-[100px] bg-[#b477a1]
              text-[1.125rem] font-bold text-white
              shadow-[4px_8px_0px_0px_rgba(68,55,96,0.25),8px_16px_4px_0px_rgba(0,0,0,0.25)]
              transition-all duration-500 cursor-pointer
              hover:brightness-110 active:translate-y-1
              sm:max-w-[18rem]
              lg:absolute lg:bottom-[15%] lg:left-1/2
              lg:h-[clamp(3rem,5vw,4rem)] lg:w-[clamp(12rem,20vw,30rem)] lg:max-w-none
              lg:-translate-x-1/2 lg:text-[clamp(1.125rem,1.25vw,2em)]
              lg:shadow-[6px_11px_0px_0px_rgba(68,55,96,0.25),12px_22px_4px_0px_rgba(0,0,0,0.25)]
              ${
                hideHero
                  ? "translate-y-8 opacity-0"
                  : "translate-y-0 opacity-100"
              }
            `}
          >
            LOG IN ➔
          </button>
        </div>
      )}

      {/* UI after pressing LOG IN ➔ */}
      {showLogin && (
        <div
          className={`
            relative z-10 flex flex-1 flex-col
            px-5 pt-3 pb-7 sm:px-7 sm:pt-4 sm:pb-8
            transition-all duration-700 ease-out motion-reduce:transition-none
            lg:absolute lg:inset-0 lg:block lg:p-0
            ${loginVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}
          `}
        >
          {/* FloatingPanel wrapper: stretches to fill remaining mobile height; transparent on desktop */}
          <div className="flex w-full flex-1 flex-col lg:contents">
            <FloatingPanel position="right">
              {/* Header */}
              <div className="text-center">
                <div className="font-['Times_New_Roman'] font-bold text-[clamp(1.5rem,6vw,2rem)] lg:text-[clamp(1.25rem,2.5vw,3rem)]">
                  Welcome Back!
                </div>
                <div className="text-sm sm:text-base">
                  Log in to continue to your MCOS account
                </div>
              </div>

              {/* Email */}
              <IdentifierInput
                uniqueIdentifier="email"
                inputLabel="Email or Student Number"
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email or student number"
                shadowDirection="right"
              />

              {/* Password + Forgot Password */}
              <IdentifierInput
                uniqueIdentifier="password"
                inputLabel="Password"
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                shadowDirection="right"
              >
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#443760] cursor-pointer"
                >
                  {showPassword ? <EyeOff size={24} /> : <Eye size={24} />}
                </button>
              </IdentifierInput>

              <Link
                href="/forgot-password"
                className="mt-1 self-end font-extrabold text-[0.95rem] [-webkit-text-stroke:0.25px_#FFA2D2] text-[#FFA2D2] transition hover:text-[#443760] hover:[-webkit-text-stroke:0.5px_#443760] lg:mt-[1.5vh] lg:text-[clamp(1rem,1vw,2rem)]"
              >
                Forgot Password?
              </Link>

              {/* Login */}
              <button
                onClick={handleLogin}
                className="
                  h-12 w-2/3 rounded-[10px] bg-[#443760]
                  text-white cursor-pointer transition hover:brightness-110
                  text-[clamp(1rem,1.15vw,2rem)]
                  shadow-[5px_5px_0px_0px_rgba(68,55,96,0.50),12px_10px_4px_0px_rgba(0,0,0,0.20)]
                "
              >
                LOGIN
              </button>

              {/* Register */}
              <div className="text-center text-sm sm:text-base">
                Don&apos;t have an account?{" "}
                <Link
                  href="/registration"
                  className="whitespace-nowrap font-extrabold text-[0.95rem] [-webkit-text-stroke:0.25px_#FFA2D2] text-[#FFA2D2] transition hover:text-[#443760] hover:[-webkit-text-stroke:0.5px_#443760] lg:text-[clamp(1rem,1vw,2rem)]"
                >
                  Register here
                </Link>
              </div>
            </FloatingPanel>
          </div>

          {/* Paper Plane flying along its trail — hidden on mobile, visible on lg+ */}
          {loginVisible && (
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
          {/* Tagline: hidden on mobile, pinned just left of the login card on lg+ */}
          <div className="hidden lg:block lg:absolute lg:bottom-[9%] lg:right-[45%] lg:w-max lg:text-right lg:text-white lg:text-[clamp(1.5rem,4.2vw,5rem)]">
            <div className={`${greatVibes.className} leading-none`}>
              Your Campus
            </div>

            <div className={`${greatVibes.className} leading-none`}>
              Services,
            </div>

            <div className={`${delaGothicOne.className} text-[1.1em] leading-none`}>
              In One Place
            </div>
          </div>
        </div>
      )}
    </div>
  );
}