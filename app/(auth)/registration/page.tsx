"use client"

import Image from "next/image"
import { useState, useEffect } from "react";
import type { CSSProperties } from "react";
import FloatingPanel from "../../../components/FloatingPanel";
import { Dancing_Script, Dela_Gothic_One } from "next/font/google";
import IdentifierInput from "../../../components/IdentifierInput";
import Toast from "../../../components/Toast";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/client";
import { Great_Vibes } from "next/font/google";

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
});

const supabase = createClient();
import { useRouter } from "next/navigation";

const dancingScript = Dancing_Script({
  subsets: ["latin"],
});

const delaGothicOne = Dela_Gothic_One({
  weight: "400",
  subsets: ["latin"],
});

type Phase = 1 | 2 | 3 | 4;

const STEP_LABELS: Record<1 | 2 | 3, string> = {
  1: "Account",
  2: "Personal",
  3: "Password",
};

// Mobile aligns labels directly under circles 1, 2, and 3; lg: keeps the original desktop offsets
const LABEL_CLASSES: Record<1 | 2 | 3, string> = {
  1: "items-start text-left -mt-3 text-xs leading-none sm:text-sm lg:items-stretch lg:ml-[-3%] lg:mt-[-3%] lg:leading-normal lg:text-[clamp(1rem,1.25vw,2rem)]",
  2: "items-center justify-center -mt-3 text-xs leading-none sm:text-sm lg:ml-[1%] lg:mt-[-3%] lg:leading-normal lg:text-[clamp(1rem,1.25vw,2rem)]",
  3: "items-end text-right -mt-3 text-xs leading-none sm:text-sm lg:items-stretch lg:text-left lg:ml-[170%] lg:mt-[20%] lg:mb-[-7%] lg:leading-normal lg:text-[clamp(1rem,1.25vw,2rem)]",
};

export default function RegistrationPage() {

  const router = useRouter();

  const [phase, setPhase] = useState<Phase>(1);

  // states for the Match & Move transition
  const [dir, setDir] = useState<1 | -1>(1);      // 1 = going forward, -1 = going back
  const [leaving, setLeaving] = useState(false);  // true while the old fields slide out

  // states for phase 1
  const [email, setEmail] = useState("");
  const [studentNumber, setStudentNumber] = useState("");
  const [phone, setPhone] = useState("");

  // states for phase 2
  const [program, setProgram] = useState("");
  const [fullName, setFullName] = useState("");
  const [yearAndsection, setYearAndSection] = useState("");

  // states for phase 3
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [successVisible, setSuccessVisible] = useState(false);

  const [toast, setToast] = useState<{      // Toast error handler
    message: string;
    type: "error" | "success";
  } | null>(null);

  useEffect(() => {
    if (phase !== 4) return;
    // Short delay so the hidden state is painted before flipping, otherwise no transition occurs
    const id = setTimeout(() => setSuccessVisible(true), 50);
    return () => clearTimeout(id);
  }, [phase]);

  const requirements = {
    minLength: password.length >= 12,
    upperCase: /[A-Z]/.test(password),
    lowerCase: /[a-z]/.test(password),
    specialChar: /[^A-Za-z0-9]/.test(password),
    digit: /[0-9]/.test(password),
    equality: password == confirmPassword,
  };

  // Panel "bus stop" for each phase. Phase 4 has no panel.
  const panelPosition = phase === 1 ? "left" : phase === 2 ? "mid" : "right";

  // Match & Move: old fields slide out, then the phase changes. On desktop the panel glides to its
  // new spot; on mobile it stays anchored while the stepper and fields animate in place.
  const goToPhase = (next: Phase) => {
    if (leaving || next === phase) return;
    setDir(next > phase ? 1 : -1);
    setLeaving(true);
    setTimeout(() => {
      setPhase(next);
      setLeaving(false);
    }, 250);
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async () => {
    // Validate required fields
    if (
      !email.trim() ||
      !studentNumber.trim() ||
      !phone.trim() ||
      !fullName.trim() ||
      !program.trim() ||
      !yearAndsection.trim()
    ) {
      setToast({
        type: "error",
        message: "Please complete all registration fields.",
      });
      return;
    }

    // Validate password requirements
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
      setToast({
        type: "error",
        message: "Passwords do not match.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Create the account and send student details as metadata.
      // The database trigger will create both profile records.
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            student_number: studentNumber.trim(),
            phone: phone.trim(),
            full_name: fullName.trim(),
            program: program.trim(),
            year_section: yearAndsection.trim(),
          },
        },
      });

      if (error) {
        console.error("Signup error:", error);
        setToast({
          type: "error",
          message: error.message,
        });
        return;
      }

      if (!data.user) {
        setToast({
          type: "error",
          message: "Account creation failed. Please try again.",
        });
        return;
      }

      console.log("Signup successful:", data.user.id);

      if (!data.session) {
        setToast({
          type: "success",
          message: "Your account has been created. Please check your email to confirm your registration.",
        });
      }

      setPhase(4);
    } catch (err) {
      console.error("Registration error:", err);
      setToast({
        type: "error",
        message: "Something went wrong during registration.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={`
        isolate relative flex w-full flex-col overflow-x-hidden
        lg:block lg:min-h-screen lg:overflow-hidden
        ${phase === 4 ? "h-[100dvh] overflow-hidden" : "min-h-[100dvh] overflow-y-auto"}
      `}
    >

      {/* Match & Move animations */}
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(var(--dx)); }
          to   { opacity: 1; transform: none; }
        }
        @keyframes slideOut {
          from { opacity: 1; transform: none; }
          to   { opacity: 0; transform: translateX(calc(var(--dx) * -1)); }
        }
        @keyframes bigZoom {
          0%   { transform: scale(0.8);  box-shadow: 0 0 0 0 rgba(255,162,210,.8); }
          45%  { transform: scale(1.35); box-shadow: 0 0 0 14px rgba(255,162,210,0); }
          100% { transform: scale(1);    box-shadow: 0 0 0 0 rgba(255,162,210,0); }
        }
        .big-zoom { animation: bigZoom 0.65s ease-out both; }

        @keyframes labelSwap {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: none; }
        }

        /* New fields slide in, one after another */
        .phase-in > * { animation: slideIn 0.5s cubic-bezier(.22,1,.36,1) both; }
        .phase-in > *:nth-child(1) { animation-delay: 0ms; }
        .phase-in > *:nth-child(2) { animation-delay: 60ms; }
        .phase-in > *:nth-child(3) { animation-delay: 120ms; }
        .phase-in > *:nth-child(4) { animation-delay: 180ms; }
        .phase-in > *:nth-child(5) { animation-delay: 240ms; }
        .phase-in > *:nth-child(6) { animation-delay: 300ms; }
        .phase-in > *:nth-child(7) { animation-delay: 360ms; }

        /* Old fields slide away */
        .phase-out > * { animation: slideOut 0.25s ease-in both; }

        .label-swap { display: inline-block; animation: labelSwap 0.45s ease-out both; }

        @media (prefers-reduced-motion: reduce) {
          .phase-in > *, .phase-out > *, .label-swap, .big-zoom { animation: none !important; opacity: 1; }
        }
      `}</style>

      {/* Renders Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Background — fixed so it never pushes content down */}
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

      {/* Outer translucent dark frame */}
      <div className="pointer-events-none absolute inset-1.5 z-0 rounded-[28px] bg-black/25 sm:inset-3 sm:rounded-[36px] lg:left-[3vw] lg:right-[3vw] lg:top-[3vh] lg:bottom-[3vh] lg:rounded-[50px]" />
      
      {/* One persistent panel for phases 1-3: stays mounted so desktop slides and mobile animates in place */}
      {phase !== 4 && (
        <div className="relative z-10 flex w-full flex-1 flex-col px-4 pt-3 pb-5 sm:px-7 sm:pt-6 sm:pb-8 lg:contents">
          <FloatingPanel position={panelPosition}>

            {/* MATCHED ELEMENT 1: header. Never unmounts */}
            <div className="text-center">
              <div className={`${greatVibes.className} whitespace-nowrap text-[2.75rem] leading-none mb-[-6px] sm:text-[3.25rem] lg:text-[clamp(4rem,2vw,5rem)] lg:leading-normal lg:mb-[-25px]`}>
                Meneses Campus
              </div>
              <div className={`${delaGothicOne.className} text-[1.25rem] leading-tight sm:text-[1.5rem] lg:text-[clamp(1.25rem,2vw,3rem)] lg:leading-normal`}>
                ONE-STOP
              </div>
            </div>

            {/* MATCHED ELEMENT 2: stepper. Circles grow/shrink and the progress line fills smoothly */}
            <div
              className={`relative w-full transition-all duration-500 ease-out ${
                phase === 3 ? "mb-0 lg:mb-[-25%]" : "mb-0"
              }`}
            >
              {/* Line */}
              <div className="absolute top-1/2 left-0 w-full h-[3px] bg-[#FFD6EA] -translate-y-1/2" />

              {/* Progress line */}
              <div
                className="absolute top-1/2 left-0 h-[3px] bg-[#402a5d] -translate-y-1/2 transition-all duration-700 ease-out"
                style={{ width: phase === 1 ? "0%" : phase === 2 ? "50%" : "100%" }}
              />

              {/* Circles */}
              <div className="relative flex h-11 items-center justify-between lg:h-[60px]">
                {/* Three small fixed circles */}
                {([1, 2, 3] as const).map((n) => (
                  <div
                    key={n}
                    className={`
                      flex h-9 w-9 items-center justify-center rounded-full text-sm text-[#443760]
                      transition-colors duration-500
                      lg:h-12 lg:w-12 lg:text-[clamp(1rem,1.25vw,2rem)]
                      ${phase >= n ? "bg-[#FFA2D2]" : "bg-[#C48AB2]"}
                    `}
                  >
                    {n}
                  </div>
                ))}

                {/* One BIG circle that travels from 1 to 2 to 3 */}
                <div
                  className="pointer-events-none absolute top-1/2 z-10"
                  style={{
                    left: phase === 1 ? "0%" : phase === 2 ? "50%" : "100%",
                    transform:
                      phase === 1
                        ? "translate(0%, -50%)"
                        : phase === 2
                          ? "translate(-50%, -50%)"
                          : "translate(-100%, -50%)",
                    transition:
                      "left 650ms cubic-bezier(0.34, 1, 0.64, 1), transform 650ms cubic-bezier(0.34, 1, 0.64, 1)",
                  }}
                >
                  <div
                    key={phase}
                    className="big-zoom flex h-11 w-11 items-center justify-center rounded-full bg-[#d8abca] text-base font-bold text-white lg:h-15 lg:w-15 lg:text-[clamp(1rem,1.25vw,2rem)]"
                  >
                    {phase}
                  </div>
                </div>
              </div>
            </div>

            {/* MATCHED ELEMENT 3: step label aligns under active circle on mobile, slides on desktop */}
            <div
              className={`flex w-full flex-col transition-all duration-500 ease-out ${
                LABEL_CLASSES[phase]
              }`}
            >
              <span key={phase} className="label-swap">
                {STEP_LABELS[phase]}
              </span>
            </div>

            {/* Everything below slides out, then the new fields slide in */}
            <div
              key={phase}
              className={`contents ${leaving ? "phase-out" : "phase-in"}`}
              style={{ "--dx": `${dir * -40}px` } as CSSProperties}
            >

              {phase === 1 && (
                <>
                  {/* Student Number */}
                  <IdentifierInput
                    uniqueIdentifier="studentNumber"
                    inputLabel="Student Number"
                    id="studentNumber"
                    type="text"
                    value={studentNumber}
                    onChange={(e) => setStudentNumber(e.target.value)}
                    placeholder="20xxxxxxxx"
                    shadowDirection="left"
                  />

                  {/* Email */}
                  <IdentifierInput
                    uniqueIdentifier="email"
                    inputLabel="Email"
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="meneses.onestop@gmail.com"
                    shadowDirection="left"
                  />

                  {/* Phone Number */}
                  <IdentifierInput
                    uniqueIdentifier="phone"
                    inputLabel="Phone"
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(+63) 9xx-xxx-xxxx"
                    shadowDirection="left"
                  />

                  <button
                    onClick={() => goToPhase(2)}
                    className="relative flex h-12 w-1/2 sm:w-9/20 self-end px-4 items-center justify-center
                      rounded-[10px] bg-[#443760]
                      text-white cursor-pointer transition hover:brightness-110
                      text-base lg:ml-[55%] lg:w-9/20 lg:self-auto lg:px-0 lg:text-[clamp(1rem,1.15vw,2rem)]
                      shadow-[-5px_5px_0px_0px_rgba(68,55,96,0.50),-12px_10px_4px_0px_rgba(0,0,0,0.20)]"
                  >
                    Next
                    <Image
                      src="/arrow-right.png"
                      alt="arrow right icon"
                      width={50}
                      height={50}
                      className="ml-2 w-8 h-auto shrink-0 lg:ml-[5%] lg:w-[50px]"
                    />
                  </button>

                  <div className="text-center text-sm sm:text-base lg:text-[clamp(1rem,1.25vw,2rem)]">
                    Already have an account?{" "}
                    <Link
                      href="/login"
                      className="whitespace-nowrap font-extrabold text-[0.95rem] [-webkit-text-stroke:0.25px_#FFA2D2] text-[#FFA2D2] transition hover:text-[#443760] hover:[-webkit-text-stroke:0.5px_#443760] lg:text-[clamp(1rem,1vw,2rem)]"
                    >
                      Sign In here
                    </Link>
                  </div>
                </>
              )}

              {phase === 2 && (
                <>
                  {/* Full Name */}
                  <IdentifierInput
                    uniqueIdentifier="fullName"
                    inputLabel="Full Name"
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Juan M. Dela Cruz"
                    shadowDirection="mid"
                  />
                  {/* Program */}
                  <IdentifierInput
                    uniqueIdentifier="program"
                    inputLabel="Program"
                    id="program"
                    type="text"
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                    placeholder="BS in Computer Engineering"
                    shadowDirection="mid"
                  />
                  {/* Year and Section */}
                  <IdentifierInput
                    uniqueIdentifier="yearAndSection"
                    inputLabel="Year & Section"
                    id="yearAndSection"
                    type="text"
                    value={yearAndsection}
                    onChange={(e) => setYearAndSection(e.target.value)}
                    placeholder="4B"
                    shadowDirection="mid"
                  />

                  <div className="flex w-full justify-between gap-3 lg:gap-4 mb-0 lg:mb-[2%]">
                    <button
                      onClick={() => goToPhase(1)}
                      className="relative flex h-12 flex-1 min-w-0 px-2 items-center justify-center
                        rounded-[10px] bg-[#443760]
                        text-white cursor-pointer transition hover:brightness-110
                        text-sm sm:text-base lg:flex-none lg:w-9/20 lg:px-0 lg:text-[clamp(1rem,1.15vw,2rem)]
                        shadow-[0px_5px_0px_0px_rgba(68,55,96,0.50),0px_10px_4px_0px_rgba(0,0,0,0.20)]"
                    >
                      Previous
                      <Image
                        src="/arrow-left.png"
                        alt="arrow left icon"
                        width={50}
                        height={50}
                        className="ml-1.5 w-6 h-auto shrink-0 sm:w-8 lg:ml-[5%] lg:w-[50px]"
                      />
                    </button>

                    <button
                      onClick={() => goToPhase(3)}
                      className="relative flex h-12 flex-1 min-w-0 px-2 items-center justify-center
                        rounded-[10px] bg-[#443760]
                        text-white cursor-pointer transition hover:brightness-110
                        text-sm sm:text-base lg:flex-none lg:w-9/20 lg:px-0 lg:text-[clamp(1rem,1.15vw,2rem)]
                        shadow-[0px_5px_0px_0px_rgba(68,55,96,0.50),0px_10px_4px_0px_rgba(0,0,0,0.20)]"
                    >
                      Next
                      <Image
                        src="/arrow-right.png"
                        alt="arrow right icon"
                        width={50}
                        height={50}
                        className="ml-1.5 w-6 h-auto shrink-0 sm:w-8 lg:ml-[5%] lg:w-[50px]"
                      />
                    </button>
                  </div>

                  <div className="text-center text-sm sm:text-base mb-0 lg:mb-[7%] lg:text-[clamp(1rem,1.25vw,2rem)]">
                    Already have an account?{" "}
                    <Link
                      href="/login"
                      className="whitespace-nowrap font-extrabold text-[0.95rem] [-webkit-text-stroke:0.25px_#FFA2D2] text-[#FFA2D2] transition hover:text-[#443760] hover:[-webkit-text-stroke:0.5px_#443760] lg:text-[clamp(1rem,1vw,2rem)]"
                    >
                      Sign In here
                    </Link>
                  </div>
                </>
              )}

              {phase === 3 && (
                <>
                  {/* Create Password */}
                  <IdentifierInput
                    uniqueIdentifier="createPassword"
                    inputLabel="Create Password"
                    id="createPassword"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="************"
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
                    <button
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#443760] cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff size={24} /> : <Eye size={24} />}
                    </button>
                  </IdentifierInput>  

                  <p className={`-my-2 text-center text-xs leading-none lg:my-0 lg:text-sm lg:leading-normal ${requirements.equality ? "text-[#00BF15]" : "text-[#671410]"}`}>
                    {`${requirements.equality ? "Password matched" : "Password does not match"}`}
                  </p>

                  <div className="flex w-full justify-between gap-3 lg:gap-4 mb-0 lg:mb-[2%]">
                    <button
                      onClick={() => goToPhase(2)}
                      className="relative flex min-h-11 flex-1 min-w-0 px-2 py-1.5 items-center justify-center
                        rounded-[10px] bg-[#443760]
                        text-white cursor-pointer transition hover:brightness-110
                        text-sm leading-tight sm:text-base lg:flex-none lg:h-12 lg:w-9/20 lg:px-0 lg:py-0 lg:leading-normal lg:text-[clamp(1rem,1.15vw,2rem)]
                        shadow-[0px_5px_0px_0px_rgba(68,55,96,0.50),0px_10px_4px_0px_rgba(0,0,0,0.20)]"
                    >
                      Previous
                      <Image
                        src="/arrow-left.png"
                        alt="arrow left icon"
                        width={50}
                        height={50}
                        className="ml-1.5 w-6 h-auto shrink-0 sm:w-8 lg:ml-[5%] lg:w-[50px]"
                      />
                    </button>

                    <button
                      onClick={handleRegister}
                      disabled={isSubmitting}
                      className="relative flex min-h-11 flex-1 min-w-0 px-2 py-1.5 items-center justify-center text-center
                        rounded-[10px] bg-[#443760]
                        text-white cursor-pointer transition hover:brightness-110 disabled:opacity-60
                        text-sm leading-tight sm:text-base lg:flex-none lg:h-12 lg:w-9/20 lg:px-0 lg:py-0 lg:leading-normal lg:text-[clamp(1rem,1.15vw,2rem)]
                        shadow-[0px_5px_0px_0px_rgba(68,55,96,0.50),0px_10px_4px_0px_rgba(0,0,0,0.20)]"
                    >
                      {isSubmitting ? "Creating..." : "Create Account"}
                    </button>
                  </div>

                  <div className="-mt-1 text-center text-xs sm:text-sm mb-0 lg:mt-0 lg:mb-[7%] lg:text-[clamp(1rem,1.25vw,2rem)]">
                    Already have an account?{" "}
                    <Link
                      href="/login"
                      className="whitespace-nowrap font-extrabold text-[0.85rem] sm:text-[0.95rem] [-webkit-text-stroke:0.25px_#FFA2D2] text-[#FFA2D2] transition hover:text-[#443760] hover:[-webkit-text-stroke:0.5px_#443760] lg:text-[clamp(1rem,1vw,2rem)]"
                    >
                      Sign In here
                    </Link>
                  </div>
                </>
              )}

            </div>
          </FloatingPanel>
        </div>
      )}

      {phase === 4 && (
        <div
          className={`
            relative z-10 flex flex-1 flex-col
            transition-all duration-700 ease-out motion-reduce:transition-none
            lg:absolute lg:inset-0 lg:block
            ${successVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}
          `}
        >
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

          <div className="flex flex-1 flex-col items-center justify-between px-5 pt-4 pb-10 sm:pb-14 lg:contents">
            <div className="my-auto flex w-full flex-col items-center gap-5 lg:contents">
              <div className="lg:absolute lg:top-[20%] lg:left-[42%]">
                <Image
                  src="/register-success.png"
                  alt="status success"
                  width={200}
                  height={200}
                  className="h-auto w-[clamp(140px,42vw,200px)] lg:h-[200px] lg:w-[200px]"
                />
              </div>

              <div
                className={`
                  w-full text-center text-white ${delaGothicOne.className}
                  text-[clamp(0.95rem,4vw,1.35rem)] leading-snug
                  lg:absolute lg:top-[45%] lg:left-[25%] lg:w-auto lg:text-[clamp(1.15rem,1.75vw,5rem)] lg:leading-normal
                `}
              >
                <div className={`${greatVibes.className} mb-2 font-bold text-[clamp(2.5rem,11vw,4rem)] leading-none lg:mb-0 lg:text-[clamp(1.25rem,6vw,6rem)] lg:leading-normal`}>
                  You’re All Set!!!
                </div>
                <div>
                  YOUR MCOS ACCOUNT HAS BEEN CREATED
                </div>
                <div>
                  SUCCESSFULLY. WELCOME ABOARD
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                router.push("/login");
              }}
              className="
                h-14 w-full max-w-[16rem] shrink-0
                rounded-[100px] bg-[#b477a1]
                text-[1.125rem] font-bold text-white
                shadow-[4px_8px_0px_0px_rgba(68,55,96,0.25),8px_16px_4px_0px_rgba(0,0,0,0.25)]
                transition-all duration-500 cursor-pointer
                hover:brightness-110 active:translate-y-1
                sm:max-w-[18rem]
                lg:absolute lg:bottom-[12%] lg:left-1/2
                lg:h-[clamp(3rem,3vw,4rem)] lg:w-[clamp(12rem,20vw,30rem)] lg:max-w-none
                lg:-translate-x-1/2 lg:text-[clamp(1.125rem,1.25vw,2em)]
                lg:shadow-[5px_10px_0px_0px_rgba(68,55,96,0.25),10px_20px_4px_0px_rgba(0,0,0,0.25)]
              "
            >
              LOG IN ➔
            </button>
          </div>
        </div>
      )}
    </div>
  )
}