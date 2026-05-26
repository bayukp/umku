"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAppSettings, saveAppSettings } from "@/lib/supabase";
import type { AppSettings } from "@/lib/localStorage";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent } from "@/components/ui/Card";
import { ArrowLeft, Save, Building2, Phone, Mail, MapPin, Image } from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState<AppSettings>({
    companyName: "Nama Bisnis Anda",
    companyAddress: "",
    companyPhone: "",
    companyEmail: "",
    logoUrl: "",
  });

  useEffect(() => {
    const loaded = getAppSettings();
    setSettings(loaded);
  }, []);

  const handleSave = () => {
    setSaving(true);
    try {
      saveAppSettings(settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      console.error("Gagal menyimpan pengaturan:", err);
      alert("Gagal menyimpan pengaturan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/dashboard")}
              className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
            <h1 className="font-bold text-slate-900">Pengaturan</h1>
          </div>
          <Button size="sm" onClick={handleSave} isLoading={saving}>
            <Save className="w-4 h-4 mr-1.5" />
            Simpan
          </Button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {saved && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full" />
            <p className="text-sm text-green-700 font-medium">Pengaturan berhasil disimpan</p>
          </div>
        )}

        <Card>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="w-4 h-4 text-slate-500" />
              <span className="text-sm font-semibold text-slate-900">Informasi Bisnis</span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Informasi ini akan muncul di header invoice PDF Anda.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">
                  Nama Bisnis *
                </label>
                <input
                  type="text"
                  value={settings.companyName}
                  onChange={(e) =>
                    setSettings({ ...settings, companyName: e.target.value })
                  }
                  placeholder="Nama Bisnis Anda"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">
                  Alamat
                </label>
                <textarea
                  value={settings.companyAddress}
                  onChange={(e) =>
                    setSettings({ ...settings, companyAddress: e.target.value })
                  }
                  placeholder="Jl. Contoh No. 123, Jakarta"
                  rows={3}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">
                    Telepon
                  </label>
                  <input
                    type="tel"
                    value={settings.companyPhone}
                    onChange={(e) =>
                      setSettings({ ...settings, companyPhone: e.target.value })
                    }
                    placeholder="0812-3456-7890"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    value={settings.companyEmail}
                    onChange={(e) =>
                      setSettings({ ...settings, companyEmail: e.target.value })
                    }
                    placeholder="bisnis@contoh.com"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preview Card */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <Image className="w-4 h-4 text-slate-500" />
              <span className="text-sm font-semibold text-slate-900">Pratinjau Header Invoice</span>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <div className="text-center">
                <p className="text-lg font-bold text-slate-900">{settings.companyName || "Nama Bisnis Anda"}</p>
                {settings.companyAddress && (
                  <p className="text-xs text-slate-500 mt-1">{settings.companyAddress}</p>
                )}
                <div className="flex items-center justify-center gap-3 mt-2">
                  {settings.companyPhone && (
                    <span className="text-xs text-slate-500">📞 {settings.companyPhone}</span>
                  )}
                  {settings.companyEmail && (
                    <span className="text-xs text-slate-500">✉️ {settings.companyEmail}</span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => router.push("/dashboard")}
          >
            Kembali ke Dashboard
          </Button>
        </div>
      </main>
    </div>
  );
}
