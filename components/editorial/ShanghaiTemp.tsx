"use client";
import { useEffect, useState } from "react";

const ENDPOINT =
  "https://api.open-meteo.com/v1/forecast?latitude=31.2304&longitude=121.4737&current=temperature_2m&timezone=Asia%2FShanghai";

export function ShanghaiTemp() {
  const [temp, setTemp] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(ENDPOINT, { signal: controller.signal })
      .then((res) =>
        res.ok
          ? (res.json() as Promise<{ current?: { temperature_2m?: number } }>)
          : null,
      )
      .then((data) => {
        const value = data?.current?.temperature_2m;
        if (typeof value === "number" && Number.isFinite(value)) {
          setTemp(Math.round(value));
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  if (temp === null) return null;
  return (
    <span className="shanghai-temp" title="Live Shanghai temperature">
      {" "}· {temp}°C
    </span>
  );
}
