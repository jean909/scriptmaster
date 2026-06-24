"use client";

import {
  HardDrive,
  Cpu,
  MemoryStick,
  Clock,
  User,
  Monitor,
} from "lucide-react";
import type { SystemInfo } from "@/lib/system-types";
import { Card } from "@/components/ui/Card";

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <Card className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="font-semibold truncate">{value}</p>
        {sub && <p className="text-xs text-muted mt-0.5">{sub}</p>}
      </div>
    </Card>
  );
}

export function SystemInfoPanel({ info }: { info: SystemInfo }) {
  const memUsed = Math.round(
    ((info.totalMemoryGB - info.freeMemoryGB) / info.totalMemoryGB) * 100
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard icon={Monitor} label="Hostname" value={info.hostname} />
        <StatCard icon={User} label="Utilizator" value={info.username} />
        <StatCard
          icon={Cpu}
          label="Procesoare"
          value={`${info.cpus} cores`}
          sub={info.arch}
        />
        <StatCard
          icon={MemoryStick}
          label="Memorie"
          value={`${info.freeMemoryGB} GB liber`}
          sub={`${memUsed}% folosit`}
        />
        <StatCard icon={Clock} label="Uptime" value={info.uptime} />
        <StatCard
          icon={HardDrive}
          label="Platformă"
          value={info.platform.split(" ")[0]}
          sub={info.platform}
        />
      </div>

      {info.drives.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {info.drives.map((drive) => (
            <Card key={drive.letter}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">{drive.letter}:\</span>
                <span className="text-xs text-muted">{drive.label}</span>
              </div>
              <div className="h-2 rounded-full bg-border overflow-hidden mb-2">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${drive.usedPercent}%` }}
                />
              </div>
              <p className="text-xs text-muted">
                {drive.freeGB} GB liber din {drive.totalGB} GB
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
