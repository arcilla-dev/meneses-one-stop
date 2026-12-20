import { Bodoni_Moda } from "next/font/google";

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
});

type FloatingPanelProps = {
  position: "left" | "mid" | "right";
  children: React.ReactNode;
};

const leftOf = {
  left:  { panel: "3vw",             shadow: "2vw" },
  mid:   { panel: "30%",             shadow: "30%" },
  right: { panel: "calc(60% - 3vw)", shadow: "calc(60% - 2vw)" },
};

const transition = "left 700ms cubic-bezier(0.65, 0, 0.35, 1)";

export default function FloatingPanel({ position, children }: FloatingPanelProps) {
  return (
    <>
      <div
        style={{ left: leftOf[position].shadow, transition }}
        className="hidden lg:block lg:absolute lg:top-[4.5vh] lg:bottom-[1.5vh] lg:rounded-[50px] lg:w-[40%] lg:bg-[#443760]"
      />
      <div
        style={{ left: leftOf[position].panel, transition }}
        className={`
          ${bodoniModa.className}
          w-full flex-1
          rounded-[28px] sm:rounded-[36px]
          bg-[#CD7BA4]/70
          shadow-[5px_8px_0px_0px_#443760]
          flex flex-col
          items-center justify-center
          gap-4
          px-5 py-6 sm:gap-5 sm:px-8 sm:py-8
          text-white
          text-[clamp(1rem,1.25vw,2rem)]
          lg:flex-none lg:absolute lg:top-[3vh] lg:bottom-[3vh]
          lg:w-[40%] lg:rounded-[50px] lg:shadow-none
          lg:gap-[2.5vh] lg:px-[4vw] lg:py-[3vh]
        `}
      >
        {children}
      </div>
    </>
  );
}