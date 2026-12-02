"use client";

import { Button } from "@kiichan/design-system";
import { useRouter } from "next/navigation";
import { useTranslations } from "@/features/shell/hooks/use-translations";
import type { Locale } from "@/i18n/types";
interface LoginGateProps {
  locale: Locale;
  onNavigateAway?: () => void;
}

export const LoginGate = ({ locale, onNavigateAway }: LoginGateProps) => {
  const t = useTranslations(locale);
  const router = useRouter();

  const onClick = () => {
    onNavigateAway?.();
    router.push(`/${locale}/login`);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 items-center justify-center px-4 py-8">
      <p className="text-center text-sm text-gray-500">
        {t.shell.assistantLoginRequired}
      </p>
      <Button onClick={onClick}>{t.shell.assistantLoginCta}</Button>
    </div>
  );
};
