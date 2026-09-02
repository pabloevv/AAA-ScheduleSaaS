import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "../../lib/utilidades";

export const Tabs = TabsPrimitive.Root;

export const TabsList = ({ className, ...props }: TabsPrimitive.TabsListProps) => (
  <TabsPrimitive.List className={cn("inline-flex min-h-11 items-center rounded-xl bg-slate-100 p-1", className)} {...props} />
);

export const TabsTrigger = ({ className, ...props }: TabsPrimitive.TabsTriggerProps) => (
  <TabsPrimitive.Trigger
    className={cn("inline-flex h-9 items-center justify-center whitespace-nowrap rounded-lg px-3 text-xs font-bold text-slate-500 transition data-[state=active]:bg-white data-[state=active]:text-slate-950 data-[state=active]:shadow-sm", className)}
    {...props}
  />
);

export const TabsContent = ({ className, ...props }: TabsPrimitive.TabsContentProps) => (
  <TabsPrimitive.Content className={cn("mt-5 outline-none", className)} {...props} />
);
