let activeContext = null;

function setContext(context) {
  activeContext = context;
  console.log(`Context updated: ${context}`);
}

function getContext() {
  return activeContext;
}

function clearContext() {
  activeContext = null;
  console.log('Context cleared.');
}

module.exports = {
  setContext,
  getContext,
  clearContext
};
