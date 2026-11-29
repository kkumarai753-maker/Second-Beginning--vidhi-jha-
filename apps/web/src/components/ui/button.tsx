import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-bold transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-5 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-sm hover:bg-plum-700",
        accent: "bg-accent text-accent-foreground shadow-sm hover:bg-forest-600",
        whatsapp: "bg-whatsapp text-white shadow-sm hover:brightness-95",
        outline: "border-2 border-primary text-primary bg-white hover:bg-lavender-50",
        secondary: "bg-secondary text-secondary-foreground hover:bg-lavender-200",
        ghost: "hover:bg-secondary text-foreground",
        light: "bg-white text-primary hover:bg-lavender-50",
        destructive: "bg-destructive text-white hover:brightness-95",
        link: "text-primary underline-offset-4 hover:underline rounded-none",
      },
      size: {
        default: "h-12 px-6 text-base",
        sm: "h-10 px-4 text-sm",
        lg: "h-14 px-8 text-lg",
        icon: "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
