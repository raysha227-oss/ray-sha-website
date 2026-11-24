"use client";
import { useEffect, useState } from "react";

export function ProcessSteps({ labels }: { labels: string[] }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const steps = Array.from(
      document.querySelectorAll(".project-plates > [id]"),
    );
    let frame = 0;
    function update() {
      frame = 0;
      let current = 0;
      steps.forEach((step, index) => {
        if (step.getBoundingClientRect().top <= innerHeight * 0.5)
          current = index;
      });
      setActive(current);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return (
    <nav className="process-steps" aria-label="Project photographs">
      {labels.map((label, i) => (
        <a
          key={i}
          href={"#step-" + (i + 1)}
          aria-current={i === active ? "step" : undefined}
          aria-label={`Step ${i + 1}. ${label}`}
        >
          {String(i + 1).padStart(2, "0")}
        </a>
      ))}
    </nav>
  );
}
