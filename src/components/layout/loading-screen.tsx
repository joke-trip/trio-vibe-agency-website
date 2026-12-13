export function LoadingScreen({ logoUrl }: { logoUrl: string }) {
  if (!logoUrl) return null;
  return <div className="loading-screen" aria-hidden="true"><span className="loading-halo" /><span className="loading-inner"><img src={logoUrl} alt="" /><span className="loading-flare" /></span></div>;
}
