import React from "react";

interface PixelPetProps {
  type: string;       // 'cat' | 'dog' | 'panda' | 'dragon'
  happiness: number;  // 0-100
  hunger: number;     // 0-100
  energy: number;     // 0-100
  cleanliness?: number; // 0-100
  state?: "idle" | "eating" | "sleeping" | "playing";
}

export default function PixelPet({ type = "cat", happiness = 50, hunger = 50, energy = 80, cleanliness = 80, state = "idle" }: PixelPetProps) {
  const isSleeping = state === "sleeping" || energy <= 15;
  const isEating = state === "eating";
  const isPlaying = state === "playing";
  const isSad = happiness < 30;
  const isDirty = cleanliness < 35;

  // Determine mood based on happiness level
  let mood: "very_happy" | "happy" | "neutral" | "sad" | "very_sad" = "neutral";
  if (happiness >= 80) mood = "very_happy";
  else if (happiness >= 60) mood = "happy";
  else if (happiness >= 30) mood = "neutral";
  else if (happiness >= 15) mood = "sad";
  else mood = "very_sad";

  // Base colors mapping for the pets
  const colors: Record<string, { body: string; dark: string; light: string; accent: string }> = {
    cat: { body: "#f97316", dark: "#c2410c", light: "#fdba74", accent: "#fecdd3" }, // Orange Tabby
    dog: { body: "#a16207", dark: "#713f12", light: "#fef08a", accent: "#fca5a5" }, // Golden/Brown Retriever
    panda: { body: "#e2e8f0", dark: "#1e293b", light: "#ffffff", accent: "#fda4af" }, // Black & White Panda
    dragon: { body: "#8b5cf6", dark: "#5b21b6", light: "#c084fc", accent: "#f43f5e" }, // Purple Dragon
  };

  const c = colors[type.toLowerCase()] || colors.cat;

  // Render expression elements based on mood/state
  const renderEyes = () => {
    if (isSleeping) {
      // Sleeping eyes: closed arches
      return (
        <>
          {/* Left Eye */}
          <path d="M 28,42 Q 33,46 38,42" stroke={c.dark} strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* Right Eye */}
          <path d="M 62,42 Q 67,46 72,42" stroke={c.dark} strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      );
    }

    if (isEating) {
      // Happy squinty eating eyes: "^" shapes
      return (
        <>
          <path d="M 28,44 L 33,39 L 38,44" stroke={c.dark} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 62,44 L 67,39 L 72,44" stroke={c.dark} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    }

    if (isSad) {
      // Sad eyes (no tears)
      return (
        <>
          <rect x="28" y="39" width="8" height="6" rx="2" fill={c.dark} />
          <rect x="64" y="39" width="8" height="6" rx="2" fill={c.dark} />
          <path d="M 26,35 L 36,39" stroke={c.dark} strokeWidth="2" strokeLinecap="round" />
          <path d="M 74,35 L 64,39" stroke={c.dark} strokeWidth="2" strokeLinecap="round" />
        </>
      );
    }

    if (mood === "very_happy" || isPlaying) {
      // Curved happy eyes
      return (
        <>
          <path d="M 27,43 Q 32.5,36 38,43" stroke={c.dark} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M 62,43 Q 67.5,36 73,43" stroke={c.dark} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      );
    }

    // Default neutral eyes
    return (
      <>
        {/* White reflections and black pupils */}
        <rect x="28" y="38" width="9" height="9" rx="2.5" fill={c.dark} />
        <rect x="63" y="38" width="9" height="9" rx="2.5" fill={c.dark} />
        <circle cx="31" cy="40" r="1.5" fill="#ffffff" />
        <circle cx="66" cy="40" r="1.5" fill="#ffffff" />
      </>
    );
  };

  const renderMouth = () => {
    if (isSleeping) {
      // Tiny O-shaped mouth for breathing/snoring
      return <circle cx="50" cy="51" r="2.5" fill={c.dark} />;
    }

    if (isEating) {
      // Chewing mouth (opens/closes)
      return (
        <path
          d="M 46,50 Q 50,56 54,50 Z"
          fill={c.dark}
          className="animate-[chewing_0.4s_infinite_alternate]"
        />
      );
    }

    if (isSad) {
      // Sad upside-down curve
      return <path d="M 44,52 Q 50,46 56,52" fill="none" stroke={c.dark} strokeWidth="3.5" strokeLinecap="round" />;
    }

    if (mood === "very_happy" || mood === "happy" || isPlaying) {
      // Open smiling mouth with pink tongue
      return (
        <g>
          <path d="M 44,48 Q 50,57 56,48" fill="none" stroke={c.dark} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 46,49.5 Q 50,54 54,49.5" fill="#f43f5e" />
        </g>
      );
    }

    // Default tiny smirk mouth
    return <path d="M 45,49 Q 50,52 55,49" fill="none" stroke={c.dark} strokeWidth="2.5" strokeLinecap="round" />;
  };

  const renderCheeks = () => {
    if (mood === "very_sad" || isSleeping) return null;
    // Rosy pink blush cheeks
    return (
      <>
        <ellipse cx="23" cy="47" rx="4" ry="2" fill={c.accent} opacity="0.8" />
        <ellipse cx="77" cy="47" rx="4" ry="2" fill={c.accent} opacity="0.8" />
      </>
    );
  };

  const renderDirtSplats = () => {
    if (!isDirty) return null;
    return (
      <g fill="#452a12" opacity="0.85">
        {/* Forehead splat */}
        <circle cx="50" cy="27" r="3.5" />
        <circle cx="47.5" cy="28.5" r="2.2" />
        <circle cx="52" cy="26" r="1.8" />

        {/* Left side splat */}
        <circle cx="22" cy="54" r="3" />
        <circle cx="24" cy="55.5" r="2" />

        {/* Right side splat */}
        <circle cx="77" cy="51" r="3.2" />
        <circle cx="75" cy="52" r="1.8" />
      </g>
    );
  };

  const renderPetBody = () => {
    switch (type.toLowerCase()) {
      case "cat":
        return (
          <g>
            {/* Whiskers */}
            <line x1="15" y1="48" x2="5" y2="46" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="15" y1="52" x2="4" y2="52" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="85" y1="48" x2="95" y2="46" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="85" y1="52" x2="96" y2="52" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
            {/* Cat Ears */}
            <polygon points="12,25 28,25 15,6" fill={c.body} />
            <polygon points="15,22 25,22 17,9" fill={c.light} />
            <polygon points="88,25 72,25 85,6" fill={c.body} />
            <polygon points="85,22 75,22 83,9" fill={c.light} />
            {/* Head */}
            <rect x="10" y="20" width="80" height="42" rx="16" fill={c.body} />
            <rect x="13" y="23" width="74" height="36" rx="13" fill={c.light} opacity="0.15" />
            {/* Nose */}
            <polygon points="48,46 52,46 50,49" fill={c.dark} />
          </g>
        );
      case "dog":
        return (
          <g>
            {/* Floppy Ears */}
            <rect x="4" y="22" width="12" height="32" rx="6" fill={c.dark} className="origin-top animate-[ear_1.8s_infinite_ease-in-out]" />
            <rect x="84" y="22" width="12" height="32" rx="6" fill={c.dark} className="origin-top animate-[ear_1.8s_infinite_ease-in-out_reverse]" />
            {/* Head */}
            <rect x="12" y="20" width="76" height="42" rx="14" fill={c.body} />
            {/* Nose snout */}
            <ellipse cx="50" cy="46" rx="8" ry="6" fill={c.light} />
            <ellipse cx="50" cy="43" rx="4" ry="2.5" fill={c.dark} />
          </g>
        );
      case "panda":
        return (
          <g>
            {/* Panda Ears */}
            <circle cx="20" cy="18" r="12" fill={c.dark} />
            <circle cx="20" cy="18" r="6" fill={c.body} opacity="0.3" />
            <circle cx="80" cy="18" r="12" fill={c.dark} />
            <circle cx="80" cy="18" r="6" fill={c.body} opacity="0.3" />
            {/* Head */}
            <rect x="12" y="20" width="76" height="44" rx="20" fill={c.body} />
            {/* Eye Patches */}
            <ellipse cx="31" cy="41" rx="9" ry="12" fill={c.dark} transform="rotate(-15, 31, 41)" />
            <ellipse cx="69" cy="41" rx="9" ry="12" fill={c.dark} transform="rotate(15, 69, 41)" />
            {/* Nose snout */}
            <polygon points="47,48 53,48 50,51" fill={c.dark} />
          </g>
        );
      case "dragon":
        return (
          <g>
            {/* Dragon Horns */}
            <path d="M 22,20 C 18,10 12,12 10,8" stroke="#facc15" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M 78,20 C 82,10 88,12 90,8" stroke="#facc15" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            {/* Dragon Head */}
            <rect x="12" y="20" width="76" height="42" rx="12" fill={c.body} />
            {/* Snout */}
            <rect x="36" y="42" width="28" height="15" rx="6" fill={c.light} />
            {/* Nostrils */}
            <circle cx="45" cy="48" r="1.5" fill={c.dark} />
            <circle cx="55" cy="48" r="1.5" fill={c.dark} />
            {/* Cute wings peeking behind head */}
            <path d="M 12,35 Q 2,28 -5,32 Q -2,40 10,38 Z" fill={c.dark} opacity="0.75" className="animate-[wing_1.2s_infinite_alternate]" />
            <path d="M 88,35 Q 98,28 105,32 Q 102,40 90,38 Z" fill={c.dark} opacity="0.75" className="animate-[wing_1.2s_infinite_alternate_reverse]" />
          </g>
        );
      default:
        return null;
    }
  };

  // Determine pet animation classes
  let animationClass = "animate-[idle_2.5s_infinite_ease-in-out]";
  if (isSleeping) {
    animationClass = "animate-[sleep_4s_infinite_ease-in-out]";
  } else if (isEating) {
    animationClass = "animate-[eat_0.6s_infinite_ease-in-out]";
  } else if (isPlaying || mood === "very_happy") {
    animationClass = "animate-[jump_1s_infinite_ease-in-out]";
  } else if (mood === "sad" || mood === "very_sad") {
    animationClass = "animate-[sad_3.5s_infinite_ease-in-out]";
  }

  return (
    <div className="flex flex-col items-center justify-center p-3 sm:p-6 bg-slate-950/20 rounded-3xl border border-slate-800/40 relative overflow-hidden backdrop-blur-sm w-full max-w-sm">
      {/* SVG Pet Container */}
      <div className={`w-36 h-36 sm:w-48 sm:h-48 flex items-center justify-center relative ${animationClass}`}>
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full drop-shadow-[0_8px_20px_rgba(0,0,0,0.5)]"
        >
          {/* Shadow underneath */}
          <ellipse cx="50" cy="85" rx="28" ry="5" fill="#000000" opacity="0.35" className="animate-[shadow_2.5s_infinite_ease-in-out]" />

          {/* Render Body Structure */}
          {renderPetBody()}

          {/* Expressions */}
          {renderCheeks()}
          {renderDirtSplats()}
          {renderEyes()}
          {renderMouth()}
        </svg>

        {/* Floating effects */}
        {isSleeping && (
          <div className="absolute -top-1 right-8 text-xl font-bold text-cyan-400 select-none animate-[float_3s_infinite] opacity-0 flex flex-col items-center">
            <span>Z</span>
            <span className="text-xs scale-75 -translate-y-1">z</span>
          </div>
        )}

      </div>

      {/* Styles Injection for Pet Keyframes */}
      <style jsx global>{`
        @keyframes idle {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @keyframes shadow {
          0%, 100% { rx: 28; opacity: 0.35; }
          50% { rx: 24; opacity: 0.25; }
        }
        @keyframes sleep {
          0%, 100% { transform: translateY(0) scaleY(1); opacity: 0.85; }
          50% { transform: translateY(2px) scaleY(0.95); opacity: 0.95; }
        }
        @keyframes jump {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-16px) scaleY(1.05); }
        }
        @keyframes sad {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(1.5px) rotate(1deg); }
        }
        @keyframes eat {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.04) translateY(-2px); }
        }
        @keyframes chewing {
          0% { transform: scaleY(0.1); }
          100% { transform: scaleY(1.2); }
        }
        @keyframes ear {
          0%, 100% { transform: rotate(0); }
          50% { transform: rotate(8deg); }
        }
        @keyframes wing {
          0% { transform: rotate(0); }
          100% { transform: rotate(10deg); }
        }
        @keyframes float {
          0% { transform: translateY(10px); opacity: 0; }
          50% { opacity: 0.8; }
          100% { transform: translateY(-25px); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

// Dummy mapping if component needs simple levels rendering
function petLevelFromXp(energy: number, happiness: number) {
  // Return level indicator or base logic
  return 1;
}
