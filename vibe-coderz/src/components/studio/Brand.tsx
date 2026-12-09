import Image from "next/image";

/** Used inside a home link; the visible name provides the accessible label. */
export function Brand({ preload = false }: { preload?: boolean } = {}) {
  return (
    <>
      <Image className="brand-symbol" src="/logo.svg" alt="" width={35} height={35} preload={preload} />
      <span className="brand-name">vibecoderzz</span>
    </>
  );
}
