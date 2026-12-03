import { Lock, UserRound } from "lucide-react";
import { LOGIN_URL } from "@/data/site";
import { cn } from "@/lib/utils";

/**
 * "Customer login", for the header and the phone menu. It is locked until NEXT_PUBLIC_LOGIN_URL holds the customer
 * portal's address: dimmed, with a padlock, and it cannot be clicked or tabbed to (see `.btn:disabled`).
 * Once the address is set, it becomes a normal link to the portal.
 */
export function CustomerLogin({ className }: { className?: string }) {
  const classes = cn("btn btn-secondary", className);

  if (/^https?:\/\//.test(LOGIN_URL)) {
    return (
      <a href={LOGIN_URL} className={classes}>
        <UserRound className="size-4" aria-hidden="true" />
        Customer login
      </a>
    );
  }

  return (
    <button type="button" disabled className={classes}>
      <Lock className="size-4" aria-hidden="true" />
      Customer login
    </button>
  );
}
