import { API } from "@/lib/axios-client";
import { toast } from "sonner";
import { create } from "zustand";
// import { persist } from "zustand/middleware";
import { useSocket } from "./use-socket";
import { initializeE2EE } from "@/lib/e2ee";

// Without Persist
const setupE2EE = async (user) => {
  if (!user?._id) return;
  try {
    const publicKey = await initializeE2EE(user._id, user.e2eePublicKey);
    await API.post("/user/e2ee/public-key", { publicKey });
  } catch (error) {
    console.error("E2EE initialization failed:", error);
    toast.error("Secure messaging could not be initialized on this device.");
  }
};

export const useAuth = create((set) => ({
  user: null,
  isSigningUp: false,
  isLoggingIn: false,
  isAuthStatusLoading: false,

  register: async (data) => {
    set({ isSigningUp: true });

    try {
      const response = await API.post("/auth/register", data);

      set({ user: response.data.user });
      await setupE2EE(response.data.user);
      useSocket.getState().connectSocket();

      toast.success("Register successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Register failed");
    } finally {
      set({ isSigningUp: false });
    }
  },

  login: async (data) => {
    set({ isLoggingIn: true });

    try {
      const response = await API.post("/auth/login", data);

      set({ user: response.data.user });
      await setupE2EE(response.data.user);
      useSocket.getState().connectSocket();

      toast.success("Login successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      set({ isLoggingIn: false });
    }
  },

  logout: async () => {
    try {
      await API.post("/auth/logout");

      set({ user: null });
      useSocket.getState().disconnectSocket();

      toast.success("Logout successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Logout failed");
    }
  },

  isAuthStatus: async () => {
    set({ isAuthStatusLoading: true });

    try {
      const response = await API.get("/auth/status");

      set({ user: response.data.user });
      await setupE2EE(response.data.user);
      useSocket.getState().connectSocket();
    } catch (err) {
      toast.error(err.response?.data?.message || "Authentication failed");
      console.error(err);
      // set({ user: null });
    } finally {
      set({ isAuthStatusLoading: false });
    }
  },
}));

// With Persist
// export const useAuth = create(
//   persist(
//     (set) => ({
//       ...
//     }),
//     {
//       name: "whop:root",
//     }
//   )
// );