"use client";
import React, { createContext, useContext, useState } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const SidebarContext = createContext<{ isCollapsed: boolean, setCollapsed: (collapsed: boolean) => void }>({ isCollapsed: false, setCollapsed: () => {} });

export const useSidebar = () => useContext(SidebarContext);

export const SidebarProvider = ({ children }: { children: React.ReactNode }) => {
  const [isCollapsed, setCollapsed] = useState(false);
  return (
    <SidebarContext.Provider value={{ isCollapsed, setCollapsed }}>
      {children}
    </SidebarContext.Provider>
  );
};

export const Sidebar = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  const { isCollapsed } = useSidebar();
  return (
    <aside
      className={cn(
        "hidden md:flex flex-col border-r bg-card transition-all duration-300 ease-in-out",
        isCollapsed ? "w-16" : "w-64",
        className
      )}
    >
      {children}
    </aside>
  );
};

export const SidebarHeader = ({ children, className }: { children: React.ReactNode, className?: string }) => {
    const { isCollapsed } = useSidebar();
    
    const getIcon = (child: React.ReactElement): React.ReactNode => {
        if (!child.props || !child.props.children) {
            return null;
        }
        
        const childrenArray = React.Children.toArray(child.props.children);
        const icon = childrenArray.find((c: any) => c.type && typeof c.type === 'function' && c.type.displayName?.includes('Icon'));

        if (icon) {
            return icon;
        }

        // Specific for Logo component
        const link = childrenArray[0] as React.ReactElement;
        if (link && link.props && link.props.children) {
             const linkChildren = React.Children.toArray(link.props.children);
             return linkChildren.find((c: any) => c.props.className?.includes("lucide"));
        }
        
        return null;
    }

    return (
        <div className={cn("p-4 border-b flex items-center", isCollapsed ? "justify-center" : "justify-start", className)}>
            <div className={cn(isCollapsed && "hidden")}>{children}</div>
            <div className={cn(!isCollapsed && "hidden")}>
                {React.Children.map(children as React.ReactElement, child => {
                    if (React.isValidElement(child)) {
                       const icon = getIcon(child);
                       if(icon) return icon;
                    }
                    return null;
                })}
            </div>
        </div>
    );
};
export const SidebarContent = ({ children, className }: { children: React.ReactNode, className?: string }) => {
    return (
        <nav className={cn("flex flex-col gap-1 p-2 flex-1", className)}>
            {children}
        </nav>
    );
}

export const SidebarFooter = ({ children, className }: { children: React.ReactNode, className?: string }) => {
    return (
        <div className={cn("p-2 border-t mt-auto", className)}>
            {children}
        </div>
    );
}

const sidebarItemVariants = cva(
  "flex items-center gap-3 rounded-md px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-muted",
  {
    variants: {
      isActive: {
        true: "bg-muted text-primary",
      },
    },
  }
);

export const SidebarItem = ({ children, className, isActive }: { children: React.ReactNode; className?: string; isActive?: boolean }) => {
  const { isCollapsed } = useSidebar();
  return (
    <div className={cn(sidebarItemVariants({ isActive }), isCollapsed && "justify-center", className)}>
      {React.Children.map(children, (child, index) => {
        if (React.isValidElement(child) && index === 0) { // Icon
          return React.cloneElement(child, { className: cn("h-4 w-4", child.props.className) } as React.HTMLAttributes<HTMLElement>);
        }
        if (typeof child === 'string' || typeof child === 'number') { // Text
          return <span className={cn(isCollapsed && "hidden")}>{child}</span>;
        }
        return child;
      })}
    </div>
  );
};

export const SidebarTrigger = ({ children, className }: { children: React.ReactNode, className?: string }) => {
    const { setCollapsed } = useSidebar();
    return (
        <Button variant="ghost" size="icon" className={cn("hidden md:flex", className)} onClick={() => setCollapsed(prev => !prev)}>
            {children}
        </Button>
    )
}

export const SidebarInset = ({ children, className }: { children: React.ReactNode, className?: string }) => {
    return (
        <div className={cn("flex flex-col w-full", className)}>
            {children}
        </div>
    )
}
