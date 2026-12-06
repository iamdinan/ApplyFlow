"use client";

import Link from "next/link";
import { Button, type ButtonProps } from "@mantine/core";

/** Mantine Button rendered as a Next.js Link; usable from Server Components. */
export function LinkButton({ href, ...props }: ButtonProps & { href: string }) {
  return <Button component={Link} href={href} {...props} />;
}
