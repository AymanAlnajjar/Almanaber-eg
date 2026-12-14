import { useEffect, useState } from "react";

// Starts at the final value so server-rendered HTML (what search engines and
// AI crawlers read) shows the real number, not 0. The count-up animation only
// runs on the client once the element scrolls into view.
export function useCounter(target: number, duration = 2000, start: boolean = true) {
  const [count, setCount] = useState(target);

  useEffect(() => {
    if (!start) {
      setCount(target);
      return;
    }
    let current = 0;
    const increment = target / (duration / 16);
    let frame: number;

    function animate() {
      current += increment;
      if (current < target) {
        setCount(Math.floor(current));
        frame = requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    }

    animate();
    return () => cancelAnimationFrame(frame);
  }, [target, duration, start]);

  return count;
}
