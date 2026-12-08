import type { ReactNode } from "react";
import { OrbitCover } from "@/components/orbit/OrbitCover";
import "./orbit.css";
import "./journal.css";

export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <div className="orbit-demo">
      <OrbitCover />
      {children}
    </div>
  );
}
