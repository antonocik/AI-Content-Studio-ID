"use client";

import { apiFetch } from "@/lib/api";

import { API_BASE_URL } from "@/lib/api";

import { useRouter } from "next/navigation";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

import type { StudioConfig, ConfigValue } from "@/lib/config";

interface ConfigContextType {
  config: StudioConfig;
  updateConfig: (key: string, value: ConfigValue) => void;
  saveConfig: () => Promise<void>;
  status: string;
}

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<StudioConfig>({});
  const [status, setStatus] = useState("loading"); // loading, idle, saving, saved, error

  const router = useRouter();
  useEffect(() => {
    const signIn = () => router.replace("/login");
    window.addEventListener("studio:unauthorized", signIn);
    return () => window.removeEventListener("studio:unauthorized", signIn);
  }, [router]);

  // Muat konfigurasi saat komponen dipasang
  useEffect(() => {
    if (window.location.pathname === "/login") return;
    apiFetch(`${API_BASE_URL}/api/config`)
      .then(res => res.json())
      .then(data => {
        setConfig(data);
        setStatus("idle");
      })
      .catch(err => {
        console.error("Gagal memuat konfigurasi global:", err);
        setStatus("error");
      });
  }, []);

  const updateConfig = (key: string, value: ConfigValue) => {
    setConfig((prev: StudioConfig) => ({ ...prev, [key]: value }));
  };

  const saveConfig = async () => {
    setStatus("saving");
    try {
      const res = await apiFetch(`${API_BASE_URL}/api/config`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config)
      });
      if (!res.ok) throw new Error("Gagal menyimpan konfigurasi");
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 2000);
    } catch (error) {
      console.error("Gagal menyimpan konfigurasi global:", error);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  return (
    <ConfigContext.Provider value={{ config, updateConfig, saveConfig, status }}>
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const context = useContext(ConfigContext);
  if (context === undefined) {
    throw new Error("useConfig harus digunakan di dalam ConfigProvider");
  }
  return context;
}
