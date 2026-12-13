export function LoadingScreen({ logoUrl }: { logoUrl: string }) {
  if (!logoUrl) return null;
  return <div className="loading-screen" aria-hidden="true"><img src={logoUrl} alt="" /></div>;
}
