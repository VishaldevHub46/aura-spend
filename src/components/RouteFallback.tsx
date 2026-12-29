/**
 * Silent dark atmospheric fallback matching the preloader ground while lazy route chunks hydrate,
 * avoiding any intermediate text flash before the circular loading animation starts.
 */
export function RouteFallback() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-70 bg-[#090807]"
    />
  );
}
