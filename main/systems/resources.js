const si = require('systeminformation');

async function getSystemStatus() {
  try {
    const cpu = await si.currentLoad();
    const mem = await si.mem();

    return {
      cpuLoad: cpu.currentLoad.toFixed(2),
      memoryUsed: (mem.active / (1024 ** 3)).toFixed(2), // GB
      memoryTotal: (mem.total / (1024 ** 3)).toFixed(2), // GB
      memoryRatio: (mem.active / mem.total).toFixed(2)
    };
  } catch (error) {
    console.error('Error fetching system status:', error);
    return null;
  }
}

module.exports = {
  getSystemStatus
};
