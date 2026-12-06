"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/primitives";

export function ProfilePrivacyActions() {
  const router = useRouter();
  const { pushToast } = useApp();
  const [loading, setLoading] = useState(false);

  const handleClearDemoPersonal = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/user/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear_my_demo_data" }),
      });
      if (res.ok) {
        pushToast({
          title: "Demo shaxsiy ma’lumotlaringiz tozalandi",
          description: "Sevimlilar, bildirishnomalar va faol demo bronlar bekor qilindi.",
          variant: "success",
        });
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={loading}
      onClick={handleClearDemoPersonal}
    >
      <Trash2 className="h-4 w-4 text-error" />
      <span>{loading ? "Tozalanmoqda..." : "Demo shaxsiy ma’lumotlarimni tozalash"}</span>
    </Button>
  );
}
