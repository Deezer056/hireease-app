import type { ComponentProps } from "react";
import { useSeen } from "./useSeen";

/** Children with the `rise` class arrive when this is reached. */
export function Reveal(props: ComponentProps<"div">) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return <div {...props} ref={ref} data-seen={seen} />;
}
