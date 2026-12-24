"use client";

import { Icon as IconifyIcon, type IconProps } from "@iconify/react/offline";

export function Icon(props: IconProps) {
  return <IconifyIcon aria-hidden="true" {...props} />;
}
