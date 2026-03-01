const { executeApplication } = require('../systems/applications');
const { getSystemStatus } = require('../systems/resources');
const { askLyzr } = require('../online/lyzr');

async function routeCommand(commandString) {
  console.log(`Routing command: ${commandString}`);
  
  // 1. Input Normalization & Fuzzy Patching
  let normalized = commandString.toLowerCase().trim().replace(/[^\w\s]/gi, '');
  const fuzzyPatches = {
    'not bad': 'notepad',
    'note bad': 'notepad',
    'white list': 'whitelist'
  };
  for (const [mistake, correction] of Object.entries(fuzzyPatches)) {
    if (normalized.includes(mistake)) {
      normalized = normalized.replace(mistake, correction);
    }
  }
  
  // 2. Delegate classification entirely to Lyzr Agent
  try {
    const aiResponseString = await askLyzr(normalized);
    let aiData;
    
    try {
      aiData = JSON.parse(aiResponseString);
    } catch (parseError) {
      console.error("Failed to parse Lyzr JSON:", aiResponseString);
      return "I'm sorry, my neural processor returned a malformed sequence.";
    }

    let finalSpokenReply = aiData.reply;

    // 3. Execute System Commands if Intent is COMMAND
    if (aiData.intent === 'COMMAND') {
      if (aiData.action === 'SYS_OPEN_APP') {
        try {
          await executeApplication(aiData.target);
        } catch (appErr) {
          finalSpokenReply = `I could not launch ${aiData.target}. It may not be in the whitelist.`;
        }
      } else if (aiData.action === 'SYS_GET_STATUS') {
         const status = await getSystemStatus();
         finalSpokenReply = `CPU Load: ${status.cpuLoad}%. Memory Used: ${status.memoryUsed} GB.`;
      } else if (aiData.action === 'SYS_CLOSE_APP') {
         // Placeholder for future expansion
         finalSpokenReply = `Closing functionality is not yet bound to the system kernel.`;
      }
    }

    return finalSpokenReply || "Task complete.";

  } catch (error) {
    console.error('Execution error:', error);
    return `Error: ${error.message}`;
  }
}

module.exports = {
  routeCommand
};
