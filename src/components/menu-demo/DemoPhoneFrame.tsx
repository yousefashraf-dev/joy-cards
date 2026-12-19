import DemoMenuScreen from "./DemoMenuScreen";
import type { DemoMenu } from "@/lib/demo-menus";

export default function DemoPhoneFrame({
  menu,
  className = "",
}: {
  menu: DemoMenu;
  className?: string;
}) {
  return (
    <div
      className={`relative mx-auto w-full max-w-[370px] rounded-[46px] border-[9px] border-[#1A1A1C] bg-[#1A1A1C] p-[2px] shadow-[0_30px_80px_rgba(0,0,0,0.24)] ${className}`}
    >
      <div className="relative aspect-[370/720] w-full overflow-hidden rounded-[37px] bg-white">
        <DemoMenuScreen key={menu.id} menu={menu} />
        <div className="pointer-events-none absolute left-1/2 top-[9px] z-20 h-[23px] w-[86px] -translate-x-1/2 rounded-full bg-[#1A1A1C]" />
      </div>
    </div>
  );
}
