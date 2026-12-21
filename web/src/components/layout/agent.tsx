import Image from "next/image";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

// Foto y nombre de la persona que atiende. El nombre está en src/lib/site.ts;
// el cargo ("Asesora inmobiliaria") llega traducido desde la página.
export function AgentAvatar({ size = 56, className }: { size?: number; className?: string }) {
  return (
    <Image
      src={site.agent.photo}
      alt={site.agent.name || site.agent.role}
      width={size}
      height={size}
      className={cn("shrink-0 rounded-full object-cover object-top ring-2 ring-background", className)}
      style={{ width: size, height: size }}
    />
  );
}

export function AgentLine({ role = site.agent.role, fallback = "Te atiendo personalmente" }: { role?: string; fallback?: string }) {
  return (
    <div className="flex items-center gap-3">
      <AgentAvatar />
      <div className="leading-tight">
        <p className="font-medium">{site.agent.name || fallback}</p>
        <p className="text-sm text-muted-foreground">
          {role} · {site.name}
        </p>
      </div>
    </div>
  );
}
