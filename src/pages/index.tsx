import React, { useState, useEffect } from "react";
import Head from "next/head";
import {
  Trophy,
  Zap,
  ShoppingBag,
  Sparkles,
  Award,
  LogOut,
  Calendar,
  Clock,
  Activity,
  Smile,
  Heart,
  Droplets,
  Moon,
  Gamepad2,
  Trash2,
  Lock,
  UserPlus,
  Compass,
  Play,
  RotateCcw,
  BookOpen,
  Sliders,
  Settings
} from "lucide-react";
import WebcamCapture from "../components/WebcamCapture";
import PixelPet from "../components/PixelPet";

export default function Home() {
  // Auth state
  const [user, setUser] = useState<any>(null);
  const [wallet, setWallet] = useState<any>(null);
  const [pet, setPet] = useState<any>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  // Input states for Auth
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  // Adoption states
  const [adoptName, setAdoptName] = useState("");
  const [adoptType, setAdoptType] = useState("cat");
  const [adoptError, setAdoptError] = useState<string | null>(null);

  // Settings modal states
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [settingsName, setSettingsName] = useState("");
  const [settingsPassword, setSettingsPassword] = useState("");
  const [settingsConfirmPassword, setSettingsConfirmPassword] = useState("");
  const [settingsProfilePic, setSettingsProfilePic] = useState("");
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [settingsSuccess, setSettingsSuccess] = useState<string | null>(null);
  const [isUpdatingSettings, setIsUpdatingSettings] = useState(false);

  // Dashboard Tabs: 'camera' | 'shop' | 'inventory' | 'history' | 'calendar'
  const [activeTab, setActiveTab] = useState<string>("camera");

  // Shop & Inventory states
  const [shopItems, setShopItems] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [smileHistory, setSmileHistory] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [isLoadingActivities, setIsLoadingActivities] = useState<boolean>(false);
  const [dailyStats, setDailyStats] = useState<any>(null);

  // Calendar states
  const [calendarDate, setCalendarDate] = useState<Date>(new Date());
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date | null>(new Date());

  // Pet action animation state
  const [petActionState, setPetActionState] = useState<"idle" | "eating" | "sleeping" | "playing">("idle");
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const [currentTick, setCurrentTick] = useState<number>(Date.now());

  // Live timer tick for shop item countdowns
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTick(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getPurchaseLockStatus = (item: any) => {
    if (!item.lastPurchasedAt) return { isLocked: false, message: "" };

    const lastPurchased = new Date(item.lastPurchasedAt);
    const isConsumable = item.category === "food" || item.category === "treat" || item.category === "toy";

    if (isConsumable) {
      const nextMidnight = new Date();
      nextMidnight.setHours(24, 0, 0, 0);
      
      const lastPurchasedDay = new Date(lastPurchased.getFullYear(), lastPurchased.getMonth(), lastPurchased.getDate()).getTime();
      const todayDay = new Date(nextMidnight.getFullYear(), nextMidnight.getMonth(), nextMidnight.getDate() - 1).getTime();

      const wasPurchasedToday = lastPurchasedDay === todayDay;

      if (wasPurchasedToday) {
        const msRemaining = nextMidnight.getTime() - currentTick;
        if (msRemaining <= 0) return { isLocked: false, message: "" };

        const hours = Math.floor(msRemaining / (1000 * 60 * 60));
        const minutes = Math.floor((msRemaining % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((msRemaining % (1000 * 60)) / 1000);

        return {
          isLocked: true,
          message: `Available in ${hours}h ${minutes}m ${seconds}s`
        };
      }
    } else {
      const unlockTime = lastPurchased.getTime() + 7 * 24 * 60 * 60 * 1000;
      const msRemaining = unlockTime - currentTick;

      if (msRemaining > 0) {
        const days = Math.floor(msRemaining / (1000 * 60 * 60 * 24));
        const hours = Math.floor((msRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((msRemaining % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((msRemaining % (1000 * 60)) / 1000);

        return {
          isLocked: true,
          message: `Available in ${days}d ${hours}h ${minutes}m ${seconds}s`
        };
      }
    }

    return { isLocked: false, message: "" };
  };

  // Load user profile on mount
  useEffect(() => {
    fetchProfile(true);
  }, []);

  const fetchProfile = async (showLoading = false) => {
    if (showLoading) setIsAuthLoading(true);
    try {
      const res = await fetch("/api/auth/profile");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setWallet(data.wallet);
        setPet(data.pet);
        
        // Fetch remaining stats if logged in
        if (data.user) {
          fetchShopItems();
          fetchInventory();
          fetchSmileHistory();
          fetchActivities();
        }
      } else {
        // Not logged in
        setUser(null);
        setWallet(null);
        setPet(null);
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      if (showLoading) setIsAuthLoading(false);
    }
  };

  const fetchShopItems = async () => {
    try {
      const res = await fetch("/api/shop/items");
      if (res.ok) {
        const data = await res.json();
        setShopItems(data.items);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchInventory = async () => {
    try {
      const res = await fetch("/api/inventory");
      if (res.ok) {
        const data = await res.json();
        setInventory(data.inventory);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSmileHistory = async () => {
    try {
      const res = await fetch("/api/smile/history");
      if (res.ok) {
        const data = await res.json();
        setSmileHistory(data.sessions);
        setDailyStats(data.dailyStats);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchActivities = async () => {
    setIsLoadingActivities(true);
    try {
      const res = await fetch("/api/activities");
      if (res.ok) {
        const data = await res.json();
        setActivities(data.activities);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingActivities(false);
    }
  };

  const getActivitiesForDate = (date: Date) => {
    return activities.filter((act) => {
      const actDate = new Date(act.createdAt);
      return (
        actDate.getFullYear() === date.getFullYear() &&
        actDate.getMonth() === date.getMonth() &&
        actDate.getDate() === date.getDate()
      );
    });
  };

  // Auth operations
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/register";
    const body = authMode === "login"
      ? { email: authEmail, password: authPassword }
      : { name: authName, email: authEmail, password: authPassword };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (res.ok) {
        // Success
        setAuthPassword("");
        fetchProfile(true);
      } else {
        setAuthError(data.error || "Authentication failed.");
      }
    } catch (err) {
      console.error(err);
      setAuthError("Network error. Please try again.");
    }
  };

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        setUser(null);
        setWallet(null);
        setPet(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Pet Adoption
  const handleAdoptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdoptError(null);
    if (!adoptName.trim()) {
      setAdoptError("Please name your pet!");
      return;
    }

    try {
      const res = await fetch("/api/pets/adopt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: adoptName, type: adoptType }),
      });
      const data = await res.json();

      if (res.ok) {
        setPet(data.pet);
      } else {
        setAdoptError(data.error || "Adoption failed.");
      }
    } catch (err) {
      console.error(err);
      setAdoptError("Network error. Please try again.");
    }
  };


  // Account Settings handlers
  const openSettings = () => {
    if (user) {
      setSettingsName(user.name);
      setSettingsProfilePic(user.profilePic || "");
      setSettingsPassword("");
      setSettingsConfirmPassword("");
      setSettingsError(null);
      setSettingsSuccess(null);
      setShowSettingsModal(true);
    }
  };

  const handleProfilePicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      setSettingsError("Profile picture must be under 1MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setSettingsProfilePic(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError(null);
    setSettingsSuccess(null);

    if (settingsPassword && settingsPassword !== settingsConfirmPassword) {
      setSettingsError("Passwords do not match");
      return;
    }

    setIsUpdatingSettings(true);

    try {
      const res = await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: settingsName,
          password: settingsPassword || undefined,
          profilePic: settingsProfilePic || null,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setSettingsSuccess(data.message);
        setSettingsPassword("");
        setSettingsConfirmPassword("");
        setTimeout(() => {
          setShowSettingsModal(false);
          setSettingsSuccess(null);
        }, 1500);
      } else {
        setSettingsError(data.error || "Failed to update settings");
      }
    } catch (err) {
      setSettingsError("Network error. Please try again.");
    } finally {
      setIsUpdatingSettings(false);
    }
  };

  // Pet care interactions
  const handlePetAction = async (action: "play" | "clean" | "sleep") => {
    if (petActionState !== "idle") return;

    // Temporary optimistic animation trigger
    const mapping = { play: "playing", clean: "idle", sleep: "sleeping" } as const;
    setPetActionState(mapping[action]);

    try {
      const res = await fetch("/api/pets/interact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();

      if (res.ok) {
        setPet(data.pet);
        setActionFeedback(data.message);
        setTimeout(() => setActionFeedback(null), 3000);
      } else {
        setActionFeedback(data.error || "Failed to interact.");
        setTimeout(() => setActionFeedback(null), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPetActionState("idle");
    }
  };

  // Smile capture success listener
  const handleSmileCaptureSuccess = (data: {
    session: any;
    wallet: any;
    coinsEarned: number;
    remainingEarns: number;
  }) => {
    setWallet(data.wallet);
    fetchSmileHistory();
    // Opt-in affection boost effect for pet
    if (pet) {
      setPetActionState("eating");
      setActionFeedback(`Smile registered! ${data.coinsEarned} Smile Coins added to your wallet. Pet felt your warmth!`);
      setTimeout(() => {
        setPetActionState("idle");
        setActionFeedback(null);
      }, 3000);
      fetchProfile(); // reload pet stats
    }
  };

  // Shop purchase handler
  const handlePurchase = async (itemId: string) => {
    try {
      const res = await fetch("/api/shop/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, quantity: 1 }),
      });
      const data = await res.json();

      if (res.ok) {
        setWallet(data.wallet);
        fetchInventory();
        fetchActivities();
        fetchShopItems();
        setActionFeedback(data.message);
        setTimeout(() => setActionFeedback(null), 3000);
      } else {
        alert(data.error || "Purchase failed.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Inventory usage handler
  const handleUseItem = async (inventoryId: string, action: "use" | "equip" | "unequip") => {
    try {
      const res = await fetch("/api/inventory/use", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inventoryId, action }),
      });
      const data = await res.json();

      if (res.ok) {
        setPet(data.pet);
        fetchInventory();
        fetchActivities();
        setActionFeedback(data.message);
        if (action === "use") {
          setPetActionState("eating");
          setTimeout(() => setPetActionState("idle"), 2000);
        } else if (action === "equip") {
          setPetActionState("playing");
          setTimeout(() => setPetActionState("idle"), 2000);
        }
        setTimeout(() => setActionFeedback(null), 3000);
      } else {
        alert(data.error || "Action failed.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <Sparkles className="w-12 h-12 text-cyan-400 animate-spin mb-4" />
        <p className="text-slate-400 font-medium animate-pulse">Loading SmilePet Engine...</p>
      </div>
    );
  }

  // Render Authentication screen
  if (!user) {
    return (
      <div className="min-h-screen min-h-dvh bg-slate-950 flex items-center justify-center p-4 py-8 relative overflow-hidden">
        <Head>
          <title>Login | SmilePet</title>
          <meta name="description" content="Gamified webcam smile tracker and virtual pet system." />
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        </Head>
        
        {/* Glow decoration */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="w-full max-w-md bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative">
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow-lg mb-4">
              <Smile className="w-9 h-9" />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">SmilePet</h1>
            <p className="text-slate-400 text-sm mt-1.5">
              Nurture your virtual companion through daily smiles.
            </p>
          </div>

          {authError && (
            <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-center gap-2">
              <AlertCircleIcon className="w-4 h-4 shrink-0" />
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === "register" && (
              <div>
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition text-sm"
              />
            </div>

            <div>
              <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="Min. 6 characters"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 mt-2 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-white rounded-xl font-bold transition shadow-lg shadow-cyan-500/10 flex items-center justify-center gap-2"
            >
              {authMode === "login" ? (
                <>
                  <Lock className="w-4 h-4" />
                  Sign In
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Register Account
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-800 text-center">
            <button
              onClick={() => {
                setAuthMode(authMode === "login" ? "register" : "login");
                setAuthError(null);
              }}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
            >
              {authMode === "login"
                ? "Don't have an account? Sign Up"
                : "Already registered? Sign In"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render Adoption screen if user doesn't have a pet
  if (!pet) {
    return (
      <div className="min-h-screen min-h-dvh bg-slate-950 flex items-center justify-center p-4 py-8 relative overflow-hidden">
        <Head>
          <title>Adopt your Pet | SmilePet</title>
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        </Head>
        
        {/* Glow decoration */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px]" />

        <div className="w-full max-w-lg bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-black text-white tracking-tight">Adopt a Companion</h1>
            <p className="text-slate-400 text-sm mt-1.5">
              Choose your pixel companion. Feed them and play with them using smile rewards.
            </p>
          </div>

          {adoptError && (
            <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs">
              {adoptError}
            </div>
          )}

          <form onSubmit={handleAdoptSubmit} className="space-y-6">
            <div>
              <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
                Name Your Companion
              </label>
              <input
                type="text"
                required
                maxLength={15}
                placeholder="e.g. Pixel, Sparky, Bubbles"
                value={adoptName}
                onChange={(e) => setAdoptName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-950/50 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition text-sm"
              />
            </div>

            <div>
              <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">
                Select Breed / Type
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: "cat", label: "Cat", emoji: "🐱" },
                  { id: "dog", label: "Dog", emoji: "🐶" },
                  { id: "panda", label: "Panda", emoji: "🐼" },
                  { id: "dragon", label: "Dragon", emoji: "🐲" },
                ].map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setAdoptType(type.id)}
                    className={`p-4 rounded-xl border flex flex-col items-center justify-center transition-all ${
                      adoptType === type.id
                        ? "bg-cyan-500/10 border-cyan-500 text-cyan-400 shadow-md shadow-cyan-500/5"
                        : "bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300"
                    }`}
                  >
                    <span className="text-3xl mb-2">{type.emoji}</span>
                    <span className="text-xs font-bold">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-center pt-2">
              <PixelPet type={adoptType} happiness={80} hunger={100} energy={100} />
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-white rounded-xl font-bold transition shadow-lg flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5 fill-current" />
              Complete Adoption
            </button>
          </form>

          <button
            onClick={handleLogout}
            className="w-full text-center text-xs text-slate-500 hover:text-slate-400 font-semibold mt-6"
          >
            Cancel and Log Out
          </button>
        </div>
      </div>
    );
  }

  // Render Full Gameplay Dashboard
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative pb-16 font-sans selection:bg-cyan-500 selection:text-white">
      <Head>
        <title>SmilePet | Dashboard</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </Head>

      {/* Decorative Glows */}
      <div className="absolute top-0 right-0 w-[300px] h-[300px] lg:w-[450px] lg:h-[450px] bg-cyan-500/5 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-12 left-0 w-[300px] h-[300px] lg:w-[450px] lg:h-[450px] bg-indigo-500/5 rounded-full blur-[130px] pointer-events-none" />

      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-900 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-row gap-2 justify-between items-center">
          {/* Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="p-1.5 sm:p-2 bg-gradient-to-br from-cyan-500 to-indigo-500 text-white rounded-xl shadow-md">
              <Smile className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black text-white tracking-tight">SmilePet</h1>
              <p className="hidden sm:block text-[10px] text-cyan-400 font-semibold uppercase tracking-wider">
                Companion Care
              </p>
            </div>
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* User Profile Avatar */}
            <div className="flex items-center gap-1.5 bg-slate-900/60 border border-slate-800 rounded-lg px-2 py-1.5 text-xs font-bold">
              {user.profilePic ? (
                user.profilePic.startsWith("data:image") ? (
                  <img src={user.profilePic} className="w-5 h-5 rounded-full object-cover border border-cyan-500/30" />
                ) : (
                  <span className="text-sm">{user.profilePic}</span>
                )
              ) : (
                <span className="text-sm">👤</span>
              )}
              <span className="hidden sm:inline text-slate-200">{user.name}</span>
            </div>

            {/* Streak badge */}
            <div className="flex items-center gap-1 px-2 py-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg text-xs font-bold">
              <Zap className="w-3.5 h-3.5 fill-current animate-pulse" />
              <span className="hidden xs:inline">{user.currentStreak}</span>
              <span className="xs:hidden">{user.currentStreak}🔥</span>
              <span className="hidden sm:inline"> Day Streak</span>
            </div>

            {/* Wallet */}
            <div className="flex items-center gap-1 px-2 py-1.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-lg text-xs font-bold">
              <Trophy className="w-3.5 h-3.5 fill-current" />
              <span>{wallet?.balance ?? 0}</span>
              <span className="hidden sm:inline"> Coins</span>
            </div>

            {/* Settings */}
            <button
              onClick={openSettings}
              className="p-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 rounded-lg transition"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Action Notification Message Bar */}
      {actionFeedback && (
        <div className="w-full bg-cyan-500/10 border-b border-cyan-500/20 px-4 py-2.5 text-center text-xs font-semibold text-cyan-400">
          {actionFeedback}
        </div>
      )}

      {/* Main Grid */}
      <main className="max-w-7xl mx-auto w-full px-3 sm:px-6 mt-4 sm:mt-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 items-start pb-4">
        
        {/* Left Column: Virtual Pet */}
        <section className="lg:col-span-5 flex flex-col items-center gap-4">
          <div className="w-full bg-slate-900/60 border border-slate-800/80 rounded-3xl p-4 sm:p-6 backdrop-blur-xl shadow-xl flex flex-col items-center">
            <h2 className="text-white font-extrabold text-lg sm:text-xl tracking-tight mb-3 sm:mb-4 flex items-center gap-2">
              <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-rose-500 fill-current" />
              {pet.name}
            </h2>

            {/* Render pixel pet body */}
            <PixelPet
              type={pet.type}
              happiness={pet.happiness}
              hunger={pet.hunger}
              energy={pet.energy}
              cleanliness={pet.cleanliness}
              state={petActionState}
            />

            {/* Interactive Stats Gauges — 2-col on mobile, 1-col stacked on larger */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 mt-4 sm:mt-6">
              {[
                { label: "Happiness", val: pet.happiness, icon: Sparkles, color: "bg-emerald-500", text: "text-emerald-400" },
                { label: "Hunger", val: pet.hunger, icon: Droplets, color: "bg-cyan-500", text: "text-cyan-400" },
                { label: "Energy", val: pet.energy, icon: Moon, color: "bg-indigo-500", text: "text-indigo-400" },
                { label: "Affection", val: pet.affection, icon: Heart, color: "bg-rose-500", text: "text-rose-400" },
                { label: "Cleanliness", val: pet.cleanliness, icon: Gamepad2, color: "bg-yellow-500", text: "text-yellow-400" },
              ].map((stat, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <stat.icon className={`w-3.5 h-3.5 shrink-0 ${stat.text}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between text-[11px] font-semibold mb-1">
                      <span className="text-slate-400">{stat.label}</span>
                      <span className="text-slate-200">{stat.val}/100</span>
                    </div>
                    <div className="w-full h-2 bg-slate-950/60 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className={`h-full ${stat.color} rounded-full transition-all duration-350`}
                        style={{ width: `${stat.val}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct Interaction care tools */}
            <div className="w-full grid grid-cols-3 gap-2 mt-4 sm:mt-6">
              <button
                onClick={() => handlePetAction("play")}
                disabled={petActionState !== "idle" || (pet.playsToday >= 3)}
                className="py-3 bg-slate-900/80 hover:bg-slate-800 disabled:opacity-50 text-slate-200 hover:text-white rounded-xl border border-slate-800 transition font-bold text-xs flex flex-col items-center gap-1"
              >
                <Gamepad2 className="w-4 h-4 text-emerald-400" />
                Play ({pet.playsToday ?? 0}/3)
              </button>
              <button
                onClick={() => handlePetAction("clean")}
                disabled={petActionState !== "idle" || (pet.bathsToday >= 3)}
                className="py-3 bg-slate-900/80 hover:bg-slate-800 disabled:opacity-50 text-slate-200 hover:text-white rounded-xl border border-slate-800 transition font-bold text-xs flex flex-col items-center gap-1"
              >
                <Droplets className="w-4 h-4 text-cyan-400" />
                Bath ({pet.bathsToday ?? 0}/3)
              </button>
              <button
                onClick={() => handlePetAction("sleep")}
                disabled={petActionState !== "idle" || (pet.sleepsToday >= 3)}
                className="py-3 bg-slate-900/80 hover:bg-slate-800 disabled:opacity-50 text-slate-200 hover:text-white rounded-xl border border-slate-800 transition font-bold text-xs flex flex-col items-center gap-1"
              >
                <Moon className="w-4 h-4 text-indigo-400" />
                Sleep ({pet.sleepsToday ?? 0}/3)
              </button>
            </div>
          </div>
        </section>

        {/* Right Column: Interaction Interfaces */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          {/* Navigation Tabs — icon only on mobile, label on sm+ */}
          <nav className="flex gap-1 p-1 sm:gap-2 sm:p-1.5 bg-slate-900/60 border border-slate-800/80 rounded-2xl backdrop-blur-md overflow-x-auto scrollbar-hide">
            {[
              { id: "camera", label: "Smile", icon: Smile },
              { id: "shop", label: "Shop", icon: ShoppingBag },
              { id: "inventory", label: "Items", icon: Award },
              { id: "history", label: "History", icon: Clock },
              { id: "calendar", label: "Calendar", icon: Calendar },
              { id: "rules", label: "Guide", icon: BookOpen },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[44px] py-2.5 sm:py-3.5 rounded-xl font-bold text-[11px] sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-slate-800 text-white shadow-inner"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-850/50"
                }`}
              >
                <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? "text-cyan-400" : ""}`} />
                <span className="hidden xs:block sm:hidden text-[9px]">{tab.label}</span>
                <span className="hidden sm:block">{tab.label}</span>
              </button>
            ))}
          </nav>

          {/* Active Tab Panel */}
          <div className="w-full bg-slate-900/60 border border-slate-800/80 rounded-3xl p-4 sm:p-6 backdrop-blur-xl shadow-xl min-h-[380px] sm:min-h-[460px]">

            {/* Smile Camera Panel */}
            {activeTab === "camera" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-white font-extrabold text-xl tracking-tight">Camera Feed</h2>
                    <p className="text-slate-400 text-xs mt-0.5">
                      Smile to get evaluated. You can earn coins {dailyStats?.earnedCountToday ?? 0}/{dailyStats?.dailyLimit ?? 5} times today.
                    </p>
                  </div>
                </div>

                <WebcamCapture onCaptureSuccess={handleSmileCaptureSuccess} />
              </div>
            )}

            {/* Shop Panel */}
            {activeTab === "shop" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-white font-extrabold text-xl tracking-tight">Smile Shop</h2>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Spend your earned Smile Coins on food, treats, clothing and beds.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {shopItems.map((item) => {
                    const { isLocked, message } = getPurchaseLockStatus(item);
                    return (
                      <div
                        key={item.id}
                        className="bg-slate-950/40 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between"
                      >
                        <div className="flex gap-4">
                          <span className="text-4xl bg-slate-900 border border-slate-800 w-14 h-14 rounded-xl flex items-center justify-center shadow">
                            {item.imageUrl}
                          </span>
                          <div>
                            <div className="flex items-center flex-wrap gap-2">
                              <h4 className="text-white font-bold text-sm">{item.name}</h4>
                              {isLocked && (
                                <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/25 text-amber-400 uppercase tracking-wider animate-pulse">
                                  Already Purchased
                                </span>
                              )}
                            </div>
                            <span className="inline-block mt-1 text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-slate-800 text-cyan-400 border border-cyan-500/10 uppercase tracking-wider">
                              {item.category}
                            </span>
                            <p className="text-slate-400 text-xs mt-2 line-clamp-2">
                              {item.description}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between">
                          <span className="text-cyan-400 font-bold text-sm flex items-center gap-1">
                            💰 {item.price} Coins
                          </span>
                          {isLocked ? (
                            <button
                              disabled
                              className="px-3 py-1.5 bg-slate-900/60 border border-slate-800 text-slate-500 font-bold text-[10px] rounded-lg cursor-not-allowed select-none flex items-center gap-1"
                            >
                              🔒 {message}
                            </button>
                          ) : (
                            <button
                              onClick={() => handlePurchase(item.id)}
                              className="px-4 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-lg transition"
                            >
                              Buy 1
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Inventory Panel */}
            {activeTab === "inventory" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-white font-extrabold text-xl tracking-tight">Your Inventory</h2>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Feed items to boost pet core stats, or equip clothing and accessories to raise affection.
                  </p>
                </div>

                {inventory.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500">
                    <ShoppingBag className="w-10 h-10 mb-2 stroke-1" />
                    <p className="text-sm font-semibold">Inventory is empty.</p>
                    <p className="text-xs mt-1 max-w-[200px]">Go to the Shop and spend some coins to buy snacks and clothes.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {inventory.map((inv) => (
                      <div
                        key={inv.id}
                        className={`bg-slate-950/40 border rounded-2xl p-4 flex flex-col justify-between ${
                          inv.isEquipped ? "border-cyan-500/50" : "border-slate-800"
                        }`}
                      >
                        <div className="flex gap-4">
                          <span className="text-4xl bg-slate-900 border border-slate-800 w-14 h-14 rounded-xl flex items-center justify-center shadow relative">
                            {inv.item.imageUrl}
                            {inv.quantity > 1 && (
                              <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 bg-cyan-500 text-slate-950 font-extrabold text-[9px] rounded-full leading-none">
                                x{inv.quantity}
                              </span>
                            )}
                          </span>
                          <div>
                            <h4 className="text-white font-bold text-sm">{inv.item.name}</h4>
                            <span className="inline-block mt-0.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 uppercase tracking-wider">
                              {inv.item.category}
                            </span>
                            <div className="text-[10px] space-y-0.5 mt-2 font-medium text-slate-400">
                              {(inv.item.category === "food" || inv.item.category === "treat") && (
                                <span className="text-cyan-400 block">-{Math.round(inv.item.price * 3)}% Hunger (Starving)</span>
                              )}
                              {(inv.item.category === "food" || inv.item.category === "treat" || inv.item.category === "toy") && (
                                <>
                                  <span className="text-indigo-400 block">+{Math.round(inv.item.price * 1.25)}% Energy</span>
                                  <span className="text-pink-400 block">+{Math.round(inv.item.price * 1.0)}% Affection</span>
                                  <span className="text-emerald-400 block">+{Math.round(inv.item.price * 0.5)}% Happiness</span>
                                </>
                              )}
                              {(inv.item.category === "clothes" || inv.item.category === "accessory") && (
                                <>
                                  <span className="text-pink-400 block">+{Math.round(inv.item.price * 0.5)}% Affection Boost</span>
                                  <span className="text-emerald-400 block">+{Math.round(inv.item.price * 0.5)}% Happiness Boost</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-800/60 flex justify-end gap-2">
                          {inv.item.category === "food" || inv.item.category === "treat" || inv.item.category === "toy" ? (
                            <button
                              onClick={() => handleUseItem(inv.id, "use")}
                              className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-lg transition"
                            >
                              {inv.item.category === "toy" ? "Play Toy" : "Feed Pet"}
                            </button>
                          ) : inv.isEquipped ? (
                            <button
                              onClick={() => handleUseItem(inv.id, "unequip")}
                              className="px-4 py-1.5 bg-rose-500/20 border border-rose-500/30 hover:bg-rose-500/30 text-rose-400 font-bold text-xs rounded-lg transition"
                            >
                              Unequip
                            </button>
                          ) : (
                            <button
                              onClick={() => handleUseItem(inv.id, "equip")}
                              className="px-4 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-lg transition"
                            >
                              Equip Item
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* History Panel */}
            {activeTab === "history" && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-white font-extrabold text-xl tracking-tight">Smile History</h2>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Browse previous smile scores and coins earned.
                  </p>
                </div>

                {smileHistory.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500">
                    <Calendar className="w-10 h-10 mb-2 stroke-1" />
                    <p className="text-sm font-semibold">No history recorded.</p>
                    <p className="text-xs mt-1">Unlock rewards by capturing your first smile score.</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                    {smileHistory.map((session) => (
                      <div
                        key={session.id}
                        className="bg-slate-950/40 border border-slate-800 rounded-2xl p-4 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-10 h-10 bg-cyan-500/10 text-cyan-400 rounded-full flex items-center justify-center text-lg font-bold">
                            {session.smileScore.toFixed(1)}
                          </span>
                          <div>
                            <h4 className="text-white text-xs font-bold">
                              Session Score: {session.smileScore}/10
                            </h4>
                            <span className="text-[10px] text-slate-500 font-medium">
                              {new Date(session.createdAt).toLocaleDateString()} at{" "}
                              {new Date(session.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        </div>

                        <span className="text-xs font-bold text-cyan-400">
                          {session.coinsEarned > 0 ? `💰 +${session.coinsEarned} Coins` : "Daily Limit Met"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Care Calendar Panel */}
            {activeTab === "calendar" && (() => {
              const year = calendarDate.getFullYear();
              const month = calendarDate.getMonth();
              
              // Get month name
              const monthName = calendarDate.toLocaleString("default", { month: "long" });

              // Calculate calendar dates
              const firstDayIndex = new Date(year, month, 1).getDay();
              const totalDays = new Date(year, month + 1, 0).getDate();
              const prevTotalDays = new Date(year, month, 0).getDate();

              const prevMonthDays = [];
              for (let i = firstDayIndex - 1; i >= 0; i--) {
                prevMonthDays.push({
                  day: prevTotalDays - i,
                  isCurrentMonth: false,
                  date: new Date(year, month - 1, prevTotalDays - i)
                });
              }

              const currentMonthDays = [];
              for (let i = 1; i <= totalDays; i++) {
                currentMonthDays.push({
                  day: i,
                  isCurrentMonth: true,
                  date: new Date(year, month, i)
                });
              }

              const nextMonthDays = [];
              const totalCells = prevMonthDays.length + currentMonthDays.length;
              const remainingCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
              for (let i = 1; i <= remainingCells; i++) {
                nextMonthDays.push({
                  day: i,
                  isCurrentMonth: false,
                  date: new Date(year, month + 1, i)
                });
              }

              const allDays = [...prevMonthDays, ...currentMonthDays, ...nextMonthDays];

              const handlePrevMonth = () => {
                setCalendarDate(new Date(year, month - 1, 1));
              };

              const handleNextMonth = () => {
                setCalendarDate(new Date(year, month + 1, 1));
              };

              const selectedActivities = selectedCalendarDate 
                ? getActivitiesForDate(selectedCalendarDate)
                : [];

              return (
                <div className="space-y-6">
                  {/* Calendar Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-white font-extrabold text-xl tracking-tight">Care Calendar</h2>
                      <p className="text-slate-400 text-xs mt-0.5">
                        Track daily care activities and smile sessions.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 bg-slate-950/60 border border-slate-800 rounded-xl p-1">
                      <button
                        onClick={handlePrevMonth}
                        className="p-1 px-2.5 hover:bg-slate-855 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition font-extrabold text-sm"
                      >
                        &larr;
                      </button>
                      <span className="text-xs font-bold text-white px-2 uppercase tracking-wide">
                        {monthName} {year}
                      </span>
                      <button
                        onClick={handleNextMonth}
                        className="p-1 px-2.5 hover:bg-slate-855 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition font-extrabold text-sm"
                      >
                        &rarr;
                      </button>
                    </div>
                  </div>

                  {/* Calendar Grid */}
                  <div className="bg-slate-950/30 border border-slate-900 rounded-2xl p-4">
                    {/* Days of Week Header */}
                    <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">
                      <span>Sun</span>
                      <span>Mon</span>
                      <span>Tue</span>
                      <span>Wed</span>
                      <span>Thu</span>
                      <span>Fri</span>
                      <span>Sat</span>
                    </div>

                    {/* Days Grid */}
                    <div className="grid grid-cols-7 gap-2">
                      {allDays.map((cell, idx) => {
                        const dayActivities = getActivitiesForDate(cell.date);
                        const hasActivity = dayActivities.length > 0;
                        const isSelected = selectedCalendarDate && 
                          selectedCalendarDate.getFullYear() === cell.date.getFullYear() &&
                          selectedCalendarDate.getMonth() === cell.date.getMonth() &&
                          selectedCalendarDate.getDate() === cell.date.getDate();

                        // Helper dates for color classification
                        const cellTime = new Date(cell.date.getFullYear(), cell.date.getMonth(), cell.date.getDate()).getTime();
                        const todayTime = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()).getTime();
                        const joinTime = user ? new Date(new Date(user.createdAt).getFullYear(), new Date(user.createdAt).getMonth(), new Date(user.createdAt).getDate()).getTime() : 0;

                        const isFuture = cellTime > todayTime;
                        const isBeforeJoin = cellTime < joinTime;
                        const isToday = cellTime === todayTime;

                        let cellClass = "";
                        let dotClass = "";

                        if (isFuture || isBeforeJoin) {
                          // Untouched
                          cellClass = cell.isCurrentMonth
                            ? isSelected
                              ? "bg-slate-800 text-white border-slate-700 shadow-inner"
                              : "bg-slate-900/40 text-slate-400 border-slate-800/80 hover:bg-slate-850"
                            : "bg-slate-950/20 text-slate-650 text-slate-600 border-slate-900/40";
                        } else if (hasActivity) {
                          // Green (any activity done)
                          cellClass = isSelected
                            ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                            : "bg-emerald-950/30 text-emerald-400 border-emerald-500/30 hover:bg-emerald-950/50";
                          dotClass = isSelected ? "bg-slate-950" : "bg-emerald-400 animate-pulse";
                        } else if (!isToday) {
                          // Yellow (missed past day after join date)
                          cellClass = isSelected
                            ? "bg-amber-500 text-slate-950 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.4)]"
                            : "bg-amber-950/20 text-amber-400 border-amber-500/20 hover:bg-amber-950/40";
                        } else {
                          // Today (ongoing, no activity yet)
                          cellClass = isSelected
                            ? "bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                            : "bg-slate-850 text-cyan-400 border-cyan-500/30 hover:bg-slate-800";
                        }

                        return (
                          <button
                            key={idx}
                            onClick={() => setSelectedCalendarDate(cell.date)}
                            className={`h-12 relative flex flex-col items-center justify-center rounded-xl border text-xs font-bold transition-all ${cellClass}`}
                          >
                            <span>{cell.day}</span>
                            {hasActivity && (
                              <span className={`w-1.5 h-1.5 rounded-full absolute bottom-1.5 ${dotClass}`} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Day Activities List */}
                  <div className="mt-4 pt-4 border-t border-slate-800/80">
                    <h3 className="text-white font-extrabold text-sm mb-3">
                      Activities for {selectedCalendarDate?.toLocaleDateString([], {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric"
                      })}
                    </h3>

                    {selectedActivities.length === 0 ? (
                      <div className="bg-slate-950/20 border border-slate-900/60 rounded-2xl py-8 text-center text-slate-500 text-xs">
                        <Activity className="w-8 h-8 mx-auto mb-1.5 stroke-1" />
                        No activities logged for this day.
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                        {selectedActivities.map((act) => {
                          let IconComponent = Activity;
                          let iconColor = "text-cyan-400 bg-cyan-500/10";

                          if (act.activity === "play") {
                            IconComponent = Gamepad2;
                            iconColor = "text-emerald-400 bg-emerald-500/10";
                          } else if (act.activity === "sleep") {
                            IconComponent = Moon;
                            iconColor = "text-indigo-400 bg-indigo-500/10";
                          } else if (act.activity === "clean") {
                            IconComponent = Droplets;
                            iconColor = "text-cyan-400 bg-cyan-500/10";
                          } else if (act.activity === "use") {
                            IconComponent = Award;
                            iconColor = "text-yellow-400 bg-yellow-500/10";
                          } else if (act.activity === "equip" || act.activity === "unequip") {
                            IconComponent = Award;
                            iconColor = "text-pink-400 bg-pink-500/10";
                          } else if (act.activity === "purchase") {
                            IconComponent = ShoppingBag;
                            iconColor = "text-purple-400 bg-purple-500/10";
                          } else if (act.activity === "smile") {
                            IconComponent = Smile;
                            iconColor = "text-amber-400 bg-amber-500/10";
                          } else if (act.activity === "adopt") {
                            IconComponent = Heart;
                            iconColor = "text-rose-400 bg-rose-500/10";
                          }

                          return (
                            <div
                              key={act.id}
                              className="bg-slate-950/40 border border-slate-800 rounded-xl p-3 flex items-center gap-3 text-xs"
                            >
                              <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconColor}`}>
                                <IconComponent className="w-4 h-4" />
                              </span>
                              <div className="flex-1">
                                <p className="text-slate-200 font-medium leading-relaxed">{act.details}</p>
                                <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block mt-0.5">
                                  {new Date(act.createdAt).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit"
                                  })}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Pet Guide Panel */}
            {activeTab === "rules" && (
              <div className="space-y-6 animate-fade-in text-slate-300">
                <div>
                  <h2 className="text-white font-extrabold text-xl tracking-tight flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-yellow-400 fill-current animate-bounce" />
                    How to Care for your Pet!
                  </h2>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Read the rules and learn how to keep your companion super happy!
                  </p>
                </div>

                <div className="space-y-4 text-xs leading-relaxed max-h-[420px] overflow-y-auto pr-1">
                  
                  {/* Camera Section */}
                  <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-4 space-y-2">
                    <h3 className="text-white font-bold text-sm flex items-center gap-2">
                      📸 Earning Coins (Smile Lens)
                    </h3>
                    <p>
                      Give your best smile to the camera to earn shiny <strong className="text-cyan-400 font-extrabold">Smile Coins</strong>! 
                      You can earn coins up to <strong className="text-white">5 times a day</strong>. The bigger and happier your smile, the more coins you get:
                    </p>
                    <ul className="list-disc list-inside pl-2 space-y-1 text-slate-400">
                      <li>Slight grin: <span className="text-cyan-400 font-bold">💰 2 to 5 Coins</span></li>
                      <li>Medium smile: <span className="text-cyan-400 font-bold">💰 10 to 15 Coins</span></li>
                      <li>Huge, happy smile!: <span className="text-cyan-400 font-bold">💰 20 Coins</span></li>
                    </ul>
                  </div>

                  {/* Daily Care Actions */}
                  <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-4 space-y-2">
                    <h3 className="text-white font-bold text-sm flex items-center gap-2">
                      ⚡ Daily Care Actions
                    </h3>
                    <p>
                      You can interact with your pet directly using the care buttons under their picture:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2">
                      <div className="bg-slate-900/60 border border-slate-850 p-3 rounded-xl space-y-1">
                        <span className="font-bold text-emerald-400 flex items-center gap-1">🎮 Play</span>
                        <p className="text-[10px] text-slate-300">
                          Boosts Affection & Happiness by <strong className="text-emerald-450 font-bold text-emerald-400">+5%</strong>! Uses <strong className="text-rose-400 font-bold">15 Energy</strong> and makes them hungry (<strong className="text-cyan-400 font-bold">+10% Hunger</strong>).
                        </p>
                      </div>
                      <div className="bg-slate-900/60 border border-slate-850 p-3 rounded-xl space-y-1">
                        <span className="font-bold text-cyan-400 flex items-center gap-1">🛁 Bath</span>
                        <p className="text-[10px] text-slate-300">
                          Bubble bath time! Boosts Cleanliness, Energy, Affection, and Happiness by <strong className="text-cyan-400 font-bold">+25%</strong>! Hunger is unaffected.
                        </p>
                      </div>
                      <div className="bg-slate-900/60 border border-slate-850 p-3 rounded-xl space-y-1">
                        <span className="font-bold text-indigo-400 flex items-center gap-1">💤 Sleep</span>
                        <p className="text-[10px] text-slate-300">
                          Restores <strong className="text-indigo-400 font-bold">+25% Energy</strong> so they can stay active! (Also wakes them up slightly hungrier).
                        </p>
                      </div>
                    </div>

                  </div>

                  {/* Shopping & Stats Boosts */}
                  <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-4 space-y-2">
                    <h3 className="text-white font-bold text-sm flex items-center gap-2">
                      🎁 Shop Snacks, Toys & Clothes
                    </h3>
                    <p>
                      Use your Smile Coins to buy items in the Shop. More expensive items give much larger boosts:
                    </p>
                    <ul className="space-y-2 pl-1">
                      <li>
                        <strong className="text-cyan-400">🍎 Food & Treats:</strong> Full bellies! 
                        Reduces Hunger (Starving) level by <span className="font-extrabold text-cyan-400">price x 3</span>. Also boosts Energy, Affection, and Happiness.
                      </li>
                      <li>
                        <strong className="text-pink-400">🧸 Playful Toys:</strong> Use toys (like the Yarn Ball) from your inventory. 
                        They boost Energy, Affection, and Happiness without making your pet full!
                      </li>
                      <li>
                        <strong className="text-purple-400">👑 Outfits & Accessories:</strong> Equip sunglasses or a crown to boost Affection and Happiness by <span className="font-extrabold text-purple-400">price x 0.5</span> points!
                        <p className="text-[10px] text-rose-400 font-bold mt-1">⚠️ Shopkeeper Warning: Wearables only last for 1 week before they vanish from inventory!</p>
                      </li>
                    </ul>
                    <p className="text-slate-400 mt-2">
                      🛒 Purchase limits: Snack and toy items can be bought <strong className="text-slate-200">once a day</strong>. Outfits and accessories can be bought <strong className="text-slate-200">once a week</strong>.
                    </p>
                  </div>

                  {/* Time Decay */}
                  <div className="bg-slate-950/40 border border-slate-800 rounded-2xl p-4 space-y-2">
                    <h3 className="text-white font-bold text-sm flex items-center gap-2">
                      ⏳ Time Ticks Away
                    </h3>
                    <p>
                      Pets need love! Every real-world hour you are away:
                    </p>
                    <ul className="list-disc list-inside pl-2 space-y-1 text-slate-400">
                      <li>Happiness, Affection, Energy, and Cleanliness decrease by <strong className="text-rose-400">-1.5% per hour</strong>.</li>
                      <li>Hunger increases (they get hungrier!) by <strong className="text-rose-400">+1.5% per hour</strong>.</li>
                    </ul>
                    <p>
                      Be sure to log back in often to feed, clean, and play with your companion!
                    </p>
                  </div>

                </div>
              </div>
            )}

          </div>
        </section>

      </main>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-3xl w-full sm:max-w-md max-h-[90dvh] overflow-y-auto p-5 sm:p-6 shadow-2xl relative space-y-5">
            
            {/* Header */}
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-white font-extrabold text-lg flex items-center gap-1.5">
                  <Settings className="w-5 h-5 text-cyan-400" />
                  Account Settings
                </h3>
                <p className="text-[10px] text-slate-400">
                  Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : "Recently"}
                </p>
              </div>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="text-slate-400 hover:text-white transition text-xs font-bold bg-slate-800/50 hover:bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-700/50"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleUpdateSettings} className="space-y-4">
              {/* Profile Picture Option */}
              <div className="space-y-2">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Profile Picture
                </label>
                <div className="flex items-center gap-4">
                  {/* Current Profile Picture Preview */}
                  <div className="w-16 h-16 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-3xl overflow-hidden shadow-inner relative">
                    {settingsProfilePic ? (
                      settingsProfilePic.startsWith("data:image") ? (
                        <img src={settingsProfilePic} className="w-full h-full object-cover" />
                      ) : (
                        <span>{settingsProfilePic}</span>
                      )
                    ) : (
                      <span className="text-slate-500">👤</span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    {/* Custom File Upload */}
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleProfilePicUpload}
                        className="hidden"
                        id="profile-pic-upload"
                      />
                      <label
                        htmlFor="profile-pic-upload"
                        className="inline-block px-3 py-1.5 bg-slate-850 border border-slate-800 hover:border-slate-700 text-xs font-bold text-slate-200 rounded-lg cursor-pointer transition"
                      >
                        Upload Picture
                      </label>
                    </div>

                    {/* Presets List */}
                    <div className="flex flex-wrap gap-1.5">
                      {["🐱", "🐶", "🐼", "🐲", "🦊", "🦁", "🐰", "🐨", "🦄"].map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setSettingsProfilePic(emoji)}
                          className={`w-7 h-7 flex items-center justify-center rounded-lg text-sm transition border ${
                            settingsProfilePic === emoji
                              ? "bg-cyan-500/20 border-cyan-500 text-white"
                              : "bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Username field */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={settingsName}
                  onChange={(e) => setSettingsName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 text-white text-xs px-3.5 py-2.5 rounded-xl outline-none focus:border-cyan-500/50 transition"
                  placeholder="Enter username"
                />
              </div>

              {/* Email (Read-Only) */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Email Address (Read-only)
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ""}
                  className="w-full bg-slate-950/50 border border-slate-850/50 text-slate-500 text-xs px-3.5 py-2.5 rounded-xl cursor-not-allowed outline-none"
                />
              </div>

              {/* Change Password fields */}
              <div className="space-y-2 border-t border-slate-850/50 pt-3">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Change Password (Leave blank to keep current)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="password"
                    value={settingsPassword}
                    onChange={(e) => setSettingsPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 text-white text-xs px-3.5 py-2.5 rounded-xl outline-none focus:border-cyan-500/50 transition"
                    placeholder="New Password"
                  />
                  <input
                    type="password"
                    value={settingsConfirmPassword}
                    onChange={(e) => setSettingsConfirmPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 text-white text-xs px-3.5 py-2.5 rounded-xl outline-none focus:border-cyan-500/50 transition"
                    placeholder="Confirm Password"
                  />
                </div>
              </div>

              {/* Error and Success Notices */}
              {settingsError && (
                <p className="text-xs text-rose-500 font-bold bg-rose-500/10 border border-rose-500/20 px-3 py-2 rounded-xl text-center">
                  ⚠️ {settingsError}
                </p>
              )}
              {settingsSuccess && (
                <p className="text-xs text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-xl text-center">
                  ✨ {settingsSuccess}
                </p>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isUpdatingSettings}
                  className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-lg transition"
                >
                  {isUpdatingSettings ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="py-3 px-4 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-bold text-xs rounded-xl transition"
                >
                  Log Out
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Simple missing icon component
function AlertCircleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}
