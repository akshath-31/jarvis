let lyzrApiKey = null;
let lyzrAgentId = null;
let lyzrSessionId = null;

/**
 * Initializes the Lyzr Agent integration.
 * @param {string} apiKey - The Lyzr Studio API Key
 * @param {string} agentId - The specific Lyzr Agent ID to query
 */
async function initLyzr(apiKey, agentId) {
  if (!apiKey || !agentId) {
    console.warn("Lyzr disabled: No API Key or Agent ID provided.");
    return false;
  }
  
  try {
    lyzrApiKey = apiKey;
    lyzrAgentId = agentId;
    
    // Generate a unique session ID for this boot cycle so the bot retains memory 
    // for the duration of this program run.
    lyzrSessionId = "jarvis-session-" + Date.now();
    
    console.log("--- Starting Lyzr Agent API connection ---");
    console.log(`Bound to Agent ID: ${lyzrAgentId}`);
    
    // Perform a tiny ping test to ensure the Lyzr server is awake and accepting our key
    const pingResponse = await fetch("https://agent-prod.studio.lyzr.ai/v3/inference/chat/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": lyzrApiKey
      },
      body: JSON.stringify({
        user_id: "jarvis_system",
        agent_id: lyzrAgentId,
        session_id: lyzrSessionId,
        message: "SYSTEM INIT PING. Respond exactly: {\"intent\":\"CHAT\", \"action\":\"NONE\", \"target\":\"NONE\", \"reply\":\"ONLINE\"}"
      })
    });
    
    if (pingResponse.ok) {
      console.log(`✅ Success! Bound to Lyzr Agent Database\n-----------------------------------------------`);
      return true;
    } else {
      console.error(`❌ Lyzr Ping Failed: ${pingResponse.status}`);
      return false;
    }

  } catch (error) {
    console.error("Critical Lyzr API Error during initialization:", error.message);
    return false;
  }
}

/**
 * Sends a vocal prompt to the trained Lyzr agent and returns the structured JSON.
 * @param {string} prompt - The transcribed vocal command
 * @returns {Promise<string>} - The JSON string exactly as returned by the tuned Lyzr agent.
 */
async function askLyzr(prompt) {
  if (!lyzrApiKey || !lyzrAgentId) {
    throw new Error("Lyzr API is not initialized. Ensure API credentials are set.");
  }

  try {
    const response = await fetch("https://agent-prod.studio.lyzr.ai/v3/inference/chat/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": lyzrApiKey
      },
      body: JSON.stringify({
        user_id: "jarvis_system",     // Hardcoded user for memory clustering
        agent_id: lyzrAgentId,
        session_id: lyzrSessionId,    // Retains conversation context for this run
        message: prompt
      })
    });

    if (!response.ok) {
      console.error("Lyzr Inference HTTP Error:", response.status, response.statusText);
      throw new Error(`Lyzr Server rejected request: ${response.status}`);
    }

    const data = await response.json();
    
    // Lyzr encapsulates the AI's response inside a `response` property
    if (data && data.response) {
       // The response should already be a JSON string like {"intent": "COMMAND", ...}
       // because of our Strict Schema setup in Lyzr Studio. We just return it directly to the router.
       return data.response;
    } else {
      throw new Error("Lyzr response format mismatch. Missing 'response' property.");
    }

  } catch (error) {
    console.error("Lyzr Inference Exception:", error.message);
    throw error;
  }
}

module.exports = { initLyzr, askLyzr };
