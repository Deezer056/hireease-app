import { resolvePath, useLocation } from "react-router";

/** Address of a screen next to this one, so the same page works in the app and in the design preview. */
export function useSiblingPath() {
  const { pathname } = useLocation();
  return (name: string) => resolvePath(`../${name}`, pathname).pathname;
}
