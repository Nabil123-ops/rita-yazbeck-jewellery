import { useEffect, useState } from "react";
import { images } from "@/lib/catalog";
export function Loader() {
  const [show, setShow] = useState(false);
  useEffect(() => { if (!sessionStorage.getItem("ry-loaded")) { sessionStorage.setItem("ry-loaded", "1"); setShow(true); setTimeout(() => setShow(false), 1900); } }, []);
  if (!show) return null;
  return <div className="fixed inset-0 z-50 grid place-items-center bg-background animate-loader"><img src={images.logo} alt="" className="w-64 animate-rise" /></div>;
}
