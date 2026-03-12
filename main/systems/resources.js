const si = require('systeminformation');

// ── Existing: CPU + Memory Status ───────────────────────────────────
async function getSystemStatus() {
  try {
    const cpu = await si.currentLoad();
    const mem = await si.mem();

    return {
      cpuLoad: cpu.currentLoad.toFixed(2),
      memoryUsed: (mem.active / (1024 ** 3)).toFixed(2),
      memoryTotal: (mem.total / (1024 ** 3)).toFixed(2),
      memoryRatio: (mem.active / mem.total).toFixed(2),
    };
  } catch (error) {
    console.error('Error fetching system status:', error);
    return null;
  }
}

// ── Battery Status ──────────────────────────────────────────────────
async function getBatteryStatus() {
  try {
    const battery = await si.battery();

    if (!battery.hasBattery) {
      return 'No battery detected. This system is running on AC power.';
    }

    const charging = battery.isCharging ? 'charging' : 'not charging';
    const timeLeft = battery.timeRemaining > 0
      ? `${Math.round(battery.timeRemaining)} minutes remaining`
      : '';

    return `Battery is at ${battery.percent} percent, ${charging}. ${timeLeft}`.trim();
  } catch (error) {
    console.error('Error fetching battery:', error);
    return 'Could not retrieve battery information.';
  }
}

// ── Disk Usage ──────────────────────────────────────────────────────
async function getDiskUsage() {
  try {
    const disks = await si.fsSize();
    const summary = disks.map((d) => {
      const usedGB = (d.used / (1024 ** 3)).toFixed(1);
      const totalGB = (d.size / (1024 ** 3)).toFixed(1);
      const pct = d.use.toFixed(1);
      return `Drive ${d.mount}: ${usedGB} GB used of ${totalGB} GB, ${pct} percent full`;
    });

    return summary.join('. ');
  } catch (error) {
    console.error('Error fetching disk usage:', error);
    return 'Could not retrieve disk information.';
  }
}

// ── Network Info ────────────────────────────────────────────────────
async function getNetworkInfo() {
  try {
    const interfaces = await si.networkInterfaces();
    const active = interfaces.filter((i) => i.operstate === 'up' && !i.internal);

    if (active.length === 0) {
      return 'No active network connections found.';
    }

    const info = active.map((i) => {
      const speed = i.speed ? `${i.speed} Mbps` : 'unknown speed';
      return `${i.iface}: ${i.ip4 || 'no IP'}, ${i.type}, ${speed}`;
    });

    return info.join('. ');
  } catch (error) {
    console.error('Error fetching network info:', error);
    return 'Could not retrieve network information.';
  }
}

// ── Top Processes by CPU ────────────────────────────────────────────
async function getTopProcesses() {
  try {
    const procs = await si.processes();
    const top5 = procs.list
      .sort((a, b) => b.cpu - a.cpu)
      .slice(0, 5)
      .map((p, i) => `${i + 1}. ${p.name}, CPU ${p.cpu.toFixed(1)} percent, Memory ${(p.mem).toFixed(1)} percent`);

    return `Top 5 processes: ${top5.join('. ')}`;
  } catch (error) {
    console.error('Error fetching processes:', error);
    return 'Could not retrieve process information.';
  }
}

// ── GPU Info ────────────────────────────────────────────────────────
async function getGpuInfo() {
  try {
    const graphics = await si.graphics();

    if (!graphics.controllers || graphics.controllers.length === 0) {
      return 'No GPU information available.';
    }

    const gpu = graphics.controllers[0];
    const vram = gpu.vram ? `${gpu.vram} MB VRAM` : '';
    const temp = gpu.temperatureGpu ? `, ${gpu.temperatureGpu} degrees C` : '';

    return `GPU: ${gpu.model}. ${vram}${temp}`.trim();
  } catch (error) {
    console.error('Error fetching GPU info:', error);
    return 'Could not retrieve GPU information.';
  }
}

// ── System Uptime ───────────────────────────────────────────────────
async function getUptime() {
  try {
    const time = si.time();
    const totalSeconds = time.uptime;

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    if (hours > 0) {
      return `System has been running for ${hours} hours and ${minutes} minutes.`;
    }
    return `System has been running for ${minutes} minutes.`;
  } catch (error) {
    console.error('Error fetching uptime:', error);
    return 'Could not retrieve uptime information.';
  }
}

module.exports = {
  getSystemStatus,
  getBatteryStatus,
  getDiskUsage,
  getNetworkInfo,
  getTopProcesses,
  getGpuInfo,
  getUptime,
};
