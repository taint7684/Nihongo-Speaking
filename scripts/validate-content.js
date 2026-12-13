#!/usr/bin/env node
// npm run validate:content — runs content integrity verification (verify-content.js)
import { execSync } from "child_process";

try {
  execSync("node scripts/verify-content.js", { stdio: "inherit" });
  process.exit(0);
} catch (error) {
  process.exit(error.status ?? 1);
}
