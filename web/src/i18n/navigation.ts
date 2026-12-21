import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Link, redirect, usePathname y useRouter que añaden el idioma solos.
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
