const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

const whitelistPath = path.join(__dirname, 'whitelist.json');
let whitelist = {};

try {
  const data = fs.readFileSync(whitelistPath, 'utf8');
  whitelist = JSON.parse(data);
} catch (error) {
  console.error('Error loading whitelist.json:', error);
}

function executeApplication(appName) {
  return new Promise((resolve, reject) => {
    const command = whitelist[appName.toLowerCase()];

    if (!command) {
      return reject(new Error(`Application '${appName}' is not in the whitelist.`));
    }

    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(`Error executing ${appName}:`, error);
        return reject(error);
      }
      resolve(`Successfully launched ${appName}`);
    });
  });
}

module.exports = {
  executeApplication
};
