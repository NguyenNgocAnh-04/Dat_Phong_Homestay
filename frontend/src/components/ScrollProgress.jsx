import { useEffect, useState } from "react";
import { ArrowUpIcon } from "./Icons";

export default function ScrollProgress() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, top / docHeight)) : 0);
      setShowTop(top > 420);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="sn-scroll-bar" aria-hidden="true">
        <div
          className="sn-scroll-bar__fill"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
      {showTop && (
        <button
          type="button"
          className="sn-back-top"
          aria-label="Lên đầu trang"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <ArrowUpIcon size={18} />
        </button>
      )}
    </>
  );
}
