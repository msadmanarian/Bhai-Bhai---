import { useLanguage } from "@/i18n/language-provider";

export function Brand() {
  const { dictionary } = useLanguage();

  return (
    <span className="flex items-center gap-2.5" aria-label={`${dictionary.common.appName}, ${dictionary.common.appNameBangla}`}>
      <span className="grid size-9 place-items-center rounded-radius-md bg-ink text-sm font-black text-white" aria-hidden="true">
        BB
      </span>
      <span className="leading-none">
        <span className="block text-sm font-black tracking-[0.08em] text-ink">{dictionary.common.appName}</span>
        <span className="mt-0.5 block text-sm font-bold text-emerald">{dictionary.common.appNameBangla}</span>
      </span>
    </span>
  );
}
