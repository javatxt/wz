import { useEffect, useState } from "react";

export default function PlayerAvatar({ name, size = 44 }: { name: string; size?: number }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    setStage(0);
  }, [name]);

  const encoded = encodeURIComponent(name);
  const sources = [
    "https://mc-heads.net/avatar/" + encoded + "/" + size * 2,
    "https://minotar.net/helm/" + encoded + "/" + size * 2 + ".png",
  ];

  if (stage >= sources.length) {
    return (
      <span
        className="avatar-fallback"
        style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
        aria-hidden="true"
      >
        {name.slice(0, 1).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      className="player-avatar"
      src={sources[stage]}
      alt={name + " 的头像"}
      width={size}
      height={size}
      loading="lazy"
      onError={() => setStage(s => s + 1)}
    />
  );
}
