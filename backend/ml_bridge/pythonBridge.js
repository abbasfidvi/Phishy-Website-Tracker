/**
 * pythonBridge.js
 * ----------------
 * Spawns the trained Python model (ml/predict.py) as a child process
 * and returns its JSON prediction. This keeps the ML stack purely in
 * Python/Scikit-Learn while letting the Express API stay in Node.js.
 */

const { spawn } = require("child_process");
const path = require("path");

const ML_DIR = path.join(__dirname, "..", "..", "ml");
const PYTHON_BIN = process.env.PYTHON_BIN || "python3";

function predictUrl(url) {
  return new Promise((resolve, reject) => {
    const proc = spawn(PYTHON_BIN, ["predict.py", url], { cwd: ML_DIR });

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data) => (stdout += data.toString()));
    proc.stderr.on("data", (data) => (stderr += data.toString()));

    proc.on("close", (code) => {
      if (code !== 0 && !stdout) {
        return reject(new Error(stderr || `predict.py exited with code ${code}`));
      }
      try {
        const result = JSON.parse(stdout.trim().split("\n").pop());
        if (result.error) return reject(new Error(result.error));
        resolve(result);
      } catch (err) {
        reject(new Error(`Failed to parse model output: ${stdout} ${stderr}`));
      }
    });

    proc.on("error", (err) => reject(err));
  });
}

module.exports = { predictUrl };
